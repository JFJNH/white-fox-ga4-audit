const { chromium } = require('playwright');
const { parseGA4Request } = require('./ga4_helper');
const { handleInitialPopups } = require('./popup_helper');

async function main() {
  console.log('=== Live Homepage GA4 Network Inspector ===\n');
  console.log('Targeting Stream: G-N6VQ0NKG5B\n');

  const browser = await chromium.launch({ headless: false, slowMo: 50 });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  const allHits = [];

  page.on('request', req => {
    const url = req.url();
    if (url.includes('/g/collect') || url.includes('google-analytics.com')) {
      const hits = parseGA4Request(req);
      for (const h of hits) {
        allHits.push(h);
        const match = h.measurementId === 'G-N6VQ0NKG5B' ? '*** TARGET STREAM MATCH ***' : '';
        console.log(`[GA4 HIT] Stream: ${h.measurementId.padEnd(14)} | Event: "${h.eventName.padEnd(16)}" | uid: ${h.uid || '-'} | up.user_id: ${h.upUserId || '-'} ${match}`);
      }
    }
  });

  console.log('Navigating to https://whitefoxboutique.com ...');
  await page.goto('https://whitefoxboutique.com', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  console.log('Accepting cookies...');
  await handleInitialPopups(page, 10000);

  console.log('Waiting 10 seconds for analytics to fire...');
  await page.waitForTimeout(10000);

  console.log('\n--- Checking dataLayer ---');
  const dl = await page.evaluate(() => window.dataLayer || []);
  console.log('dataLayer events:', dl.map(x => x.event || (x[0] === 'consent' ? 'consent.update' : x[1])));

  const targetHits = allHits.filter(h => h.measurementId === 'G-N6VQ0NKG5B');
  console.log(`\nTotal hits for G-N6VQ0NKG5B: ${targetHits.length}`);
  console.log(`Total hits for ALL streams: ${allHits.length}`);

  await browser.close();
}

main().catch(console.error);
