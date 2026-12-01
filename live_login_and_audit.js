const { chromium } = require('playwright');
const fs = require('fs');
const readline = require('readline');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups, dismissAllPopups } = require('./popup_helper');

const TARGET_STREAM = 'G-N6VQ0NKG5B';
const previewConfig = JSON.parse(fs.readFileSync('preview_config.json', 'utf8'));

async function main() {
  console.log('========================================================================');
  console.log(`  Live Login & Real-Time Event Audit for Stream: ${TARGET_STREAM}`);
  console.log('  Draft Workspace Container (env-997) Injected with custom_debug');
  console.log('========================================================================\n');

  const contextOptions = {
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles'
  };

  const browser = await chromium.launch({
    headless: false,
    slowMo: 50
  });

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  // Route interceptor to inject draft GTM container (env-997)
  await page.route('**/gtm.js*', async (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.includes('GTM-W5Z3N5X') && !reqUrl.includes('gtm_preview=')) {
      const previewScriptUrl = `https://www.googletagmanager.com/gtm.js?id=GTM-W5Z3N5X&gtm_auth=${previewConfig.gtm_auth}&gtm_preview=${previewConfig.gtm_preview}`;
      console.log(`[ROUTE INJECT] Draft container (${previewConfig.gtm_preview}) active`);
      await route.continue({ url: previewScriptUrl });
    } else {
      await route.continue();
    }
  });

  const capturedHits = [];

  page.on('request', (req) => {
    try {
      const events = parseGA4Request(req);
      for (const ev of events) {
        if (ev.measurementId === TARGET_STREAM) {
          capturedHits.push({
            ...ev,
            pageUrl: page.url(),
            timestamp: new Date().toISOString()
          });

          const customDebug = ev.rawParams['ep.custom_debug'] || ev.rawParams['custom_debug'] || '-';
          const uid = ev.uid || '-';
          const upUserId = ev.upUserId || '-';
          const upShopId = ev.upShopCustomerId || '-';

          console.log(`\n>>> [GA4 ${TARGET_STREAM}] Event: "${ev.eventName}"`);
          console.log(`    custom_debug: ${customDebug} | uid: ${uid} | up.user_id: ${upUserId} | up.shop_customer_id: ${upShopId}`);
        }
      }
    } catch (_) {}
  });

  // Watch for page navigations to automatically clear cookie banners if they pop up
  page.on('load', async () => {
    await dismissAllPopups(page);
  });

  console.log('Opening browser to login page: https://whitefoxboutique.com/account/login ...\n');
  await page.goto('https://whitefoxboutique.com/account/login', { waitUntil: 'domcontentloaded' });
  await handleInitialPopups(page, 5000);

  console.log('------------------------------------------------------------------------');
  console.log('INSTRUCTIONS:');
  console.log('1. In the opened browser window, enter your email and OTP code to log in.');
  console.log('2. Once logged in, browse through the store (homepage, collections, product, cart).');
  console.log(`3. Every event sent to ${TARGET_STREAM} will log live in this terminal.`);
  console.log('4. When you are done, press ENTER in this terminal to print the full summary.');
  console.log('------------------------------------------------------------------------\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  await new Promise(resolve => rl.on('line', () => { rl.close(); resolve(); }));

  // Save session state for future automated tests
  await context.storageState({ path: 'auth.json' });
  console.log('\n[SESSION] Saved updated session to "auth.json".');

  // Print Summary Table
  console.log('\n========================================================================');
  console.log(`       SUMMARY REPORT: EVENTS SENT TO ${TARGET_STREAM}                  `);
  console.log('========================================================================\n');

  if (capturedHits.length === 0) {
    console.log(`No events captured for ${TARGET_STREAM}.`);
  } else {
    // Group by event name
    const summary = {};
    capturedHits.forEach(h => {
      if (!summary[h.eventName]) {
        summary[h.eventName] = {
          count: 0,
          customDebugVals: new Set(),
          uids: new Set(),
          upUserIds: new Set(),
          upShopIds: new Set()
        };
      }
      const s = summary[h.eventName];
      s.count++;
      if (h.rawParams['ep.custom_debug']) s.customDebugVals.add(h.rawParams['ep.custom_debug']);
      if (h.uid) s.uids.add(h.uid);
      if (h.upUserId) s.upUserIds.add(h.upUserId);
      if (h.upShopCustomerId) s.upShopIds.add(h.upShopCustomerId);
    });

    console.log('| Event Name         | Count | custom_debug | uid      | up.user_id | up.shop_customer_id |');
    console.log('|--------------------|-------|--------------|----------|------------|---------------------|');

    for (const [name, s] of Object.entries(summary)) {
      const dbg = [...s.customDebugVals].join(', ') || '-';
      const uid = [...s.uids].join(', ') || '-';
      const upUser = [...s.upUserIds].join(', ') || '-';
      const upShop = [...s.upShopIds].join(', ') || '-';

      console.log(`| ${name.padEnd(18)} | ${String(s.count).padEnd(5)} | ${dbg.padEnd(12)} | ${uid.padEnd(8)} | ${upUser.padEnd(10)} | ${upShop.padEnd(19)} |`);
    }
  }

  fs.writeFileSync('live_audit_results.json', JSON.stringify(capturedHits, null, 2));
  console.log('\nFull event log saved to "live_audit_results.json".');

  await browser.close();
  process.exit(0);
}

main().catch(err => {
  console.error('Error in live audit session:', err);
  process.exit(1);
});
