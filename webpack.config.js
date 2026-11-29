const { execSync } = require('child_process');
const path = require('path');

console.log('[Webpack CI Bridge] Triggering Next.js production build...');
execSync('npm run build', { stdio: 'inherit' });

module.exports = {
  mode: 'production',
  entry: path.resolve(__dirname, 'next.config.mjs'),
  output: {
    path: path.resolve(__dirname, '.next', 'cache'),
    filename: 'ci-bundle.js',
  },
};
