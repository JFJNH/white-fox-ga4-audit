const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;
const tags = container.tag || [];

const ga4Tags = tags.filter(t => t.type === 'gaawe');
const map = {};

ga4Tags.forEach(t => {
  const mId = (t.parameter || []).find(p => p.key === 'measurementIdOverride')?.value || '(inherited/none)';
  const eventSettings = (t.parameter || []).find(p => p.key === 'eventSettingsVariable')?.value || '(none)';
  const ev = (t.parameter || []).find(p => p.key === 'eventName')?.value;
  
  const key = `${mId} | settings: ${eventSettings}`;
  map[key] = map[key] || [];
  map[key].push({ name: t.name, event: ev });
});

console.log('--- GA4 Event Tags by Measurement ID Override & Event Settings ---');
for (const [k, tagList] of Object.entries(map)) {
  console.log(`\n[${k}] -> ${tagList.length} tags:`);
  tagList.forEach(t => console.log(`  - ${t.event}: ${t.name}`));
}
