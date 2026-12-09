/* SPACE8 interactive kit core */
(function(){
var NS='http://www.w3.org/2000/svg';
var IX=window.IX={W:{},reg:function(n,f){IX.W[n]=f},uid:0};
function S(tag,at,par,txt){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e}
function H(tag,at,par,html){var e=document.createElement(tag);if(at)for(var k in at){if(k==='class')e.className=at[k];else e.setAttribute(k,at[k])}if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e}
IX.S=S;IX.H=H;
var LI={hk:0,en:1,cn:2};
IX.lang=function(el){var p=el.closest('[data-pane]');return p?p.getAttribute('data-pane'):'hk'};
IX.mk=function(host){var lg=IX.lang(host),i=LI[lg]||0;return {lg:lg,t:function(hk,en,cn){var a=[hk,en,cn==null?hk:cn];return a[i]},n:++IX.uid}};
/* svg coordinate helper */
IX.pt=function(svg,ev){var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;var m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}};
IX.drag=function(svg,el,move,end){
  el.classList.add('drag');el.setAttribute('tabindex','0');
  var on=false;
  el.addEventListener('pointerdown',function(e){on=true;try{el.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
  el.addEventListener('pointermove',function(e){if(!on)return;var p=IX.pt(svg,e);move(p.x,p.y)});
  var up=function(e){if(!on)return;on=false;try{el.releasePointerCapture(e.pointerId)}catch(x){}if(end)end()};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('keydown',function(e){var d={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(d){e.preventDefault();move(null,null,d[0],d[1])}});
};
IX.clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
/* box scaffold: title chip + svg + controls + readout */
IX.box=function(host,o){
  host.innerHTML='';
  var T=o.title?H('div',{class:'ixt'},host,'<i>'+(o.tag||'INTERACTIVE')+'</i><span>'+o.title+'</span>'):null;
  var svg=o.vb?S('svg',{viewBox:o.vb,class:'ix-svg',role:'img','aria-label':o.label||o.title||''},host):null;
  var ctr=H('div',{class:'ixc'},host);
  var out=H('div',{class:'ixr','aria-live':'polite'},host);
  if(o.noctl)ctr.style.display='none';
  return {svg:svg,ctr:ctr,out:out,title:T};
};
IX.btn=function(par,txt,fn,pressed){var b=H('button',{type:'button'},par,txt);if(pressed!=null)b.setAttribute('aria-pressed',pressed?'true':'false');b.addEventListener('click',fn);return b};
IX.range=function(par,label,min,max,val,step,fn,fmt){
  var l=H('label',null,par,'<span>'+label+'</span>');var r=H('input',{type:'range',min:min,max:max,step:step||1,value:val},l);var o=H('output',null,l,fmt?fmt(val):val);
  r.addEventListener('input',function(){var v=+r.value;o.textContent=fmt?fmt(v):v;fn(v)});return r};
/* pool helpers */
var COL={1:'#F4C20D',2:'#1F5FBF',3:'#D7332B',4:'#6B2FA0',5:'#F08A1C',6:'#1E8E4E',7:'#8B2A2A',8:'#141414'};
IX.ballColor=function(n){return COL[n>8?n-8:n]};
IX.table=function(svg,o){
  o=o||{};var g=S('g',null,svg);
  S('rect',{x:0,y:0,width:400,height:220,rx:14,fill:'#7B5230'},g);
  S('rect',{x:10,y:10,width:380,height:200,rx:8,fill:'#5B3A1F'},g);
  S('rect',{x:14,y:14,width:372,height:192,rx:4,fill:o.cloth||'#2E8B57'},g);
  [[14,14],[386,14],[14,206],[386,206],[200,12],[200,208]].forEach(function(p){S('circle',{cx:p[0],cy:p[1],r:9.5,fill:'#0c0f0d'},g)});
  if(o.dia!==false){[1,2,3].forEach(function(i){[[14+i*93,6],[14+i*93,214]].forEach(function(p){S('circle',{cx:p[0],cy:p[1],r:1.8,fill:'#E9D8B5'},g)});});[1,2].forEach(function(i){[[6,14+i*64],[394,14+i*64]].forEach(function(p){S('circle',{cx:p[0],cy:p[1],r:1.8,fill:'#E9D8B5'},g)})})}
  return g;
};
IX.POCK=[[14,14],[200,12],[386,14],[14,206],[200,208],[386,206]];
IX.ball=function(par,x,y,n,o){
  o=o||{};var r=o.r||7;var g=S('g',{transform:'translate('+x+','+y+')'},par);
  if(n==='cue'||n===0){S('circle',{r:r,fill:'#fff',stroke:'#cfd6cf','stroke-width':.8},g);return g}
  var c=IX.ballColor(n);
  if(n>8){S('circle',{r:r,fill:'#fff',stroke:'#cfd6cf','stroke-width':.8},g);var cp='ixc'+(++IX.uid);var cl=S('clipPath',{id:cp},g);S('circle',{r:r},cl);S('rect',{x:-r,y:-r*.55,width:2*r,height:r*1.1,fill:c,'clip-path':'url(#'+cp+')'},g)}
  else S('circle',{r:r,fill:c},g);
  if(o.num!==false){S('circle',{r:r*.46,fill:'#fff'},g);S('text',{y:r*.19,'text-anchor':'middle','font-size':r*.62,'font-weight':700,fill:'#111'},g,n)}
  return g;
};
IX.arrow=function(par,x1,y1,x2,y2,col,dash,w){
  var g=S('g',null,par);var a=Math.atan2(y2-y1,x2-x1),L=7;
  S('line',{x1:x1,y1:y1,x2:x2-Math.cos(a)*3,y2:y2-Math.sin(a)*3,stroke:col||'#fff','stroke-width':w||2,'stroke-dasharray':dash||'','stroke-linecap':'round'},g);
  S('path',{d:'M'+x2+','+y2+'L'+(x2-L*Math.cos(a-.45))+','+(y2-L*Math.sin(a-.45))+'L'+(x2-L*Math.cos(a+.45))+','+(y2-L*Math.sin(a+.45))+'Z',fill:col||'#fff'},g);
  return g;
};
IX.go=function(){
  var els=document.querySelectorAll('.ix[data-w]');
  for(var i=0;i<els.length;i++){var el=els[i];if(el.getAttribute('data-r'))continue;var f=IX.W[el.getAttribute('data-w')];if(!f)continue;el.setAttribute('data-r','1');try{f(el,IX.mk(el),JSON.parse(el.getAttribute('data-o')||'{}'))}catch(e){if(window.console)console.error('ix',el.getAttribute('data-w'),e)}}
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',IX.go);else IX.go();
})();

(function(){var S=IX.S,H=IX.H,box=IX.box,btn=IX.btn,range=IX.range,clamp=IX.clamp;
IX.reg('tour',function(host,m,o){
var t=m.t;
var SC={
dash:{n:t("主畫面","Home screen","主画面"),p:[
 [905,150,t("今日勝場：這位會員今天累積贏了多少局。","Today's wins: how many racks this member has won today.","今日胜场：这位会员今天累积赢了多少局。")],
 [200,268,t("球員名單：今日報到的球員，右邊是各人今日勝場，標籤顯示所在房間。","Players list: everyone checked in today, with today's wins on the right and a tag for their room.","球员名单：今日报到的球员，右边是各人今日胜场，标签显示所在房间。")],
 [360,268,t("新增球員：會員掃碼加入，朋友也可以用訪客身份加入。","Add player: members scan in, friends can join as guests.","新增球员：会员扫码加入，朋友也可以用访客身份加入。")],
 [790,268,t("今日戰績：每場比賽的賽制、房間、比數和勝方都會記下來。","Today's record: game type, room, score and winner of every match.","今日战绩：每场比赛的赛制、房间、比数和胜方都会记下来。")],
 [420,768,t("開始比賽：揀好賽制和球員就可以開打。","Start match: pick the format and players, then play.","开始比赛：拣好赛制和球员就可以开打。")],
 [967,72,t("房間連線：兩間房連線時，分數會同步。","Linked: when the two rooms are linked, scores stay in sync.","房间连线：两间房连线时，分数会同步。")]]},
idle:{n:t("待機畫面","Idle screen","待机画面"),p:[
 [600,225,t("待機時顯示時間。","The idle screen shows the time.","待机时显示时间。")],
 [930,745,t("會員報到：用手機裏的會員 QR Code 掃碼，登記為今日的球員。","Member check-in: scan the member QR code on your phone to join as today's player.","会员报到：用手机里的会员 QR Code 扫码，登记为今日的球员。")],
 [1100,27,t("語言切換。","Language switch.","语言切换。")]]},
new8:{n:t("新比賽","New match","新比赛"),p:[
 [905,193,t("兩房連線時：另一間房未在比賽的球員，可以過來一起打。","With linked rooms: players in the other room who are not playing can move over.","两房连线时：另一间房未在比赛的球员，可以过来一起打。")],
 [905,290,t("① 選遊戲：八球、九球（局數制）或九球追分。","① Game: 8-ball, 9-ball racks, or 9-ball race (points).","① 选游戏：八球、九球（局数制）或九球追分。")],
 [905,435,t("② 選賽制：1 對 1、團隊，或輪流賽。","② Format: 1 vs 1, team, or rotation.","② 选赛制：1 对 1、团队，或轮流赛。")],
 [905,545,t("③ 選球員：分紅、藍兩方。","③ Players: assign the red and blue sides.","③ 选球员：分红、蓝两方。")],
 [905,680,t("全部揀好，按 START 開始。","When everything is set, tap START.","全部拣好，按 START 开始。")]]},
sb8:{n:t("八球比分","8-ball scoreboard","八球比分"),p:[
 [310,43,t("賽制：八球，搶 5 局。","Format: 8-ball, race to 5 racks.","赛制：八球，抢 5 局。")],
 [520,130,t("比分：已贏的局數。上面是這位球員今日勝場。","Score: racks won so far. Above it, the player's wins today.","比分：已赢的局数。上面是这位球员今日胜场。")],
 [470,515,t("有人贏了一局，就按自己這邊的 WIN。","When someone wins a rack, tap WIN on their side.","有人赢了一局，就按自己这边的 WIN。")],
 [60,615,t("按錯了？UNDO LAST 可以撤銷上一步。","Tapped wrong? UNDO LAST reverses the last step.","按错了？UNDO LAST 可以撤销上一步。")],
 [715,655,t("逐局記錄：誰贏了哪一局。","Match log: who won which rack.","逐局记录：谁赢了哪一局。")],
 [1150,640,t("今日每位球員的勝（綠）敗（紅）長條。","Today's wins (green) and losses (red) per player.","今日每位球员的胜（绿）败（红）长条。")],
 [905,45,t("完場後按 END 結束比賽。","Tap END when the match is over.","完场后按 END 结束比赛。")]]},
sb9r:{n:t("九球追分","9-ball points race","九球追分"),p:[
 [330,43,t("九球追分，先到 10 分。","9-ball points race, first to 10.","九球追分，先到 10 分。")],
 [520,130,t("分數（POINTS）和局數（RACKS）。","Points and racks.","分数（POINTS）和局数（RACKS）。")],
 [600,445,t("按贏法記分：大金 +10、小金 +7、普勝 +4。","Score by how the rack was won: Big Gold +10, Small Gold +7, Normal Win +4.","按赢法记分：大金 +10、小金 +7、普胜 +4。")],
 [405,516,t("犯規按 FOUL，記錄會顯示在下方。","Tap FOUL for a foul; it shows in the log below.","犯规按 FOUL，记录会显示在下方。")],
 [715,670,t("逐項記錄，包括犯規。","A running log, fouls included.","逐项记录，包括犯规。")]]},
team:{n:t("團隊賽","Team match","团队赛"),p:[
 [410,43,t("賽制：八球，團隊，搶 5 局。","Format: 8-ball, team, race to 5.","赛制：八球，团队，抢 5 局。")],
 [520,130,t("兩人一隊，隊名會顯示兩位隊員。","Two per team; both names show on the card.","两人一队，队名会显示两位队员。")],
 [385,316,t("連勝提示。","A winning-streak badge.","连胜提示。")],
 [490,497,t("贏了一局，按 WIN。","Tap WIN when the team takes a rack.","赢了一局，按 WIN。")],
 [1150,640,t("今日每位球員的勝敗。","Today's wins and losses per player.","今日每位球员的胜败。")]]},
win:{n:t("贏家畫面","Winner screen","赢家画面"),p:[
 [740,250,t("完場後顯示贏家。","The winner is shown at full time.","完场后显示赢家。")],
 [730,455,t("最終比數。","The final score.","最终比数。")],
 [700,579,t("連勝等提示會顯示在這裏。","Streak badges show here.","连胜等提示会显示在这里。")],
 [890,703,t("NEXT MATCH：直接開下一場。","NEXT MATCH starts the next game.","NEXT MATCH：直接开下一场。")]]},
rot:{n:t("輪流賽結果","Rotation results","轮流赛结果"),p:[
 [1040,168,t("RUNDOWN 看對陣，RESULTS 看結果。","RUNDOWN shows pairings, RESULTS shows the table.","RUNDOWN 看对阵，RESULTS 看结果。")],
 [1040,300,t("MVP：輪流賽結束後自動選出。","MVP: picked automatically when the rotation ends.","MVP：轮流赛结束后自动选出。")],
 [1040,545,t("排名：每人的勝（W）和負（L）。","Ranking: each player's wins (W) and losses (L).","排名：每人的胜（W）和负（L）。")]]},
link:{n:t("輪流賽進行中","Rotation in progress","轮流赛进行中"),p:[
 [1170,330,t("輪流賽（贏家留下）進行中，可以查看輪次。","A rotation (winner stays) is running; open it to see the rounds.","轮流赛（赢家留下）进行中，可以查看轮次。")],
 [1170,700,t("每位球員在這次輪流賽的勝場。","Each player's wins in this rotation.","每位球员在这次轮流赛的胜场。")],
 [70,768,t("NEXT：自動排出下一場。","NEXT: the next pairing is set for you.","NEXT：自动排出下一场。")],
 [877,800,t("RUNDOWN：查看對陣表。","RUNDOWN: the pairing list.","RUNDOWN：查看对阵表。")],
 [1075,800,t("結束輪流賽。","End the rotation.","结束轮流赛。")]]},
rr:{n:t("循環賽兩房","Round robin, two tables","循环赛两房"),p:[
 [1040,125,t("循環賽：4 位球員，每人都和其他人打一次。","Round robin with 4 players: everyone plays everyone once.","循环赛：4 位球员，每人都和其他人打一次。")],
 [1040,325,t("兩間房同時開打，各有一場。","Both rooms play at the same time, one match each.","两间房同时开打，各有一场。")],
 [1040,540,t("待打的對陣會依次排好。","Pairings still to play are queued.","待打的对阵会依次排好。")],
 [1040,742,t("START ROTATION 開始。","START ROTATION to begin.","START ROTATION 开始。")]]}
};
var keys=o.s||['dash'];var cur=0,pin=0,uid=m.n;
host.innerHTML='';
H('div',{class:'ixt'},host,'<i>'+t("真實畫面","REAL SCREEN","真实画面")+'</i><span>'+(o.title||t('<span class="spf">Space Pilot</span> 實際畫面','<span class="spf">Space Pilot</span>, real screens'))+'</span>');
var tabs=H('div',{class:'ixtabs',role:'tablist'},host);
var frame=H('div',{class:'ipad'},host);var shot=H('div',{class:'shot',role:'img'},frame);
var svg=S('svg',{viewBox:'0 0 1200 827'},shot);
var out=H('div',{class:'ixr','aria-live':'polite'},host);
H('div',{class:'ixr',style:'background:none;border:0;padding:0 4px;min-height:0;font-size:13px;color:#66706B'},host,t("示範畫面（英文介面，名字為虛構示範）。按畫面上的數字看說明。","Demo screens (English interface, fictional names). Tap the numbers on the screen for notes.","示范画面（英文界面，名字为虚构示范）。按画面上的数字看说明。"));
function draw(){
  var k=keys[cur],s=SC[k];shot.className='shot shot-'+k;shot.setAttribute('aria-label',s.n);
  svg.innerHTML='';
  s.p.forEach(function(p,i){
    var g=S('g',{class:'pin'+(i===pin?' on':''),tabindex:0,role:'button','aria-label':(i+1)+'. '+p[2],transform:'translate('+p[0]+','+p[1]+')'},svg);
    S('circle',{class:'p',r:16},g);S('circle',{class:'d',r:16},g);S('text',null,g,i+1);
    var go=function(){pin=i;show()};g.addEventListener('click',go);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  });
  show();
}
function show(){var s=SC[keys[cur]];if(pin>=s.p.length)pin=0;var pins=svg.querySelectorAll('.pin');for(var i=0;i<pins.length;i++)pins[i].setAttribute('class','pin'+(i===pin?' on':''));out.innerHTML='<b>'+(pin+1)+'.</b> '+s.p[pin][2]}
keys.forEach(function(k,i){var b=H('button',{type:'button',role:'tab','aria-selected':i===0?'true':'false'},tabs,SC[k].n);b.addEventListener('click',function(){cur=i;pin=0;var bs=tabs.children;for(var j=0;j<bs.length;j++)bs[j].setAttribute('aria-selected',j===i?'true':'false');draw()})});
draw();
});

/* ---------- aim (ghost ball) ---------- */
IX.reg('aim',function(host,m,o){
var t=m.t,r=7;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("拖動母球和目標球，看假想球怎樣找出瞄準點","Drag the cue ball and target ball to see the ghost-ball aim point","拖动母球和目标球，看假想球怎样找出瞄准点"),label:t("假想球瞄準示意圖","Ghost ball aiming diagram","假想球瞄准示意图")});
var svg=b.svg;IX.table(svg);
var C={x:90,y:150},T={x:230,y:110},P=2;
var g=S('g',null,svg),pk=S('g',null,svg),lay=S('g',null,svg);
IX.POCK.forEach(function(p,i){var c=S('circle',{cx:p[0],cy:p[1],r:13,fill:'rgba(255,255,255,0)',stroke:'rgba(255,255,255,0)','stroke-width':2.5,class:'clk',tabindex:0,role:'button','aria-label':t("選擇袋口 ","Choose pocket ","选择袋口 ")+(i+1)},pk);
 c.addEventListener('click',function(){P=i;draw()});c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();P=i;draw()}});pk.appendChild(c)});
var hC=S('g',null,svg),hT=S('g',null,svg);
IX.ball(hC,0,0,'cue');IX.ball(hT,0,0,3);
S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hC);S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hT);
function mv(o,pt,s){return function(x,y,dx,dy){if(x==null){pt.x+=dx;pt.y+=dy}else{pt.x=x;pt.y=y}pt.x=clamp(pt.x,24,376);pt.y=clamp(pt.y,24,196);draw()}}
IX.drag(svg,hC,mv(hC,C));IX.drag(svg,hT,mv(hT,T));
function draw(){
 lay.innerHTML='';var Pp=IX.POCK[P];
 var dx=Pp[0]-T.x,dy=Pp[1]-T.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 var G={x:T.x-ux*2*r,y:T.y-uy*2*r};
 var ax=G.x-C.x,ay=G.y-C.y,al=Math.hypot(ax,ay)||1;
 var cs=(ax*ux+ay*uy)/al;var ang=Math.round(Math.acos(clamp(cs,-1,1))*180/Math.PI);
 IX.arrow(lay,T.x,T.y,Pp[0]+(C.x<0?0:0),Pp[1],'#FACC15','5 4',2);
 S('line',{x1:C.x,y1:C.y,x2:G.x,y2:G.y,stroke:'#fff','stroke-width':2,'stroke-dasharray':'6 4'},lay);
 S('circle',{cx:G.x,cy:G.y,r:r,fill:'rgba(255,255,255,.25)',stroke:'#fff','stroke-width':1.6,'stroke-dasharray':'3 2'},lay);
 S('circle',{cx:G.x+ux*r,cy:G.y+uy*r,r:2.6,fill:'#FACC15'},lay);
 S('text',{x:G.x,y:G.y-12,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#fff'},lay,t("假想球","Ghost ball","假想球"));
 S('text',{x:Math.min(360,Math.max(40,T.x+ (T.x<200?24:-24))),y:T.y+(T.y<110?22:-14),'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#FACC15'},lay,ang+'°');
 pk.childNodes.forEach(function(c,i){c.setAttribute('stroke',i===P?'#FACC15':'rgba(255,255,255,0)')});
 hC.setAttribute('transform','translate('+C.x+','+C.y+')');hT.setAttribute('transform','translate('+T.x+','+T.y+')');
 var msg=ang<8?t("接近直球，最容易入。","Almost a straight shot: the easiest.","接近直球，最容易入。"):ang<35?t("小角度，瞄準假想球就可以。","A small cut: aim at the ghost ball.","小角度，瞄准假想球就可以。"):ang<60?t("中等角度，要撞得更薄一點。","A medium cut: contact must be thinner.","中等角度，要撞得更薄一点。"):ang<80?t("薄球，難度高，力度也要控制好。","A thin cut: hard, and pace matters.","薄球，难度高，力度也要控制好。"):t("幾乎擦邊，換一個袋口或角度會更實際。","Nearly a graze: try another pocket or angle.","几乎擦边，换一个袋口或角度会更实际。");
 b.out.innerHTML=t("<b>切球角度 ","<b>Cut angle ","<b>切球角度 ")+ang+'°</b> · '+msg+'<br>'+t("點擊袋口可以改變目標袋。假想球是母球撞上目標球的位置，它剛好在目標球和袋口連線的延長線上。","Tap a pocket to change it. The ghost ball is where the cue ball sits at contact, on the line from the pocket through the target ball.","点击袋口可以改变目标袋。假想球是母球撞上目标球的位置，它刚好在目标球和袋口连线的延长线上。");
}
draw();
});

/* ---------- deflect (90 / 30 rule) ---------- */
IX.reg('deflect',function(host,m,o){
var t=m.t,r=7;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("母球撞球後會走哪條線？","Where does the cue ball go after contact?","母球台球后会走哪条线？"),label:t("90度和30度法則示意圖","90-degree and 30-degree rule diagram","90度和30度法则示意图")});
var svg=b.svg;IX.table(svg);
var C={x:100,y:160},T={x:220,y:110},P=2,mode='stun';
var lay=S('g',null,svg),hC=S('g',null,svg),hT=S('g',null,svg);
IX.ball(hC,0,0,'cue');IX.ball(hT,0,0,5);S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hC);S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hT);
function mv(pt){return function(x,y,dx,dy){if(x==null){pt.x+=dx;pt.y+=dy}else{pt.x=x;pt.y=y}pt.x=clamp(pt.x,24,376);pt.y=clamp(pt.y,24,196);draw()}}
IX.drag(svg,hC,mv(C));IX.drag(svg,hT,mv(T));
var bs=[];['stun','roll'].forEach(function(k){bs.push(btn(b.ctr,k==='stun'?t("定桿（90 度法則）","Stun (90° rule)","定杆（90 度法则）"):t("滾動（30 度法則）","Rolling (30° rule)","滚动（30 度法则）"),function(){mode=k;draw()},k===mode))});
[0,2,5].forEach(function(i,j){btn(b.ctr,[t("袋口：左上","Pocket: top-left","袋口：左上"),t("袋口：右上","Pocket: top-right","袋口：右上"),t("袋口：右下","Pocket: bottom-right","袋口：右下")][j],function(){P=i;draw()})});
function ray(x,y,dx,dy){var tmax=1e9;if(dx>0)tmax=Math.min(tmax,(380-x)/dx);if(dx<0)tmax=Math.min(tmax,(20-x)/dx);if(dy>0)tmax=Math.min(tmax,(200-y)/dy);if(dy<0)tmax=Math.min(tmax,(20-y)/dy);return tmax}
function draw(){
 lay.innerHTML='';var Pp=IX.POCK[P];
 var dx=Pp[0]-T.x,dy=Pp[1]-T.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 var G={x:T.x-ux*2*r,y:T.y-uy*2*r};var ax=G.x-C.x,ay=G.y-C.y,al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
 var nx=-uy,ny=ux;var side=((C.x-G.x)*nx+(C.y-G.y)*ny)>=0?1:-1;var tx=nx*side,ty=ny*side;
 var dirx,diry;
 if(mode==='stun'){dirx=tx;diry=ty}else{var th=30*Math.PI/180*side*(ax*uy-ay*ux>=0?1:-1)*-1;
  // rotate aim vector toward tangent side by 30deg
  var cr=ax*ty-ay*tx>=0?1:-1;var a=cr*30*Math.PI/180;dirx=ax*Math.cos(a)-ay*Math.sin(a);diry=ax*Math.sin(a)+ay*Math.cos(a)}
 S('line',{x1:C.x,y1:C.y,x2:G.x,y2:G.y,stroke:'#fff','stroke-width':1.8,'stroke-dasharray':'6 4'},lay);
 S('circle',{cx:G.x,cy:G.y,r:r,fill:'rgba(255,255,255,.2)',stroke:'#fff','stroke-width':1.4,'stroke-dasharray':'3 2'},lay);
 var tt=Math.min(ray(T.x,T.y,ux,uy),1e9);IX.arrow(lay,T.x,T.y,T.x+ux*Math.min(tt,90),T.y+uy*Math.min(tt,90),'#FACC15','',2.2);
 var ct=Math.min(ray(G.x,G.y,dirx,diry),mode==='stun'?70:90);IX.arrow(lay,G.x,G.y,G.x+dirx*ct,G.y+diry*ct,'#7DD3FC','',2.4);
 if(mode==='stun'){S('path',{d:'M'+(G.x+ux*14)+','+(G.y+uy*14)+'L'+(G.x+ux*14+tx*14)+','+(G.y+uy*14+ty*14)+'L'+(G.x+tx*14)+','+(G.y+ty*14),fill:'none',stroke:'#fff','stroke-width':1.2},lay);
  S('text',{x:G.x+(ux+tx)*24,y:G.y+(uy+ty)*24+3,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#fff'},lay,'90°')}
 else S('text',{x:G.x+(dirx*0.6+ax*0.6)*26,y:G.y+(diry*0.6+ay*0.6)*26+3,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#fff'},lay,'~30°');
 hC.setAttribute('transform','translate('+C.x+','+C.y+')');hT.setAttribute('transform','translate('+T.x+','+T.y+')');
 var bb=b.ctr.querySelectorAll('button');bb[0].setAttribute('aria-pressed',mode==='stun');bb[1].setAttribute('aria-pressed',mode==='roll');
 b.out.innerHTML=mode==='stun'?t("<b>定桿</b>：撞擊時母球在滑動，母球（藍箭咀）會沿切線，和目標球（黃箭咀）大約成 90 度分開。","<b>Stun</b>: with the cue ball sliding at contact, it leaves along the tangent line, about 90° from the target ball's path (yellow).","<b>定杆</b>：撞击时母球在滑动，母球（蓝箭咀）会沿切线，和目标球（黄箭咀）大约成 90 度分开。"):t("<b>滾動</b>：撞半個球（約 30 度切角）時，母球撞後大約偏離原來方向 30 度。這裏是示意，實際會受力度和距離影響。","<b>Rolling</b>: on a half-ball hit, the cue ball turns about 30° from its original line. This is a rule of thumb; speed and distance change it.","<b>滚动</b>：撞半个球（约 30 度切角）时，母球撞后大约偏离原来方向 30 度。这里是示意，实际会受力度和距离影响。");
}
draw();
});

/* ---------- rack ---------- */
IX.reg('rack',function(host,m,o){
var t=m.t,r=15;
var b=box(host,{vb:'0 0 460 250',tag:t("互動","INTERACTIVE","互动"),title:t("點兩顆球交換位置，看看球堆合不合規則","Tap two balls to swap them and check the rack","点两颗球交换位置，看看球堆合不合规则"),label:t("擺球檢查示意圖","Rack checker diagram","摆球检查示意图")});
var svg=b.svg;S('rect',{x:0,y:0,width:460,height:250,rx:14,fill:'#2E8B57'},svg);
var rows=[[1],[9,2],[10,8,3],[11,4,12,5],[6,13,7,14,15]];
var init=rows.map(function(r){return r.slice()});var arr=rows.map(function(r){return r.slice()});
S('path',{d:'M60,30 L60,220 L230,125 Z',fill:'none'},svg);
var gT=S('g',null,svg),sel=null;
function pos(ri,i){var x=70+ri*30*Math.sqrt(3)*1.0,y=125+(i-(arr[ri].length-1)/2)*31;return [x,y]}
function draw(){
 gT.innerHTML='';
 var pts=[];arr.forEach(function(rw,ri){rw.forEach(function(n,i){pts.push(pos(ri,i))})});
 // triangle frame
 S('path',{d:'M34,125 L34,125',stroke:'none'},gT);
 var fx0=pos(0,0)[0]-22,fx1=pos(4,0)[0]+22,top=pos(4,0)[1]-22,bot=pos(4,4)[1]+22;
 S('path',{d:'M'+fx0+',125 L'+fx1+','+top+' L'+fx1+','+bot+' Z',fill:'rgba(255,255,255,.08)',stroke:'#fff','stroke-width':2,'stroke-linejoin':'round'},gT);
 arr.forEach(function(rw,ri){rw.forEach(function(n,i){var p=pos(ri,i);var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':t("球 ","Ball ","球 ")+n},gT);IX.ball(g,p[0],p[1],n,{r:r});
  if(sel&&sel[0]===ri&&sel[1]===i)S('circle',{cx:p[0],cy:p[1],r:r+4,fill:'none',stroke:'#FACC15','stroke-width':3},g);
  var go=function(){if(!sel){sel=[ri,i]}else{var a=sel;sel=null;var x=arr[a[0]][a[1]];arr[a[0]][a[1]]=arr[ri][i];arr[ri][i]=x}draw()};
  g.addEventListener('click',go);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
 })});
 var typ=function(n){return n===8?'b':n<8?'s':'t'};
 var c8=arr[2][1]===8,ca=typ(arr[4][0]),cb=typ(arr[4][4]),corners=(ca==='s'&&cb==='t')||(ca==='t'&&cb==='s');
 // markers
 var p8=pos(2,1);S('circle',{cx:p8[0],cy:p8[1],r:r+4,fill:'none',stroke:c8?'#7CFC9A':'#FF6B6B','stroke-width':2.5,'stroke-dasharray':'4 3'},gT);
 [[4,0],[4,4]].forEach(function(q){var p=pos(q[0],q[1]);S('circle',{cx:p[0],cy:p[1],r:r+4,fill:'none',stroke:corners?'#7CFC9A':'#FF6B6B','stroke-width':2.5,'stroke-dasharray':'4 3'},gT)});
 var ok=c8&&corners;
 S('text',{x:340,y:70,'font-size':14,'font-weight':700,fill:'#fff'},gT,t("檢查","Checklist","检查"));
 S('text',{x:340,y:104,'font-size':13,fill:c8?'#C8FFD6':'#FFD0D0','font-weight':700},gT,(c8?'✔ ':'✘ ')+t("黑 8 在正中","Black 8 in the centre","黑 8 在正中"));
 S('text',{x:340,y:130,'font-size':13,fill:corners?'#C8FFD6':'#FFD0D0','font-weight':700},gT,(corners?'✔ ':'✘ ')+t("兩個底角","Back corners","两个底角"));
 S('text',{x:340,y:148,'font-size':12,fill:corners?'#C8FFD6':'#FFD0D0','font-weight':600},gT,t("一全色、一花色","one solid, one stripe","一全色、一花色"));
 S('text',{x:340,y:176,'font-size':15,'font-weight':900,fill:ok?'#7CFC9A':'#fff'},gT,ok?t("合規則","Rack is legal","合规则"):t("未合規則","Not yet legal","未合规则"));
 b.out.innerHTML=ok?t("<b>合規則。</b>除了黑 8 和兩個底角，其他球可以隨意交換。","<b>Legal.</b> Apart from the black 8 and the two back corners, the other balls can be swapped freely.","<b>合规则。</b>除了黑 8 和两个底角，其他球可以随意交换。"):t("<b>還有地方要調整：</b>黑 8 放在正中，最後一排兩個底角要一顆全色、一顆花色。","<b>Needs a fix:</b> black 8 in the centre; the two back-row corners must be one solid and one stripe.","<b>还有地方要调整：</b>黑 8 放在正中，最后一排两个底角要一颗全色、一颗花色。");
}
btn(b.ctr,t("重設","Reset","重设"),function(){arr=init.map(function(r){return r.slice()});sel=null;draw()});
btn(b.ctr,t("隨機打亂","Shuffle","随机打乱"),function(){var all=[].concat.apply([],arr);for(var i=all.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=all[i];all[i]=all[j];all[j]=x}var k=0;arr=arr.map(function(r){return r.map(function(){return all[k++]})});sel=null;draw()});
draw();
});

/* ---------- kick (mirror method) ---------- */
IX.reg('kick',function(host,m,o){
var t=m.t,r=7;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("鏡像法：把庫邊當成鏡子，找出解球瞄準點","Mirror method: treat the rail as a mirror to find the kick aim","镜像法：把库边当成镜子，找出解球瞄准点"),label:t("鏡像法解球示意圖","Mirror-method kick diagram","镜像法解球示意图")});
var svg=b.svg;IX.table(svg);
var C={x:70,y:150},T={x:250,y:70},rail='top',show=true;
var blk=[[150,112],[168,100],[186,88]];
var lay=S('g',null,svg);var bl=S('g',null,svg);blk.forEach(function(p,i){IX.ball(bl,p[0],p[1],[11,12,13][i])});
var hC=S('g',null,svg),hT=S('g',null,svg);IX.ball(hC,0,0,'cue');IX.ball(hT,0,0,3);
S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hC);S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hT);
function mv(pt){return function(x,y,dx,dy){if(x==null){pt.x+=dx;pt.y+=dy}else{pt.x=x;pt.y=y}pt.x=clamp(pt.x,28,372);pt.y=clamp(pt.y,28,192);draw()}}
IX.drag(svg,hC,mv(C));IX.drag(svg,hT,mv(T));
var rb={};[['top',t("上庫","Top rail","上库")],['bottom',t("下庫","Bottom rail","下库")],['left',t("左庫","Left rail","左库")],['right',t("右庫","Right rail","右库")]].forEach(function(a){rb[a[0]]=btn(b.ctr,a[1],function(){rail=a[0];draw()},a[0]===rail)});
btn(b.ctr,t("顯示／隱藏鏡像","Show/hide mirror","显示／隐藏镜像"),function(){show=!show;draw()});
function segHit(a,b2,c,rad){var dx=b2.x-a.x,dy=b2.y-a.y,l2=dx*dx+dy*dy||1;var tt=clamp(((c[0]-a.x)*dx+(c[1]-a.y)*dy)/l2,0,1);var px=a.x+tt*dx,py=a.y+tt*dy;return Math.hypot(px-c[0],py-c[1])<rad}
function draw(){
 lay.innerHTML='';var M,Tm,P;
 if(rail==='top'){M=14+r;Tm={x:T.x,y:2*M-T.y};P={x:C.x+(Tm.x-C.x)*((M-C.y)/(Tm.y-C.y)),y:M}}
 else if(rail==='bottom'){M=206-r;Tm={x:T.x,y:2*M-T.y};P={x:C.x+(Tm.x-C.x)*((M-C.y)/(Tm.y-C.y)),y:M}}
 else if(rail==='left'){M=14+r;Tm={x:2*M-T.x,y:T.y};P={x:M,y:C.y+(Tm.y-C.y)*((M-C.x)/(Tm.x-C.x))}}
 else{M=386-r;Tm={x:2*M-T.x,y:T.y};P={x:M,y:C.y+(Tm.y-C.y)*((M-C.x)/(Tm.x-C.x))}}
 var hor=(rail==='top'||rail==='bottom');
 if(show){S('line',{x1:hor?14:M,y1:hor?M:14,x2:hor?386:M,y2:hor?M:206,stroke:'#FACC15','stroke-width':2,'stroke-dasharray':'6 4'},lay);
  var gm=S('g',{opacity:.55},lay);IX.ball(gm,Tm.x,Tm.y,3);
  S('line',{x1:C.x,y1:C.y,x2:Tm.x,y2:Tm.y,stroke:'#fff','stroke-width':1.4,'stroke-dasharray':'3 4',opacity:.8},lay)}
 var direct=blk.some(function(c){return segHit(C,T,c,2*r-1)});
 var l1=blk.some(function(c){return segHit(C,P,c,2*r-1)}),l2=blk.some(function(c){return segHit(P,T,c,2*r-1)});
 var inside=hor?(P.x>34&&P.x<366&&Math.abs(P.x-200)>26):(P.y>34&&P.y<186&&Math.abs(P.y-110)>26)||false;
 var good=inside&&!l1&&!l2;
 IX.arrow(lay,C.x,C.y,P.x,P.y,good?'#fff':'#FF9B9B','',2.4);IX.arrow(lay,P.x,P.y,T.x,T.y,good?'#7DD3FC':'#FF9B9B','',2.4);
 S('circle',{cx:P.x,cy:P.y,r:3.4,fill:'#FACC15'},lay);
 hC.setAttribute('transform','translate('+C.x+','+C.y+')');hT.setAttribute('transform','translate('+T.x+','+T.y+')');
 var inl=t("直線 ","Direct line ","直线 ")+(direct?t("被三顆花色球擋住，需要解球。","is blocked by the three stripes: a kick is needed.","被三颗花色球挡住，需要解球。"):t("沒有被擋，不需要解球。","is clear: no kick needed.","没有被挡，不需要解球。"));
 b.out.innerHTML='<b>'+inl+'</b><br>'+(good?t("一庫路線可行：把母球直接打向鏡像（半透明球），撞邊後就會走向目標球。","One-rail path works: aim at the mirror image (ghost ball) and the cue ball will bounce into the target.","一库路线可行：把母球直接打向镜像（半透明球），撞边后就会走向目标球。"):(!inside?t("撞邊點在袋口或角位，這條庫邊不可行，換一條庫試試。","The bounce lands on a pocket or corner. Try another rail.","撞边点在袋口或角位，这条库边不可行，换一条库试试。"):t("這條路線被球擋住，換一條庫，或考慮兩庫解球。","This path is blocked. Try another rail, or consider a two-rail kick.","这条路线被球挡住，换一条库，或考虑两库解球。")))+'<br>'+t("提醒：解球後必須先碰到目標球，並且之後有球碰庫或入袋，才不算犯規。","Reminder: the cue ball must hit your ball first, and then a ball must reach a rail or a pocket, or it is a foul.","提醒：解球后必须先碰到目标球，并且之后有球碰库或入袋，才不算犯规。");
 for(var k in rb)rb[k].setAttribute('aria-pressed',k===rail);
}
draw();
});

