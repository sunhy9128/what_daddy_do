const fs = require('fs');
const path = require('path');

/**
 * 确保 EXPO_TOKEN 可用：优先使用进程环境变量，其次从项目根目录 .env.local 读取。
 * 严禁在脚本或仓库文件中硬编码 token；缺失时给出清晰错误并退出。
 * .env.local 已被 gitignore，不会进入版本库。
 */
function loadExpoToken(projectRoot) {
  if (process.env.EXPO_TOKEN) return;

  const envPath = path.join(projectRoot, '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      const match = line.match(/^\s*(?:export\s+)?EXPO_TOKEN\s*=\s*(.*?)\s*$/);
      if (match) {
        const value = match[1].replace(/^['"]|['"]$/g, '');
        if (value) {
          process.env.EXPO_TOKEN = value;
          return;
        }
      }
    }
  }

  console.error('错误：未找到 EXPO_TOKEN。请在环境变量中设置，或在仓库根目录 what-dad-do-vibe/.env.local 中配置 EXPO_TOKEN（该文件已被 gitignore）。');
  process.exit(1);
}

module.exports = { loadExpoToken };
