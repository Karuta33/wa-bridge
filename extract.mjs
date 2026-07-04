import puppeteer from 'puppeteer';
import { writeBrowserAuthToMultiFile, extractWhatsAppWebAuthFromBrowser } from '@whiskeysockets/baileys';

const authDir = './baileys_auth';

async function run() {
  console.log('Membuka browser... Silakan login WhatsApp Web di Chrome.');

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    protocolTimeout: 0,
  });
  const page = await browser.newPage();
  await page.goto('https://web.whatsapp.com');

  await page.waitForSelector('#pane-side', { timeout: 0 });
  console.log('Login terdeteksi! Mengekstrak auth...');
  await new Promise(r => setTimeout(r, 3000));

  try {
    const fnCode = extractWhatsAppWebAuthFromBrowser.toString();
    const extract = await page.evaluate(`(${fnCode})()`);

    await writeBrowserAuthToMultiFile(authDir, extract, {
      name: '~',
      platform: 'web',
    });

    console.log(`Berhasil! Auth tersimpan di folder '${authDir}'`);
  } catch (error) {
    console.error('Terjadi kesalahan:', error);
  } finally {
    await browser.close();
  }
}

run();