/* ---------- zone (position zone) ---------- */
IX.reg('zone',function(host,m,o){
var t=m.t,r=7;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("拖動母球：它停在位置區裏嗎？","Drag the cue ball: is it inside the position zone?","拖动母球：它停在位置区里吗？"),label:t("位置區示意圖","Position zone diagram","位置区示意图")});
var svg=b.svg;IX.table(svg);
var N={x:250,y:110},P=IX.POCK[2];
var dx=P[0]-N.x,dy=P[1]-N.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
var zone=S('polygon',{points:'',fill:'rgba(124,252,154,.28)',stroke:'#7CFC9A','stroke-width':2,'stroke-dasharray':'5 3'},svg);
var wide=S('polygon',{points:'',fill:'rgba(250,204,21,.14)',stroke:'rgba(250,204,21,.6)','stroke-width':1.2,'stroke-dasharray':'3 3'},svg);
svg.insertBefore(wide,zone);
function poly(a0,a1,w0,w1){var A=[N.x-ux*a0+nx*w0,N.y-uy*a0+ny*w0],B=[N.x-ux*a1+nx*w1,N.y-uy*a1+ny*w1],C2=[N.x-ux*a1-nx*w1,N.y-uy*a1-ny*w1],D=[N.x-ux*a0-nx*w0,N.y-uy*a0-ny*w0];return [A,B,C2,D].map(function(p){return p.join(',')}).join(' ')}
zone.setAttribute('points',poly(22,96,9,17));wide.setAttribute('points',poly(14,112,20,34));
IX.arrow(svg,N.x,N.y,P[0]-6,P[1]+4,'#FACC15','5 4',2);
IX.ball(svg,N.x,N.y,5);
S('text',{x:N.x-ux*60+nx*40,y:N.y-uy*60+ny*40,'font-size':11,'font-weight':700,fill:'#C8FFD6','text-anchor':'middle'},svg,t("位置區","Zone","位置区"));
var C={x:110,y:150};var hC=S('g',null,svg);IX.ball(hC,0,0,'cue');S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hC);
IX.drag(svg,hC,function(x,y,ddx,ddy){if(x==null){C.x+=ddx;C.y+=ddy}else{C.x=x;C.y=y}C.x=clamp(C.x,24,376);C.y=clamp(C.y,24,196);draw()});
function draw(){hC.setAttribute('transform','translate('+C.x+','+C.y+')');
 var vx=C.x-N.x,vy=C.y-N.y,along=-(vx*ux+vy*uy),perp=Math.abs(vx*nx+vy*ny);
 var inZ=along>=22&&along<=96&&perp<=(9+(along-22)/74*8),inW=along>=14&&along<=112&&perp<=(20+(along-14)/98*14);
 var d=Math.hypot(vx,vy);
 var msg=inZ?t("<b class=\"ok\">好位置。</b>母球在位置區中間，下一球有最大的容錯空間。","<b class=\"ok\">Good spot.</b> The cue ball is inside the zone, so the next shot has the most room for error.","<b class=\"ok\">好位置。</b>母球在位置区中间，下一球有最大的容错空间。"):inW?t("<b>可以打，但要求高一點。</b>位置稍偏，需要更準確的瞄準。","<b>Playable, but harder.</b> You are a little off the line, so aim must be more exact.","<b>可以打，但要求高一点。</b>位置稍偏，需要更准确的瞄准。"):along<0?t("<b class=\"bad\">位置不好。</b>母球在目標球另一邊，打不到入袋方向。","<b class=\"bad\">Poor spot.</b> The cue ball is on the wrong side of the ball to send it to the pocket.","<b class=\"bad\">位置不好。</b>母球在目标球另一边，打不到入袋方向。"):t("<b class=\"bad\">位置不好。</b>角度太薄或距離太遠，容易失手。","<b class=\"bad\">Poor spot.</b> The angle is too thin or the distance too long.","<b class=\"bad\">位置不好。</b>角度太薄或距离太远，容易失手。"); 
 b.out.innerHTML=msg+'<br>'+t("位置區是一個又長又窄的區域，沿着下一球的入袋線延伸。目標是「停在區域裏」，不用停在某一點。","The zone is long and narrow, stretching back along the next ball's pocket line. Aim for the zone, not one exact spot.","位置区是一个又长又窄的区域，沿着下一球的入袋线延伸。目标是“停在区域里”，不用停在某一点。")}
