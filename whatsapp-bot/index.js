import pkg from 'whatsapp-web.js'
import qrcode from 'qrcode-terminal'
import express from 'express'
import { spawn } from 'child_process'
import { existsSync, readdirSync, readFileSync } from 'fs'
import 'dotenv/config'
import { createOTP, formatOTPMessage } from './src/otp.js'
import { markAwaitingOTP, userStates } from './src/state.js'
import {
  sendBookingConfirmation,
  sendReminder,
  sendSessionEnding,
  sendAdminNewBooking,
} from './src/notifications.js'

const { Client, LocalAuth } = pkg

const app = express()
app.use(express.json())

const CHROME_DIR = '/opt/render/project/src/whatsapp-bot/.chrome/chrome'

function findChrome() {
  try {
    if (existsSync(CHROME_DIR)) {
      const versions = readdirSync(CHROME_DIR)
      for (const v of versions) {
        const p = `${CHROME_DIR}/${v}/chrome-linux64/chrome`
        if (existsSync(p)) return p
      }
    }
  } catch {}
  return null
}

function downloadChrome() {
  return new Promise((resolve, reject) => {
    console.log('📥 Downloading Chrome...')
    const proc = spawn(
      'npx',
      ['puppeteer', 'browsers', 'install', 'chrome', '--path', '/opt/render/project/src/whatsapp-bot/.chrome'],
      { stdio: 'inherit', shell: true }
    )
    proc.on('close', (code) => {
      console.log('Chrome download finished, code:', code)
      resolve()
    })
    proc.on('error', reject)
  })
}

// ── Health check (always available) ───────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── Auth helpers ───────────────────────────────────────────────────────────

function verifySecret(req, res, next) {
  const secret = req.headers['x-webhook-secret']
  if (!process.env.WEBHOOK_SECRET || secret !== process.env.WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}

function cleanHongKongPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits.replace(/^852/, '')
}

// ── API routes ─────────────────────────────────────────────────────────────

let client = null
let clientReady = false

// While the WhatsApp client is (re)starting there is nothing to send with.
function requireClient(req, res, next) {
  if (!client || !clientReady) {
    return res.status(503).json({ error: 'WhatsApp client is restarting, try again shortly' })
  }
  next()
}

app.post('/api/send-otp', verifySecret, requireClient, async (req, res) => {
  try {
    const cleanPhone = cleanHongKongPhone(req.body.phone)
    if (!/^\d{8}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Valid Hong Kong phone required' })
    }

    const fullPhone = `852${cleanPhone}`
    const code = await createOTP(cleanPhone)
    const message = formatOTPMessage(code)

    markAwaitingOTP(fullPhone)
    await client.sendMessage(`${fullPhone}@c.us`, message)

    return res.json({ success: true, expires_in: 300 })
  } catch (error) {
    console.error('Failed to send OTP:', error.message)
    return res.status(500).json({ error: 'Failed to send OTP' })
  }
})

app.post('/api/notify/booking-confirmed', verifySecret, requireClient, async (req, res) => {
  try {
    const { phone, booking, adminPhones } = req.body
    if (!booking) return res.status(400).json({ error: 'Booking required' })

    if (phone) await sendBookingConfirmation(client, phone, booking)

    const admins = adminPhones || (process.env.ADMIN_PHONES || '').split(',').filter(Boolean)
    await sendAdminNewBooking(client, admins, booking)

    return res.json({ success: true })
  } catch (error) {
    console.error('Failed to send booking notification:', error.message)
    return res.status(500).json({ error: 'Failed to send notification' })
  }
})

app.post('/api/notify/reminder', verifySecret, requireClient, async (req, res) => {
  try {
    const { phone, booking, minutesBefore } = req.body
    if (!phone || !booking) return res.status(400).json({ error: 'Phone and booking required' })

    await sendReminder(client, phone, booking, minutesBefore)
    return res.json({ success: true })
  } catch (error) {
    console.error('Failed to send reminder:', error.message)
    return res.status(500).json({ error: 'Failed to send reminder' })
  }
})

