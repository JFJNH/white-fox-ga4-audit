const fs = require('fs');

const detailed = JSON.parse(fs.readFileSync('ga4_tags_detailed.json', 'utf8'));

// Unique event names
const eventMap = new Map();

detailed.forEach(t => {
  if (t.type === 'gaawe') {
    const ev = t.eventName || '(unset)';
    if (!eventMap.has(ev)) {
      eventMap.set(ev, []);
    }
    eventMap.get(ev).push(t.name);
  }
});

console.log(`\n=== UNIQUE GA4 EVENT NAMES FOUND (${eventMap.size}) ===`);
let index = 1;
for (const [eventName, tagNames] of eventMap.entries()) {
  console.log(`${index++}. "${eventName}" (Used in ${tagNames.length} tag(s): ${tagNames.join(' | ')})`);
}