draw();
});

/* ---------- safety (line of sight) ---------- */
IX.reg('safety',function(host,m,o){
var t=m.t,r=7;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("拖動母球，把它藏在自己的球後面","Drag the cue ball to hide it behind your own balls","拖动母球，把它藏在自己的球后面"),label:t("防守躲球示意圖","Safety line-of-sight diagram","防守躲球示意图")});
var svg=b.svg;IX.table(svg);
var own=[[150,95,2],[150,128,5]],opp=[[300,70,11],[320,112,12],[296,152,13]];
var lay=S('g',null,svg);own.forEach(function(p){IX.ball(svg,p[0],p[1],p[2])});opp.forEach(function(p){IX.ball(svg,p[0],p[1],p[2])});
var C={x:90,y:112};var hC=S('g',null,svg);IX.ball(hC,0,0,'cue');S('circle',{r:16,fill:'rgba(255,255,255,0.001)'},hC);
IX.drag(svg,hC,function(x,y,dx,dy){if(x==null){C.x+=dx;C.y+=dy}else{C.x=x;C.y=y}C.x=clamp(C.x,24,376);C.y=clamp(C.y,24,196);draw()});
function blocked(c,o2){return own.some(function(p){var dx=o2[0]-c.x,dy=o2[1]-c.y,l2=dx*dx+dy*dy;var tt=clamp(((p[0]-c.x)*dx+(p[1]-c.y)*dy)/l2,0,1);return Math.hypot(c.x+tt*dx-p[0],c.y+tt*dy-p[1])<2*r-1&&tt<1})}
function draw(){lay.innerHTML='';var n=0;
 opp.forEach(function(p){var bk=blocked(C,p);if(bk)n++;S('line',{x1:C.x,y1:C.y,x2:p[0],y2:p[1],stroke:bk?'#FF6B6B':'#7CFC9A','stroke-width':2,'stroke-dasharray':bk?'4 4':''},lay)});
 svg.appendChild(hC);hC.setAttribute('transform','translate('+C.x+','+C.y+')');
 var m2=n===3?t("<b class=\"ok\">三顆對手的球都被擋住。</b>對手不能直接打到自己的球，只能解球，犯規機會大增。","<b class=\"ok\">All three of their balls are blocked.</b> Your opponent cannot hit their own ball directly and must kick, so a foul is far more likely.","<b class=\"ok\">三颗对手的球都被挡住。</b>对手不能直接打到自己的球，只能解球，犯规机会大增。"):n===0?t("<b class=\"bad\">沒有任何一顆被擋住。</b>對手有直線可以打，這不是防守。","<b class=\"bad\">Nothing is blocked.</b> Your opponent has a straight shot, so this is not a safety.","<b class=\"bad\">没有任何一颗被挡住。</b>对手有直线可以打，这不是防守。"):t("<b>被擋住 ","<b>","<b>被挡住 ")+n+t(" / 3。</b>再調整位置，把剩下的直線也擋住。"," / 3 blocked.</b> Adjust to cover the remaining lines too."," / 3。</b>再调整位置，把剩下的直线也挡住。");
 b.out.innerHTML=m2+'<br>'+t("提醒：防守球仍然要先碰自己的球，並且之後要有球碰庫或入袋，否則就是犯規。","Remember: a safety must still hit your own ball first and then send a ball to a rail or pocket, or it is a foul.","提醒：防守球仍然要先碰自己的球，并且之后要有球碰库或入袋，否则就是犯规。")}
draw();
});

/* ---------- group (choose a group) ---------- */
IX.reg('group',function(host,m,o){
var t=m.t,r=8;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("點球標記好球和問題球，看哪一組較有利","Tap balls to mark good and problem balls, then compare the groups","点球标记好球和问题球，看哪一组较有利"),label:t("選組示意圖","Group selection diagram","选组示意图")});
var svg=b.svg;IX.table(svg);
var B=[[1,70,52],[2,310,150],[3,230,176],[4,118,150],[5,196,100],[6,350,60],[7,60,120],[9,150,70],[10,164,84],[11,140,88],[12,226,20],[13,280,110],[14,330,176],[15,250,60],[8,200,140]];
var mark={},gB=S('g',null,svg);
function near(a,c){return Math.hypot(a[1]-c[1],a[2]-c[2])}
function auto(){mark={};B.forEach(function(a){if(a[0]===8)return;var cl=B.some(function(c){return c!==a&&near(a,c)<18}),rl=(a[1]<14+r+3||a[1]>386-r-3||a[2]<14+r+3||a[2]>206-r-3),pk=IX.POCK.some(function(p){return Math.hypot(a[1]-p[0],a[2]-p[1])<48});
 mark[a[0]]=(cl||rl)?'bad':(pk?'good':'')});draw()}
function cyc(n){var v=mark[n]||'';mark[n]=v===''?'good':v==='good'?'bad':'';draw()}
function draw(){gB.innerHTML='';
 B.forEach(function(a){var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':t("球 ","Ball ","球 ")+a[0]},gB);IX.ball(g,a[1],a[2],a[0],{r:r});var mk=mark[a[0]];
  if(mk)S('circle',{cx:a[1],cy:a[2],r:r+5,fill:'none',stroke:mk==='good'?'#7CFC9A':'#FF6B6B','stroke-width':3},g);
  g.addEventListener('click',function(){if(a[0]!==8)cyc(a[0])});g.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&a[0]!==8){e.preventDefault();cyc(a[0])}})});
 function cnt(lo,hi,k){var n=0;for(var i=lo;i<=hi;i++)if(mark[i]===k)n++;return n}
 var sg=cnt(1,7,'good'),sb=cnt(1,7,'bad'),tg=cnt(9,15,'good'),tb=cnt(9,15,'bad');
 var sc=sg-sb,tc=tg-tb,any=sg+sb+tg+tb;
 var rec=!any?t("先點球，或按「自動標示」。","Tap balls first, or press Auto-mark.","先点球，或按“自动标示”。"):sc>tc?t("全色（細）的問題球較少，這一局選細通常較有利。","The solids (low) have fewer problems; choosing solids usually looks better.","全色（细）的问题球较少，这一局选细通常较有利。"):tc>sc?t("花色（大）的問題球較少，這一局選大通常較有利。","The stripes (high) have fewer problems; choosing stripes usually looks better.","花色（大）的问题球较少，这一局选大通常较有利。"):t("兩組差不多，可以考慮先防守，把選組的難題交給對手。","The groups look even: consider a safety and let your opponent choose first.","两组差不多，可以考虑先防守，把选组的难题交给对手。");
 b.out.innerHTML=t("<b>全色（1–7）</b>：好球 ","<b>Solids (1–7)</b>: good ","<b>全色（1–7）</b>：好球 ")+sg+t("，問題球 ",", problem ","，问题球 ")+sb+'<br>'+t("<b>花色（9–15）</b>：好球 ","<b>Stripes (9–15)</b>: good ","<b>花色（9–15）</b>：好球 ")+tg+t("，問題球 ",", problem ","，问题球 ")+tb+'<br>'+rec;
}
btn(b.ctr,t("自動標示","Auto-mark","自动标示"),auto);btn(b.ctr,t("清除","Clear","清除"),function(){mark={};draw()});
b.ctr.appendChild(H('span',{class:'chip',style:'cursor:default;font-weight:500'},null,t("綠圈 = 近袋口的好球；紅圈 = 黐波或貼邊的問題球","Green = good ball near a pocket; red = clustered or rail-hugging ball","绿圈 = 近袋口的好球；红圈 = 黐波或贴边的问题球")));
auto();
});

/* ---------- three (last three balls) ---------- */
IX.reg('three',function(host,m,o){
var t=m.t,mode='plan',step=3;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("打一，走二，想三：比較兩種想法","Shoot one, plan two, think three: compare two mindsets","打一，走二，想三：比较两种想法"),label:t("收尾三球示意圖","Last three balls diagram","收尾三球示意图")});
var svg=b.svg;IX.table(svg);
var lay=S('g',null,svg);
var B3=[120,72],B6=[250,150],B8=[320,60],C0=[90,172];
var plan={A:[[C0,[185,108]],[[185,108],[250,150]],[[250,150],[245,90]]],B:[[C0,[200,112]],[[200,112],[250,150]],[[250,150],[286,100]]]};
function draw(){lay.innerHTML='';
 var path=plan[mode==='plan'?'B':'A'];
 // zone
 var z=mode==='plan'?[290,100]:[245,88];
 S('circle',{cx:B8[0]-30,cy:B8[1]+40,r:26,fill:'rgba(124,252,154,.25)',stroke:'#7CFC9A','stroke-width':2,'stroke-dasharray':'4 3'},lay);
 S('text',{x:B8[0]-30,y:B8[1]+78,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#C8FFD6'},lay,t("黑 8 好位","Good for 8","黑 8 好位"));
 IX.arrow(lay,B3[0],B3[1],IX.POCK[0][0]+8,IX.POCK[0][1]+8,'#FACC15','5 4',2);
 IX.arrow(lay,B6[0],B6[1],IX.POCK[5][0]-8,IX.POCK[5][1]-8,'#FACC15','5 4',2);
 IX.arrow(lay,B8[0],B8[1],IX.POCK[2][0]-8,IX.POCK[2][1]+8,'#FACC15','5 4',2);
 [[B3,3],[B6,6],[B8,8]].forEach(function(a){IX.ball(lay,a[0][0],a[0][1],a[1])});
 var cols=['#fff','#7DD3FC','#FDBA74'];
 for(var i=0;i<step;i++){var s=path[i];IX.arrow(lay,s[0][0],s[0][1],s[1][0],s[1][1],cols[i],'',2.6);
  S('circle',{cx:s[0][0],cy:s[0][1],r:10,fill:cols[i],stroke:'#0c0f0d','stroke-width':1.2},lay);S('text',{x:s[0][0],y:s[0][1]+3.5,'text-anchor':'middle','font-size':10,'font-weight':900,fill:'#111'},lay,i+1)}
 if(step>=3){var e=path[2][1];S('circle',{cx:e[0],cy:e[1],r:7,fill:'#fff',stroke:mode==='plan'?'#7CFC9A':'#FF6B6B','stroke-width':3},lay)}
 IX.ball(lay,C0[0],C0[1],'cue');
 var bb=b.ctr.querySelectorAll('button');
 b.out.innerHTML=(mode==='plan'?t("<b class=\"ok\">打一，走二，想三。</b>打 3 號之前，已經想好 6 號要從哪個角度打，才能走到黑 8 的位置。","<b class=\"ok\">Shoot one, plan two, think three.</b> Before shooting the 3, you already know the angle you want on the 6 so the cue ball can reach the 8.","<b class=\"ok\">打一，走二，想三。</b>打 3 号之前，已经想好 6 号要从哪个角度打，才能走到黑 8 的位置。"):t("<b class=\"bad\">只想一球。</b>打 3 號時只求入球，母球剛好停在 6 號正後方，打完 6 號就很難走到黑 8。","<b class=\"bad\">Thinking one ball.</b> You just pot the 3 and the cue ball ends straight behind the 6, so after the 6 it is hard to reach the 8.","<b class=\"bad\">只想一球。</b>打 3 号时只求入球，母球刚好停在 6 号正后方，打完 6 号就很难走到黑 8。"))+'<br>'+t("用「下一步」看母球在三桿裏怎樣走。","Use Next to follow the cue ball through the three shots.","用“下一步”看母球在三杆里怎样走。");
}
btn(b.ctr,t("只想一球","One ball at a time","只想一球"),function(){mode='one';step=3;draw();sync()},false);
btn(b.ctr,t("打一，走二，想三","Plan three ahead","打一，走二，想三"),function(){mode='plan';step=3;draw();sync()},true);
btn(b.ctr,t("下一步","Next","下一步"),function(){step=step>=3?1:step+1;draw()});
function sync(){var bb=b.ctr.querySelectorAll('button');bb[0].setAttribute('aria-pressed',mode==='one');bb[1].setAttribute('aria-pressed',mode==='plan')}
draw();sync();
});

/* ---------- break ---------- */
IX.reg('break',function(host,m,o){
var t=m.t,off=0,pos='A';
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("撞頂球：正撞和撞得太薄有甚麼分別？","Hitting the head ball: square vs too thin","撞顶球：正撞和撞得太薄有什么分别？"),label:t("開球撞點示意圖","Break contact diagram","开球撞点示意图")});
var svg=b.svg;IX.table(svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';
 var H0={x:268,y:110};var cx=pos==='A'?80:80,cy=pos==='A'?110:62;
 // rack
 var rows=[[1],[2,3],[4,8,5],[6,7,9,10],[11,12,13,14,15]];
 var hx=H0.x;rows.forEach(function(rw,ri){rw.forEach(function(n,i){IX.ball(lay,hx+ri*12.2,H0.y+(i-(rw.length-1)/2)*14,n>8||n===8?n:n,{r:6,num:false})})});
 var a=Math.abs(off)/3;var good=a<0.34,thin=a>0.66;
 var tx=H0.x-6,ty=H0.y+off*4;
 var dirx=tx-cx,diry=ty-cy,dl=Math.hypot(dirx,diry);dirx/=dl;diry/=dl;
 S('line',{x1:cx,y1:cy,x2:tx,y2:ty,stroke:'#fff','stroke-width':2.2,'stroke-dasharray':'6 4'},lay);
 S('circle',{cx:tx,cy:ty,r:3.4,fill:'#FACC15'},lay);
 var spread=Math.max(0,1-a*1.25);
 for(var i=-2;i<=2;i++){var an=i*0.34*spread+0.0;IX.arrow(lay,hx+66,H0.y+i*3,hx+66+Math.cos(an)*(30+spread*34),H0.y+i*3+Math.sin(an)*(30+spread*34),'#FACC15','',1.8)}
 var cdx,cdy;
 if(good){cdx=-.2;cdy=0}else{var sg=off>0?1:-1;cdx=-.1;cdy=sg*(0.4+a*1.1)}
 IX.ball(lay,cx,cy,'cue');
 var ex=tx-30*(good?1:0.3)+cdx*40,ey=ty+cdy*70;if(!good){ex=tx-12;ey=ty+cdy*70}
 S('line',{x1:tx-8,y1:ty,x2:ex,y2:ey,stroke:thin?'#FF9B9B':'#7DD3FC','stroke-width':2.4},lay);
 IX.arrow(lay,tx-8,ty,ex,ey,thin?'#FF9B9B':'#7DD3FC','',2.4);
 b.out.innerHTML=good?t("<b class=\"ok\">正撞頂球。</b>力量直接傳入整個球堆，球向外散開；母球失去大部分力量，停在球堆前方。","<b class=\"ok\">Square hit on the head ball.</b> Power goes through the whole rack and the balls spread; the cue ball loses most of its energy and stays in front of the rack.","<b class=\"ok\">正撞顶球。</b>力量直接传入整个球堆，球向外散开；母球失去大部分力量，停在球堆前方。"):thin?t("<b class=\"bad\">撞得太薄。</b>力量流失，球堆散得不好，母球被斜斜彈走，容易落袋。","<b class=\"bad\">Too thin.</b> Power is lost, the rack spreads badly and the cue ball is pushed off to one side, risking a scratch.","<b class=\"bad\">撞得太薄。</b>力量流失，球堆散得不好，母球被斜斜弹走，容易落袋。"):t("<b>稍為偏離。</b>球堆還散得開，但母球開始偏向一邊。","<b>Slightly off.</b> The rack still spreads, but the cue ball starts to drift sideways.","<b>稍为偏离。</b>球堆还散得开，但母球开始偏向一边。");
}
range(b.ctr,t("撞點偏離頂球中心","Contact offset from head ball centre","撞点偏离顶球中心"),-3,3,0,1,function(v){off=v;draw()},function(v){return v===0?t("正撞","Square","正撞"):(v<0?'◀ ':'')+Math.abs(v)+(v>0?' ▶':'')});
btn(b.ctr,t("母球：正中","Cue ball: centre","母球：正中"),function(){pos='A';draw()},true);btn(b.ctr,t("母球：旁邊","Cue ball: side","母球：旁边"),function(){pos='B';draw()});
draw();
});

