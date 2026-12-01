const { chromium } = require('playwright');
const fs = require('fs');
const readline = require('readline');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups, dismissAllPopups } = require('./popup_helper');

const TARGET_STREAM = 'G-N6VQ0NKG5B';
const BASE_URL = 'https://whitefoxboutique.com';
const AUTH_FILE = 'auth.json';
const previewConfig = JSON.parse(fs.readFileSync('preview_config.json', 'utf8'));

// Target events using GA4 Event Settings
const TARGET_EVENTS = new Set([
  'page_view',
  'view_item_list',
  'select_item',
  'view_item',
  'add_to_cart',
  'remove_from_cart',
  'view_cart',
  'begin_checkout',
  'add_shipping_info',
  'add_payment_info',
  'purchase',
  'login',
  'sign_up',
  'email_signup',
  'sms_signup',
  'search_results',
  'behavior'
]);

async function main() {
  console.log('========================================================================');
  console.log(`  GA4 User ID Verification: Stream ${TARGET_STREAM}`);
  console.log('  Mode: User Login -> Immediate Automated Journey');
  console.log('========================================================================\n');

  const contextOptions = {
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles'
  };

  const browser = await chromium.launch({
    headless: false,
    slowMo: 60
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

          console.log(`>>> [HIT: ${TARGET_STREAM}] Event: "${ev.eventName.padEnd(16)}" | custom_debug: ${customDebug.padEnd(5)} | uid: ${uid.padEnd(16)} | up.user_id: ${upUserId}`);
        }
      }
    } catch (_) {}
  });

  // ==========================================
  // PHASE 1: USER LOGIN
  // ==========================================
  console.log('--> Phase 1: Opening login page...');
  await page.goto(`${BASE_URL}/account/login`, { waitUntil: 'domcontentloaded' });
  await handleInitialPopups(page, 5000);

  console.log('\n------------------------------------------------------------------------');
  console.log('LOGIN STEP:');
  console.log('1. Enter your email and one-time code in the browser window.');
  console.log('2. Once you reach your account orders page, the script will automatically take over.');
  console.log('   (Or press ENTER in this terminal once logged in to start automated testing)');
  console.log('------------------------------------------------------------------------\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  let loginDone = false;
  const proceedToAutomated = async (reason) => {
    if (loginDone) return;
    loginDone = true;
    console.log(`\n[LOGIN DETECTED] (${reason})`);
    rl.close();
  };

  rl.on('line', () => proceedToAutomated('Confirmed via ENTER'));

  // Watch URL for account navigation
  const navHandler = async (frame) => {
    if (frame === page.mainFrame()) {
      const u = frame.url();
      if ((u.includes('/account') && !u.includes('/login')) || u.includes('/orders')) {
        await page.waitForTimeout(2000);
        await proceedToAutomated(`Navigated to ${u.slice(0, 50)}...`);
      }
    }
  };
  page.on('framenavigated', navHandler);

  // Wait until login completes
  while (!loginDone) {
    await page.waitForTimeout(1000);
  }

  // Sync session back to storefront via SSO
  console.log('Syncing authenticated session to storefront...');
  await page.goto(`${BASE_URL}/?country=US&sso=silent`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await dismissAllPopups(page);
  await context.storageState({ path: AUTH_FILE });
  console.log('Session saved to "auth.json".\n');

  // ==========================================
  // PHASE 2: AUTOMATED JOURNEY
  // ==========================================
  console.log('========================================================================');
  console.log('  Phase 2: Taking Over Automated Testing Across Shopping Journey        ');
  console.log('========================================================================\n');

  // Step 1: Homepage
  try {
    console.log('--> Step 1: Auditing Homepage...');
    await page.goto(BASE_URL, { waitUntil: 'load', timeout: 45000 });
    await dismissAllPopups(page);
    await page.waitForTimeout(5000);
  } catch (err) {
    console.log(`    Step 1 notice: ${err.message}`);
  }

  // Step 2: Collection Page (view_item_list)
  try {
    console.log('\n--> Step 2: Visiting Collection (/collections/all)...');
    await page.goto(`${BASE_URL}/collections/all`, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await dismissAllPopups(page);
    await page.waitForTimeout(4000);
  } catch (err) {
    console.log(`    Step 2 notice: ${err.message}`);
  }

  // Step 3: Product View (select_item & view_item)
  try {
    console.log('\n--> Step 3: Clicking Product Card (view_item)...');
    const productLink = await page.$('a.nt_product_tile__title_link, a.nt_product_tile__link');
    if (productLink) {
      await productLink.click();
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(4000);
    } else {
      await page.goto(`${BASE_URL}/products/11th-street-city-girl-at-heart-oversized-hoodie-cherry-glaze`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4000);
    }
    await dismissAllPopups(page);
  } catch (err) {
    console.log(`    Step 3 notice: ${err.message}`);
  }

  // Step 4: Add to Bag (add_to_cart)
  try {
    console.log('\n--> Step 4: Selecting Size and Adding to Bag (add_to_cart)...');
    const sizeOption = await page.$('.variant_option:not(.unavailable) label.variant_label, .variant_option:not(.unavailable)');
    if (sizeOption) {
      try { 
        await sizeOption.scrollIntoViewIfNeeded();
        await sizeOption.click({ force: true }); 
        await page.waitForTimeout(1000); 
      } catch (_) {}
    }
    const atcBtn = await page.$('button.product__add-to-cart, button[name="add"], button:has-text("ADD TO BAG")');
    if (atcBtn) {
      await atcBtn.scrollIntoViewIfNeeded();
      await atcBtn.click({ force: true });
      console.log('    Clicked ADD TO BAG.');
      await page.waitForTimeout(4000);
    }
    await dismissAllPopups(page);
  } catch (err) {
    console.log(`    Step 4 notice: ${err.message}`);
  }

  // Step 5: View Cart (view_cart)
  try {
    console.log('\n--> Step 5: Visiting Cart (/cart)...');
    await page.goto(`${BASE_URL}/cart`, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await dismissAllPopups(page);
    await page.waitForTimeout(4000);
  } catch (err) {
    console.log(`    Step 5 notice: ${err.message}`);
  }

  // Step 6: Search (search_results)
  try {
    console.log('\n--> Step 6: Searching Store (/search?q=dress)...');
    await page.goto(`${BASE_URL}/search?q=dress`, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await dismissAllPopups(page);
    await page.waitForTimeout(4000);
  } catch (err) {
    console.log(`    Step 6 notice: ${err.message}`);
  }

  // ==========================================
  // FINAL SUMMARY REPORT FOR G-N6VQ0NKG5B
  // ==========================================
  console.log('\n========================================================================================');
  console.log(`       FINAL REPORT: STREAM ${TARGET_STREAM} USER ID AUDIT                              `);
  console.log('========================================================================================\n');

  if (capturedHits.length === 0) {
    console.log(`No events captured for stream ${TARGET_STREAM}.`);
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

    console.log('| Target Event Name     | Count | custom_debug | uid (GA4 UserID) | up.user_id | up.shop_customer_id |');
    console.log('|-----------------------|-------|--------------|------------------|------------|---------------------|');

    for (const [name, s] of Object.entries(summary)) {
      const dbg = [...s.customDebugVals].join(', ') || '-';
      const uid = [...s.uids].join(', ') || '-';
      const upUser = [...s.upUserIds].join(', ') || '-';
      const upShop = [...s.upShopIds].join(', ') || '-';

      console.log(`| ${name.padEnd(21)} | ${String(s.count).padEnd(5)} | ${dbg.padEnd(12)} | ${uid.padEnd(16)} | ${upUser.padEnd(10)} | ${upShop.padEnd(19)} |`);
    }
  }

  fs.writeFileSync('final_stream_audit_results.json', JSON.stringify(capturedHits, null, 2));
  console.log('\nDetailed verification report saved to "final_stream_audit_results.json".\n');

  await browser.close();
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error during test:', err);
  process.exit(1);
});
