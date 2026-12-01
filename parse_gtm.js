const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;

const tags = container.tag || [];
const triggers = container.trigger || [];
const variables = container.variable || [];

const triggerMap = new Map();
triggers.forEach(t => triggerMap.set(t.triggerId, t.name));

console.log(`Total tags: ${tags.length}`);

const ga4Tags = tags.filter(t => {
  return t.type === 'gaawe' || t.type === 'gaawc' || t.type === 'googtag' || (t.type && t.type.includes('ga'));
});

console.log(`GA4 related tags found: ${ga4Tags.length}`);

const results = ga4Tags.map(t => {
  const getParam = (paramName) => {
    const p = (t.parameter || []).find(x => x.key === paramName);
    return p ? p.value : null;
  };

  const getListParam = (paramName) => {
    const p = (t.parameter || []).find(x => x.key === paramName);
    return p ? p.list : [];
  };

  const firingTriggers = (t.firingTriggerId || []).map(id => triggerMap.get(id) || id);

  return {
    name: t.name,
    type: t.type,
    eventName: getParam('eventName'),
    measurementId: getParam('measurementId') || getParam('tagId'),
    eventParameters: getListParam('eventParameters'),
    userProperties: getListParam('userProperties'),
    fieldsToSet: getListParam('fieldsToSet'),
    firingTriggers
  };
});

fs.writeFileSync('ga4_tags_summary.json', JSON.stringify(results, null, 2));

console.log(`Summary written to ga4_tags_summary.json`);
results.forEach((r, idx) => {
  console.log(`${idx + 1}. [${r.type}] ${r.name} -> event: "${r.eventName || 'N/A'}" | triggers: ${r.firingTriggers.join(', ')}`);
});
