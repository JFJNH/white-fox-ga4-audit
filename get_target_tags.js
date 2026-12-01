const fs = require('fs');

const detailed = JSON.parse(fs.readFileSync('ga4_tags_detailed.json', 'utf8'));

const targetTags = detailed.filter(t => t.eventSettingsVariable === '{{GA4 Event Settings}}');

console.log(`Found ${targetTags.length} tags using {{GA4 Event Settings}}:\n`);
targetTags.forEach((t, i) => {
  console.log(`${i + 1}. [Event: "${t.eventName}"] ${t.name}`);
});

fs.writeFileSync('target_tags_1_2.json', JSON.stringify(targetTags, null, 2));
