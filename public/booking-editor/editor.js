if (!customElements.get('space8-booking-editor')) {
  customElements.define('space8-booking-editor', class extends HTMLElement {
    async connectedCallback(){
      const root=this.shadowRoot || this.attachShadow({mode:'open'});
      const lifetime=this.lifetime=new AbortController();
      root.textContent='正在載入預約時間表…';
      try {
        const res=await fetch('/booking-editor/index.html?v=8.1.39',{signal:lifetime.signal});
        if(!res.ok) throw Error();
        const markup=await res.text();
        if(lifetime.signal.aborted)return;
        root.innerHTML=markup;
        mountCalendar(this,root,lifetime.signal);
      } catch {
        if(!lifetime.signal.aborted) root.textContent='未能載入時間表，請重新整理。';
      }
    }
    disconnectedCallback(){
      this.lifetime?.abort();
      this.shadowRoot?.replaceChildren();
    }
  });
}
function mountCalendar(host,root,signal){
'use strict';
const endpoint='/api/admin/bookings/editor';
const CREDIT='積分', BOOK_URL='https://space8.com.hk/book';
const ROOMS={1:{name:'大房',en:'Space Infinity'},2:{name:'細房',en:'Space Eternity'}};
let store=[], blocks=[], rates=[], OPEN, CLOSE, ready=false, loadedWeek='', generation=0;
const periodsFor=date=>rates.filter(p=>p.days==='all'||p.days===([0,6].includes(toUTC(date).getUTCDay())?'weekend':'weekday'));
const $ = s => root.querySelector(s);
const listen=(event,handler)=>root.addEventListener(event,handler,{signal});
const edit=$('#edit'), panel=$('#panel'), grid=$('.bk-grid');
let tests=[],showTests=false, showAll=false;
const narrow=()=>host.clientWidth<=960;
const phase=b=>({past:'已結束',live:'進行中',next:b.manual?'後台新增':'已確認'})[status(b)];
function dock(){
  if(edit.open) edit.close();
  grid.append(panel);
}
function showPanel(){
  if(!ready || loadedWeek!==S.week) return;
  $('#edit-title').textContent=S.done?'操作結果':S.tab==='add'?'新增預約':'預約詳情';
  edit.append(panel);
  if(!edit.open) edit.showModal();
  edit.scrollTop=0;
}
function dismiss(){
  dock();
  if(S.done || S.tab==='add' || !S.to) setTab('change');
  else Object.assign(S,{to:null,action:'move',msg:null,error:null});
  draw();
}
edit.addEventListener('cancel',e=>{e.preventDefault();if(!S.busy)dismiss();});
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const hh = h => String(h).padStart(2, '0') + ':00';
const span = (s, l) => `${hh(s)}–${hh(s + l)}`;
const hk = n => 'HK$' + n;
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const WD = ['日','一','二','三','四','五','六'];
const toUTC = d => new Date(d + 'T00:00:00Z');
const addDays = (d, n) => { const x = toUTC(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const wd = d => WD[toUTC(d).getUTCDay()];
const md = d => `${+d.slice(5, 7)}月${+d.slice(8)}日`;
const dLabel = d => `${md(d)}（${wd(d)}）`;
function now(){       // 一律用香港時間
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Hong_Kong', hour12:false, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date:`${p.year}-${p.month}-${p.day}`, h:+p.hour % 24, m:+p.minute };
}
const periodOf = h => PERIODS.find(p => h >= p.from && h < p.to);

function price(start,len,date=S.date){
  let sum=0;
  for(let h=start;h<start+len;h++){
    const p=periodsFor(date).find(x=>h>=x.from && h<x.to);
    if(!p) return NaN;
    sum+=len>=p.min?p.linked:p.rate;
  }
  return sum;
}
const isPast = (d, h) => { const n = now(); return d < n.date || (d === n.date && h <= n.h); };       // 該小時已開始
const status = b => { const n = now(); if (b.date < n.date || (b.date === n.date && b.start + b.len <= n.h)) return 'past'; return isPast(b.date, b.start) ? 'live' : 'next'; };
const taken = (room, d, h, except) => store.find(b => b.id !== except && b.room === room && b.date === d && h >= b.start && h < b.start + b.len);
function isFree(room, d, start, len, except){
  if (start < OPEN || start + len > CLOSE || isPast(d, start)) return false;
  for (let h = start; h < start + len; h++) if (!periodsFor(d).some(p=>p.from<=h && p.to>=h+1) || blocks.some(x=>x.date===d && x.room===room && x.start<h+1 && x.start+x.len>h) || taken(room, d, h, except)) return false;
  return true;
}
const diffOf = (b, start, date=S.date) => b.manual ? 0 : price(start, b.len,date) - b.total;     // 差價：後台新增的預約沒有收款，所以是 0
const who = b => b.name ? [b.name,b.code].filter(Boolean).join(' · ') : b.code || `訪客${b.guest ? ' ' + b.guest : ''}`;
const shortWho = b => b.name || (b.code ? b.code.replace('SPACE8-', '') : who(b));

/* ============================================================
   D. 狀態
   ============================================================ */
const S = {
  tab:'change', date:null, week:null, sel:null, action:'move', to:null,
  reason:'ask', notify:true, msg:null, query:'', done:null, error:null, busy:false,
  add:{ room:1, start:null, len:1, type:'member', code:'', guest:'', bad:false },
};
const REASONS = { rebook:'改到收費不同的時段，客人重新預約', ask:'客人要求取消', venue:'場地原因' };
const cur = () => store.find(b => b.id === S.sel);
const toDiff = () => S.to ? diffOf(cur(), S.to.start) : 0;

function select(id){
  const b = store.find(x => x.id === id);
  Object.assign(S, { tab:'change', sel:id, action:status(b) === 'live' ? 'cancel' : 'move', to:null, reason:'ask', notify:!!b.code, msg:null, done:null, error:null });
  goDate(b.date);
}
function goDate(d){
  if (S.date !== d) {
    S.to = null;
    S.msg = null;
    S.add.start = null;
  }
  S.date = d;
  const gap = Math.round((toUTC(d) - toUTC(S.week)) / 864e5);
  if (gap < 0 || gap > 6) S.week = d < addDays(now().date, 7) ? now().date : d;
}
function setTab(t){
  resetLookup();
  Object.assign(S, { tab:t, sel:null, to:null, done:null, error:null, query:'' });

}

/* ============================================================
   E. 時間表
   ============================================================ */
function drawCal(){
  const n = now(), b = cur(), moving = b && S.action === 'move' && !S.done;
  const A = S.add, adding = S.tab === 'add' && !S.done;

  // 一星期日期列
  const days = Array.from({ length:7 }, (_, i) => addDays(S.week, i)).map(d => {
    let count = 0;
    for (const r of [1, 2]) for (let h = OPEN; h < CLOSE; h++)
      if (moving ? isFree(r, d, h, b.len, b.id) && diffOf(b, h, d) === 0 && !(d === b.date && r === b.room && h === b.start)
                 : isFree(r, d, h, 1)) count++;
    return `<button type="button" data-day="${d}" data-k="day${d}" class="${d === S.date ? 'on' : ''}" ${d < n.date ? 'disabled' : ''} aria-pressed="${d === S.date}">
      <small>${d === n.date ? '今日' : '星期' + wd(d)}</small><b>${+d.slice(8)}</b><em class="${moving && count ? 'ok' : ''}">${moving ? '可改' : '空'} ${count}</em></button>`;
  }).join('');

  const room = r => {
    let free = 0; for (let h = OPEN; h < CLOSE; h++) if (isFree(r, S.date, h, 1)) free++;
    return `<div class="bk-room r${r}"><b>${ROOMS[r].name}</b><span>${ROOMS[r].en}</span><em>${free} 節空</em></div>`;
  };

  let g = '';
  periodsFor(S.date).forEach(p => g += `<div class="bk-period" style="grid-row:${p.from - OPEN + 1}/${p.to - OPEN + 1}"><b>${p.name}</b>$${p.rate}<span>連訂<br>$${p.linked}</span></div>`);
  const col = r => narrow() ? r + 1 : r + 2;
  for (let h = OPEN; h < CLOSE; h++){
    g += `<div class="bk-hour" style="grid-row:${h - OPEN + 1}">${S.date === n.date && h === n.h && n.m < 20 || S.date === n.date && h === n.h + 1 && n.m > 40 ? '' : hh(h)}</div>`;
    for (const r of [1, 2]){
      const pos = `style="grid-row:${h - OPEN + 1};grid-column:${col(r)}"`, at = `data-room="${r}" data-h="${h}" data-k="c${r}-${h}"`;
      const label = `${ROOMS[r].name} ${hh(h)}`;
      const past = isPast(S.date, h) ? 'past' : '';
      const block=blocks.find(x=>x.date===S.date&&x.room===r&&x.start<h+1&&x.start+x.len>h);
      if(block){ g+=`<div class="bk-cell no blocked" ${pos}>${esc(block.label||'已佔用')}</div>`; continue; }
      if (moving){
        const same = S.date === b.date && r === b.room && h === b.start;
        if (!same && isFree(r, S.date, h, b.len, b.id)){
          const df = diffOf(b, h);
          g += `<button type="button" class="bk-cell ${df ? 'diff' : 'free'}" ${pos} ${at} data-act="to" aria-label="改到 ${label}，${df ? '差價 ' + signed(df) + ' 元' : '收費相同'}">${df ? signed(df).replace(/([+−])/, '$1$$') : '可直接更改'}</button>`;
        } else {
          const short = !same && isFree(r,S.date,h,1,b.id);
          g += `<div class="bk-cell no ${past} ${short ? 'short' : ''}" ${pos}>${short ? `不足 ${b.len} 小時` : ''}</div>`;
        }
      } else if (isFree(r, S.date, h, adding ? A.len : 1)){
        g += `<button type="button" class="bk-cell add" ${pos} ${at} data-act="add" aria-label="在 ${label} 新增預約">＋ ${adding ? hh(h) : '新增預約'}</button>`;
      } else g += `<div class="bk-cell no ${past}" ${pos}></div>`;
    }
  }

  // 預約
  store.filter(x => x.date === S.date).forEach(x => {
    const st = status(x), me = x.id === S.sel && !S.done;
    let cls = st === 'past' ? 'past' : (b && !me && !S.done ? 'dim' : '');
    if (me) cls = S.action === 'cancel' ? 'kill' : S.to ? 'from' : 'sel';
    if (me && moving && !S.to) cls = 'from';
    const tag = me && moving ? '原時段' : phase(x);
    g += `<button type="button" class="bk-ev r${x.room} ${x.len === 1 ? 'one' : ''} ${cls}" style="grid-row:${x.start - OPEN + 1}/span ${x.len};grid-column:${col(x.room)}" data-act="pick" data-id="${x.id}" data-k="e${x.id}" ${st === 'past' ? 'disabled title="已完結"' : ''} aria-label="${ROOMS[x.room].name} ${span(x.start, x.len)} ${esc(who(x))}"><b>${span(x.start, x.len)}</b>${cls === 'from' ? '' : `<span>${esc(shortWho(x))}</span>`}${tag ? `<em class="tag">${tag}</em>` : ''}</button>`;
  });
  // 新時段
  const ghost = (room, start, len, text, cls) => g += `<div class="bk-ev to ${cls} ${len === 1 ? 'one' : ''}" style="grid-row:${start - OPEN + 1}/span ${len};grid-column:${col(room)}"><b>${span(start, len)}</b><span>${text}</span></div>`;
  if (moving && S.to && S.to.date === S.date) ghost(S.to.room, S.to.start, b.len, toDiff() ? `差價 ${signed(toDiff()).replace(/([+−])/, '$1$$')}` : '新時段', toDiff() ? 'amber' : '');
  if (adding && A.start != null && isFree(A.room, S.date, A.start, A.len)) ghost(A.room, A.start, A.len, '新預約', '');

  if (S.date === n.date && n.h >= OPEN)
    g += `<div class="bk-now" style="top:calc(var(--row) * ${(n.h - OPEN + n.m / 60).toFixed(3)})"><span>${String(n.h).padStart(2, '0')}:${String(n.m).padStart(2, '0')}</span></div>`;

  const dayRows=store.filter(x=>x.date===S.date);
  const trial=tests.filter(x=>x.date===S.date);
  $('#cal').innerHTML = `
    <div class="bk-bar">
      <button type="button" class="bk-sq" data-act="prev" data-k="prev" aria-label="前一天" ${S.date <= n.date ? 'disabled' : ''}>${ico('prev')}</button>
      <h2>${md(S.date)} 星期${wd(S.date)}</h2>
      <button type="button" class="bk-sq" data-act="next" data-k="next" aria-label="後一天">${ico('next')}</button>
      ${S.date !== n.date ? '<button type="button" class="bk-pill" data-act="today" data-k="today">今日</button>' : ''}
      ${moving ? '<div class="bk-key"><span><i class="g"></i>收費相同，可直接更改</span><span><i class="a"></i>有差價</span></div>' : ''}
    </div>
    <div class="bk-week">${days}</div>
    <div class="bk-stats"><strong>${dayRows.length ? '正式預約 '+dayRows.length+' 筆' : '當日沒有正式預約'}</strong>
      <span>進行中 ${dayRows.filter(x=>status(x)==='live').length} · 即將開始 ${dayRows.filter(x=>status(x)==='next').length}</span>
      <label><input type="checkbox" id="tests" data-k="tests" ${showTests?'checked':''}> 顯示測試預約（${trial.length}）</label></div>
    ${showTests? `<div class="bk-tests"><b>測試預約 · 只供查看，不佔用正式時段</b>${trial.length?trial.map(x=>`<div>${ROOMS[x.room].name} · ${span(x.start,x.len)} · ${esc(x.ref||'測試')}</div>`).join(''):'<div>當日沒有測試預約</div>'}</div>`:''}
    <div class="bk-rooms">${room(1)}${room(2)}</div>
    <div class="bk-day" style="grid-template-rows:repeat(${CLOSE-OPEN},var(--row))">${g}</div>`;
}

/* ============================================================
   F. 右邊面板
   ============================================================ */
const row = (k, v, cls = '') => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
const seg = (name, opts, val) => `<div class="bk-seg" role="group">${opts.map(([v, t, x = '']) => `<button type="button" data-seg="${name}" data-v="${v}" data-k="${name}${v}" class="${String(v) === String(val) ? 'on ' + x : ''}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;

// 網站預約頁會變成怎樣
function webPreview(release, block){
  const map = new Map();
  const put = (s, full) => { for (let h = s.start; h < s.start + s.len; h++) if (!isPast(s.date, h)) map.set([s.date, s.room, h].join('|'), full); };
  if (release) put(release, false);
  if (block) put(block, true);
  const groups = {};
  [...map].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric:true })).forEach(([k, full]) => { const [d, r, h] = k.split('|'); (groups[d + '|' + r] ??= []).push([+h, full]); });
  const html = Object.entries(groups).map(([k, v]) => { const [d, r] = k.split('|');
    return `<div><p>${dLabel(d)} ${ROOMS[r].en}</p><ul>${v.map(([h, full]) => `<li class="${full ? 'full' : ''}"><span>${hh(h)}</span><span>${full ? '已被預約' : '可預約'}</span></li>`).join('')}</ul></div>`; }).join('');
  return html ? `<div><h3>網站預約頁會顯示</h3><div class="bk-web">${html}</div></div>` : '';
}

