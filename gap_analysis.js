const fs = require('fs');

const recipes = JSON.parse(fs.readFileSync('n6_tags_recipe.json', 'utf8'));
const audit = JSON.parse(fs.readFileSync('comprehensive_audit_results.json', 'utf8'));

const capturedMap = audit.summary || {};
const capturedEvents = audit.events || [];

console.log('=== G5B EVENT GAP ANALYSIS ===\n');

const verified = [];
const missing = [];

recipes.forEach(r => {
  // Check if this tag fired
  // Matching can be on eventName or behavior with action
  let wasFired = false;
  let matchInfo = null;

  if (r.type === 'googtag') {
    wasFired = true; // Handshake ping
    matchInfo = capturedMap['(unknown_event)'] || capturedMap['page_view'];
  } else if (r.eventName !== 'behavior') {
    if (capturedMap[r.eventName]) {
      wasFired = true;
      matchInfo = capturedMap[r.eventName];
    }
  } else {
    // Behavior click tags
    // Check if any captured behavior hit matches
    const behaviorHits = capturedEvents.filter(e => e.eventName === 'behavior');
    const matchedHit = behaviorHits.find(h => {
      const act = (h.rawParams['ep.action'] || h.rawParams['ep.event_category'] || '').toLowerCase();
      const tagNameLower = r.name.toLowerCase();
      return tagNameLower.includes(act) || act.includes(tagNameLower.replace('ga4 event - ', ''));
    });
    if (matchedHit) {
      wasFired = true;
      matchInfo = matchedHit;
    }
  }

  if (wasFired) {
    verified.push(r);
  } else {
    missing.push(r);
  }
});

console.log(`Verified Tags (${verified.length}/${recipes.length}):`);
verified.forEach(v => console.log(`  ✓ [Event: "${v.eventName}"] ${v.name}`));

console.log(`\nMissing / Unfired Tags (${missing.length}/${recipes.length}):`);
missing.forEach(m => {
  console.log(`\n  ✗ [Event: "${m.eventName}"] Tag: "${m.name}"`);
  m.triggers.forEach(tr => {
    console.log(`     Trigger: [${tr.type}] "${tr.name}"`);
    if (tr.filter) console.log(`     Filter: ${JSON.stringify(tr.filter)}`);
    if (tr.customEventFilter) console.log(`     CustomEventFilter: ${JSON.stringify(tr.customEventFilter)}`);
  });
});

fs.writeFileSync('missing_tags_analysis.json', JSON.stringify({ verified, missing }, null, 2));
