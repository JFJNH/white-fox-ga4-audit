const { chromium } = require('playwright');
const fs = require('fs');

async function debugCookie() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles'
  });
  const page = await context.newPage();

  console.log('Navigating to https://whitefoxboutique.com ...');
  await page.goto('https://whitefoxboutique.com', { waitUntil: 'domcontentloaded' });

  console.log('Polling for Cookiebot dialog and button for 20 seconds...');
  for (let i = 0; i < 20; i++) {
    const info = await page.evaluate(() => {
      const btn = document.querySelector('#CybotCookiebotDialogBodyButtonAccept') 
               || document.querySelector('.cookie_banner_button_accept')
               || document.querySelector('button.cookie_preferences_btn_accept')
               || document.querySelector('[id*="Cookiebot" i] button');
      
      const dialog = document.querySelector('#CybotCookiebotDialog') || document.querySelector('.cookie-banner');

      // Check if inside any iframe
      const iframes = Array.from(document.querySelectorAll('iframe')).map(f => f.src || f.id);

      return {
        hasBtn: Boolean(btn),
        btnText: btn ? btn.innerText : null,
        btnTag: btn ? btn.tagName : null,
        btnId: btn ? btn.id : null,
        btnClass: btn ? btn.className : null,
        btnOffsetWidth: btn ? btn.offsetWidth : null,
        btnOffsetHeight: btn ? btn.offsetHeight : null,
        hasDialog: Boolean(dialog),
        dialogDisplay: dialog ? window.getComputedStyle(dialog).display : null,
        iframesCount: iframes.length,
        cookiebotCookie: document.cookie.includes('CookieConsent')
      };
    });

    console.log(`[sec ${i + 1}] info:`, info);

    if (info.hasBtn && info.btnOffsetWidth > 0) {
      console.log('Button is in DOM with size! Attempting direct click via evaluate...');
      const clicked = await page.evaluate(() => {
        const b = document.querySelector('#CybotCookiebotDialogBodyButtonAccept') || document.querySelector('.cookie_banner_button_accept');
        if (b) {
          b.click();
          return true;
        }
        return false;
      });
      console.log('Evaluate click returned:', clicked);
      await page.waitForTimeout(2000);
      const afterCookie = await page.evaluate(() => document.cookie.includes('CookieConsent'));
      console.log('CookieConsent cookie set?:', afterCookie);
      break;
    }

    await page.waitForTimeout(1000);
  }

  await browser.close();
}

debugCookie().catch(console.error);