function pickCard(b){
  return `<div class="bk-pick">
    <button type="button" class="x" data-act="clear" data-k="clear" aria-label="取消選擇">${ico('x')}</button>
    <div class="d">${dLabel(b.date)} ${ROOMS[b.room].name}</div>
    <div class="t">${span(b.start, b.len)}</div>
    <div class="c">${esc(who(b))}</div><div>${esc(b.ref)} · ${phase(b)}</div>
    <dl><div><dt>已付</dt><dd>${b.manual ? '後台新增，沒有收款' : hk(b.paid)}</dd></div>${b.manual ? '' : `<div><dt>所賺積分</dt><dd>+${b.earned}</dd></div>`}${b.used ? `<div><dt>已用 Credit</dt><dd>−${b.used}</dd></div>` : ''}</dl>
  </div>`;
}

function moveMsg(b){
  return `你的預約已更改。\n原時段：${dLabel(b.date)} ${span(b.start, b.len)} ${ROOMS[b.room].name}\n新時段：${dLabel(S.to.date)} ${span(S.to.start, b.len)} ${ROOMS[S.to.room].name}` + (b.manual ? '' : `\n已付金額及${CREDIT}不變。`);
}
function cancelMsg(b){
  const a = `你的預約已取消：${dLabel(b.date)} ${span(b.start, b.len)} ${ROOMS[b.room].name}。`;
  const m = b.manual ? '' : `\n${hk(b.paid+b.used)} 已以 Credit 退回會員帳戶，${CREDIT}已同時調整。`;
  const want = S.to ? `${dLabel(S.to.date)} ${span(S.to.start, b.len)} ${ROOMS[S.to.room].name}` : '新時段';
  return a + m + (S.reason === 'rebook' ? `\n${want}的收費不同，請在網站重新預約：${BOOK_URL}` : S.reason === 'venue' ? '\n因場地原因未能如期開放，不便之處，敬請見諒。' : '');
}
const notifyBox = (b, msg) => b.code ? `<div class="bk-field">
    <div class="bk-between"><label class="bk-check"><input type="checkbox" id="notify" data-k="notify" ${S.notify ? 'checked' : ''}>發送站內通知</label>
    <button type="button" class="bk-link" data-act="copy" data-k="copy">複製訊息</button></div>
    <textarea class="bk-in" id="msg" data-k="msg" rows="4" aria-label="通知內容">${esc(S.msg ?? msg)}</textarea></div>`
  : '<p class="bk-note">訪客沒有會員帳戶，請自行通知客人。</p>';