/* ---------- rail (cue ball on the rail) ---------- */
IX.reg('rail',function(host,m,o){
var t=m.t,d=0;
var b=box(host,{vb:'0 0 460 230',tag:t("互動","INTERACTIVE","互动"),title:t("母球離庫邊越近，能打的擊點越少","The closer the cue ball is to the rail, the fewer hit points you have","母球离库边越近，能打的击点越少"),label:t("貼邊球擊點示意圖","Rail-ball hit points diagram","贴边球击点示意图")});
var svg=b.svg;S('rect',{width:460,height:230,rx:14,fill:'#2E8B57'},svg);
S('rect',{x:0,y:178,width:230,height:52,fill:'#5B3A1F'},svg);S('rect',{x:0,y:170,width:230,height:10,fill:'#7B5230'},svg);
var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var gap=d*14,by=165-gap-8;
 IX.ball(lay,100,by,'cue',{r:12,num:false});
 S('text',{x:115,y:200,'font-size':11,'font-weight':700,fill:'#E9D8B5'},lay,t("庫邊","Rail","库边"));
 // cue stick
 S('line',{x1:100,y1:by+2,x2:100-0,y2:by+2,stroke:'none'},lay);
 var sx=100,sy=by+40;S('line',{x1:100,y1:by+13,x2:100,y2:by+13+60-gap,stroke:'#E7C9A0','stroke-width':5,'stroke-linecap':'round'},lay);
 // face
 var cx=340,cy=105,R=70;S('circle',{cx:cx,cy:cy,r:R,fill:'#fff',stroke:'#cfd6cf','stroke-width':2},lay);
 var un=d===0?0.9:d<=1?0.9-0.45*d:Math.max(0,0.45-0.45*(d-1)/1);if(d>=2)un=0;
 var h=R*2*un*0.5; // grey height
 var gcl='gc'+m.n;var cp=S('clipPath',{id:gcl},lay);S('circle',{cx:cx,cy:cy,r:R},cp);
 S('rect',{x:cx-R,y:cy+R-h*1.0-(un>0?0:0),width:2*R,height:h,fill:'rgba(80,80,80,.55)','clip-path':'url(#'+gcl+')'},lay);
 S('line',{x1:cx-R,y1:cy,x2:cx+R,y2:cy,stroke:'#ccc','stroke-dasharray':'3 3'},lay);
 S('line',{x1:cx,y1:cy-R,x2:cx,y2:cy+R,stroke:'#ccc','stroke-dasharray':'3 3'},lay);
 S('text',{x:cx,y:cy-R-8,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#fff'},lay,t("母球正面","Cue ball face","母球正面"));
 S('text',{x:cx,y:cy+R+18,'text-anchor':'middle','font-size':11,fill:'#fff'},lay,t("灰色 = 球桿打不到","Grey = out of reach","灰色 = 球杆打不到"));
 b.out.innerHTML=(d===0?t("<b>母球完全貼邊。</b>手要放在庫邊上，球桿貼着手指滑動；球桿要越過庫邊，只能打中心或中心以上，出桿要短而平順。","<b>Cue ball frozen to the rail.</b> Put your hand on the rail and slide the cue along your fingers. The cue has to clear the rail, so hit centre or above, with a short, smooth stroke.","<b>母球完全贴边。</b>手要放在库边上，球杆贴着手指滑动；球杆要越过库边，只能打中心或中心以上，出杆要短而平顺。"):d<=1?t("<b>離邊很近。</b>離邊越近，手架越要借助庫邊，擊點也越受限制。","<b>Very close.</b> The closer you are, the more you need the rail for your bridge, and your hit points are still limited.","<b>离边很近。</b>离边越近，手架越要借助库边，击点也越受限制。"):t("<b>離邊有空間。</b>可以用平常的手架，擊點限制很小。","<b>Some room.</b> You can use a normal bridge and the hit points are barely limited.","<b>离边有空间。</b>可以用平常的手架，击点限制很小。"))+'<br>'+t("（示意圖，不是精確比例。）","(Schematic only, not to scale.)","（示意图，不是精确比例。）");
}
range(b.ctr,t("母球離庫邊的距離","Distance from the rail","母球离库边的距离"),0,3,0,0.5,function(v){d=v;draw()},function(v){return v===0?t("貼邊","On rail","贴边"):v+t(" 球位"," ball"," 球位")});
draw();
});

/* ---------- light ---------- */
IX.reg('light',function(host,m,o){
var t=m.t;
var b=box(host,{vb:'0 0 400 220',tag:t("互動","INTERACTIVE","互动"),title:t("拖動燈光：球影和臺面亮度怎樣改變？","Drag the light: how do shadows and brightness change?","拖动灯光：球影和台面亮度怎样改变？"),label:t("燈光位置示意圖","Light position diagram","灯光位置示意图")});
var svg=b.svg;var id='lg'+m.n;
var df=S('defs',null,svg);var rg=S('radialGradient',{id:id},df);S('stop',{offset:'0','stop-color':'#fff','stop-opacity':.55},rg);S('stop',{offset:'1','stop-color':'#000','stop-opacity':.28},rg);
IX.table(svg);var ov=S('rect',{x:14,y:14,width:372,height:192,fill:'url(#'+id+')'},svg);
var gs=S('g',null,svg);var L={x:200,y:110};var balls=[[110,80,1],[200,150,6],[300,100,3],[340,170,9],[70,170,12]];
var hL=S('g',null,svg);S('circle',{r:12,fill:'#FACC15',stroke:'#fff','stroke-width':2},hL);S('text',{y:4,'text-anchor':'middle','font-size':12},hL,'☀');S('circle',{r:20,fill:'rgba(255,255,255,.001)'},hL);
IX.drag(svg,hL,function(x,y,dx,dy){if(x==null){L.x+=dx;L.y+=dy}else{L.x=x;L.y=y}L.x=clamp(L.x,24,376);L.y=clamp(L.y,24,196);draw()});
function draw(){gs.innerHTML='';
 rg.setAttribute('gradientUnits','userSpaceOnUse');rg.setAttribute('cx',L.x);rg.setAttribute('cy',L.y);rg.setAttribute('r',230);
 var tot=0;
 balls.forEach(function(p){var dx=p[0]-L.x,dy=p[1]-L.y,d=Math.hypot(dx,dy)||1;var len=Math.min(24,d*0.11);tot+=len;
  S('ellipse',{cx:p[0]+dx/d*len*.6,cy:p[1]+dy/d*len*.6+2,rx:7+len*.5,ry:6,fill:'rgba(0,0,0,.38)',transform:'rotate('+Math.round(Math.atan2(dy,dx)*180/Math.PI)+' '+p[0]+' '+p[1]+')'},gs);IX.ball(gs,p[0],p[1],p[2],{num:false})});
 svg.appendChild(hL);hL.setAttribute('transform','translate('+L.x+','+L.y+')');
 var off=Math.hypot(L.x-200,L.y-110);
 var even=off<35;
 b.out.innerHTML=even?t("<b class=\"ok\">光源在球臺正上方。</b>球影短而清楚，四角和中間亮度接近，比較容易判斷球與球之間的距離。","<b class=\"ok\">Light directly above the table.</b> Shadows are short and clear and the corners are about as bright as the centre, so distances are easy to judge.","<b class=\"ok\">光源在球台正上方。</b>球影短而清楚，四角和中间亮度接近，比较容易判断球与球之间的距离。"):t("<b class=\"bad\">光源偏離中心。</b>球影變長、偏向一邊，臺面一邊亮一邊暗，遠球不容易看準。","<b class=\"bad\">Light off-centre.</b> Shadows stretch to one side and one end of the table is dimmer, which makes long shots harder to read.","<b class=\"bad\">光源偏离中心。</b>球影变长、偏向一边，台面一边亮一边暗，远球不容易看准。");
}
btn(b.ctr,t("回到正上方","Centre the light","回到正上方"),function(){L.x=200;L.y=110;draw()});
draw();
});

/* ---------- quiz (rules) ---------- */
IX.reg('quiz',function(host,m,o){
var t=m.t;
var Q={
rules:[
 {s:[['b',330,48,8],['a',330,48,372,22,'#FACC15'],['p',2],['b',200,130,'c'],['a',200,130,318,60,'#fff','4 3'],['x',200,205,t("開球時黑 8 入袋","The 8 ball drops on the break","开球时黑 8 入袋")]],
  q:t("開球時，黑 8 入袋了。算輸嗎？","The black 8 drops on the break. Is that a loss?","开球时，黑 8 入袋了。算输吗？"),
  o:[t("算輸","Yes, a loss","算输"),t("不算輸：放回置球點繼續，或重新擺球","No: respot it and play on, or re-rack","不算输：放回置球点继续，或重新摆球"),t("對手直接得分","The opponent scores a point","对手直接得分")],ok:1,
  e:t("開球時打進黑 8 不算輸。常見做法有兩種：把黑 8 放回置球點繼續，或者重新擺球開球。","Pocketing the 8 on the break is not a loss. Two common handlings: respot the 8, or re-rack and break again.","开球时打进黑 8 不算输。常见做法有两种：把黑 8 放回置球点继续，或者重新摆球开球。")},
 {s:[['b',70,140,'c'],['b',175,128,11],['a',70,140,168,129,'#fff'],['b',270,80,3],['a',270,80,376,24,'#FACC15','4 3'],['x',70,200,t("你打細（全色）","You are solids (low)","你打细（全色）")]],
  q:t("你打細（全色）。母球第一下碰到花色球，之後全色球入袋。合法嗎？","You are solids. The cue ball first hits a stripe, then a solid is pocketed. Legal?","你打细（全色）。母球第一下碰到花色球，之后全色球入袋。合法吗？"),
  o:[t("合法，有自己的球入袋","Legal, you pocketed your own ball","合法，有自己的球入袋"),t("犯規：對手得到自由球","Foul: the opponent gets ball-in-hand","犯规：对手得到自由球")],ok:1,
  e:t("母球第一下必須碰到自己組別的球。先碰花色球就是犯規，即使之後有全色球入袋。","The cue ball must first hit a ball of your own group. Hitting a stripe first is a foul, even if a solid drops afterwards.","母球第一下必须碰到自己组别的球。先碰花色球就是犯规，即使之后有全色球入袋。")},
 {s:[['b',80,120,'c'],['b',190,120,3],['a',80,120,182,120,'#fff'],['a',190,120,232,120,'#FACC15','4 3'],['x',200,198,t("沒有球入袋，也沒有球碰庫","No ball pocketed, no ball reaches a rail","没有球入袋，也没有球碰库")]],
  q:t("母球碰到目標球後，沒有球入袋，也沒有任何球碰庫。算甚麼？","After contact, no ball is pocketed and no ball touches a rail. What is it?","母球碰到目标球后，没有球入袋，也没有任何球碰库。算什么？"),
  o:[t("合法","Legal","合法"),t("犯規","A foul","犯规")],ok:1,
  e:t("碰球之後，必須有球入袋，或者有任何一顆球（包括母球）碰到庫邊，否則犯規。","After contact a ball must be pocketed or any ball (the cue ball included) must reach a rail, otherwise it is a foul.","碰球之后，必须有球入袋，或者有任何一颗球（包括母球）碰到库边，否则犯规。")},
 {s:[['b',300,112,1],['b',312,104,2],['b',312,120,3],['b',324,96,4],['b',324,112,5],['b',324,128,6],['a',296,100,296,20,'#FACC15'],['a',320,92,330,20,'#FACC15'],['a',326,132,326,202,'#FACC15'],['a',300,124,300,202,'#FACC15'],['l',14,14,386,14],['l',14,206,386,206],['x',130,110,t("四顆目標球碰庫","Four object balls reach rails","四颗目标球碰库")]],
  q:t("開球時沒有球入袋，但四顆目標球碰到庫邊。合法嗎？","No ball drops on the break, but four object balls reach the rails. Legal?","开球时没有球入袋，但四颗目标球碰到库边。合法吗？"),
  o:[t("合法開球","A legal break","合法开球"),t("無效開球","An illegal break","无效开球")],ok:0,
  e:t("開球要符合其中一項：最少一顆目標球入袋，或最少四顆目標球碰庫。","A legal break needs either at least one object ball pocketed, or at least four object balls reaching a rail.","开球要符合其中一项：最少一颗目标球入袋，或最少四颗目标球碰库。")}],
brk:[
 {s:[['b',250,110,'c'],['a',250,110,372,198,'#fff','4 3'],['p',5],['x',140,200,t("開球時母球落袋","Cue ball pocketed on the break","开球时母球落袋")]],
  q:t("開球時母球落袋，下一步怎樣放母球？（常見做法）","The cue ball drops on the break. Where does the next player place it? (common rule)","开球时母球落袋，下一步怎样放母球？（常见做法）"),
  o:[t("全臺任何位置","Anywhere on the table","全台任何位置"),t("開球線後的任何位置","Anywhere behind the head string","开球线后的任何位置"),t("落袋的位置","Where it dropped","落袋的位置")],ok:1,
  e:t("這屬於開球犯規。常見做法是由對手把母球放在開球線後的任何位置。有些朋友局改成全臺自由球，開打前約定即可。","This is a break foul. The common rule: the opponent places the cue ball anywhere behind the head string. Some friendly games allow the whole table; agree before playing.","这属于开球犯规。常见做法是由对手把母球放在开球线后的任何位置。有些朋友局改成全台自由球，开打前约定即可。")},
 {s:[['b',300,112,1],['b',312,104,2],['b',312,120,3],['b',324,96,4],['b',324,112,5],['b',324,128,6],['a',298,102,298,20,'#FACC15'],['a',326,132,326,202,'#FACC15'],['l',14,14,386,14],['l',14,206,386,206],['x',130,110,t("只有 2 顆球碰庫","Only 2 balls reach a rail","只有 2 颗球碰库")]],
  q:t("開球沒有球入袋，只有 2 顆球碰庫。算甚麼？","No ball pocketed and only two balls reach a rail. What is it?","开球没有球入袋，只有 2 颗球碰库。算什么？"),
  o:[t("合法開球","A legal break","合法开球"),t("無效開球：由對手選擇接手或重擺","An illegal break: the opponent chooses to play on or re-rack","无效开球：由对手选择接手或重摆"),t("犯規：對手自由擺母球","A foul: opponent has ball-in-hand","犯规：对手自由摆母球")],ok:1,
  e:t("合法開球要做到最少一顆目標球入袋，或最少四顆碰庫。無效開球後，常見做法是由對手選擇接手繼續，或者重新擺球。","A legal break needs one pocketed ball or four rail contacts. After an illegal break the opponent usually chooses to play on or to re-rack.","合法开球要做到最少一颗目标球入袋，或最少四颗碰库。无效开球后，常见做法是由对手选择接手继续，或者重新摆球。")},
 {s:[['b',70,100,'c'],['b',70,132,3],['a',70,100,376,100,'#fff','4 3'],['a',70,132,376,132,'#FACC15','4 3'],['x',200,198,t("兩人同時打向對面短邊","Both shoot to the far short rail","两人同时打向对面短边")]],
  q:t("第一局由誰先開球？常見的方法是？","Who breaks the first rack? The usual method?","第一局由谁先开球？常见的方法是？"),
  o:[t("比球：停得最接近開球一方短邊的先開","Lag: whoever stops closest to the head-end short rail breaks","比球：停得最接近开球一方短边的先开"),t("年紀較大的先開","The older player breaks","年纪较大的先开"),t("母球最後入袋的先開","Whoever sinks the cue ball last","母球最后入袋的先开")],ok:0,
  e:t("兩人各把一顆球放在開球線後，同時打向對面短邊，反彈後停得最接近開球一方短邊的人先開。","Each player puts a ball behind the head string and shoots at the far short rail; whoever's ball stops closest to the head-end short rail breaks.","两人各把一颗球放在开球线后，同时打向对面短边，反弹后停得最接近开球一方短边的人先开。")}],
fouls:[
 {s:[['b',70,130,'c'],['b',170,124,11],['a',70,130,162,125,'#fff'],['b',270,70,3],['a',270,70,376,24,'#FACC15','4 3'],['x',70,200,t("你打全色","You are solids","你打全色")]],
  q:t("母球第一下碰到對手的球，但是自己的球入袋了。算犯規嗎？","The cue ball first hits an opponent's ball, but one of yours drops. A foul?","母球第一下碰到对手的球，但是自己的球入袋了。算犯规吗？"),
  o:[t("不算，有入球就可以","No, a pocketed ball counts","不算，有入球就可以"),t("算犯規","Yes, a foul","算犯规")],ok:1,
  e:t("母球第一下必須碰到自己組別的球。先碰對手的球或黑 8，即使之後有自己的球入袋，也是犯規。","The cue ball must first hit your own group. Hitting an opponent's ball or the 8 first is a foul even if your ball drops.","母球第一下必须碰到自己组别的球。先碰对手的球或黑 8，即使之后有自己的球入袋，也是犯规。")},
 {s:[['b',200,120,5],['r',184,44,30,64,'#C9955F',''],['x',200,50,t("衣袖","Sleeve","衣袖")],['x',200,200,t("衣袖碰到臺上的球","A sleeve touches a ball","衣袖碰到台上的球")]],
  q:t("俯身時衣袖碰到臺上的球。算犯規嗎？","Your sleeve touches a ball while you lean over. A foul?","俯身时衣袖碰到台上的球。算犯规吗？"),
  o:[t("不算，只是不小心","No, it was an accident","不算，只是不小心"),t("算犯規","Yes, a foul","算犯规")],ok:1,
  e:t("身體、衣服、球桿或其他物件碰到臺上任何一顆球，都屬於犯規。俯身時留意衣袖和頸上的飾物。","Body, clothing, cue or any object touching a ball is a foul. Watch your sleeves and any necklace.","身体、衣服、球杆或其他物件碰到台上任何一颗球，都属于犯规。俯身时留意衣袖和颈上的饰物。")},
 {s:[['b',80,130,'c'],['b',200,112,8],['a',80,130,192,114,'#fff'],['x',200,198,t("球局開放，還未分組","Open table: groups not yet decided","球局开放，还未分组")]],
  q:t("球局開放時（還未分組），母球先碰黑 8。可以嗎？","On an open table, the cue ball hits the 8 first. Allowed?","球局开放时（还未分组），母球先碰黑 8。可以吗？"),
  o:[t("可以，任何球都可以先碰","Yes, any ball first","可以，任何球都可以先碰"),t("不可以：犯規","No: a foul","不可以：犯规")],ok:1,
  e:t("球局開放時，母球可以先碰任何一組的目標球，但不可以先碰黑 8。","On an open table the cue ball may hit either group first, but not the black 8.","球局开放时，母球可以先碰任何一组的目标球，但不可以先碰黑 8。")},
 {s:[['x',200,105,t("擊球時，雙腳都離開地面","Both feet off the floor","击球时，双脚都离开地面"),'big']],
  q:t("擊球時雙腳都離地，可以嗎？","Is it allowed to shoot with both feet off the floor?","击球时双脚都离地，可以吗？"),
  o:[t("可以","Yes","可以"),t("不可以：最少要有一隻腳碰到地面","No: at least one foot must touch the floor","不可以：最少要有一只脚碰到地面")],ok:1,
  e:t("擊球時最少要有一隻腳碰到地面。球太遠打不到時，可以改用架桿。","At least one foot must touch the floor. If the ball is out of reach, use the rest.","击球时最少要有一只脚碰到地面。球太远打不到时，可以改用架杆。")}],
b8:[
 {s:[['b',340,38,8],['b',300,84,'c'],['a',340,38,376,22,'#FACC15'],['a',300,84,372,24,'#fff','4 3'],['p',2],['x',150,198,t("黑 8 和母球同一桿落袋","The 8 and the cue ball drop on the same shot","黑 8 和母球同一杆落袋")]],
  q:t("黑 8 和母球在同一桿一起入袋。誰贏？","The 8 ball and the cue ball drop on the same shot. Who wins?","黑 8 和母球在同一杆一起入袋。谁赢？"),
  o:[t("打球的人贏，因為黑 8 入袋","The shooter wins, the 8 dropped","打球的人赢，因为黑 8 入袋"),t("打球的人輸","The shooter loses","打球的人输")],ok:1,
  e:t("打進黑 8 的同一桿，母球也落袋或飛出臺面，會直接判負，即使黑 8 是合法打進的。","If the cue ball also drops or leaves the table on the shot that pockets the 8, it is a loss, even if the 8 was legally pocketed.","打进黑 8 的同一杆，母球也落袋或飞出台面，会直接判负，即使黑 8 是合法打进的。")},
 {s:[['b',90,120,'c'],['b',210,110,8],['a',90,120,202,112,'#fff'],['x',210,150,t("黑 8 沒有入袋","8 not pocketed","黑 8 没有入袋")],['x',200,198,t("打黑 8 沒入，而且犯規","Missed the 8, and fouled","打黑 8 没入，而且犯规")]],
  q:t("打黑 8 時沒有入，又犯了規。即輸嗎？","You miss the 8 and also foul. Instant loss?","打黑 8 时没有入，又犯了规。即输吗？"),
  o:[t("即輸","Yes, you lose the game","即输"),t("一般不會：只是普通犯規，對手得到自由球","Usually no: an ordinary foul, ball-in-hand for the opponent","一般不会：只是普通犯规，对手得到自由球")],ok:1,
  e:t("只要黑 8 沒有落袋，也沒有飛出臺面，就只是普通犯規，對手得到自由球。","As long as the 8 neither drops nor leaves the table, it is an ordinary foul and the opponent gets ball-in-hand.","只要黑 8 没有落袋，也没有飞出台面，就只是普通犯规，对手得到自由球。")},
 {s:[['b',110,70,3],['b',140,150,5],['b',300,50,8],['b',250,110,'c'],['a',250,110,296,54,'#fff','4 3'],['x',200,198,t("自己的球還沒打完","Your own balls are still on the table","自己的球还没打完")]],
  q:t("自己一組的球還未打完，就把黑 8 打進袋。結果是？","You pocket the 8 before clearing your own group. Result?","自己一组的球还未打完，就把黑 8 打进袋。结果是？"),
  o:[t("直接判負","You lose the game","直接判负"),t("黑 8 放回置球點，繼續","The 8 is respotted and play continues","黑 8 放回置球点，继续")],ok:0,
  e:t("黑 8 必須在自己一組的七顆球全部打進之後才可以打，否則直接判負。","The 8 may only be played after all seven of your balls are pocketed; otherwise you lose the game.","黑 8 必须在自己一组的七颗球全部打进之后才可以打，否则直接判负。")},
 {s:[['b',200,110,8],['p',0],['p',1],['p',2],['p',3],['p',4],['p',5],['x',200,198,t("任何袋口都可以","Any pocket","任何袋口都可以")]],
  q:t("打黑 8 要不要報袋？","Do you have to call the pocket for the 8?","打黑 8 要不要报袋？"),
  o:[t("要","Yes","要"),t("不用：任何袋口，合法打進就贏","No: any pocket, a legal pot wins","不用：任何袋口，合法打进就赢")],ok:1,
  e:t("黑 8 打進任何一個袋口都可以，只要合法打進就贏。","The 8 may go in any pocket; if it is legally pocketed you win.","黑 8 打进任何一个袋口都可以，只要合法打进就赢。")}]
};
var set=Q[o.set||'rules'];var i=0,score=0,done=false;
var b=box(host,{vb:'0 0 400 220',tag:t("小測驗","QUIZ","小测验"),title:t("規則小測驗：你答對幾多題？","Rules quiz: how many can you get right?","规则小测验：你答对几多题？"),label:t("規則小測驗","Rules quiz","规则小测验")});
var prog=H('div',{class:'ixp'},host);host.insertBefore(prog,b.svg);
var qbox=H('div',{class:'ixr',style:'margin-top:8px;font-weight:700'},host);host.insertBefore(qbox,b.ctr);
var ans=H('div',{class:'ixq'},host);host.insertBefore(ans,b.ctr);
var scene=null;
function drawScene(it){
 if(scene)scene.remove();scene=S('g',null,b.svg);
 IX.table(b.svg,{dia:false});b.svg.removeChild(b.svg.lastChild);
}
function render(){
 b.svg.innerHTML='';IX.table(b.svg,{dia:false});var g=S('g',null,b.svg);
 var q=set[i];
 q.s.forEach(function(e){
  if(e[0]==='p'){var p=IX.POCK[e[1]];S('circle',{cx:p[0],cy:p[1],r:14,fill:'none',stroke:'#FACC15','stroke-width':3},g)}
  else if(e[0]==='l'){S('line',{x1:e[1],y1:e[2],x2:e[3],y2:e[4],stroke:'#FACC15','stroke-width':4,opacity:.8},g)}
  else if(e[0]==='r'){S('rect',{x:e[1],y:e[2],width:e[3],height:e[4],rx:8,fill:e[5]},g)}
 });
 q.s.forEach(function(e){if(e[0]==='b')IX.ball(g,e[1],e[2],e[3]==='c'?'cue':e[3],{r:8})});
 q.s.forEach(function(e){if(e[0]==='a')IX.arrow(g,e[1],e[2],e[3],e[4],e[5],e[6]||'',2.2)});
 q.s.forEach(function(e){if(e[0]==='x')S('text',{x:e[1],y:Math.min(e[2],184),'text-anchor':'middle','font-size':e[4]?15:11,'font-weight':700,fill:'#fff',stroke:'rgba(0,0,0,.45)','stroke-width':3,'paint-order':'stroke'},g,e[3])});
 prog.innerHTML='';set.forEach(function(_,k){H('span',{class:k<i?'done':k===i?'cur':''},prog)});H('b',null,prog,(i+1)+' / '+set.length);
 qbox.innerHTML=q.q;ans.innerHTML='';b.ctr.innerHTML='';b.out.innerHTML=t("選一個答案。","Choose an answer.","选一个答案。");done=false;
 q.o.forEach(function(txt,k){var bt=H('button',{type:'button'},ans,txt);bt.addEventListener('click',function(){
  if(done)return;done=true;var right=k===q.ok;if(right)score++;
  var bs=ans.querySelectorAll('button');bs.forEach(function(x,j){x.disabled=true;if(j===q.ok)x.className='right';else if(j===k)x.className='wrong'});
  b.out.innerHTML=(right?'<b class="ok">'+t("答對了。","Correct.","答对了。")+'</b> ':'<b class="bad">'+t("再看看：","Not quite: ","再看看：")+'</b> ')+q.e;
  btn(b.ctr,i<set.length-1?t("下一題","Next question","下一题"):t("看結果","See result","看结果"),function(){if(i<set.length-1){i++;render()}else finish()});
 })});
}
function finish(){
 b.svg.innerHTML='';IX.table(b.svg,{dia:false});
 S('text',{x:200,y:100,'text-anchor':'middle','font-size':34,'font-weight':900,fill:'#fff'},b.svg,score+' / '+set.length);
 S('text',{x:200,y:132,'text-anchor':'middle','font-size':13,fill:'#fff'},b.svg,score===set.length?t("全對！開打前記得和朋友講好規則。","Perfect! Still agree the rules with your friends before you play.","全对！开打前记得和朋友讲好规则。"):t("規則有不同版本，開打前先和朋友約定。","Rules vary by version; agree them with friends first.","规则有不同版本，开打前先和朋友约定。"));
 prog.innerHTML='';qbox.innerHTML=t("完成！","Done!","完成！");ans.innerHTML='';b.ctr.innerHTML='';b.out.innerHTML=t("不同比賽和球會的細節會略有分別，上面是文章介紹的常見做法。","Details differ between competitions and clubs; these are the common rules covered in the article.","不同比赛和球会的细节会略有分别，上面是文章介绍的常见做法。");
 btn(b.ctr,t("再做一次","Try again","再做一次"),function(){i=0;score=0;render()});
}
render();
});

/* ---------- spin (cue ball hit point) ---------- */
IX.reg('spin',function(host,m,o){
var t=m.t,hk=o.style==='hk';
var b=box(host,{vb:'0 0 520 230',tag:t("互動","INTERACTIVE","互动"),title:t("拖動擊點：母球撞球後會怎樣走？","Drag the hit point: where does the cue ball go after contact?","拖动击点：母球台球后会怎样走？"),label:t("母球擊點示意圖","Cue ball hit point diagram","母球击点示意图")});
var svg=b.svg;S('rect',{width:520,height:230,rx:14,fill:'#F4F8F2'},svg);
var cx=110,cy=115,R=78,pt={x:0,y:0};
S('circle',{cx:cx,cy:cy,r:R,fill:'#fff',stroke:'#9AA79F','stroke-width':2},svg);
S('line',{x1:cx-R,y1:cy,x2:cx+R,y2:cy,stroke:'#D2DAD3','stroke-dasharray':'4 4'},svg);S('line',{x1:cx,y1:cy-R,x2:cx,y2:cy+R,stroke:'#D2DAD3','stroke-dasharray':'4 4'},svg);
S('text',{x:cx,y:cy-R-8,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#38423E'},svg,t(hk?"跟波（上）":"跟桿（上）",hk?"Follow (top)":"Follow (top)"));
S('text',{x:cx,y:cy+R+18,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#38423E'},svg,t(hk?"縮波（下）":"縮桿（下）","Draw (bottom)"));
S('text',{x:cx-R-6,y:cy+4,'text-anchor':'end','font-size':11,'font-weight':700,fill:'#38423E'},svg,t("左塞","Left","左塞"));
S('text',{x:cx+R+6,y:cy+4,'font-size':11,'font-weight':700,fill:'#38423E'},svg,t("右塞","Right","右塞"));
var dot=S('g',null,svg);S('circle',{r:9,fill:'#EF4444',stroke:'#fff','stroke-width':2.5},dot);S('circle',{r:22,fill:'rgba(255,255,255,.001)'},dot);
// mini table
var tx=260,ty=40,tw=240,th=150;
S('rect',{x:tx,y:ty,width:tw,height:th,rx:8,fill:'#2E8B57'},svg);S('rect',{x:tx,y:ty,width:tw,height:th,rx:8,fill:'none',stroke:'#5B3A1F','stroke-width':6},svg);
var lay=S('g',null,svg);
IX.drag(svg,dot,function(x,y,dx,dy){var px,py;if(x==null){px=pt.x*R+dx;py=pt.y*R+dy}else{px=x-cx;py=y-cy}var l=Math.hypot(px,py),mx=R*.72;if(l>mx){px*=mx/l;py*=mx/l}pt.x=px/R;pt.y=py/R;draw()});
function draw(){
 dot.setAttribute('transform','translate('+(cx+pt.x*R)+','+(cy+pt.y*R)+')');lay.innerHTML='';
 var v=-pt.y,h=pt.x,my=ty+th/2;var bx=tx+120;
 IX.ball(lay,tx+36,my,'cue',{r:8});IX.ball(lay,bx,my,3,{r:8});
 IX.arrow(lay,tx+46,my,bx-12,my,'#fff','4 3',2);
 var fx=bx+ (v>.2?70:v<-.2?-84:0);var kind=Math.abs(h)>.3?'side':v>.22?'follow':v<-.22?'draw':'stun';
 IX.arrow(lay,bx+10,my,tx+tw-12,my,'#FACC15','',2.2);
 var sy=0;
 if(kind==='follow'){IX.arrow(lay,bx-8,my-2,bx+54+v*30,my-2,'#7DD3FC','',2.6)}
 else if(kind==='draw'){IX.arrow(lay,bx-8,my-2,bx-90+v*20,my-2,'#7DD3FC','',2.6)}
 else if(kind==='stun'){S('circle',{cx:bx-18,cy:my,r:9,fill:'none',stroke:'#7DD3FC','stroke-width':2.5,'stroke-dasharray':'3 2'},lay)}
 else{IX.arrow(lay,bx-8,my-2,bx-14,my-2-(h>0?-1:1)*0,'#7DD3FC','',0.1);
  var dir=h>0?-1:1;S('path',{d:'M'+(bx-8)+','+my+' Q'+(bx+20)+','+(my+dir*6)+' '+(bx+60)+','+(my+dir*34),fill:'none',stroke:'#7DD3FC','stroke-width':2.6,'stroke-dasharray':'5 3'},lay)}
 var nm={stun:hk?t("定波","定波","定波"):t("定桿","Stun (stop)","定杆"),follow:hk?t("跟波","跟波","跟波"):t("跟桿","Follow","跟杆"),draw:hk?t("縮波","縮波","缩波"):t("縮桿","Draw","缩杆"),side:hk?t("塞（側旋）","塞（側旋）","塞（侧旋）"):t("加塞（側旋）","Side spin","加塞（侧旋）")};
 var ds={stun:t("打母球正中，撞球後母球停在原位附近。","Hit the centre: after contact the cue ball stops near where it hit.","打母球正中，台球后母球停在原位附近。"),follow:t("打母球上方，撞球後母球跟着向前走。","Hit above centre: after contact the cue ball rolls on forward.","打母球上方，台球后母球跟着向前走。"),draw:t("打母球下方，撞球後母球往回縮。","Hit below centre: after contact the cue ball comes back.","打母球下方，台球后母球往回缩。"),side:t("打母球左右兩側，母球帶側旋，碰邊後反彈角度會改變；瞄準也要預留一點偏移。","Hit left or right of centre: the cue ball spins, changing its rebound off the rail, and you must allow a little for deflection.","打母球左右两侧，母球带侧旋，碰边后反弹角度会改变；瞄准也要预留一点偏移。")};
 S('text',{x:tx+tw/2,y:ty-10,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#38423E'},svg,'');
 b.out.innerHTML='<b>'+nm[kind]+'</b> · '+ds[kind]+'<br>'+t("提醒：新手建議先練熟上、中、下三個擊點，才開始加塞。","Tip: beginners should master top, centre and bottom before adding side spin.","提醒：新手建议先练熟上、中、下三个击点，才开始加塞。");
}
draw();
});

/* ---------- chalk ---------- */
IX.reg('chalk',function(host,m,o){
var t=m.t,st='ok',off=0;
var b=box(host,{vb:'0 0 460 230',tag:t("互動","INTERACTIVE","互动"),title:t("桿頭的粉怎樣，會影響打偏離中心的擊點","How the chalk sits on the tip affects off-centre hits","杆头的粉怎样，会影响打偏离中心的击点"),label:t("巧克粉桿頭示意圖","Chalked tip diagram","巧克粉杆头示意图")});
var svg=b.svg;S('rect',{width:460,height:230,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var cx=120,cy=115,R=70;
 S('circle',{cx:cx,cy:cy,r:R,fill:'#7A4A2B',stroke:'#4B2B16','stroke-width':3},lay);
 if(st==='ok')S('circle',{cx:cx,cy:cy,r:R-6,fill:'#7FB5E6'},lay);
 if(st==='edge')S('circle',{cx:cx,cy:cy,r:R*.52,fill:'#7FB5E6'},lay);
 if(st==='thick'){S('circle',{cx:cx,cy:cy,r:R-4,fill:'#4F9AD9'},lay);[[-30,-20,16],[20,-30,12],[34,16,18],[-22,26,13],[0,0,10]].forEach(function(p){S('circle',{cx:cx+p[0],cy:cy+p[1],r:p[2],fill:'#2F78B5'},lay)})}
 for(var i=0;i<26;i++){var a=i*2.399,rr=Math.sqrt(i/26)*(R-10);S('circle',{cx:cx+Math.cos(a)*rr,cy:cy+Math.sin(a)*rr,r:1.6,fill:'rgba(255,255,255,.55)'},lay)}
 var hx=cx+off/100*R*.95;S('circle',{cx:hx,cy:cy,r:7,fill:'#EF4444',stroke:'#fff','stroke-width':2},lay);
 // risk meter
 var chalked=Math.abs(off)/100;var risk;
 if(st==='ok')risk=Math.max(0,chalked-.7)*2.2;else if(st==='edge')risk=Math.min(1,Math.max(0,chalked-.25)*2.2);else risk=Math.min(1,.28+chalked*.5);
 risk=Math.min(1,risk);
 S('text',{x:300,y:70,'font-size':13,'font-weight':700,fill:'#38423E'},lay,t("滑桿風險","Miscue risk","滑杆风险"));
 S('rect',{x:300,y:84,width:130,height:16,rx:8,fill:'#E2E8E1'},lay);
 S('rect',{x:300,y:84,width:Math.max(6,130*risk),height:16,rx:8,fill:risk<.3?'#22C55E':risk<.65?'#F59E0B':'#EF4444'},lay);
 S('text',{x:300,y:130,'font-size':12,fill:'#38423E'},lay,risk<.3?t("低","Low","低"):risk<.65?t("中","Medium","中"):t("高","High","高"));
 var d=st==='ok'?t("<b class=\"ok\">均勻一層。</b>粉蓋滿桿頭，是理想狀態；打偏離中心也不容易滑桿。","<b class=\"ok\">An even layer.</b> The chalk covers the whole tip: the ideal state, so off-centre hits rarely slip.","<b class=\"ok\">均匀一层。</b>粉盖满杆头，是理想状态；打偏离中心也不容易滑杆。"):st==='edge'?t("<b class=\"bad\">邊緣沒有粉。</b>打偏離中心的擊點時，桿頭邊緣沒有摩擦，容易滑桿。","<b class=\"bad\">Bare edges.</b> On off-centre hits the edge of the tip has no grip, so it slips easily.","<b class=\"bad\">边缘没有粉。</b>打偏离中心的击点时，杆头边缘没有摩擦，容易滑杆。"):t("<b class=\"bad\">太厚結塊。</b>粉塊不穩，會令擊球不一致，也容易弄髒母球。","<b class=\"bad\">Too thick and lumpy.</b> The chalk is unstable, so contact is inconsistent and it can mark the cue ball.","<b class=\"bad\">太厚结块。</b>粉块不稳，会令击球不一致，也容易弄脏母球。");
 b.out.innerHTML=d+'<br>'+t("（示意圖，不代表精確機率。）","(Illustration only, not exact odds.)","（示意图，不代表精确几率。）");
 var bb=b.ctr.querySelectorAll('button');['ok','edge','thick'].forEach(function(k,i){bb[i].setAttribute('aria-pressed',k===st)});
}
btn(b.ctr,t("均勻一層","Even layer","均匀一层"),function(){st='ok';draw()},true);btn(b.ctr,t("邊緣沒有粉","Bare edges","边缘没有粉"),function(){st='edge';draw()});btn(b.ctr,t("太厚結塊","Too thick","太厚结块"),function(){st='thick';draw()});
range(b.ctr,t("擊點偏離中心","Hit point off centre","击点偏离中心"),0,100,0,1,function(v){off=v;draw()},function(v){return v+'%'});
draw();
});

/* ---------- sizes ---------- */
IX.reg('sizes',function(host,m,o){
var t=m.t,k=0;
var D=[{n:t("中式八球","Chinese 8-ball","中式八球"),w:254,h:127,bd:57,pr:1.5,c:'#2E8B57'},{n:t("美式九球","American 9-ball","美式九球"),w:254,h:127,bd:57,pr:2,c:'#2E8B57'},{n:t("斯諾克","Snooker","斯诺克"),w:357,h:178,bd:52.5,pr:1.6,c:'#2E8B57'}];
var b=box(host,{vb:'0 0 480 250',tag:t("互動","INTERACTIVE","互动"),title:t("揀一種玩法，比較球臺、球和袋口","Pick a game to compare table, ball and pocket","拣一种玩法，比较球台、球和袋口"),label:t("三種玩法大小比較","Size comparison of three games","三种玩法大小比较")});
var svg=b.svg;S('rect',{width:480,height:250,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var d=D[k];var sc=300/357;
 S('rect',{x:20,y:30,width:357*sc,height:178*sc,rx:6,fill:'none',stroke:'#C9D4CB','stroke-dasharray':'5 4'},lay);S('text',{x:20,y:22,'font-size':11,fill:'#66706B'},lay,t("斯諾克球臺大小（參考線）","Snooker table size (reference)","斯诺克球台大小（参考线）"));
 S('rect',{x:20,y:30,width:d.w*sc,height:d.h*sc,rx:6,fill:d.c,stroke:'#5B3A1F','stroke-width':6},lay);
 S('text',{x:20+d.w*sc/2,y:30+d.h*sc/2+4,'text-anchor':'middle','font-size':14,'font-weight':700,fill:'#fff'},lay,d.w+' × '+d.h+' cm');
 // ball vs pocket
 var cx=410,cy=70,bd=34*(d.bd/57),pd=bd*d.pr;
 S('circle',{cx:cx,cy:cy+40,r:pd/2*1.35,fill:'#0c0f0d'},lay);
 S('circle',{cx:cx,cy:cy+40,r:bd/2*1.35,fill:'#F4C20D',stroke:'#fff','stroke-width':2},lay);
 S('text',{x:cx,y:cy-14,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#38423E'},lay,t("袋口和球","Pocket vs ball","袋口和球"));
 S('text',{x:cx,y:cy+110,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#15803D'},lay,t("袋口 ≈ 球徑 ","Pocket ≈ "+d.pr+"× ball")+(m.lg==='en'?'':d.pr+' 倍'));
 S('text',{x:cx,y:cy+128,'text-anchor':'middle','font-size':11,fill:'#38423E'},lay,t("球徑約 ","Ball ≈ ","球径约 ")+d.bd+' mm');
 b.out.innerHTML='<b>'+d.n+'</b>：'+t("球臺內沿 ","Table "+d.w+' × '+d.h+' cm, ball ≈ '+d.bd+' mm, pocket ≈ '+d.pr+'× the ball. ')+(m.lg==='en'?'':d.w+' × '+d.h+' 厘米，球徑約 '+d.bd+' 毫米，袋口約為球徑 '+d.pr+' 倍。')+(k===0?t("　中式八球用大球，袋口卻只有約 1.5 倍球徑，是三者之中最緊的。","  Chinese 8-ball uses big balls with the tightest pockets of the three.","　中式八球用大球，袋口却只有约 1.5 倍球径，是三者之中最紧的。"):'');
 var bb=b.ctr.querySelectorAll('button');for(var i=0;i<3;i++)bb[i].setAttribute('aria-pressed',i===k);
}
D.forEach(function(d,i){btn(b.ctr,d.n,function(){k=i;draw()},i===0)});
draw();
});

/* ---------- timeline ---------- */
IX.reg('timeline',function(host,m,o){
var t=m.t;
var SET={
solo:{u:t(" 分鐘"," min"," 分钟"),max:30,ttl:t("30 分鐘練習計劃：拖動時間看每一段","30-minute plan: drag the time to see each block","30 分钟练习计划：拖动时间看每一段"),segs:[
 [0,5,t("熱身","Warm-up","热身"),t("直線出桿。母球放在開球線中間，沿球臺中線打向對面庫邊，看它能否直線彈回。打十次，記錄有幾次回到中線上。","Straight strokes. Put the cue ball on the head string centre, shoot down the centre line and see if it comes straight back. Ten tries; count how many return to the line.","直线出杆。母球放在开球线中间，沿球台中线打向对面库边，看它能否直线弹回。打十次，记录有几次回到中线上。"),'#9CCFB0'],
 [5,15,t("入袋","Potting","入袋"),t("直球 5 分鐘：目標球放在底袋前約 30 厘米，母球在同一直線後方，連續打十球。角度球 5 分鐘：母球移到一側，用假想球方法再打十球。","Straight pots for 5 min: object ball about 30 cm from the corner pocket, cue ball in line behind it, ten shots. Angled pots for 5 min: move the cue ball to one side and use the ghost-ball method, ten shots.","直球 5 分钟：目标球放在底袋前约 30 厘米，母球在同一直线后方，连续打十球。角度球 5 分钟：母球移到一侧，用假想球方法再打十球。"),'#4FAE7A'],
 [15,25,t("走位","Position","走位"),t("用同一個直球練三種母球控制，每種打十球：定桿（停在原位）、跟桿（約一個球桿長度內）、縮桿（退回約半個球桿長度）。","Use one straight shot to practise three cue-ball controls, ten each: stun (stays put), follow (within about one cue length), draw (back about half a cue length).","用同一个直球练三种母球控制，每种打十球：定杆（停在原位）、跟杆（约一个球杆长度内）、缩杆（退回约半个球杆长度）。"),'#1F7A4A'],
 [25,30,t("小清檯","Mini run-out","小清台"),t("把五顆目標球隨意撒在臺面上，試一口氣全部打進，順序自己決定。失敗就重新撒球，記下五次裏成功了幾次。","Scatter five object balls and try to clear them in one visit, in any order. If you fail, scatter again; note how many of five attempts succeed.","把五颗目标球随意撒在台面上，试一口气全部打进，顺序自己决定。失败就重新撒球，记下五次里成功了几次。"),'#14532D']]},
team:{u:'',max:150,ttl:t("團建活動約兩個半小時：拖動看流程","A 2.5-hour team event: drag to follow the flow","团建活动约两个半小时：拖动看流程"),segs:[
 [0,15,t("報到 · 分隊","Check-in · teams","报到 · 分队"),t("15 分鐘：報到，並分隊。","15 min: check in and form teams.","15 分钟：报到，并分队。"),'#C8DDCF'],
 [15,35,t("教學 · 基本動作","Coaching · basics","教学 · 基本动作"),t("20 分鐘：基本動作教學，讓新手掌握站姿、手架和出桿。","20 min: basic coaching so beginners learn stance, bridge and stroke.","20 分钟：基本动作教学，让新手掌握站姿、手架和出杆。"),'#8FB8A2'],
 [35,65,t("技術挑戰 · 三個挑戰站","Skill stations · 3 stations","技术挑战 · 三个挑战站"),t("30 分鐘：三個技術挑戰站，每人都有機會為隊伍得分。","30 min: three skill stations; everyone can score for the team.","30 分钟：三个技术挑战站，每人都有机会为队伍得分。"),'#1F5E4E'],
 [65,125,t("隊際接力賽 · 每人輪流出桿","Team relay · everyone takes a shot","队际接力赛 · 每人轮流出杆"),t("60 分鐘：隊際接力賽，每人每次只打一桿，由隊友接手。","60 min: the team relay, one shot each, then a teammate takes over.","60 分钟：队际接力赛，每人每次只打一杆，由队友接手。"),'#2F7D68'],
 [125,150,t("總結 · 頒獎 · 合照留念","Wrap-up · prizes · photo","总结 · 颁奖 · 合照留念"),t("25 分鐘：總結、頒獎和合照留念。","25 min: wrap-up, prizes and a group photo.","25 分钟：总结、颁奖和合照留念。"),'#F2D074']]},
teens:{u:t(" 週"," wk"," 周"),max:8,ttl:t("暑假兩個月學桌球：拖動看每個階段","Learning pool over a summer: drag to see each stage","暑假两个月学台球：拖动看每个阶段"),segs:[
 [0,2,t("第 1–2 週","Weeks 1–2","第 1–2 周"),t("學站姿、手架和出桿。","Learn stance, bridge and stroke.","学站姿、手架和出杆。"),'#9CCFB0'],
 [2,4,t("第 3–4 週","Weeks 3–4","第 3–4 周"),t("跟着「30 分鐘練習計劃」練習入袋。","Follow the 30-minute plan to practise potting.","跟着“30 分钟练习计划”练习入袋。"),'#4FAE7A'],
 [4,8,t("第 5 週起","Week 5 on","第 5 周起"),t("學走位，並和同學比賽。","Learn position play and play matches with friends.","学走位，并和同学比赛。"),'#1F7A4A']]}
};
var S0=SET[o.set||'solo'];var v=0;
var b=box(host,{vb:'0 0 420 130',tag:t("互動","INTERACTIVE","互动"),title:S0.ttl,label:S0.ttl});
var svg=b.svg;S('rect',{width:420,height:130,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg),x0=24,W=372;
function X(val){return x0+val/S0.max*W}
function cur(){for(var i=0;i<S0.segs.length;i++)if(v<S0.segs[i][1]||i===S0.segs.length-1)return i}
function fmt(val){if(o.set==='team'){var h=Math.floor(val/60),mm=val%60;return h+':'+(mm<10?'0':'')+mm}return val+S0.u}
function draw(){lay.innerHTML='';var c=cur();
 S0.segs.forEach(function(s,i){var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':s[2]},lay);
  S('rect',{x:X(s[0])+1,y:44,width:X(s[1])-X(s[0])-2,height:i===c?46:36,rx:6,fill:s[4],opacity:i===c?1:.7},g);
  var wd=X(s[1])-X(s[0]);if(wd>56)S('text',{x:X(s[0])+wd/2,y:i===c?72:66,'text-anchor':'middle','font-size':wd>100?12:10.5,'font-weight':700,fill:(s[4]==='#C8DDCF'||s[4]==='#9CCFB0'||s[4]==='#F2D074'||s[4]==='#8FB8A2')?'#0E1511':'#fff'},g,s[2].split(' · ')[0]);
  g.addEventListener('click',function(){v=Math.round((s[0]+s[1])/2*(o.set==='team'?1:1));draw()});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();v=s[0];draw()}})});
 S('line',{x1:X(v),y1:30,x2:X(v),y2:104,stroke:'#0E1511','stroke-width':2.5},lay);S('circle',{cx:X(v),cy:30,r:6,fill:'#0E1511'},lay);
 S('text',{x:X(v),y:122,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#0E1511'},lay,fmt(v));
 var s=S0.segs[c];b.out.innerHTML='<b>'+s[2]+'</b>：'+s[3];
}
range(b.ctr,t("時間","Time","时间"),0,S0.max,0,o.set==='team'?5:o.set==='teens'?1:1,function(x){v=x;draw()},fmt);
draw();
});

/* ---------- cycle (focus routine) ---------- */
IX.reg('cycle',function(host,m,o){
var t=m.t,k=0,timer=null;
var ST=[[t("看","Look","看"),t("由袋口看回來","Look from the pocket back to the ball","由袋口看回来")],[t("想","Think","想"),t("決定擊點和力度","Decide hit point and pace","决定击点和力度")],[t("站","Stand","站"),t("站好、架好","Stand and set your bridge","站好、架好")],[t("試","Rehearse","试"),t("試桿兩三次","Two or three practice strokes","试杆两三次")],[t("打","Strike","打"),t("平順出桿","A smooth stroke","平顺出杆")],[t("停","Hold","停"),t("保持姿勢至球停","Stay down until the ball stops","保持姿势至球停")]];
var b=box(host,{vb:'0 0 420 300',tag:t("互動","INTERACTIVE","互动"),title:t("出桿前流程：每一桿都走一次","Pre-shot routine: run it every shot","出杆前流程：每一杆都走一次"),label:t("出桿前專注流程","Pre-shot focus routine","出杆前专注流程")});
var svg=b.svg;S('rect',{width:420,height:300,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
var cx=210,cy=150,R=100;
function P(i){var a=-Math.PI/2+i*Math.PI/3;return [cx+Math.cos(a)*R,cy+Math.sin(a)*R]}
function draw(){lay.innerHTML='';
 S('circle',{cx:cx,cy:cy,r:R,fill:'none',stroke:'#C9D4CB','stroke-width':3},lay);
 S('path',{d:'M'+P(0)[0]+','+P(0)[1]+' A'+R+','+R+' 0 '+(k>=3?1:0)+' 1 '+P(k)[0]+','+P(k)[1],fill:'none',stroke:'#22C55E','stroke-width':5,'stroke-linecap':'round'},lay);
 ST.forEach(function(s,i){var p=P(i);var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':s[0]+'：'+s[1]},lay);
  S('circle',{cx:p[0],cy:p[1],r:i===k?26:22,fill:i===k?'#15803D':'#1F5E4E'},g);S('text',{x:p[0],y:p[1]+6,'text-anchor':'middle','font-size':i===k?20:17,'font-weight':900,fill:'#fff'},g,s[0]);
  g.addEventListener('click',function(){k=i;stop();draw()});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();k=i;stop();draw()}})});
 S('text',{x:cx,y:cy-4,'text-anchor':'middle','font-size':15,'font-weight':900,fill:'#0E1511'},lay,t("每一桿","Every shot","每一杆"));S('text',{x:cx,y:cy+18,'text-anchor':'middle','font-size':15,'font-weight':900,fill:'#0E1511'},lay,t("都走一次","run it once","都走一次"));
 b.out.innerHTML='<b>'+(k+1)+'. '+ST[k][0]+'</b>：'+ST[k][1]+(k===5?'<br>'+t("失誤之後：站直身子、深呼吸一次，重新由「看」開始。","After a miss: stand up, take one breath and start again from Look.","失误之后：站直身子、深呼吸一次，重新由“看”开始。"):'');
}
function stop(){if(timer){clearInterval(timer);timer=null;pb.textContent=t("自動播放","Auto-play","自动播放")}}
var pb=btn(b.ctr,t("自動播放","Auto-play","自动播放"),function(){if(timer){stop();return}pb.textContent=t("停止","Stop","停止");timer=setInterval(function(){k=(k+1)%6;draw()},1500)});
btn(b.ctr,t("下一步","Next","下一步"),function(){stop();k=(k+1)%6;draw()});
draw();
});

/* ---------- phone: member page Space Pilot in an iPhone frame ---------- */
IX.reg('phone',function(host,m,o){
var t=m.t;
var SC={
mho:{n:t("會員頁","Member page","会员页"),p:[[392,440,t("會員頁的 Space Pilot 按鈕：撳入去就睇到你的計分紀錄。","The Space Pilot button on the member home page: tap it to open your match records.","会员页的 Space Pilot 按钮：揿入去就睇到你的计分纪录。")],[362,200,t("你的會員卡和 QR 碼。","Your member card and QR code.","你的会员卡和 QR 码。")]]},
mov:{n:t("總覽","Overview","总览"),p:[
 [408,200,t("三個分頁：總覽、對戰、精華與相片。","Three tabs: Overview, Matches, and Clips & photos.","三个分页：总览、对战、精华与相片。")],
 [215,312,t("場數、勝場、勝率和最長連勝。","Matches, wins, win rate and longest streak.","场数、胜场、胜率和最长连胜。")],
 [392,564,t("最常對手，以及你和他的對戰場數與勝場。","Most played opponent, with the number of matches and your wins.","最常对手，以及你和他的对战场数与胜场。")],
 [340,692,t("AI 戰績分析：用你的對戰數據寫成短評和建議，對手姓名不會傳送給 AI。","AI performance review: a short summary and tips from your match data. Opponent names are not sent to the AI.","AI 战绩分析：用你的对战数据写成短评和建议，对手姓名不会传送给 AI。")]]},
mch:{n:t("進步曲線","Progress","进步曲线"),p:[
 [408,262,t("全年進步曲線：每月勝率。","Progress for the year: win rate by month.","全年进步曲线：每月胜率。")],
 [400,350,t("每個月的勝率變化，一眼睇到有冇進步。","Monthly win rate, so you can see at a glance whether you are improving.","每个月的胜率变化，一眼睇到有冇进步。")],
 [408,560,t("對手紀錄（Rival）：和每位對手的勝負比數。","Rivals: your win-loss score against each opponent.","对手纪录（Rival）：和每位对手的胜负比数。")]]},
mma:{n:t("對戰","Matches","对战"),p:[
 [408,200,t("對戰分頁：輪流賽和對戰紀錄。","Matches tab: round-robin events and match history.","对战分页：轮流赛和对战纪录。")],
 [146,346,t("輪流賽的賽制，這裏係循環賽。","The format of the event; this one is a round robin.","轮流赛的赛制，这里系循环赛。")],
 [318,392,t("賽事完成進度。","How much of the event is complete.","赛事完成进度。")],
 [300,478,t("名次、球手同每人的勝負。","Rank, player, and each player's wins and losses.","名次、球手同每人的胜负。")],
 [336,641,t("展開睇每一場的賽果。","Expand to see the result of every match.","展开睇每一场的赛果。")]]}
};
var keys=o.s||['mho','mov','mch','mma'],cur=0,pin=0;host.innerHTML='';
H('div',{class:'ixt'},host,'<i>'+t("真實畫面","REAL SCREEN","真实画面")+'</i><span>'+t('會員頁的 <span class="spf">Space Pilot</span>','<span class="spf">Space Pilot</span> on the member page')+'</span>');
var tabs=H('div',{class:'ixtabs',role:'tablist'},host);
var wrap=H('div',{class:'iphone-wrap'},host);var frame=H('div',{class:'iphone'},wrap);var shot=H('div',{class:'shot',role:'img'},frame);
var svg=S('svg',{viewBox:'0 0 430 932'},shot);
var out=H('div',{class:'ixr','aria-live':'polite'},host);
H('div',{class:'ixr',style:'background:none;border:0;padding:0 4px;min-height:0;font-size:13px;color:#66706B'},host,t("示範畫面（名字和數字為虛構示範）。按畫面上的數字看說明。","Demo screen (fictional names and numbers). Tap the numbers on the screen for notes.","示范画面（名字和数字为虚构示范）。按画面上的数字看说明。"));
var cta=H('a',{class:'ixcta',href:'https://space8.com.hk/member',target:'_blank',rel:'noopener'},host,t('登入會員頁，睇你的 Space Pilot','Open your member page and Space Pilot','登录会员页，看你的 Space Pilot')+' <span aria-hidden="true">→</span>');
function draw(){var s=SC[keys[cur]];shot.className='shot shot-'+keys[cur];shot.setAttribute('aria-label',s.n);svg.innerHTML='';
 s.p.forEach(function(p,i){var g=S('g',{class:'pin'+(i===pin?' on':''),tabindex:0,role:'button','aria-label':(i+1)+'. '+p[2],transform:'translate('+p[0]+','+p[1]+') scale(.6)'},svg);
  S('circle',{class:'p',r:16},g);S('circle',{class:'d',r:16},g);S('text',null,g,i+1);
  var go=function(){pin=i;show()};g.addEventListener('click',go);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});show()}
function show(){var s=SC[keys[cur]];if(pin>=s.p.length)pin=0;var pins=svg.querySelectorAll('.pin');for(var i=0;i<pins.length;i++)pins[i].setAttribute('class','pin'+(i===pin?' on':''));out.innerHTML='<b>'+(pin+1)+'.</b> '+s.p[pin][2]}
keys.forEach(function(k,i){var b=H('button',{type:'button',role:'tab','aria-selected':i===0?'true':'false'},tabs,SC[k].n);b.addEventListener('click',function(){cur=i;pin=0;var bs=tabs.children;for(var j=0;j<bs.length;j++)bs[j].setAttribute('aria-selected',j===i?'true':'false');draw()})});
draw();
});

/* ---------- steps (generic clickable flow) ---------- */
IX.reg('steps',function(host,m,o){
var t=m.t,k=0;
var SETS={
flow8:{ttl:t("一局黑 8 的流程：點每一步看重點","Flow of one 8-ball game: tap each step","一局黑 8 的流程：点每一步看重点"),it:[
 [t("爭開球權","Lag","争开球权"),t("開打前，兩人各把一顆球放在開球線後，同時打向對面短邊，停得最接近開球一方短邊的先開球。","Each player puts a ball behind the head string and shoots at the far short rail; the ball stopping closest to the head-end short rail breaks first.","开打前，两人各把一颗球放在开球线后，同时打向对面短边，停得最接近开球一方短边的先开球。")],
 [t("擺球","Rack","摆球"),t("用三角框把 15 顆球排緊，黑 8 放正中。","Rack all 15 balls tightly with the 8 in the centre.","用三角框把 15 颗球排紧，黑 8 放正中。")],
 [t("開球","Break","开球"),t("合法開球：最少一顆目標球入袋，或最少四顆目標球碰庫。","A legal break: at least one object ball pocketed, or at least four object balls to a rail.","合法开球：最少一颗目标球入袋，或最少四颗目标球碰库。")],
 [t("分組","Groups","分组"),t("開球後球局開放；常見做法是開球後第一顆合法進球決定組別。一方打細（1–7），一方打大（9–15）。","The table is open after the break; a common rule is that the first legal pocketed ball after the break decides groups. One side plays solids (1–7), the other stripes (9–15).","开球后球局开放；常见做法是开球后第一颗合法进球决定组别。一方打细（1–7），一方打大（9–15）。")],
 [t("清七顆球","Clear 7","清七颗球"),t("輪流擊球；打進自己一組的球而且沒有犯規，就可以繼續打。","Take turns; pocket a ball of your own group without fouling and you shoot again.","轮流击球；打进自己一组的球而且没有犯规，就可以继续打。")],
 [t("打黑 8","Pot the 8","打黑 8"),t("自己一組全部打進後，合法打進黑 8 就贏。","Once your group is cleared, legally pocket the 8 to win.","自己一组全部打进后，合法打进黑 8 就赢。")]]},
breakfix:{ttl:t("開球四步：點每一步","The break in four steps: tap each","开球四步：点每一步"),it:[
 [t("1 檢查球堆","1 Check the rack","1 检查球堆"),t("球堆要排緊，球堆擺得鬆，技術再好也散不開。","The rack must be tight; a loose rack will not spread however good the break is.","球堆要排紧，球堆摆得松，技术再好也散不开。")],
 [t("2 放母球","2 Place the cue ball","2 放母球"),t("A：開球線後正中，直線撞頂球；B：離長邊約一至兩格，斜斜撞頂球。","A: centre behind the head string, straight at the head ball. B: one or two diamonds from the long rail, angled at the head ball.","A：开球线后正中，直线撞顶球；B：离长边约一至两格，斜斜撞顶球。")],
 [t("3 撞正頂球","3 Hit the head ball square","3 撞正顶球"),t("擊點打母球正中或略低。撞得正，力量直接傳入整個球堆；撞得太薄，球堆散不開，母球被彈向一邊。","Hit the cue ball at centre or slightly low. A square hit sends power through the whole rack; too thin and the rack stays tight and the cue ball is pushed aside.","击点打母球正中或略低。撞得正，力量直接传入整个球堆；撞得太薄，球堆散不开，母球被弹向一边。")],
 [t("4 準比大力重要","4 Accuracy over power","4 准比大力重要"),t("撞不正的大力開球，效果往往不如撞得正的中等力度。開球後看母球：停在臺中間附近、沒有亂彈，就是好開球。","A powerful but crooked break is usually worse than a square break at medium pace. After the break, a cue ball near the middle that has not bounced wildly is a good result.","撞不正的大力开球，效果往往不如撞得正的中等力度。开球后看母球：停在台中间附近、没有乱弹，就是好开球。")]]},
pos4:{ttl:t("走位四原則：點每一條","Four position principles: tap each","走位四原则：点每一条"),it:[
 [t("1 目標是一個區域","1 Aim for a zone","1 目标是一个区域"),t("下一球有一個又長又窄的位置區。目標是停進區域，不用停在某一點。","The next ball has a long, narrow zone. Aim for the zone, not one exact spot.","下一球有一个又长又窄的位置区。目标是停进区域，不用停在某一点。")],
 [t("2 留一點角度","2 Leave a small angle","2 留一点角度"),t("直球限制多；讓母球停在下一球旁邊，留一個不太薄的小角度，走位選擇較多。","Straight shots limit you. Leave the cue ball beside the next ball with a not-too-thin angle for more options.","直球限制多；让母球停在下一球旁边，留一个不太薄的小角度，走位选择较多。")],
 [t("3 沿着線走","3 Travel along the line","3 沿着线走"),t("沿着下一球的入袋線走進位置區，力度大一點或小一點，母球仍然在線上。","Travel along the next ball's pocket line into the zone; a little more or less pace still leaves you on the line.","沿着下一球的入袋线走进位置区，力度大一点或小一点，母球仍然在线上。")],
 [t("4 用最簡單的方法","4 Use the simplest method","4 用最简单的方法"),t("力度越小越好控制，擊點越接近中心越穩定，並避開袋口附近和其他球。","Lower pace is easier to control, hits near centre are steadier, and avoid routes near pockets or other balls.","力度越小越好控制，击点越接近中心越稳定，并避开袋口附近和其他球。")]]},
safe3:{ttl:t("防守的底線和三種方法","The safety rule and three methods","防守的底线和三种方法"),it:[
 [t("底線：不能犯規","Bottom line: no foul","底线：不能犯规"),t("母球要先碰自己的球，之後要有球碰庫或有球入袋。輕力防守最容易忘記這一點。","The cue ball must hit your own ball first, then a ball must reach a rail or be pocketed. Soft safeties are where people forget this.","母球要先碰自己的球，之后要有球碰库或有球入袋。轻力防守最容易忘记这一点。")],
 [t("方法一：藏母球","Method 1: hide the cue ball","方法一：藏母球"),t("把母球停在自己的球後面，令對手的球和母球之間沒有直線。","Leave the cue ball behind your own balls so there is no straight line to the opponent's balls.","把母球停在自己的球后面，令对手的球和母球之间没有直线。")],
 [t("方法二：拉開距離","Method 2: distance","方法二：拉开距离"),t("找不到藏球位置，就讓母球停得離對手的球很遠，而且貼邊，對手瞄準誤差大、擊點受限。","If you cannot hide it, leave the cue ball far from the opponent's balls and on the rail: long aim errors and restricted hit points.","找不到藏球位置，就让母球停得离对手的球很远，而且贴边，对手瞄准误差大、击点受限。")],
 [t("方法三：順便解決問題","Method 3: fix problems too","方法三：顺便解决问题"),t("用防守球輕輕撞開自己貼在一起的球，或把自己的球推近袋口，同時擋住對手的路線。","Use the safety to separate your own clustered balls or move a ball near a pocket while blocking the opponent's line.","用防守球轻轻撞开自己贴在一起的球，或把自己的球推近袋口，同时挡住对手的路线。")]]},
reg:{ttl:t("帶朋友來打：報到流程","Bringing friends: the check-in flow","带朋友来打：报到流程"),it:[
 [t("預訂者掃碼入場","Booker scans in","预订者扫码入场"),t("預訂的人用會員 QR Code 開門。","The person who booked opens the door with their member QR code.","预订的人用会员 QR Code 开门。")],
 [t("會員朋友掃碼報到","Member friends scan","会员朋友扫码报到"),t("在 Space Pilot 的歡迎畫面，用自己手機裏的會員 QR Code 登記為今日球友。","On the Space Pilot welcome screen, they scan their own member QR code to join today's players.","在 Space Pilot 的欢迎画面，用自己手机里的会员 QR Code 登记为今日球友。")],
 [t("非會員按「新增訪客」","Non-members: Add guest","非会员按“新增访客”"),t("名稱預設為「訪客 A」，可以點擊改成朋友的名字。","The name defaults to “Guest A”; tap to change it to your friend's name.","名称预设为“访客 A”，可以点击改成朋友的名字。")],
 [t("開始比賽","Start the match","开始比赛"),t("選擇賽制，就可以開打。訪客的記錄會保存在預訂者的對戰紀錄裏。","Choose a format and play. Guest results are kept in the booker's match history.","选择赛制，就可以开打。访客的记录会保存在预订者的对战纪录里。")]]},
route:{ttl:t("新蒲崗、鑽石山、啟德：一日路線","Sau Mau Ping area day route: tap each stop","新蒲岗、钻石山、启德：一日路线"),it:[
 [t("上午：鑽石山","Morning: Diamond Hill","上午：钻石山"),t("到南蓮園池散步，再逛荷里活廣場。","Stroll Nan Lian Garden, then browse Plaza Hollywood.","到南莲园池散步，再逛荷里活广场。")],
 [t("中午：新蒲崗","Noon: San Po Kong","中午：新蒲岗"),t("到工廈咖啡店或老字號粉麵店食午飯。","Lunch at a factory-building café or an old-style noodle shop.","到工厦咖啡店或老字号粉面店食午饭。")],
 [t("下午：打桌球","Afternoon: pool","下午：打台球"),t("在 SPACE8 預訂一兩小時，避開最熱的時段。","Book one or two hours at SPACE8 and avoid the hottest part of the day.","在 SPACE8 预订一两小时，避开最热的时段。")],
 [t("傍晚：啟德","Evening: Kai Tak","傍晚：启德"),t("到承豐道公園看日落，再到啟德食晚飯。","Watch the sunset at Shing Fung Road Park, then dinner in Kai Tak.","到承丰道公园看日落，再到启德食晚饭。")]]},
alone:{ttl:t("一個人打球：三個顧慮，三個答案","Playing alone: three worries, three answers","一个人打球：三个顾虑，三个答案"),it:[
 [t("怕被人看","Worried about being watched","怕被人看"),t("在獨立球室裏，只有你一個人，不會有旁人目光。","In a private room it is just you; nobody is watching.","在独立球室里，只有你一个人，不会有旁人目光。")],
 [t("怕打得差","Worried about playing badly","怕打得差"),t("一個人打，正是練好的機會；每個高手都由打不準開始。","Playing alone is the chance to improve; every strong player started out missing.","一个人打，正是练好的机会；每个高手都由打不准开始。")],
 [t("不知道做甚麼","Not sure what to do","不知道做什么"),t("跟着「30 分鐘練習計劃」，由熱身練到小清檯；也可以練走位、開球或黐邊球。","Follow the 30-minute plan from warm-up to mini run-out; or practise position, the break or rail shots.","跟着“30 分钟练习计划”，由热身练到小清台；也可以练走位、开球或黐边球。")]]},
date:{ttl:t("約會三個小遊戲：點選看玩法","Three date-night games: tap one","约会三个小游戏：点选看玩法"),it:[
 [t("十球挑戰","Ten-ball challenge","十球挑战"),t("一顆目標球放在袋口附近，母球自由擺放，每人輪流打十球，每一球換一個袋口，入球多的勝出。","Put one object ball near a pocket, cue ball anywhere. Take turns for ten shots, changing pocket each shot; most pots wins.","一颗目标球放在袋口附近，母球自由摆放，每人轮流打十球，每一球换一个袋口，入球多的胜出。")],
 [t("合作清檯","Co-op clear","合作清台"),t("兩人是隊友，輪流出桿，合力把球全部打進，記錄一共用了多少桿，下次挑戰打破紀錄。","You are teammates, taking turns to clear the balls together; record the number of shots and try to beat it next time.","两人是队友，轮流出杆，合力把球全部打进，记录一共用了多少杆，下次挑战打破纪录。")],
 [t("指定袋口","Chosen pocket","指定袋口"),t("每局指定一個袋口，只有打進這個袋口的球才計分，每局換一個袋。考驗走位和計劃。","Each round names one pocket and only balls potted there score. It tests position and planning.","每局指定一个袋口，只有打进这个袋口的球才计分，每局换一个袋。考验走位和计划。")],
 [t("讓球方法","Handicaps","让球方法"),t("較強的一方只可以用中袋入球或每球報袋；較弱的一方每局有兩次重打，或母球每桿可自由擺放。","The stronger player may only use side pockets or must call every pocket; the weaker gets two retakes per game or ball-in-hand every shot.","较强的一方只可以用中袋入球或每球报袋；较弱的一方每局有两次重打，或母球每杆可自由摆放。")]]}
};
var S0=SETS[o.set];var n=S0.it.length;
var b=box(host,{vb:'0 0 420 150',tag:t("互動","INTERACTIVE","互动"),title:S0.ttl,label:S0.ttl});
var svg=b.svg;S('rect',{width:420,height:150,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function X(i){return n===1?210:52+i*(316/(n-1))}
function draw(){lay.innerHTML='';
 S('line',{x1:X(0),y1:56,x2:X(n-1),y2:56,stroke:'#C9D4CB','stroke-width':4,'stroke-linecap':'round'},lay);
 S('line',{x1:X(0),y1:56,x2:X(k),y2:56,stroke:'#22C55E','stroke-width':4,'stroke-linecap':'round'},lay);
 S0.it.forEach(function(s,i){var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':s[0]},lay);
  S('circle',{cx:X(i),cy:56,r:i===k?20:16,fill:i<=k?'#15803D':'#fff',stroke:'#15803D','stroke-width':3},g);
  S('text',{x:X(i),y:62,'text-anchor':'middle','font-size':i===k?18:15,'font-weight':900,fill:i<=k?'#fff':'#15803D'},g,i+1);
  var lb=s[0].replace(/^\d\s?/,''),ls=[],pp=lb.split(/[：:]/);
  if(pp.length>1)ls=[pp[0]+(m.lg==='en'?':':'：'),pp.slice(1).join(':')];else{var ln=m.lg==='en'?(n>=6?9:12):(n>=6?4:6);for(var q=0;q<lb.length;q+=ln)ls.push(lb.slice(q,q+ln))}
  ls.slice(0,3).forEach(function(l,q){S('text',{x:X(i),y:98+q*14,'text-anchor':'middle','font-size':11.5,'font-weight':i===k?800:600,fill:'#0E1511'},g,l)});
  g.addEventListener('click',function(){k=i;draw()});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();k=i;draw()}})});
 b.out.innerHTML='<b>'+S0.it[k][0]+'</b><br>'+S0.it[k][1];
}
btn(b.ctr,t("上一步","Back","上一步"),function(){k=Math.max(0,k-1);draw()});btn(b.ctr,t("下一步","Next","下一步"),function(){k=Math.min(n-1,k+1);draw()});
draw();
});

/* ---------- compare (option chips x rows with bars) ---------- */
IX.reg('compare',function(host,m,o){
var t=m.t;
var SETS={
dates:{ttl:t("約會活動：揀一個，看它在每項的表現","Date activities: pick one to see how it scores","约会活动：拣一个，看它在每项的表现"),op:[t("桌球","Pool","台球"),t("保齡球","Bowling","保龄球"),t("密室逃脫","Escape room","密室逃脱")],
 rows:[[t("聊天機會","Chat time","聊天机会"),[5,3,2],[t("每桿之間都可以聊","You can talk between shots","每杆之间都可以聊"),t("環境較嘈吵","Noisier","环境较嘈吵"),t("專注解謎","Focused on puzzles","专注解谜")]],
 [t("私人空間","Privacy","私人空间"),[5,2,5],[t("獨立球室可以只有兩個人","A private room just for two","独立球室可以只有两个人"),t("通常在公共球道","Usually a shared lane","通常在公共球道"),t("房間內只有你們","Just your group in the room","房间内只有你们")]],
 [t("新手友善","Beginner-friendly","新手友善"),[4,5,3],[t("容易上手，有讓球玩法","Easy to start, with handicap games","容易上手，有让球玩法"),t("非常容易","Very easy","非常容易"),t("視乎主題難度","Depends on the theme","视乎主题难度")]],
 [t("體力要求","Physical effort","体力要求"),[1,3,2],[t("低","Low","低"),t("中","Medium","中"),t("低至中","Low to medium","低至中")]],
 [t("時間彈性","Time flexibility","时间弹性"),[5,3,1],[t("可按時段預訂，長短隨意","Book by slot, any length","可按时段预订，长短随意"),t("按局數計","By number of games","按局数计"),t("通常有固定時限","Usually a fixed limit","通常有固定时限")]]],
 fn:[t("想多聊天、慢慢認識：桌球。","To talk and get to know each other: pool.","想多聊天、慢慢认识：台球。"),t("想熱鬧、輕鬆，不用想太多：保齡球。","For lively and easy, no thinking: bowling.","想热闹、轻松，不用想太多：保龄球。"),t("想一起完成一件事：密室逃脫。","To achieve something together: escape room.","想一起完成一件事：密室逃脱。")]},
venue:{ttl:t("私人桌球房和傳統桌球室：看看分別","Private room vs traditional hall","私人台球房和传统台球室：看看分别"),op:[t("私人桌球房","Private room","私人台球房"),t("傳統桌球室","Traditional hall","传统台球室")],
 rows:[[t("私隱","Privacy","隐私"),[5,2],[t("只有自己人，不用在意旁人","Just your group, no onlookers","只有自己人，不用在意旁人"),t("身邊有其他客人","Other customers nearby","身边有其他客人")]],
 [t("氣氛","Atmosphere","气氛"),[3,5],[t("安靜、專注","Quiet and focused","安静、专注"),t("熱鬧，可以看到其他人打球","Lively; you can watch others play","热闹，可以看到其他人打球")]],
 [t("衛生","Hygiene","卫生"),[4,3],[t("使用人數較少，容易保持整潔","Fewer users, easier to keep tidy","使用人数较少，容易保持整洁"),t("視乎場地管理","Depends on management","视乎场地管理")]],
 [t("新手友善","For beginners","新手友善"),[5,3],[t("打得不好也不尷尬，可以慢慢學","No embarrassment; learn at your pace","打得不好也不尴尬，可以慢慢学"),t("可以觀摩別人，但部分新手會緊張","You can watch others, but some beginners feel nervous","可以观摩别人，但部分新手会紧张")]],
 [t("社交","Social","社交"),[3,5],[t("適合相熟的朋友","Good for friends you know","适合相熟的朋友"),t("有機會認識新球友","A chance to meet new players","有机会认识新球友")]]],
 fn:[t("想專心、想私人，選私人桌球房。","For focus and privacy, choose a private room.","想专心、想私人，选私人台球房。"),t("喜歡熱鬧、想觀摩高手，選傳統桌球室。","For atmosphere and watching strong players, choose a traditional hall.","喜欢热闹、想观摩高手，选传统台球室。")]}
};
var S0=SETS[o.set],k=0,RH=64;
var b=box(host,{vb:'0 0 420 '+(16+S0.rows.length*RH),tag:t("互動","INTERACTIVE","互动"),title:S0.ttl,label:S0.ttl});
var svg=b.svg;S('rect',{width:420,height:16+S0.rows.length*RH,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
var cols=['#15803D','#2563EB','#D97706'];
function draw(){lay.innerHTML='';
 S0.rows.forEach(function(r,i){var y=16+i*RH;
  S('text',{x:24,y:y+14,'font-size':13.5,'font-weight':800,fill:'#0E1511'},lay,r[0]);
  S('rect',{x:24,y:y+22,width:372,height:12,rx:6,fill:'#E2E8E1'},lay);
  S('rect',{x:24,y:y+22,width:Math.max(10,372*r[1][k]/5),height:12,rx:6,fill:cols[k]},lay);
  S0.op.forEach(function(_,j){if(j!==k)S('circle',{cx:24+372*r[1][j]/5,cy:y+28,r:4,fill:'none',stroke:'#94A39A','stroke-width':1.5},lay)});
  S('text',{x:24,y:y+50,'font-size':12,fill:'#38423E'},lay,r[2][k])});
 b.out.innerHTML='<b>'+S0.op[k]+'</b>：'+S0.fn[k]+'<br><span style="opacity:.75">'+t("空心圓點是其他選擇的位置。條長只是整體感覺的示意，不是量度數字。","Hollow dots mark the other options. Bar length is a rough impression, not a measurement.","空心圆点是其他选择的位置。条长只是整体感觉的示意，不是量度数字。")+'</span>';
 var bb=b.ctr.querySelectorAll('button');for(var i=0;i<bb.length;i++)bb[i].setAttribute('aria-pressed',i===k);
}
S0.op.forEach(function(nm,i){btn(b.ctr,nm,function(){k=i;draw()},i===0)});
draw();
});

/* ---------- rr (round robin / winner stays) ---------- */
IX.reg('rr',function(host,m,o){
var t=m.t,n=5,mode='rr';
var b=box(host,{vb:'0 0 420 250',tag:t("互動","INTERACTIVE","互动"),title:t("人數是單數也公平：拖動人數看賽程","Odd numbers are fine: drag the player count to see the schedule","人数是单数也公平：拖动人数看赛程"),label:t("循環賽和擂台示意圖","Round robin and winner-stays diagram","循环赛和擂台示意图")});
var svg=b.svg;S('rect',{width:420,height:250,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var cx=125,cy=125,R=88;var P=[];for(var i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;P.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R])}
 if(mode==='rr'){for(var i=0;i<n;i++)for(var j=i+1;j<n;j++)S('line',{x1:P[i][0],y1:P[i][1],x2:P[j][0],y2:P[j][1],stroke:'#4FAE7A','stroke-width':2,opacity:.8},lay)}
 else{for(var i=0;i<n-1;i++)IX.arrow(lay,P[i][0],P[i][1],P[i+1][0],P[i+1][1],'#4FAE7A','',2)}
 P.forEach(function(p,i){S('circle',{cx:p[0],cy:p[1],r:15,fill:'#15803D',stroke:'#fff','stroke-width':2.5},lay);S('text',{x:p[0],y:p[1]+5,'text-anchor':'middle','font-size':14,'font-weight':900,fill:'#fff'},lay,String.fromCharCode(65+i))});
 var games=n*(n-1)/2;
 S('text',{x:300,y:60,'font-size':13,'font-weight':800,fill:'#0E1511'},lay,t("人數 ","Players ","人数 ")+n);
 if(mode==='rr'){S('text',{x:300,y:96,'font-size':26,'font-weight':900,fill:'#15803D'},lay,games+t(" 場"," games"," 场"));S('text',{x:300,y:122,'font-size':13,fill:'#38423E'},lay,t("每人打 ","Each plays ","每人打 ")+(n-1)+t(" 場"," games"," 场"));
  b.out.innerHTML=t("<b>循環賽：</b>每個人和其他人打一次，所以每人打的場數一樣。","<b>Round robin:</b> everyone plays everyone once, so everyone plays the same number of games.","<b>循环赛：</b>每个人和其他人打一次，所以每人打的场数一样。")+'<br>'+t("公式：人數 × (人數 − 1) ÷ 2 = ","Formula: players × (players − 1) ÷ 2 = ","公式：人数 × (人数 − 1) ÷ 2 = ")+games+(n%2?t("。人數是單數，每一輪都會有一個人輪空休息。","."+" With an odd number, one player sits out each round."):'');}
 else{S('text',{x:300,y:96,'font-size':16,'font-weight':900,fill:'#15803D'},lay,t("贏家留下","Winner stays","赢家留下"));S('text',{x:300,y:122,'font-size':13,fill:'#38423E'},lay,t("負方排到隊尾","Loser joins the queue","负方排到队尾"));
  b.out.innerHTML=t("<b>擂台：</b>勝方留在臺上，負方排到隊尾，由下一位上場挑戰。三人或以上都適用，但打得好的人會打得較多。","<b>Winner stays:</b> the winner holds the table, the loser goes to the back, the next player steps up. Works for three or more, but strong players play more.","<b>擂台：</b>胜方留在台上，负方排到队尾，由下一位上场挑战。三人或以上都适用，但打得好的人会打得较多。");}
 var bb=b.ctr.querySelectorAll('button');if(bb.length>=2){bb[0].setAttribute('aria-pressed',mode==='rr');bb[1].setAttribute('aria-pressed',mode==='st')}
}
btn(b.ctr,t("循環賽","Round robin","循环赛"),function(){mode='rr';draw()},true);btn(b.ctr,t("擂台","Winner stays","擂台"),function(){mode='st';draw()},false);
range(b.ctr,t("人數","Players","人数"),3,6,5,1,function(v){n=v;draw()},function(v){return v});
draw();
});

/* ---------- score (9-ball chase-points calculator) ---------- */
IX.reg('score',function(host,m,o){
var t=m.t,preset='a',A=0,B=0,fa=0,fb=0,log=[];
var PR={a:{big:6,small:4,win:2,foul:1,nm:t("文章常見：6／4／2","Article: 6 / 4 / 2","文章常见：6／4／2")},b:{big:10,small:7,win:4,foul:1,nm:t("另一版本：10／7／4","Alt: 10 / 7 / 4","另一版本：10／7／4")}};
var b=box(host,{vb:'0 0 420 150',tag:t("互動","INTERACTIVE","互动"),title:t("九球追分計分器：點下面的結果加分","Nine-ball chase-points scorer: tap a result","九球追分计分器：点下面的结果加分"),label:t("九球追分計分器","Nine-ball chase-points scorer","九球追分计分器")});
var svg=b.svg;S('rect',{width:420,height:150,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';
 [[t("甲","Player A","甲"),A,100],[t("乙","Player B","乙"),B,320]].forEach(function(p){S('text',{x:p[2],y:42,'text-anchor':'middle','font-size':14,'font-weight':800,fill:'#0E1511'},lay,p[0]);S('text',{x:p[2],y:104,'text-anchor':'middle','font-size':58,'font-weight':900,fill:'#15803D'},lay,p[1])});
 S('text',{x:210,y:96,'text-anchor':'middle','font-size':24,'font-weight':900,fill:'#94A39A'},lay,':');
 S('text',{x:210,y:138,'text-anchor':'middle','font-size':11.5,fill:'#38423E'},lay,PR[preset].nm+t("　犯規每次對手得 "," · each foul gives the opponent ","　犯规每次对手得 ")+PR[preset].foul+t(" 分"," point"," 分"));
 b.out.innerHTML=(log.length?log.slice(-4).join(' → '):t("先選計分版本，然後按結果加分。","Choose a scoring version, then tap results to add points.","先选计分版本，然后按结果加分。"))+'<br><span style="opacity:.75">'+t("名稱和分數在不同球房可能不同，開打前先講好。這個計分器只作朋友之間的娛樂。","Names and points differ between venues; agree them before playing. This scorer is for friendly games only.","名称和分数在不同球房可能不同，开打前先讲好。这个计分器只作朋友之间的娱乐。")+'</span>';
}
function add(who,pts,lbl){if(who==='a')A+=pts;else B+=pts;log.push((who==='a'?t("甲","A","甲"):t("乙","B","乙"))+' '+lbl+' +'+pts);draw()}
var pb={};['a','b'].forEach(function(k){pb[k]=btn(b.ctr,PR[k].nm,function(){preset=k;pb.a.setAttribute('aria-pressed',k==='a');pb.b.setAttribute('aria-pressed',k==='b');draw()},k==='a')});
var row=H('div',{class:'ixc'},host);host.insertBefore(row,b.out);
[['a',t("甲","A","甲")],['b',t("乙","B","乙")]].forEach(function(w){
 btn(row,w[1]+t(" 大金"," big gold"," 大金"),function(){add(w[0],PR[preset].big,t("大金","big gold","大金"))});
 btn(row,w[1]+t(" 小金"," small gold"," 小金"),function(){add(w[0],PR[preset].small,t("小金","small gold","小金"))});
 btn(row,w[1]+t(" 普勝"," normal win"," 普胜"),function(){add(w[0],PR[preset].win,t("普勝","win","普胜"))});
 btn(row,w[1]+t(" 犯規（對手加分）"," foul (opponent +)"," 犯规（对手加分）"),function(){add(w[0]==='a'?'b':'a',PR[preset].foul,w[1]+t("犯規","foul","犯规"))})});
btn(row,t("重設","Reset","重设"),function(){A=B=0;log=[];draw()});
draw();
});

/* ---------- winrate (win count vs win rate) ---------- */
IX.reg('winrate',function(host,m,o){
var t=m.t,w=20,g=25;
var b=box(host,{vb:'0 0 420 190',tag:t("互動","INTERACTIVE","互动"),title:t("同樣贏了 20 場：勝率可以差很遠","The same 20 wins can mean very different win rates","同样赢了 20 场：胜率可以差很远"),label:t("勝場和勝率比較","Win count vs win rate","胜场和胜率比较")});
var svg=b.svg;S('rect',{width:420,height:190,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';if(w>g)g=w;var r=g?w/g:0;
 S('text',{x:24,y:34,'font-size':13,'font-weight':800,fill:'#0E1511'},lay,t("打了 ","Played ","打了 ")+g+t(" 場，贏了 "," games, won "," 场，赢了 ")+w+t(" 場"," "," 场"));
 S('rect',{x:24,y:50,width:372,height:26,rx:13,fill:'#E2E8E1'},lay);
 S('rect',{x:24,y:50,width:Math.max(8,372*r),height:26,rx:13,fill:r>=.6?'#15803D':r>=.4?'#F59E0B':'#EF4444'},lay);
 S('text',{x:210,y:126,'text-anchor':'middle','font-size':34,'font-weight':900,fill:'#0E1511'},lay,Math.round(r*100)+'%');
 S('text',{x:210,y:150,'text-anchor':'middle','font-size':12,fill:'#38423E'},lay,t("勝率","Win rate","胜率"));
 b.out.innerHTML=t("勝場只是「贏了多少」，看不出「打了多少」。例如贏了 20 場，可能是打了 25 場，也可能是打了 60 場。","Win count only shows how many you won, not how many you played. Twenty wins could be from 25 games or from 60.","胜场只是“赢了多少”，看不出“打了多少”。例如赢了 20 场，可能是打了 25 场，也可能是打了 60 场。")+'<br>'+t("所以除了總數，也要看增長速度和對賽往績。","So besides the total, look at how fast it grows and at head-to-head records.","所以除了总数，也要看增长速度和对赛往绩。");
}
range(b.ctr,t("勝場","Wins","胜场"),0,60,20,1,function(v){w=v;draw()},function(v){return v});
range(b.ctr,t("總場數","Games played","总场数"),1,80,25,1,function(v){g=v;draw()},function(v){return v});
btn(b.ctr,t("25 場","25 games","25 场"),function(){g=25;w=20;draw()});btn(b.ctr,t("60 場","60 games","60 场"),function(){g=60;w=20;draw()});
draw();
});

/* ---------- kids (height / age) ---------- */
IX.reg('kids',function(host,m,o){
var t=m.t,h=110;
var b=box(host,{vb:'0 0 420 230',tag:t("互動","INTERACTIVE","互动"),title:t("拖動身高：小朋友可以用球桿打球了嗎？","Drag the height: ready to use a cue yet?","拖动身高：小朋友可以用球杆打球了吗？"),label:t("兒童身高與球臺高度示意圖","Child height vs table height","儿童身高与球台高度示意图")});
var svg=b.svg;S('rect',{width:420,height:230,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var base=200,sc=1.2;var hh=h*sc;
 S('line',{x1:20,y1:base,x2:400,y2:base,stroke:'#94A39A','stroke-width':2},lay);
 S('rect',{x:220,y:base-80*sc,width:170,height:10,rx:3,fill:'#2E8B57'},lay);S('rect',{x:226,y:base-80*sc+10,width:8,height:80*sc-10,fill:'#5B3A1F'},lay);S('rect',{x:376,y:base-80*sc+10,width:8,height:80*sc-10,fill:'#5B3A1F'},lay);
 S('text',{x:305,y:base-80*sc-8,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#38423E'},lay,t("球臺約 80 厘米","Table about 80 cm","球台约 80 厘米"));
 var ok=h>=120;
 S('circle',{cx:120,cy:base-hh+12,r:12,fill:ok?'#15803D':'#F59E0B'},lay);S('line',{x1:120,y1:base-hh+24,x2:120,y2:base-hh*.4,stroke:ok?'#15803D':'#F59E0B','stroke-width':6,'stroke-linecap':'round'},lay);
 S('line',{x1:120,y1:base-hh*.4,x2:108,y2:base,stroke:ok?'#15803D':'#F59E0B','stroke-width':6,'stroke-linecap':'round'},lay);S('line',{x1:120,y1:base-hh*.4,x2:132,y2:base,stroke:ok?'#15803D':'#F59E0B','stroke-width':6,'stroke-linecap':'round'},lay);
 S('line',{x1:120,y1:base-hh*.78,x2:160,y2:base-hh*.7,stroke:ok?'#15803D':'#F59E0B','stroke-width':5,'stroke-linecap':'round'},lay);
 S('line',{x1:60,y1:base-120*sc,x2:80,y2:base-120*sc,stroke:'#EF4444','stroke-dasharray':'4 3','stroke-width':2},lay);S('text',{x:56,y:base-120*sc+4,'text-anchor':'end','font-size':11,fill:'#EF4444','font-weight':700},lay,'120');
 S('text',{x:120,y:base+20,'text-anchor':'middle','font-size':12,'font-weight':800,fill:'#0E1511'},lay,h+' cm');
 b.out.innerHTML=ok?t("<b class=\"ok\">可以開始用球桿。</b>身高約 120 厘米以上、能跟從簡單指示（不少約 6 至 8 歲），一般可以開始。用較短、較輕的兒童球桿會更容易控制，並先約定安全規則。","<b class=\"ok\">Ready to try a cue.</b> Around 120 cm or taller and able to follow simple instructions (many are about 6–8), children can usually start. A shorter, lighter cue helps, and agree safety rules first.","<b class=\"ok\">可以开始用球杆。</b>身高约 120 厘米以上、能跟从简单指示（不少约 6 至 8 岁），一般可以开始。用较短、较轻的儿童球杆会更容易控制，并先约定安全规则。"):t("<b>先玩手推球遊戲。</b>身高或專注力還不夠時，讓小朋友用手輕輕推母球去撞目標球入袋，一樣可以學到角度的感覺。","<b>Start with hand-push games.</b> If height or attention is not there yet, let them gently push the cue ball by hand at an object ball: they still learn angles.","<b>先玩手推球游戏。</b>身高或专注力还不够时，让小朋友用手轻轻推母球去撞目标球入袋，一样可以学到角度的感觉。")+'<br>'+t("沒有絕對的年齡界線，關鍵在身高和專注力。","There is no fixed age: height and attention matter most.","没有绝对的年龄界线，关键在身高和专注力。");
}
range(b.ctr,t("身高","Height","身高"),80,150,110,1,function(v){h=v;draw()},function(v){return v+' cm'});
draw();
});

/* ---------- points (member points) ---------- */
IX.reg('points',function(host,m,o){
var t=m.t,sp=200;
var b=box(host,{vb:'0 0 420 170',tag:t("互動","INTERACTIVE","互动"),title:t("積分計算：拖動消費金額","Points calculator: drag the amount you spend","积分计算：拖动消费金额"),label:t("會員積分計算","Member points calculator","会员积分计算")});
var svg=b.svg;S('rect',{width:420,height:170,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';var pts=100+sp,cash=Math.floor(pts/100)*10;
 [[t("迎新積分","Welcome","迎新积分"),100,'#9CCFB0'],[t("消費積分","Spend","消费积分"),sp,'#15803D']].forEach(function(p,i){});
 var tot=pts,wd=372;var w1=wd*100/Math.max(tot,1),w2=wd*sp/Math.max(tot,1);
 S('rect',{x:24,y:40,width:w1,height:26,rx:6,fill:'#9CCFB0'},lay);S('rect',{x:24+w1,y:40,width:w2,height:26,rx:6,fill:'#15803D'},lay);
 S('text',{x:24,y:34,'font-size':12,'font-weight':700,fill:'#38423E'},lay,t("迎新 100 分 + 消費 ","Welcome 100 + spend ","迎新 100 分 + 消费 ")+sp+t(" 分"," pts"," 分"));
 S('text',{x:210,y:110,'text-anchor':'middle','font-size':30,'font-weight':900,fill:'#0E1511'},lay,pts+t(" 分"," pts"," 分"));
 S('text',{x:210,y:140,'text-anchor':'middle','font-size':14,'font-weight':800,fill:'#15803D'},lay,'≈ $'+cash+t(" 消費額"," credit"," 消费额"));
 b.out.innerHTML=t("登記即送 100 分；每消費 $1 得 1 分；每 100 分可換 $10 消費額。","100 points on sign-up; 1 point per $1 spent; every 100 points converts to $10 credit.","登记即送 100 分；每消费 $1 得 1 分；每 100 分可换 $10 消费额。");
}
range(b.ctr,t("消費金額","Amount spent","消费金额"),0,1000,200,10,function(v){sp=v;draw()},function(v){return '$'+v});
draw();
});

/* ---------- pickfmt (formats by headcount) ---------- */
IX.reg('pick',function(host,m,o){
var t=m.t,n=4;
var F={2:[t("1 對 1","1 vs 1","1 对 1"),t("局數制，例如「搶三」（先贏三局，最多打五局）；打九球還可以用搶分制。","Race to a set number of games, e.g. first to three (five at most); nine-ball can also use chase points.","局数制，例如“抢三”（先赢三局，最多打五局）；打九球还可以用抢分制。")],
3:[t("擂台或循環賽","Winner-stays or round robin","擂台或循环赛"),t("擂台：贏家留下，負方到隊尾。循環賽：三人三局為一輪，每人上場次數最平均。","Winner stays: loser goes to the back. Round robin: three games make a round, giving the most even turns.","擂台：赢家留下，负方到队尾。循环赛：三人三局为一轮，每人上场次数最平均。")],
4:[t("團隊賽","Team match","团队赛"),t("兩人一隊，隊友按固定次序輪流擊球。想人人單打，四人循環賽一輪打 6 局。","Two per team, teammates shooting in a fixed order. For singles, a four-player round robin is 6 games.","两人一队，队友按固定次序轮流击球。想人人单打，四人循环赛一轮打 6 局。")],
5:[t("團隊賽或擂台","Teams or winner-stays","团队赛或擂台"),t("分成兩隊（三對二）按次序出桿，或用擂台，不讓任何人等太久。","Split into teams (three vs two) with a shooting order, or use winner-stays so nobody waits long.","分成两队（三对二）按次序出杆，或用擂台，不让任何人等太久。")],
6:[t("團隊賽或擂台","Teams or winner-stays","团队赛或擂台"),t("三對三團隊賽，每個人都在比賽之中；或用擂台，Space Pilot 會自動排名並選出 MVP。","Three vs three keeps everyone in the game; or winner-stays, with Space Pilot ranking players and picking an MVP.","三对三团队赛，每个人都在比赛之中；或用擂台，Space Pilot 会自动排名并选出 MVP。")]};
var b=box(host,{vb:'0 0 420 150',tag:t("互動","INTERACTIVE","互动"),title:t("拖動人數：哪種賽制最適合？","Drag the headcount: which format fits?","拖动人数：哪种赛制最适合？"),label:t("按人數選賽制","Choose a format by headcount","按人数选赛制")});
var svg=b.svg;S('rect',{width:420,height:150,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';for(var i=0;i<n;i++){var x=210+(i-(n-1)/2)*48;S('circle',{cx:x,cy:48,r:16,fill:'#15803D'},lay);S('text',{x:x,y:54,'text-anchor':'middle','font-size':15,'font-weight':900,fill:'#fff'},lay,String.fromCharCode(65+i))}
 S('text',{x:210,y:104,'text-anchor':'middle','font-size':18,'font-weight':900,fill:'#0E1511'},lay,F[n][0]);
 b.out.innerHTML=F[n][1]+'<br>'+t("開打前先定三件事：時間、規則、賽制。","Before you play, settle three things: time, rules, format.","开打前先定三件事：时间、规则、赛制。");}
range(b.ctr,t("人數","Players","人数"),2,6,4,1,function(v){n=v;draw()},function(v){return v+t(" 人"," players"," 人")});
draw();
});

/* ---------- body (which body parts) ---------- */
IX.reg('body',function(host,m,o){
var t=m.t,k=-1;
var Z=[[t("眼睛","Eyes","眼睛"),t("專注和手眼協調。","Focus and hand-eye coordination.","专注和手眼协调。"),210,40],[t("肩臂","Shoulder and arm","肩臂"),t("控制出桿。","Controls the stroke.","控制出杆。"),262,92],[t("核心","Core","核心"),t("穩定身體。","Keeps the body steady.","稳定身体。"),210,118],[t("雙腳","Legs and feet","双脚"),t("支撐和平衡。","Support and balance.","支撑和平衡。"),210,190]];
var b=box(host,{vb:'0 0 420 230',tag:t("互動","INTERACTIVE","互动"),title:t("打桌球用到身體哪些部分？點一點","Which parts of the body does pool use? Tap one","打台球用到身体哪些部分？点一点"),label:t("桌球與身體示意圖","Pool and the body","台球与身体示意图")});
var svg=b.svg;S('rect',{width:420,height:230,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',null,svg);
function draw(){lay.innerHTML='';
 S('circle',{cx:210,cy:40,r:18,fill:'#CFE3D6',stroke:'#15803D','stroke-width':2},lay);S('line',{x1:210,y1:58,x2:210,y2:140,stroke:'#15803D','stroke-width':8,'stroke-linecap':'round'},lay);
 S('line',{x1:210,y1:76,x2:262,y2:92,stroke:'#15803D','stroke-width':7,'stroke-linecap':'round'},lay);S('line',{x1:210,y1:140,x2:186,y2:208,stroke:'#15803D','stroke-width':7,'stroke-linecap':'round'},lay);S('line',{x1:210,y1:140,x2:238,y2:208,stroke:'#15803D','stroke-width':7,'stroke-linecap':'round'},lay);
 S('line',{x1:262,y1:92,x2:350,y2:104,stroke:'#C9955F','stroke-width':4,'stroke-linecap':'round'},lay);
 Z.forEach(function(z,i){var g=S('g',{class:'clk',tabindex:0,role:'button','aria-label':z[0]},lay);S('circle',{cx:z[2],cy:z[3],r:i===k?22:17,fill:i===k?'rgba(34,197,94,.45)':'rgba(34,197,94,.22)',stroke:'#15803D','stroke-width':i===k?3.5:2.5,class:'pulse'},g);S('text',{x:z[2]+(z[2]>210?30:z[2]<210?-30:34),y:z[3]+4,'text-anchor':z[2]>=210?'start':'end','font-size':12,'font-weight':800,fill:'#0E1511'},g,z[0]);
  g.addEventListener('click',function(){k=i;draw()});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();k=i;draw()}})});
 b.out.innerHTML=k<0?t("點圈圈，看每個部分的作用。","Tap a circle to see what each part does.","点圈圈，看每个部分的作用。"):'<b>'+Z[k][0]+'</b>：'+Z[k][1]+'<br>'+t("桌球需要長時間俯身，姿勢不正確或一次打太久，腰和頸容易覺得累，每打一段時間就站起來活動一下。","Pool means long periods bent over; poor posture or playing too long tires the back and neck, so stand and move around regularly.","台球需要长时间俯身，姿势不正确或一次打太久，腰和颈容易觉得累，每打一段时间就站起来活动一下。");
}
draw();
});

/* ---------- gloss (flip cards) ---------- */
IX.reg('gloss',function(host,m,o){
var t=m.t,i=0,flip=false;
var G=[[t("開波","Kai bo","开波"),t("開球：每局第一桿，用力把球堆衝散。","The break: the first shot of each game, scattering the rack.","开球：每局第一杆，用力把球堆冲散。")],
[t("打大／打細","Big / small","打大／打细"),t("打大即打 9 至 15 號（花色），打細即打 1 至 7 號（全色）。","Big = 9–15 (stripes); small = 1–7 (solids).","打大即打 9 至 15 号（花色），打细即打 1 至 7 号（全色）。")],
[t("白波","White ball","白波"),t("母球：唯一可以用球桿直接打的白色球。","The cue ball: the only ball you hit with the cue.","母球：唯一可以用球杆直接打的白色球。")],
[t("定波","Stun","定波"),t("定桿：打母球正中，直球撞球後母球停在原位附近。","Hit the centre; after a straight hit the cue ball stops near where it hit.","定杆：打母球正中，直球台球后母球停在原位附近。")],
[t("跟波","Follow","跟波"),t("跟桿：打母球上方，撞球後母球跟着向前走。","Hit above centre; the cue ball follows forward.","跟杆：打母球上方，台球后母球跟着向前走。")],
[t("縮波","Draw","缩波"),t("縮桿：打母球下方，撞球後母球往回縮。","Hit below centre; the cue ball comes back.","缩杆：打母球下方，台球后母球往回缩。")],
[t("自由波","Ball-in-hand","自由波"),t("自由球：對手犯規後，你可以把母球放在臺面任何位置再擊球。","After an opponent's foul you may place the cue ball anywhere.","自由球：对手犯规后，你可以把母球放在台面任何位置再击球。")],
[t("黐波","Frozen ball","黐波"),t("貼球：兩顆球貼在一起；球貼住庫邊亦可叫「黐邊」。","Two balls touching; a ball against a rail is “stuck to the rail”.","贴球：两颗球贴在一起；球贴住库边亦可叫“黐边”。")],
[t("清枱","Run-out","清台"),t("清檯：一口氣把自己的球和黑 8 全部打進。","Pocketing all your balls and the 8 in one visit.","清台：一口气把自己的球和黑 8 全部打进。")],
[t("滑棍","Miscue","滑棍"),t("滑桿：桿頭打滑，母球走歪。通常因為擊點太偏，或桿頭沒有巧克粉。","The tip slips and the cue ball goes astray, usually from an off-centre hit or no chalk.","滑杆：杆头打滑，母球走歪。通常因为击点太偏，或杆头没有巧克粉。")]];
var b=box(host,{vb:'0 0 420 150',tag:t("互動","INTERACTIVE","互动"),title:t("香港桌球用語小字卡：點卡片翻面","Hong Kong pool slang flashcards: tap to flip","香港台球用语小字卡：点卡片翻面"),label:t("桌球用語字卡","Pool slang flashcards","台球用语字卡")});
var svg=b.svg;S('rect',{width:420,height:150,rx:14,fill:'#F4F8F2'},svg);var lay=S('g',{class:'clk',tabindex:0,role:'button','aria-label':t("翻面","Flip","翻面")},svg);
function draw(){lay.innerHTML='';S('rect',{x:60,y:20,width:300,height:100,rx:14,fill:flip?'#15803D':'#fff',stroke:'#15803D','stroke-width':3},lay);
 if(!flip)S('text',{x:210,y:82,'text-anchor':'middle','font-size':30,'font-weight':900,fill:'#0E1511'},lay,G[i][0]);
 else{var tx=G[i][1],ln=m.lg==='en'?42:19,ls=[];for(var p=0;p<tx.length;p+=ln)ls.push(tx.slice(p,p+ln));ls.slice(0,3).forEach(function(l,j){S('text',{x:210,y:62+j*20-(ls.length-1)*6,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'#fff'},lay,l)})}
 S('text',{x:210,y:140,'text-anchor':'middle','font-size':11,fill:'#66706B'},svg,'');
 b.out.innerHTML=(i+1)+' / '+G.length+(flip?'':' · '+t("點卡片看意思","Tap the card for the meaning","点卡片看意思"));}
function tog(){flip=!flip;draw()}lay.addEventListener('click',tog);lay.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}});
btn(b.ctr,t("上一個","Prev","上一个"),function(){i=(i+G.length-1)%G.length;flip=false;draw()});btn(b.ctr,t("下一個","Next","下一个"),function(){i=(i+1)%G.length;flip=false;draw()});
draw();
});

})();
IX.go();