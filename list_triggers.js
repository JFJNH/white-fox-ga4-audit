const fs = require('fs');

const data = JSON.parse(fs.readFileSync('GTM-W5Z3N5X.json', 'utf8'));
const container = data.containerVersion || data;
const triggers = container.trigger || [];

console.log(`Total triggers: ${triggers.length}`);
triggers.forEach(t => {
  console.log(`Trigger: [${t.type}] "${t.name}"`);
});