const errBox = () => S.error ? `<div class="bk-msg err" role="alert"><b>${S.error[0]}</b>${S.error[1]}</div>` : '';

function listHTML(){
  const q = S.query.trim().toUpperCase();
  const rows = store.filter(b => status(b) !== 'past' && (!q || (who(b)+' '+(b.ref||'')).toUpperCase().includes(q)))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start || a.room - b.room);
  if (!rows.length) return `<p class="bk-note">${q ? `找不到「${esc(S.query)}」今日或之後的預約。` : '今日或之後沒有預約。'}</p>`;
  let last = '';
  return `<ul class="bk-list">${rows.slice(0,showAll ? rows.length : 8).map(b => {
    const head = b.date !== last ? `<h4>${b.date === now().date ? '今日 ' : ''}${dLabel(b.date)}</h4>` : ''; last = b.date;
    return `<li class="r${b.room}">${head}<button type="button" data-act="pick" data-id="${b.id}" data-k="l${b.id}"><i></i><span><b>${span(b.start, b.len)}</b><span>${esc(who(b))}</span></span><em>${ROOMS[b.room].name} · ${phase(b)}</em></button></li>`;
  }).join('')}</ul>${rows.length>8?`<button class="bk-link" data-act="all">${showAll?'收起':'查看全部 '+rows.length+' 筆'}</button>`:''}`;
}

