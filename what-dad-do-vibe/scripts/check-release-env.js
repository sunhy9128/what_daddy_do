#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const shouldLoadDotenv = process.argv.includes('--dotenv');

/**
 * 本地开发时从 .env.local 读取变量（该文件被 gitignore，不会上传到 EAS）。
 * EAS 云端构建不传 --dotenv，只校验构建环境里实际注入的变量。
 */
function loadDotenvLocal() {
  const envPath = path.join(projectRoot, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^\s*(?:export\s+)?(EXPO_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    const key = match[1];
    const value = match[2].replace(/^['"]|['"]$/g, '');
    if (value && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

if (shouldLoadDotenv) {
  loadDotenvLocal();
}

const REQUIRED_VARS = ['EXPO_PUBLIC_SUPABASE_ANON_KEY'];
const missing = REQUIRED_VARS.filter(name => !process.env[name] || !process.env[name].trim());

if (missing.length > 0) {
  console.error(`错误：构建环境缺少 ${missing.join('、')}。`);
  console.error('本地请在 what-dad-do-vibe/.env.local 中配置；EAS 云端构建请在 EAS 项目环境变量中配置该变量（.env.local 已被 gitignore，不会上传到 EAS）。');
  process.exit(1);
}

console.log(`构建环境检查通过：${REQUIRED_VARS.join('、')} 已设置。`);
