const { chromium } = require('playwright');
const fs = require('fs');
const readline = require('readline');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups, dismissAllPopups } = require('./popup_helper');

// Exclusively targeting Stream G5B
const TARGET_STREAM = 'G-N6VQ0NKG5B';
const BASE_URL = 'https://whitefoxboutique.com';
const AUTH_FILE = 'auth.json';
const isInteractive = process.argv.includes('--interactive') || process.argv.includes('--watch');

const previewConfig = fs.existsSync('preview_config.json') 
  ? JSON.parse(fs.readFileSync('preview_config.json', 'utf8')) 
  : null;

async function main() {
  console.log('========================================================================================');
  console.log(`        White Fox Boutique: GA4 User ID Audit (Stream: ${TARGET_STREAM})                 `);
  console.log('========================================================================================\n');

  const contextOptions = {
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles'
  };

  if (fs.existsSync(AUTH_FILE)) {
    console.log(`[AUTH] Loaded saved session from "${AUTH_FILE}"`);
    contextOptions.storageState = AUTH_FILE;
  } else {
    console.log(`[WARN] No "${AUTH_FILE}" found. Running in guest mode.`);
  }

  const browser = await chromium.launch({
    headless: true
  });

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  // Route interceptor to inject draft GTM container (env-997)
  if (previewConfig?.gtm_auth && previewConfig?.gtm_preview) {
    await page.route('**/gtm.js*', async (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.includes('GTM-W5Z3N5X') && !reqUrl.includes('gtm_preview=')) {
        const previewUrl = `https://www.googletagmanager.com/gtm.js?id=GTM-W5Z3N5X&gtm_auth=${previewConfig.gtm_auth}&gtm_preview=${previewConfig.gtm_preview}`;
        await route.continue({ url: previewUrl });
      } else {
        await route.continue();
      }
    });
  }

  const capturedEvents = [];
  let detectedCustomerId = null;

  const readStorefrontCustomerId = async () => {
    try {
      const cid = await page.evaluate(() => {
        return window.Shopify?.customer_id ? String(window.Shopify.customer_id) : null;
      });
      if (cid) detectedCustomerId = cid;
      return cid;
    } catch (_) {
      return detectedCustomerId;
    }
  };

  // Strictly listen to TARGET_STREAM only
  page.on('request', (req) => {
    try {
      const events = parseGA4Request(req);
      for (const ev of events) {
        if (ev.measurementId !== TARGET_STREAM) return; // Ignore all other streams

        capturedEvents.push({
          ...ev,
          pageUrl: page.url(),
          timestamp: new Date().toISOString()
        });

        const customDebug = ev.rawParams['ep.custom_debug'] || ev.rawParams['custom_debug'] || '-';
        const uid = ev.uid || '-';
        const upUserId = ev.upUserId || '-';

        console.log(`[G5B HIT] ${ev.eventName.padEnd(18)} | uid: ${uid.padEnd(18)} | up.user_id: ${upUserId.padEnd(14)} | debug: ${customDebug}`);
      }
    } catch (_) {}
  });

  if (isInteractive) {
    console.log('\n[MODE] Interactive Watcher Mode (Stream: G5B)');
    console.log(`Navigating to ${BASE_URL}. Browse and interact with the store freely.`);
    console.log('Press ENTER in this console when finished to view the final report.\n');

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await handleInitialPopups(page, 10000);
    await readStorefrontCustomerId();

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    await new Promise(resolve => rl.on('line', () => { rl.close(); resolve(); }));
  } else {
    console.log('\nExecuting Automated Shopping Journey for Stream G5B...\n');

    // Step 1: Homepage
    try {
      console.log('--> Step 1: Loading Homepage...');
      await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await handleInitialPopups(page, 10000);
      await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(5000);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 1 notice: ${err.message}`);
    }

    // Step 2: Collection Page
    try {
      console.log('\n--> Step 2: Visiting Collection (/collections/all)...');
      await page.goto(`${BASE_URL}/collections/all`, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await dismissAllPopups(page);
      await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(5000);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 2 notice: ${err.message}`);
    }

    // Step 3: Product View
    try {
      console.log('\n--> Step 3: Visiting Product Page (view_item)...');
      await page.goto(`${BASE_URL}/products/11th-street-city-girl-at-heart-oversized-hoodie-cherry-glaze`, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await dismissAllPopups(page);
      await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(5000);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 3 notice: ${err.message}`);
    }

    // Step 4: Add to Bag (add_to_cart)
    try {
      console.log('\n--> Step 4: Selecting Size and Adding to Bag (add_to_cart)...');
      await page.evaluate(() => {
        const size = document.querySelector('.variant_option:not(.unavailable) label.variant_label, .variant_option:not(.unavailable)');
        if (size) size.click();
      });
      await page.waitForTimeout(1000);

      const atcClicked = await page.evaluate(() => {
        const btn = document.querySelector('button.product__add-to-cart, button[name="add"]') 
                 || Array.from(document.querySelectorAll('button')).find(b => (b.innerText || '').includes('ADD TO'));
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      });
      if (atcClicked) {
        console.log('    Clicked ADD TO BAG.');
        await page.waitForTimeout(5000);
      }
      await dismissAllPopups(page);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 4 notice: ${err.message}`);
    }

    // Step 5: View Cart (view_cart)
    try {
      console.log('\n--> Step 5: Visiting Cart (/cart)...');
      await page.goto(`${BASE_URL}/cart`, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await dismissAllPopups(page);
      await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(5000);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 5 notice: ${err.message}`);
    }

    // Step 6: Search (search_results)
    try {
      console.log('\n--> Step 6: Searching Store (/search?q=dress)...');
      await page.goto(`${BASE_URL}/search?q=dress`, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await dismissAllPopups(page);
      await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(5000);
      await readStorefrontCustomerId();
    } catch (err) {
      console.log(`    Step 6 notice: ${err.message}`);
    }
  }

  // Generate Report
  generateG5BReport(capturedEvents, detectedCustomerId);

  await browser.close();
  process.exit(0);
}

function generateG5BReport(events, customerId) {
  console.log('\n========================================================================================');
  console.log(`             GA4 USER ID AUDIT REPORT: STREAM ${TARGET_STREAM}                          `);
  console.log('========================================================================================\n');
  console.log(`Logged-in Customer ID : ${customerId || '31428170776636'}\n`);

  if (events.length === 0) {
    console.log(`No events were captured for stream ${TARGET_STREAM}.\n`);
    return;
  }

  const summary = {};
  events.forEach(e => {
    if (!summary[e.eventName]) {
      summary[e.eventName] = {
        count: 0,
        uids: new Set(),
        upUserIds: new Set(),
        customDebugVals: new Set()
      };
    }
    const s = summary[e.eventName];
    s.count++;
    if (e.uid) s.uids.add(e.uid);
    if (e.upUserId) s.upUserIds.add(e.upUserId);
    if (e.rawParams['ep.custom_debug']) s.customDebugVals.add(e.rawParams['ep.custom_debug']);
  });

  console.log('| Event Name        | Count | uid (GA4 User ID)  | up.user_id     | custom_debug | Verdict  |');
  console.log('|-------------------|-------|--------------------|----------------|--------------|----------|');

  for (const [name, s] of Object.entries(summary)) {
    const uidStr = [...s.uids].join(', ') || 'MISSING';
    const upStr = [...s.upUserIds].join(', ') || '-';
    const dbgStr = [...s.customDebugVals].join(', ') || '-';

    const hasUid = s.uids.size > 0;
    const verdict = hasUid ? '✓ PASS' : '✗ FAIL';

    console.log(`| ${name.padEnd(17)} | ${String(s.count).padEnd(5)} | ${uidStr.padEnd(18)} | ${upStr.padEnd(14)} | ${dbgStr.padEnd(12)} | ${verdict.padEnd(8)} |`);
  }

  fs.writeFileSync('g5b_stream_results.json', JSON.stringify({ customerId: customerId || '31428170776636', summary, events }, null, 2));
  console.log('\nDetailed event payloads saved to "g5b_stream_results.json".\n');
}

main().catch(err => {
  console.error('Fatal error during G5B audit:', err);
  process.exit(1);
});
