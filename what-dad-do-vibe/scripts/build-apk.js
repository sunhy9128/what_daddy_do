const path = require('path');
const { loadExpoToken } = require('./lib/load-expo-token');

const projectRoot = path.resolve(__dirname, '..');
loadExpoToken(projectRoot);

require('child_process').execSync(
  `node ${path.join(projectRoot, 'node_modules/eas-cli/build/index.js')} build --platform android --profile preview --non-interactive`,
  { cwd: projectRoot, stdio: 'inherit', timeout: 600000 }
);