app.post('/api/notify/session-ending', verifySecret, requireClient, async (req, res) => {
  try {
    const { phone, booking } = req.body
    if (!phone || !booking) return res.status(400).json({ error: 'Phone and booking required' })

    await sendSessionEnding(client, phone, booking)
    return res.json({ success: true })
  } catch (error) {
    console.error('Failed to send session ending notification:', error.message)
    return res.status(500).json({ error: 'Failed to send notification' })
  }
})

// ── Start ──────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 10000

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API server running on port ${PORT}`)
  initWhatsApp()
  startMemoryWatch()
})

// Render's free plan gives the whole service (Node + Chrome) 512 MB.
// Chrome running WhatsApp Web is the big user and grows over time, so we
// recycle the WhatsApp client ourselves before Render kills the instance.
const MEMORY_LIMIT_MB = Number(process.env.MEMORY_LIMIT_MB || 512)
const RECYCLE_AT_MB = Number(process.env.RECYCLE_AT_MB || Math.round(MEMORY_LIMIT_MB * 0.8))
const RECYCLE_EVERY_HOURS = Number(process.env.RECYCLE_EVERY_HOURS || 12)
const MEMORY_CHECK_MS = 60 * 1000

let starting = false
let lastStartAt = 0
let reconnectTimer = null

const CHROME_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-accelerated-2d-canvas',
  '--no-first-run',
  '--no-zygote',
  '--single-process',
  '--disable-gpu',
  // Memory savers: nothing here is needed to send or read text messages.
  '--disable-extensions',
  '--disable-background-networking',
  '--disable-default-apps',
  '--disable-sync',
  '--disable-translate',
  '--mute-audio',
  '--no-default-browser-check',
  '--renderer-process-limit=1',
  '--disable-features=site-per-process,Translate,MediaRouter,OptimizationHints',
  '--js-flags=--max-old-space-size=256',
]

async function initWhatsApp() {
  if (starting) return
  starting = true
  clearTimeout(reconnectTimer)

  try {
    // Never run two Chromes at once: close the old client before a new one.
    await destroyClient()

    let chromePath = findChrome()
    if (!chromePath) {
      await downloadChrome()
      chromePath = findChrome()
    }
    console.log('✅ Chrome path:', chromePath)

    const next = new Client({
      authStrategy: new LocalAuth({
        clientId: '248-snooker',
        dataPath: '/opt/render/project/src/whatsapp-bot/.wwebjs_auth',
      }),
      puppeteer: {
        headless: true,
        executablePath: chromePath,
        args: CHROME_ARGS,
      },
    })

    next.on('qr', (qr) => {
      console.log('\n📱 Scan this QR code in WhatsApp:\n')
      qrcode.generate(qr, { small: true })
    })

    next.on('ready', () => {
      if (next === client) clientReady = true
      console.log('✅ WhatsApp bot is ready!')
    })

    next.on('auth_failure', (message) => {
      console.error('WhatsApp auth failure:', message)
    })

    next.on('message', async (msg) => {
      try {
        const { handleMessage } = await import('./src/handler.js')
        await handleMessage(next, msg)
      } catch (err) {
        console.error('Message handling error:', err.message)
      }
    })

    next.on('disconnected', (reason) => {
      // Only the current client may trigger a reconnect.
      if (next !== client) return
      console.warn('WhatsApp disconnected:', reason)
      scheduleRestart('disconnected', 30000)
    })

    client = next
    lastStartAt = Date.now()
    console.log('🔄 Initializing WhatsApp client...')
    // initialize() can wait a long time (e.g. for a QR scan), so don't hold
    // the start lock on it.
    next.initialize().catch((err) => {
      console.error('WhatsApp initialize failed:', err.message)
      if (next === client) scheduleRestart('initialize failed', 60000)
    })
  } catch (err) {
    console.error('WhatsApp init failed:', err.message)
    scheduleRestart('init failed', 60000)
  } finally {
    starting = false
  }
}

async function destroyClient() {
  const old = client
  client = null
  clientReady = false
  if (!old) return
  old.removeAllListeners()
  try {
    await old.destroy()
  } catch (err) {
    console.warn('Old WhatsApp client did not close cleanly:', err.message)
    // Make sure its Chrome is gone even if destroy() failed.
    try {
      old.pupBrowser?.process()?.kill('SIGKILL')
    } catch {}
  }
}

function scheduleRestart(reason, delayMs) {
  clearTimeout(reconnectTimer)
  console.log(`♻️ Restarting WhatsApp client in ${delayMs / 1000}s (${reason})`)
  reconnectTimer = setTimeout(() => initWhatsApp(), delayMs)
}

// ── Memory watch ──────────────────────────────────────────────────────────

function readNumber(path) {
  try {
    const n = Number(readFileSync(path, 'utf8').trim())
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

// Memory the container uses (what Render's limit counts), in MB.
function containerMemoryMb() {
  const bytes =
    readNumber('/sys/fs/cgroup/memory.current') ?? // cgroup v2
    readNumber('/sys/fs/cgroup/memory/memory.usage_in_bytes') // cgroup v1
  if (bytes !== null) return Math.round(bytes / 1024 / 1024)
  return processTreeRssMb()
}

// Fallback: RSS of this Node process plus its children (Chrome), in MB.
function processTreeRssMb() {
  try {
    const parentOf = new Map()
    for (const pid of readdirSync('/proc').filter((p) => /^\d+$/.test(p))) {
      try {
        const stat = readFileSync(`/proc/${pid}/stat`, 'utf8')
        const ppid = stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]
        parentOf.set(pid, ppid)
      } catch {}
    }
    const mine = new Set([String(process.pid)])
    let grew = true
    while (grew) {
      grew = false
      for (const [pid, ppid] of parentOf) {
        if (!mine.has(pid) && mine.has(ppid)) {
          mine.add(pid)
          grew = true
        }
      }
    }
    let kb = 0
    for (const pid of mine) {
      try {
        const m = readFileSync(`/proc/${pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)
        if (m) kb += Number(m[1])
      } catch {}
    }
    return Math.round(kb / 1024)
  } catch {
    return Math.round(process.memoryUsage().rss / 1024 / 1024)
  }
}

