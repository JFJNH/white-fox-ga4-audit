const { chromium } = require('playwright');
const fs = require('fs');
const readline = require('readline');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups } = require('./popup_helper');

const AUTH_FILE = 'auth.json';
const previewConfig = JSON.parse(fs.readFileSync('preview_config.json', 'utf8'));

async function main() {
  console.log('========================================================================');
  console.log('        Tag Assistant Live Connected Browser Launcher                   ');
  console.log('========================================================================\n');

  const contextOptions = {
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles'
  };

  if (fs.existsSync(AUTH_FILE)) {
    console.log(`[AUTH] Loaded saved session from "${AUTH_FILE}"`);
    contextOptions.storageState = AUTH_FILE;
  }

  const browser = await chromium.launch({
    headless: false,
    slowMo: 100
  });

  const context = await browser.newContext(contextOptions);

  // Monitor network for GA4 hits across all tabs
  context.on('request', req => {
    try {
      const events = parseGA4Request(req);
      for (const ev of events) {
        const idDetails = [
          ev.uid ? `uid=${ev.uid}` : null,
          ev.upUserId ? `up.user_id=${ev.upUserId}` : null,
          ev.upShopCustomerId ? `up.shop_customer_id=${ev.upShopCustomerId}` : null
        ].filter(Boolean).join(', ');
        const status = ev.hasUserId ? `✓ (${idDetails})` : '✗ MISSING';
        console.log(`[GA4 Live] ${ev.eventName.padEnd(20)} [${ev.measurementId}] ${status}`);
      }
    } catch (_) {}
  });

  const page = await context.newPage();
  console.log('Opening Tag Assistant in browser...');
  await page.goto(previewConfig.tagAssistantUrl, { waitUntil: 'domcontentloaded' });

  console.log('\n------------------------------------------------------------------------');
  console.log('INSTRUCTIONS:');
  console.log('1. Tag Assistant is opening in Tab 1.');
  console.log('2. Click "Connect" if prompted. It will open White Fox in Tab 2.');
  console.log('3. The floating "Tag Assistant Connected" badge will appear in the corner.');
  console.log('4. GA4 hits and up.user_id will live-log in this terminal as you browse.');
  console.log('5. Press ENTER in this console when you are finished.');
  console.log('------------------------------------------------------------------------\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  await new Promise(resolve => rl.on('line', () => { rl.close(); resolve(); }));

  await browser.close();
  process.exit(0);
}

main().catch(err => {
  console.error('Error launching Tag Assistant:', err);
  process.exit(1);
});
