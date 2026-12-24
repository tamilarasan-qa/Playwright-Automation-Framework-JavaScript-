const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const suites = {
  smoke: {
    args: ['tests/cmms', '--project=chromium', '--grep=(?=.*@smoke)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-smoke'
  },
  sanity: {
    args: ['tests/cmms', '--project=chromium', '--grep=(?=.*@sanity)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-sanity'
  },
  regression: {
    args: ['tests/cmms', '--project=chromium', '--grep=(?=.*@regression)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-regression'
  },
  e2e: {
    args: ['tests/cmms', '--project=chromium', '--grep=(?=.*@e2e)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-e2e'
  },
  chromium: {
    args: ['tests/cmms', '--project=chromium', '--grep=(?=.*@crossbrowser)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-chromium'
  },
  firefox: {
    args: ['tests/cmms', '--project=firefox', '--grep=(?=.*@crossbrowser)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-firefox'
  },
  webkit: {
    args: ['tests/cmms', '--project=webkit', '--grep=(?=.*@crossbrowser)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-webkit'
  },
  crossbrowser: {
    args: ['tests/cmms', '--grep=(?=.*@crossbrowser)(?=.*@readonly)', '--grep-invert=@state-changing', '--workers=1', '--retries=0'],
    report: 'playwright-reports/cmms-crossbrowser'
  }
};

const suite = process.argv[2];
if (!suite || !Object.prototype.hasOwnProperty.call(suites, suite)) {
  console.error(`Invalid suite "${suite || ''}". Supported suites: ${Object.keys(suites).join(', ')}`);
  process.exit(2);
}

const cli = path.resolve(__dirname, '..', 'node_modules', '@playwright', 'test', 'cli.js');
if (!fs.existsSync(cli)) {
  console.error('Playwright CLI was not found. Run npm ci first.');
  process.exit(2);
}

const reportDir = path.resolve(suites[suite].report);
const forwarded = process.argv.slice(3).filter(arg =>
  ['--list', '--headed', '--debug', '--reporter=list'].includes(arg)
);
const result = spawnSync(process.execPath, [cli, 'test', ...suites[suite].args, ...forwarded], {
  cwd: path.resolve(__dirname, '..'),
  env: { ...process.env, CMMS_HTML_REPORT_DIR: reportDir },
  stdio: 'inherit'
});

process.exit(result.error ? 1 : (result.status ?? 1));
