import makeWASocket, {
    useMultiFileAuthState,
    makeCacheableSignalKeyStore,
    Browsers,
    DisconnectReason,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { Boom } from '@hapi/boom';

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('./baileys_auth');
    const logger = pino({ level: 'silent' });

    const sock = makeWASocket({
        version: [2, 3000, 1042401057],
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger),
        },
        browser: Browsers.macOS('Chrome'),
        printQRInTerminal: false,
        logger,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'close') {
            const error = lastDisconnect?.error;
            const statusCode = error?.output?.statusCode;
            const errorMessage = error?.message || error?.output?.payload?.error || 'unknown';
            console.log('Koneksi terputus!');
            console.log('  Status code:', statusCode);
            console.log('  Error message:', errorMessage);
            if (error?.stack) {
                console.log('  Stack:', error.stack.split('\n').slice(0, 3).join('\n'));
            }

            const shouldReconnect = statusCode !== DisconnectReason.loggedOut
                && statusCode !== DisconnectReason.forbidden;
            if (shouldReconnect) {
                const delay = statusCode === 440 ? 15000 : 3000;
                console.log(`Mencoba hubungkan ulang dalam ${delay / 1000} detik...`);
                setTimeout(() => startBot(), delay);
            } else {
                console.log('Session tidak valid, hentikan bot.');
            }
        } else if (connection === 'open') {
            console.log('Bot berhasil online!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        console.log('Pesan masuk dari', msg.key.remoteJid);
    });
}

startBot();
