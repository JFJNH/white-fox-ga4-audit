const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;
const tags = container.tag || [];

const sample = tags.find(t => t.name === 'GA4 - Add to Cart' || t.name === 'GA4 - Add to Cart - 10588');
console.log('Sample Tag:', JSON.stringify(sample, null, 2));
