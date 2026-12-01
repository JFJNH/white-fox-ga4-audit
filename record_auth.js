const { chromium } = require('playwright');
const readline = require('readline');
const fs = require('fs');

const previewConfig = JSON.parse(fs.readFileSync('preview_config.json', 'utf8'));

async function main() {
  console.log('=== White Fox Boutique Auth & GTM Preview Session Recorder ===\n');
  console.log(`GTM Preview Container: ${previewConfig.gtm_preview}`);
  console.log('Launching browser window...');

  const browser = await chromium.launch({
    headless: false
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  const loginUrl = `https://whitefoxboutique.com/account/login?gtm_auth=${previewConfig.gtm_auth}&gtm_preview=${previewConfig.gtm_preview}`;
  console.log(`\nNavigating directly to White Fox login page with GTM preview (${previewConfig.gtm_preview})...`);
  await page.goto(loginUrl, {
    waitUntil: 'domcontentloaded'
  });

  console.log('\n-------------------------------------------------------------');
  console.log('INSTRUCTIONS:');
  console.log('1. In the opened browser window, enter your email.');
  console.log('2. Check your inbox for the single-use verification code.');
  console.log('3. Enter the code and complete login until your account loads.');
  console.log('-------------------------------------------------------------');
  console.log('Waiting for login... (You can also press ENTER here once logged in)\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  let saved = false;
  const saveState = async (reason) => {
    if (saved) return;
    saved = true;
    console.log(`\nDetected login complete (${reason}). Saving session state...`);
    await page.waitForTimeout(2500); // ensure cookies settle
    await context.storageState({ path: 'auth.json' });
    console.log('Session state (Auth + GTM Preview cookies) saved to "auth.json"!');
    rl.close();
    await browser.close();
    process.exit(0);
  };

  rl.on('line', () => {
    saveState('Manual confirmation via ENTER');
  });

  page.on('framenavigated', async (frame) => {
    if (frame === page.mainFrame()) {
      const url = frame.url();
      if (url.includes('/account') && !url.includes('/login')) {
        await saveState('Navigated to /account');
      }
    }
  });

  // Keep alive
  await new Promise(() => {});
}

main().catch(err => {
  console.error('Error during authentication recorder:', err);
  process.exit(1);
});
