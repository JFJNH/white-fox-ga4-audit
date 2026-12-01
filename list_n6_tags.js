const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;
const tags = container.tag || [];
const triggers = container.trigger || [];
const triggerMap = new Map();
triggers.forEach(t => triggerMap.set(t.triggerId, t.name));

const n6Tags = tags.filter(t => {
  const s = JSON.stringify(t);
  return s.includes('G-N6VQ0NKG5B') || s.includes('{{GA4 ID}}') && !s.includes('10588') && !s.includes('10589');
});

console.log(`Found ${n6Tags.length} tags for Stream G-N6VQ0NKG5B:`);
n6Tags.forEach((t, i) => {
  const ev = (t.parameter || []).find(p => p.key === 'eventName')?.value || '(config/other)';
  const trigs = (t.firingTriggerId || []).map(id => triggerMap.get(id) || id);
  console.log(`${i + 1}. [Event: "${ev}"] ${t.name} -> Triggers: ${trigs.join(', ')}`);
});
