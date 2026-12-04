#!/usr/bin/env node
const path = require('path');
const { loadExpoToken } = require('./lib/load-expo-token');
const { execSync } = require('child_process');

loadExpoToken(path.resolve(__dirname, '..'));

try {
  const result = execSync('npx eas build:view --build-id 3b983a4c-c695-459f-9116-4e9ebb28c36b', {
    cwd: __dirname,
    encoding: 'utf-8',
    timeout: 30000,
  });
  console.log(result);
} catch (e) {
  console.log('stdout:', e.stdout);
  console.log('stderr:', e.stderr);
}
