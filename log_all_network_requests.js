const { chromium } = require('playwright');
const { handleInitialPopups } = require('./popup_helper');

async function logAll() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const reqs = [];
  page.on('request', req => {
    const u = req.url();
    reqs.push({
      url: u,
      method: req.method(),
      postData: req.postData()
    });
  });

  await page.goto('https://whitefoxboutique.com', { waitUntil: 'domcontentloaded' });
  await handleInitialPopups(page, 10000);
  await page.waitForTimeout(6000);

  console.log(`Total HTTP requests made: ${reqs.length}`);

  // Search requests for G-N6VQ0NKG5B or collect or analytics
  const matches = reqs.filter(r => {
    const str = (r.url + ' ' + (r.postData || '')).toLowerCase();
    return str.includes('g-n6vq0nkg5b') || str.includes('collect') || str.includes('analytics');
  });

  console.log(`Found ${matches.length} matching requests:`);
  matches.forEach(m => {
    console.log(`\n[${m.method}] ${m.url.slice(0, 150)}`);
    if (m.postData) console.log('  PostData:', m.postData.slice(0, 300));
  });

  await browser.close();
}

logAll().catch(console.error);
