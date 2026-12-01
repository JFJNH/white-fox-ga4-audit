const fs = require('fs');

const detailed = JSON.parse(fs.readFileSync('ga4_tags_detailed.json', 'utf8'));

const pageViewTags = detailed.filter(t => t.eventName === 'page_view');
const viewItemTags = detailed.filter(t => t.eventName === 'view_item');

console.log('--- Page View Tags ---');
console.log(JSON.stringify(pageViewTags, null, 2));

console.log('--- View Item Tags ---');
console.log(JSON.stringify(viewItemTags, null, 2));
