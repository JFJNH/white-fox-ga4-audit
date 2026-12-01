const fs = require('fs');
fs.copyFileSync('audit_report.html', 'index.html');
console.log('Copied audit_report.html to index.html for GitHub Pages.');
