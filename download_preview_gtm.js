const https = require('https');
const fs = require('fs');

const url = 'https://www.googletagmanager.com/gtm.js?id=GTM-W5Z3N5X&gtm_auth=jD7edCCJE9bMPxn7C4Ms3Q&gtm_preview=env-997';

https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    fs.writeFileSync('preview_gtm.js', data);
    console.log('Saved preview_gtm.js (size: ' + data.length + ' bytes)');

    // Search for cookie checks or debug checks
    const lines = data.split('\n');
    console.log('First 20 lines:');
    lines.slice(0, 25).forEach((l, i) => console.log(`${i+1}: ${l.slice(0, 120)}`));
  });
});
