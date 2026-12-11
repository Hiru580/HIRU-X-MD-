const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')

const BOT_NAME = 'HIRU X MD'
const OWNER_NUMBER = '94719789494
const PREFIX = '.'

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    auth: state,
    printQRInTerminal: true,
    browser: [BOT_NAME, 'Chrome', '1.0.0']
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) startBot()
    } else if (connection === 'open') {
      console.log(BOT_NAME + ' ONLINE ✅')
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    const from = msg.key.remoteJid
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
    if (!body.startsWith(PREFIX)) return

    const command = body.slice(1).trim().split(' ')[0].toLowerCase()
    const reply = (text) => sock.sendMessage(from, { text }, { quoted: msg })

    if (command === 'menu' || command === 'help') {
      await reply(`*${BOT_NAME} MENU* 🔥\n\n` +
      `👋 Hi! මම ${BOT_NAME}\n` +
      `👑 Owner: ${OWNER_NUMBER}\n\n` +
      `*COMMANDS:*\n` +
      `.menu - මේ Menu එක\n` +
      `.ping - Bot වැඩද බලන්න\n` +
      `.hi - Hi කියන්න\n` +
      `.owner - Owner ගේ Number එක\n\n` +
      `Made by Hiru580 ❤️`)
    }
    if (command === 'ping') await reply('Pong! 🏓 ' + BOT_NAME + ' වැඩ! ✅')
    if (command === 'hi') await reply('Hi! 👋 මම HIRU X MD! .menu කියලා බලන්න.')
    if (command === 'owner') await reply('මගේ Owner: ' + OWNER_NUMBER + ' 👑')
  })
}
startBot()
