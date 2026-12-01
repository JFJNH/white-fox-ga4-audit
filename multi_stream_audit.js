const { chromium } = require('playwright');
const fs = require('fs');
const readline = require('readline');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups, dismissAllPopups } = require('./popup_helper');

const BASE_URL = 'https://whitefoxboutique.com';
const AUTH_FILE = 'auth.json';
const previewConfig = JSON.parse(fs.readFileSync('preview_config.json', 'utf8'));

const STREAMS = {
  MAIN: 'G-N6VQ0NKG5B',
  GLOBAL: 'G-R02VV6JCH9',
  AU: 'G-19V0LDS3HR'
};

async function main() {
  console.log('========================================================================================');
  console.log('        White Fox Boutique: Multi-Stream GA4 User ID Audit                              ');
  console.log(`        Streams: ${STREAMS.MAIN} (Main) | ${STREAMS.GLOBAL} (Global) | ${STREAMS.AU} (AU)`);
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

  const capturedEvents = [];

  page.on('request', (req) => {
    try {
      const events = parseGA4Request(req);
      for (const ev of events) {
        capturedEvents.push({
          ...ev,
          pageUrl: page.url(),
          timestamp: new Date().toISOString()
        });

        const customDebug = ev.rawParams['ep.custom_debug'] || ev.rawParams['custom_debug'] || '-';
        const uid = ev.uid || '-';
        const upUserId = ev.upUserId || '-';

        console.log(`[GA4] ${ev.measurementId.padEnd(14)} | ${ev.eventName.padEnd(18)} | uid: ${uid.padEnd(18)} | up.user_id: ${upUserId.padEnd(16)} | debug: ${customDebug}`);
      }
    } catch (_) {}
  });

  console.log('\nStarting Automated Shopping Journey...\n');

  // Step 1: Homepage
  try {
    console.log('--> Step 1: Loading Homepage...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await handleInitialPopups(page, 10000);
    await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(5000);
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
  } catch (err) {
    console.log(`    Step 6 notice: ${err.message}`);
  }

  // ==========================================
  // FINAL MULTI-STREAM COMPARISON MATRIX
  // ==========================================
  generateMultiStreamReport(capturedEvents);

  await browser.close();
  process.exit(0);
}

function generateMultiStreamReport(events) {
  console.log('\n========================================================================================================================');
  console.log('                                  MULTI-STREAM GA4 USER ID AUDIT MATRIX                                                 ');
  console.log('========================================================================================================================\n');

  if (events.length === 0) {
    console.log('No GA4 events were captured.');
    return;
  }

  // Filter out duplicate identical hits within same page
  const matrix = {};
  events.forEach(e => {
    if (!matrix[e.eventName]) {
      matrix[e.eventName] = {
        [STREAMS.MAIN]: { count: 0, uid: new Set(), upUser: new Set(), debug: new Set() },
        [STREAMS.GLOBAL]: { count: 0, uid: new Set(), upUser: new Set(), debug: new Set() },
        [STREAMS.AU]: { count: 0, uid: new Set(), upUser: new Set(), debug: new Set() },
        other: { count: 0 }
      };
    }

    const row = matrix[e.eventName];
    const streamBucket = row[e.measurementId] || row.other;
    streamBucket.count++;

    if (streamBucket.uid) {
      if (e.uid) streamBucket.uid.add(e.uid);
      if (e.upUserId) streamBucket.upUser.add(e.upUserId);
      if (e.rawParams['ep.custom_debug']) streamBucket.debug.add(e.rawParams['ep.custom_debug']);
    }
  });

  const formatCell = (bucket) => {
    if (!bucket || bucket.count === 0) return '---';
    const uidStr = [...bucket.uid].join(', ') || 'no uid';
    const upStr = [...bucket.upUser].join(', ') || 'no up.user_id';
    const dbgStr = [...bucket.debug].join(', ');
    return `${uidStr} | ${upStr} ${dbgStr ? `(dbg:${dbgStr})` : ''}`;
  };

  console.log('| Event Name        | Main: G-N6VQ0NKG5B (uid | up.user_id)     | Global: G-R02VV6JCH9 (uid | up.user_id) | AU: G-19V0LDS3HR (uid | up.user_id)         |');
  console.log('|-------------------|-------------------------------------------|-----------------------------------------|---------------------------------------------|');

  for (const [name, row] of Object.entries(matrix)) {
    const mainCell = formatCell(row[STREAMS.MAIN]);
    const globalCell = formatCell(row[STREAMS.GLOBAL]);
    const auCell = formatCell(row[STREAMS.AU]);

    console.log(`| ${name.padEnd(17)} | ${mainCell.padEnd(41)} | ${globalCell.padEnd(39)} | ${auCell.padEnd(43)} |`);
  }

  // Save JSON and Markdown report
  fs.writeFileSync('multi_stream_results.json', JSON.stringify({ matrix, events }, null, 2));

  let md = '# Multi-Stream GA4 User ID Audit Report\n\n';
  md += '| Event Name | Main: G-N6VQ0NKG5B (uid \\| up.user_id) | Global: G-R02VV6JCH9 (uid \\| up.user_id) | AU: G-19V0LDS3HR (uid \\| up.user_id) |\n';
  md += '| :--- | :--- | :--- | :--- |\n';
  for (const [name, row] of Object.entries(matrix)) {
    md += `| **${name}** | ${formatCell(row[STREAMS.MAIN])} | ${formatCell(row[STREAMS.GLOBAL])} | ${formatCell(row[STREAMS.AU])} |\n`;
  }
  fs.writeFileSync('multi_stream_report.md', md);

  console.log('\nReports generated:');
  console.log(' - multi_stream_results.json (Full raw event payloads)');
  console.log(' - multi_stream_report.md (Markdown summary table)\n');
}

main().catch(err => {
  console.error('Fatal error during multi-stream audit:', err);
  process.exit(1);
});
