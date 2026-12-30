const fs = require('node:fs');
const path = require('node:path');

module.exports = function browserPath(preferEdge = false) {
  const supplied = process.env.CHROME_PATH;
  if (supplied) {
    const file = path.resolve(supplied);
    if (!fs.statSync(file).isFile()) throw new Error('CHROME_PATH must name the browser executable.');
    return file;
  }
  const windows = ['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA']
    .map(key => process.env[key]).filter(Boolean);
  function candidates(vendor, appName, binaries) {
    if (process.platform === 'win32') return windows.map(root => path.join(root, vendor, 'Application', binaries[0] + '.exe'));
    if (process.platform === 'darwin') return ['/Applications/' + appName + '.app/Contents/MacOS/' + appName];
    return binaries.slice(1).flatMap(name => ['/usr/bin/' + name, '/usr/local/bin/' + name]);
  }
  const chrome = candidates('Google/Chrome', 'Google Chrome', ['chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']);
  const edge = candidates('Microsoft/Edge', 'Microsoft Edge', ['msedge', 'microsoft-edge', 'microsoft-edge-stable']);
  // undefined lets Playwright choose its own Chromium installation.
  return (preferEdge ? [...edge, ...chrome] : [...chrome, ...edge]).find(file => fs.existsSync(file));
};
