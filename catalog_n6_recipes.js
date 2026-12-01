const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;
const tags = container.tag || [];
const triggers = container.trigger || [];
const variables = container.variable || [];

const triggerMap = new Map();
triggers.forEach(t => triggerMap.set(t.triggerId, t));

const varMap = new Map();
variables.forEach(v => varMap.set(v.variableId, v.name));

const n6Tags = tags.filter(t => {
  const s = JSON.stringify(t);
  return (s.includes('G-N6VQ0NKG5B') || s.includes('{{GA4 ID}}')) && !s.includes('10588') && !s.includes('10589');
});

console.log(`=== FULL CATALOG OF TAGS FOR STREAM G-N6VQ0NKG5B (${n6Tags.length}) ===\n`);

const report = n6Tags.map((t, idx) => {
  const ev = (t.parameter || []).find(p => p.key === 'eventName')?.value || t.type;
  const firing = (t.firingTriggerId || []).map(id => {
    const tr = triggerMap.get(id);
    if (!tr) return { id, name: 'built-in / unknown' };
    return {
      name: tr.name,
      type: tr.type,
      filter: tr.filter,
      customEventFilter: tr.customEventFilter
    };
  });

  return {
    index: idx + 1,
    name: t.name,
    eventName: ev,
    type: t.type,
    triggers: firing
  };
});

fs.writeFileSync('n6_tags_recipe.json', JSON.stringify(report, null, 2));

report.forEach(r => {
  console.log(`${r.index}. [Event: "${r.eventName}"] Tag: "${r.name}"`);
  r.triggers.forEach(tr => {
    console.log(`   Trigger: [${tr.type}] ${tr.name}`);
    if (tr.customEventFilter) console.log(`     CustomEventFilter:`, JSON.stringify(tr.customEventFilter));
    if (tr.filter) console.log(`     Filter:`, JSON.stringify(tr.filter));
  });
  console.log('');
});
