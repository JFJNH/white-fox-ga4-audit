/**
 * Accepts Cookiebot banner reliably on White Fox Boutique.
 * Targets the <cookie-banner> Web Component .accept() API, fallback DOM click, and Cookiebot API.
 */
async function waitAndAcceptCookies(page, maxWaitMs = 12000) {
  console.log('    [Cookie Consent] Detecting and accepting Cookiebot banner...');
  const start = Date.now();

  while (Date.now() - start < maxWaitMs) {
    const accepted = await page.evaluate(() => {
      // 1. Direct Web Component accept method (most reliable)
      const cb = document.querySelector('cookie-banner');
      if (cb && typeof cb.accept === 'function') {
        cb.accept();
        return 'cookie-banner.accept()';
      }

      // 2. Click visible link/button
      const btn = document.querySelector('.cookie_banner_button_accept') 
               || document.querySelector('#CybotCookiebotDialogBodyButtonAccept');
      if (btn && btn.offsetWidth > 0) {
        btn.click();
        return 'DOM click (.cookie_banner_button_accept)';
      }

      // 3. Cookiebot global API
      if (typeof window.Cookiebot !== 'undefined' && window.Cookiebot.dialog?.submitConsent) {
        window.Cookiebot.dialog.submitConsent();
        return 'Cookiebot.dialog.submitConsent()';
      }

      return null;
    });

    if (accepted) {
      console.log(`    [Cookie Consent] Accepted via ${accepted}!`);
      await page.waitForTimeout(1000);
      return true;
    }

    await page.waitForTimeout(500);
  }

  console.log('    [Cookie Consent] Notice: No active cookie banner detected.');
  return false;
}

/**
 * Initial handler: accepts Cookiebot on the first test page.
 */
async function handleInitialPopups(page) {
  console.log('--> Step 1b: Handling Cookiebot acceptance...');
  await waitAndAcceptCookies(page, 12000);
  console.log('    [Cookiebot] Acceptance complete.\n');
}

/**
 * Fast non-blocking check on later navigation steps if cookie banner re-appears.
 */
async function dismissAllPopups(page) {
  try {
    await page.evaluate(() => {
      const cb = document.querySelector('cookie-banner');
      if (cb && (cb.visible || cb.isOpen) && typeof cb.accept === 'function') {
        cb.accept();
      }
    });
  } catch (_) {}
}

module.exports = {
  waitAndAcceptCookies,
  handleInitialPopups,
  dismissAllPopups
};
