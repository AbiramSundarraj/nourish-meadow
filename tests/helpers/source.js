/* The app is a set of classic scripts that share one global scope, loaded by index.html in
   numeric order (www/js/01-*.js, 02-*.js, ...). Tests read the same files joined in the same
   order, so slicing by marker text works exactly as it did on the old single file. */
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '../../www/js');
module.exports = fs.readdirSync(dir)
  .filter((f) => f.endsWith('.js'))
  .sort()
  .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
  .join('\n');