function drawPanel(){
  const P = $('#panel'), b = cur();
  const wrap = (body, foot) => P.innerHTML = `<div class="bk-scroll">${body}</div>${foot ? `<div class="bk-foot">${foot}</div>` : ''}`;
  const top = P.querySelector('.bk-scroll')?.scrollTop || 0;

  if (S.done) return wrap(doneHTML(), `<button type="button" class="bk-btn line" data-act="finish" data-k="finish">完成</button>`);
  if (S.tab === 'add') return drawAdd(wrap), P.querySelector('.bk-scroll').scrollTop = top;

  if (!b) return wrap(errBox()+`<div><h2>選擇預約</h2><p class="bk-note">按時間表上的預約，或在這裡搜尋。</p></div>
    <input class="bk-in" id="find" data-k="find" type="search" placeholder="搜尋姓名、會員碼或預約編號" aria-label="搜尋會員碼" value="${esc(S.query)}">
    <div id="list">${listHTML()}</div>`);

  const live = status(b) === 'live';
  const tabs = `<div class="bk-seg" role="group">
    <button type="button" data-seg="action" data-v="move" data-k="amove" class="${S.action === 'move' ? 'on' : ''}" ${live ? 'disabled' : ''} aria-pressed="${S.action === 'move'}">更改時間</button>
    <button type="button" data-seg="action" data-v="cancel" data-k="acancel" class="${S.action === 'cancel' ? 'on red' : ''}" aria-pressed="${S.action === 'cancel'}">取消預約</button></div>`;

  if (S.action === 'move'){
    if (!S.to) return wrap(pickCard(b) + tabs + errBox() + `<div class="bk-msg"><b>在時間表選擇新時段</b>時長維持 ${b.len} 小時，可以轉日期或轉房。${b.manual ? '' : `<br>綠色時段收費相同，可直接更改，${CREDIT}不變。黃色時段有差價，要先取消再由客人重新預約。`}</div>`,
      `<button type="button" class="bk-btn" data-act="choose">選擇新時段</button>`);
    const df = toDiff(), np = price(S.to.start, b.len);
    const where = row('新時段', `${dLabel(S.to.date)} ${ROOMS[S.to.room].name}<br>${span(S.to.start, b.len)}`);
    if (df) return wrap(pickCard(b) + tabs + errBox() + `<dl class="bk-rows">${where}${row('原收費', hk(b.total))}${row('新收費', hk(np))}${row('差價', signed(df).replace(/([+−])/, '$1HK$'), 'big amber')}</dl>
      <div class="bk-msg warn"><b>不能直接更改</b>${df > 0 ? '新時段收費較高' : '新時段收費較低'}。請先取得客人同意，取消原預約（退回 Credit 並調整積分），再請客人自行預約新時段。</div>`,
      `<button type="button" class="bk-btn red" data-act="toCancel" data-k="toCancel">取消原預約，客人重新預約</button>`);
    return wrap(pickCard(b) + tabs + errBox() + `<dl class="bk-rows">${where}${b.manual ? row('收費', '沒有收款') : row('差價', 'HK$0') + row(CREDIT, '不變')}</dl>`
      + webPreview(b, { ...S.to, len:b.len }) + notifyBox(b, moveMsg(b)),
      `<button type="button" class="bk-btn" data-act="doMove" data-k="doMove" ${S.busy ? 'disabled' : ''}>${S.busy ? '更改中…' : '確認更改'}</button>`), P.querySelector('.bk-scroll').scrollTop = top;
  }

  const refund = b.paid + b.used;
  wrap(pickCard(b) + tabs + (live ? '<p class="bk-note">這個預約已經開始，不能更改時間，只可以取消。</p>' : '') + errBox()
    + (b.manual ? '<div class="bk-msg"><b>沒有收款</b>取消只會釋放時段，不涉及退款或' + CREDIT + '。</div>'
      : `<dl class="bk-rows">${row('實付金額',hk(b.paid))}${row('已使用 Credit',hk(b.used))}${row('退回 Credit',hk(refund),'big')}${row('收回積分','−'+b.earned)}</dl><div class="bk-msg warn">款項將以 Credit 退回會員帳戶，不會退回原付款方式。如積分已轉換，系統會同時核算相關 Credit。</div>`)
    + `<div class="bk-field"><label for="reason">取消原因</label><select class="bk-in" id="reason" data-k="reason">${Object.entries(REASONS).map(([k, t]) => `<option value="${k}" ${k === S.reason ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`
    + webPreview(b, null) + notifyBox(b, cancelMsg(b)),
    `<button type="button" class="bk-btn red" data-act="askCancel" data-k="askCancel">${b.manual ? '取消預約' : `取消並退回 ${hk(refund)} Credit`}</button>`);
  P.querySelector('.bk-scroll').scrollTop = top;
}

let lookupTimer, lookupRequest, queryText='', memberOptions=[], selectedMember=null, lookupStatus='', highlighted=-1;
function resetLookup(){
  clearTimeout(lookupTimer);
  lookupRequest?.abort();
  lookupRequest=null;
  queryText=''; lookupStatus=''; memberOptions=[]; selectedMember=null; highlighted=-1;
  S.add.code='';
}
signal.addEventListener('abort',resetLookup,{once:true});
function memberCard(m){
  return `<strong>${esc(m.displayName||'未設定姓名')}</strong><span>${esc(m.memberCode)}</span>
    <small>${esc([m.email,m.phone].filter(Boolean).join(' · '))}</small>`;
}
function optionsHTML(){
  if(!memberOptions.length) return `<p class="bk-note" role="status">${esc(lookupStatus||'輸入至少兩個字，或電話末四位。')}</p>`;
  return memberOptions.map((m,i)=>`<button type="button" class="customer" data-act="member" data-index="${i}" data-k="member${i}">${memberCard(m)}</button>`).join('');
}
function memberField(){
  if(selectedMember) return `<div class="bk-field"><div class="bk-between"><b>已選會員</b><button class="bk-link" type="button" data-act="changeMember">重新選擇</button></div><div class="customer chosen">${memberCard(selectedMember)}</div></div>`;
  return `<div class="bk-field"><label for="aCode">搜尋會員</label>
    <input class="bk-in" type="search" id="aCode" data-k="aCode" placeholder="姓名、電話、電郵、會員碼或預約編號" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" aria-controls="matches" value="${esc(queryText)}">
    <div id="matches" aria-live="polite">${optionsHTML()}</div></div>`;
}
function searchMembers(input){
  resetLookup();
  queryText=input.value;
  const query=queryText.normalize('NFKC').trim();
  const render=()=>{const list=$('#matches');if(list)list.innerHTML=optionsHTML();};
  if(query.length<2){render();return;}
  lookupStatus='正在搜尋會員…';render();
  const request=lookupRequest=new AbortController();
  lookupTimer=setTimeout(async()=>{
    try{
      const response=await fetch(endpoint+'/customers',{method:'POST',cache:'no-store',signal:request.signal,
        headers:{'Content-Type':'application/json'},body:JSON.stringify({query})});
      if(!response.ok) throw Error();
      const data=await response.json();
      if(request.signal.aborted)return;
      if(!Array.isArray(data.customers))throw Error();
      memberOptions=data.customers.filter(c=>c.memberCode);
      lookupStatus='找不到可預約的會員，請核對資料或改用其他關鍵字。';
    }catch{
      if(request.signal.aborted)return;
      lookupStatus='未能搜尋會員，請稍後再試。';
    }
    render();
  },240);
}
listen('keydown',e=>{
  if(e.isComposing || !memberOptions.length || (e.target.id!=='aCode' && e.target.dataset.act!=='member'))return;
  if(e.key!=='ArrowDown' && e.key!=='ArrowUp')return;
  e.preventDefault();
  highlighted=e.target.id==='aCode'?-1:Number(e.target.dataset.index);
  const next=e.key==='ArrowDown'?highlighted+1:highlighted-1;
  (next<0?$('#aCode'):$('[data-k="member'+Math.min(next,memberOptions.length-1)+'"]'))?.focus();
});

function drawAdd(wrap){
  const A = S.add;
  const starts = []; for (let h = OPEN; h < CLOSE; h++) if (isFree(A.room, S.date, h, A.len)) starts.push(h);
  if (A.start != null && !starts.includes(A.start)) A.start = null;

  wrap(`<h2>新增預約</h2>${errBox()}
    <div class="bk-field"><span>房間</span>${seg('room', [[1, '大房'], [2, '細房']], A.room)}</div>
    <div class="bk-two">
      <div class="bk-field"><label for="aDate">日期</label><input class="bk-in" type="date" id="aDate" data-k="aDate" min="${now().date}" value="${S.date}"></div>
      <div class="bk-field"><label for="aStart">開始時間</label><select class="bk-in" id="aStart" data-k="aStart"><option value="">${starts.length ? '選擇' : '沒有空檔'}</option>${starts.map(h => `<option value="${h}" ${h === A.start ? 'selected' : ''}>${hh(h)}</option>`).join('')}</select></div>
    </div>
    <div class="bk-field"><span>時長</span>${seg('len', [1, 2, 3, 4].map(n => [n, n + ' 小時']), A.len)}</div>
    <div class="bk-field"><span>客人</span>${seg('type', [['member', '會員'], ['guest', '訪客，沒有會員碼']], A.type)}</div>
    ${A.type === 'member'
      ? memberField()
      : `<div class="bk-field"><label for="aGuest">訪客名稱（可不填）</label><input class="bk-in" id="aGuest" data-k="aGuest" value="${esc(A.guest)}"></div>`}
    <div class="bk-msg"><b>不收款，也不計${CREDIT}</b>需要收費的預約，請客人在網站自行預約。</div>
    ${A.start != null ? webPreview(null, { date:S.date, room:A.room, start:A.start, len:A.len }) : ''}`,
    `<button type="button" class="bk-btn" data-act="doAdd" data-k="doAdd" ${A.start == null || (A.type==='member'&&!selectedMember) || S.busy ? 'disabled' : ''}>${S.busy ? '新增中…' : A.start == null ? '請先選擇時間' : A.type==='member'&&!selectedMember?'請先選擇會員': `新增預約 ${span(A.start, A.len)}`}</button>`);
}

function doneHTML(){
  const d = S.done;
  return `<div class="bk-done"><i>${ico('check')}</i><div><h2>${d.title}</h2><p class="bk-note">${esc(d.who)}</p></div></div>
    <dl class="bk-rows">${d.rows.map(r => row(...r)).join('')}</dl>
    ${d.preview}
    ${d.msg ? `<button type="button" class="bk-btn line" data-act="copyDone" data-k="copyDone">複製訊息，用 WhatsApp 發給客人</button>` : ''}`;
}

/* ============================================================
   G. 操作
   ============================================================ */
function draw(){
  const k = root.activeElement?.dataset?.k;
  const add = S.tab === 'add';
  $('#title').textContent = add ? '新增預約' : '更改／取消預約';

  $('#subtitle').textContent = add ? '預約確認後，網站會同步顯示已佔用的時段。' : '選擇預約，再選擇新時段。同價可直接更改，有差價請取消後重新預約。';
  root.querySelectorAll('[data-tab]:not(.rbtn)').forEach(t => { const on = t.dataset.tab === S.tab; t.classList.toggle('on', on); if (t.role === 'tab') t.setAttribute('aria-selected', on); });
  if (loadedWeek !== S.week) { void refresh(); return; }
  if(edit.open && !S.done && !cur() && S.tab!=='add') dock();
  drawCal(); drawPanel();
  if(edit.open) $('#edit-title').textContent=S.done?'操作結果':S.tab==='add'?'新增預約':'預約詳情';
  if (k) root.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll:true });
}


const slotErr = ['這個時段剛剛被預約', '請在時間表選擇另一個時段。'];
const otherErr = ['未能確認結果', '請重新整理並核對預約，切勿重複提交。'];
const notifyRow = on => ['站內通知', on ? '已發送' : '<span class="dash">沒有發送</span>'];

async function run(fn, onErr){
  S.busy = true; S.error = null; draw();
  try { await fn(); }
  catch(e) {
    S.error=errors[e.code] || otherErr;
    if(!errors[e.code] && S.tab==='add') S.add.start=null;
    if(onErr) onErr();
    if(!errors[e.code] || e.code==='STALE') {S.sel=null; S.to=null;}
  }
  S.busy=false;
  if (signal.aborted) return;
  await refresh();
  if (S.done && ready) showPanel();
}
function doMove(){
  const b = cur(), from = { ...b }, to = { ...S.to }, msg = S.msg ?? moveMsg(b), notify = S.notify && !!b.code;
  run(async () => {
    const result=await save('move',b,{...to,notify,message:msg});
    S.done = { title:'已更改預約', who:who(b), msg:b.code && msg, preview:webPreview(from, { ...to, len:b.len }).replace('會顯示', '現在顯示'),
      rows:[['新時段', `${dLabel(to.date)} ${ROOMS[to.room].name}<br>${span(to.start, b.len)}`], ['原時段', `${dLabel(from.date)} ${ROOMS[from.room].name}<br>${span(from.start, b.len)}`], ['預約紀錄', '已更新'], ...(b.manual ? [] : [['已付金額及' + CREDIT, '不變']]), ...(result.email===null?[]:[['確認電郵', result.email?'已提交發送':'未能確認發送，請跟進']]), ...(b.code ? [notifyRow(result.notified)] : [])] };
    goDate(to.date);
  }, () => S.to = null);
}
function askCancel(){
  const b = cur(), D = $('#dlg');
  D.innerHTML = `<h2 id="dlgTitle">取消這個預約？</h2><p class="bk-note">${b.manual ? '取消後不能還原。' : '將以 Credit 退回會員帳戶，確認後不能還原。'}</p>
    <dl class="bk-rows">${row('預約', `${dLabel(b.date)} ${ROOMS[b.room].name}<br>${span(b.start, b.len)}`)}${row(b.code ? '會員' : '客人', esc(who(b)))}${b.manual ? '' : row('退回 Credit', hk(b.paid+b.used), 'big') + row('收回積分', '−'+b.earned)}</dl>
    <div class="act"><button type="button" class="bk-btn line" data-act="closeDlg">返回</button><button type="button" class="bk-btn red" data-act="doCancel">${b.manual ? '確認取消' : '確認取消並退回 Credit'}</button></div>`;
  D.showModal();
}
function doCancel(){
  $('#dlg').close();
  const b = { ...cur() }, msg = S.msg ?? cancelMsg(b), notify = S.notify && !!b.code, reason = S.reason;
  run(async () => {
    const result=await save('cancel', b, {reason,notify,message:msg});
    S.done = { title:'已取消預約', who:who(b), msg:b.code && msg, preview:webPreview(b, null).replace('會顯示', '現在顯示'),
      rows:[['已取消', `${dLabel(b.date)} ${ROOMS[b.room].name}<br>${span(b.start, b.len)}`], ['預約紀錄', '已更新'], ...(b.manual ? [] : [['退回 Credit',hk(result.credit)],['收回積分','−'+result.earned],...(result.balance==null?[]:[['最新 Credit 結餘',hk(result.balance)]])]), ...(b.code ? [notifyRow(result.notified)] : [])] };
    S.sel = null; S.to = null; goDate(b.date < now().date ? now().date : b.date);
  });
}
function doAdd(){
  const A = S.add, code = A.code.trim().toUpperCase();
  A.bad = A.type === 'member' && (!selectedMember || !code || selectedMember.memberCode.toUpperCase()!==code);
  if (A.bad){ resetLookup(); draw(); $('#aCode').focus(); return; }
  const b = { date:S.date, room:A.room, start:A.start, len:A.len,  ...(A.type === 'member' ? { code } : { guest:A.guest.trim() }) };
  run(async () => {
    await save('add',null,{code:'',guest:'',...b,member:A.type==='member'});
    S.done = { title:'已新增預約', who:who({...b,name:selectedMember?.displayName}), msg:null, preview:webPreview(null, b).replace('會顯示', '現在顯示'),
      rows:[['時段', `${dLabel(b.date)} ${ROOMS[b.room].name}<br>${span(b.start, b.len)}`], ['預約紀錄', '已新增'], ['收款', '沒有']] };
    resetLookup();
    S.add = { room:A.room, start:null, len:1, type:'member', code:'', guest:'', bad:false };
  }, () => A.start = null);
}
async function copy(text, btn){
  let ok = true;
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); }
  const old = btn.textContent; btn.textContent = ok ? '已複製' : '未能複製，請手動選取'; setTimeout(() => btn.isConnected && (btn.textContent = old), 1600);
}

listen('click', e => {
  const t = e.target.closest('[data-tab],[data-day],[data-seg],[data-act]');
  if (!t || t.disabled || S.busy || !ready) return;
  const D = t.dataset;
  if (D.tab){ setTab(D.tab); draw(); if(D.tab==='add') showPanel(); return; }
  if (D.day){ S.done && (S.done = null, S.sel = null, S.to = null); goDate(D.day); return draw(); }
  if (D.seg){
    S.error = null;
    if (D.seg === 'action' && D.v==='move' && !S.to && edit.open){S.action='move';S.msg=null;dock();draw();$('#cal').scrollIntoView({block:'nearest'});return;}
    if (D.seg === 'action'){ S.action = D.v; S.msg = null; if (D.v === 'cancel') S.reason = S.to && toDiff() ? 'rebook' : 'ask'; }
    else { if(D.seg==='type' && S.add.type!==D.v)resetLookup(); S.add[D.seg] = D.seg === 'type' ? D.v : +D.v; S.add.bad = false; }
    return draw();
  }
  switch (D.act){
    case 'member': {
      const match=memberOptions[Number(D.index)];
      if(!match || S.tab!=='add' || S.add.type!=='member')return;
      resetLookup();selectedMember=match;S.add.code=match.memberCode;S.error=null;
      drawPanel();$('[data-act="changeMember"]').focus({preventScroll:true});return;
    }
    case 'changeMember': resetLookup();S.error=null;drawPanel();$('#aCode').focus();return;
    case 'all': showAll=!showAll; return drawPanel();
    case 'choose': dock(); $('#cal').scrollIntoView({block:'nearest'}); return;
    case 'dismiss': return dismiss();
    case 'prev': goDate(addDays(S.date, -1)); break;
    case 'next': goDate(addDays(S.date, 1)); break;
    case 'today': goDate(now().date); break;
    case 'pick':
      select(D.id);
      if(S.week!==loadedWeek) { refresh().then(()=>{if(S.sel===D.id)showPanel();}); return; }
      draw(); return showPanel();
    case 'clear': Object.assign(S, { sel:null, to:null, error:null }); break;
    case 'to': S.to = { date:S.date, room:+D.room, start:+D.h }; S.msg = null; S.error = null; draw(); return showPanel();
    case 'add': if (S.tab !== 'add') setTab('add'); S.done = null; S.error = null; Object.assign(S.add, { room:+D.room, start:+D.h }); draw(); return showPanel();
    case 'toCancel': S.action = 'cancel'; S.reason = 'rebook'; S.msg = null; break;
    case 'doMove': return doMove();
    case 'askCancel': return askCancel();
    case 'closeDlg': return $('#dlg').close();
    case 'doCancel': return doCancel();
    case 'doAdd': return doAdd();
    case 'copy': return copy($('#msg').value, t);
    case 'copyDone': return copy(S.done.msg, t);
    case 'finish': dock(); setTab('change'); break;
    default: return;
  }
  draw();
});
listen('compositionend',e=>{if(e.target.id==='aCode'&&!S.busy)searchMembers(e.target);});
listen('input', e => {
  const t = e.target;
  if (S.busy) return; if (t.id === 'find'){ S.query = t.value; $('#list').innerHTML = listHTML(); }
  
  if (t.id === 'msg') S.msg = t.value;
  if (t.id === 'aCode' && !e.isComposing) searchMembers(t);
  if (t.id === 'aGuest') S.add.guest = t.value;
});
listen('change', e => {
  const t = e.target;
  if (t.id === 'tests'){showTests=t.checked;drawCal();return;}
  if (t.id === 'notify') S.notify = t.checked;
  if (t.id === 'reason'){ S.reason = t.value; S.msg = null; draw(); }
  if (t.id === 'aDate' && /^\d{4}-\d{2}-\d{2}$/.test(t.value) && t.value >= now().date){ goDate(t.value); draw(); }
  if (t.id === 'aStart'){ S.add.start = t.value === '' ? null : +t.value; draw(); }
});
listen('keydown', e => { if (e.key === 'Escape' && !edit.open && !$('#dlg').open && S.sel && !S.busy){ Object.assign(S, { sel:null, to:null, error:null }); draw(); } });
const errors={
  SLOT_TAKEN:slotErr, STALE:['原預約已更改','請重新選擇預約。'], PRICE_CHANGED:['時段收費已變更','請重新核對差額。'],
  INVALID_SLOT:['時段無效','請選擇尚未開始的完整時段。'], MEMBER:['無法核對會員','請檢查會員碼及帳戶狀態。'],
  CHECK_PAYMENT:['需核對付款','請先查核原訂單及 Credit 紀錄。'],CHECK_SLOT:['原時段紀錄不符','請先核對時段及預約資料。'],
  MESSAGE:['通知內容不正確','請輸入 1 至 1500 個字。']
};
async function save(action,b,fields){
  if(!ready || signal.aborted) throw Error();
  generation++;
  panel.inert=true; $('.bk-grid').inert=true;
  const original=b?{id:b.id,revision:b.revision,oldDate:b.date,oldStart:b.start,oldRoom:b.room,len:b.len,paid:b.paid,used:b.used}:{};
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...original,...fields})});
  const data=await res.json();
  if(!res.ok || !data.id) throw Object.assign(Error(),{code:data.error});
  return data;
}
async function refresh(){
  if(signal.aborted || S.busy || $('#dlg').open) return;
  const tick=++generation,week=S.week;
  if(week!==loadedWeek) { ready=false; panel.inert=true; $('.bk-grid').inert=true; }
  $('#sync').textContent='更新中…';
  try{
    const res=await fetch(endpoint+'?week='+encodeURIComponent(week),{cache:'no-store'});
    if(!res.ok) throw Error();
    const data=await res.json();
    if(signal.aborted || generation!==tick || S.busy || $('#dlg').open)return;
    const selected=cur();
    const current=selected && data.rows.find(x=>x.id===selected.id);
    if(selected && !S.done && (!current || current.revision!==selected.revision || current.date!==selected.date || current.start!==selected.start || current.room!==selected.room || current.paid!==selected.paid || current.used!==selected.used || current.len!==selected.len)){
      Object.assign(S,{sel:null,to:null,error:errors.STALE});
    }
    tests=data.tests||[]; store=data.rows; blocks=data.blocks;
    rates=data.periods.map(p=>({days:p.days,name:({morning:'上午',afternoon:'下午',evening:'黃金',latenight:'深夜'})[p.id]||'時段',
      from:Number(p.start.slice(0,2)),to:Number(p.end.slice(0,2))||24,rate:Number(p.rate),linked:Number(p.comboRate??p.rate),min:p.comboMinHours??Infinity}));
    OPEN=Math.min(...rates.map(p=>p.from));CLOSE=Math.max(...rates.map(p=>p.to));
    if(!Number.isInteger(OPEN)||!Number.isInteger(CLOSE)) throw Error();
    if(!S.done && cur() && S.action==='move' && status(cur())!=='next') Object.assign(S,{sel:null,to:null,error:errors.STALE});
    if(!S.done && S.to && cur() && !isFree(S.to.room,S.to.date,S.to.start,cur().len,cur().id)) {S.to=null;S.error=slotErr;}
    loadedWeek=week;ready=true;
    $('#warning').textContent='';
    $('#sync').textContent='更新於 '+new Date().toLocaleTimeString('zh-HK',{timeZone:'Asia/Hong_Kong',hour12:false})+' ↻';
    panel.inert=false; $('.bk-grid').inert=false;
    const focused=root.activeElement, range=focused?.matches('textarea,input[type=search],input:not([type])')?[focused.selectionStart,focused.selectionEnd]:null;
    const scroll=$('.bk-scroll')?.scrollTop;
    draw();
    if(range)root.activeElement?.setSelectionRange?.(...range);
    if(scroll && $('.bk-scroll'))$('.bk-scroll').scrollTop=scroll;
  }catch{
    if(signal.aborted || generation!==tick)return;
    ready=false;dock();$('.bk-grid').inert=true;
    if(S.done)drawPanel();
    $('#warning').textContent='未能載入最新預約，操作已暫停。請檢查登入狀態並重新整理。';
    $('#sync').textContent='重新整理';
  }
}
$('#sync').onclick=()=>refresh();
S.date=S.week=now().date;
let small=narrow();
const resize=new ResizeObserver(()=>{
  if(small!==narrow()){small=narrow(); if(ready) drawCal();}
});
resize.observe(host);
const page=document.documentElement;
const theme=()=>{host.dataset.theme=(page.dataset.theme==='dark'||page.classList.contains('dark')||page.dataset.adminTheme==='dark')?'dark':'light';};
theme();
const observer=new MutationObserver(theme);
observer.observe(page,{attributes:true,attributeFilter:['class','data-theme','data-admin-theme']});
const timer=setInterval(()=>{if(!document.hidden)void refresh();},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();},{signal});
signal.addEventListener('abort',()=>{resize.disconnect();observer.disconnect();clearInterval(timer);},{once:true});
void refresh();
}