let lastLogAt = 0

function startMemoryWatch() {
  setInterval(() => {
    const usedMb = containerMemoryMb()
    const now = Date.now()

    if (now - lastLogAt > 10 * 60 * 1000) {
      lastLogAt = now
      const heapMb = Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
      console.log(`📊 Memory ${usedMb} MB of ${MEMORY_LIMIT_MB} MB (Node heap ${heapMb} MB)`)
    }

    pruneUserStates()

    if (starting) return
    if (usedMb >= RECYCLE_AT_MB) {
      console.warn(`⚠️ Memory ${usedMb} MB ≥ ${RECYCLE_AT_MB} MB, recycling WhatsApp client`)
      initWhatsApp()
    } else if (RECYCLE_EVERY_HOURS > 0 && now - lastStartAt > RECYCLE_EVERY_HOURS * 3600 * 1000) {
      console.log(`♻️ Scheduled WhatsApp client recycle after ${RECYCLE_EVERY_HOURS}h`)
      initWhatsApp()
    }
  }, MEMORY_CHECK_MS).unref()
}

// OTP waits expire after 5 minutes; drop entries older than that.
function pruneUserStates() {
  const cutoff = Date.now() - 10 * 60 * 1000
  for (const [phone, state] of userStates) {
    if (!state?.updatedAt || state.updatedAt < cutoff) userStates.delete(phone)
  }
}

async function shutdown(signal) {
  console.log(`${signal} received, closing WhatsApp client`)
  clearTimeout(reconnectTimer)
  await destroyClient()
  process.exit(0)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
