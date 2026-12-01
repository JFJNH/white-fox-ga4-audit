/**
 * Explicitly waits for the country selection popup to appear and clicks 'USA'.
 */
async function waitForAndDismissCountryModal(page, timeoutMs = 12000) {
  try {
    console.log('    Checking for country popup (selecting "USA")...');
    const usaBtn = await page.waitForSelector('#dialogOptionUSA, button._USA, button:has-text("USA")', {
      timeout: timeoutMs,
      state: 'visible'
    }).catch(() => null);

    if (usaBtn) {
      console.log('    [GeoModal] Detected country popup. Clicking "USA"...');
      await usaBtn.click();
      await page.waitForTimeout(1500);
      return true;
    } else {
      console.log('    [GeoModal] No country popup appeared.');
    }
  } catch (err) {
    console.log(`    [GeoModal] Notice checking popup: ${err.message}`);
  }
  return false;
}

/**
 * Fast non-blocking check for subsequent pages.
 */
async function dismissCountryModal(page) {
  try {
    const usaBtn = await page.$('#dialogOptionUSA, button._USA, button:has-text("USA")');
    if (usaBtn && await usaBtn.isVisible()) {
      console.log('    [GeoModal] Detected country popup. Clicking "USA"...');
      await usaBtn.click();
      await page.waitForTimeout(1000);
      return true;
    }
  } catch (_) {}
  return false;
}

module.exports = {
  waitForAndDismissCountryModal,
  dismissCountryModal
};
