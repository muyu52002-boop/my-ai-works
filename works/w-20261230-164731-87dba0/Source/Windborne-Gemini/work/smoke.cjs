const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const browserPath = require('./browser-path.cjs');

async function main() {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '../outputs/逐风.html'));
  const executablePath = browserPath(process.argv.includes('edge'));
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--disable-background-networking'] });
  try {
    const page = await browser.newPage({ offline: true, viewport: {width: 1280, height: 720} });
    page.setDefaultTimeout(15000);
    const errors = [], external = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
    page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.ready && flying === 'home' && !changing);
    assert.deepEqual(await page.evaluate(() => [storageKey, images.length, gl.getError()]), ['windborne-v1.1', 7, 0]);
    const click = selector => page.locator(selector).click();
    const home = async () => {
      await page.keyboard.press('Escape');
      await click('#quit');
      await page.waitForFunction(() => flying === 'home' && !panel.open);
    };
    await click('#forge');
    await page.waitForFunction(() => forgeOpen && skinList.length === 4);
    await click('#exitStudio');
    for (const chapterIndex of [0, 1, 2]) {
      await click('.location[data-route="' + chapterIndex + '"]');
      await page.waitForFunction(n => !changing && chapter === n, chapterIndex);
      await click('#trialStart');
      await click('[data-hard="' + Number(chapterIndex === 2) + '"]');
      await click('#embark');
      await page.waitForFunction(() => flying === 'play' && !!trial);
      await page.keyboard.press('e');
      const state = await page.evaluate(() => [chapter, trial.maxHp, trial.guardCD > 0, trial.hazards.length > 0, gl.getError()]);
      assert.deepEqual(state, [chapterIndex, chapterIndex === 2 ? 2 : 4, true, true, 0]);
      console.log('Trial', chapterIndex + 1, 'OK', state);
      await home();
    }
    await click('#expedition');
    await click('#chooseCode');
    await page.fill('#courseInput', '12610956');
    await click('#codeStart');
    await page.waitForFunction(() => flying === 'play' && voyage && voyage.stage === 1);
    assert.equal(await page.evaluate(() => journeyCode(voyage)), '12610956');
    await home();
    await page.reload();
    await page.waitForFunction(() => window.ready && flying === 'home');
    assert.equal(await page.evaluate(() => storedVoyage && journeyCode(storedVoyage)), '12610956');
    assert.equal(await page.evaluate(() => gl.getError()), 0);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('PASS | offline, forge, 3 trials, guard, pause, route code, save/reload | ' + browser.version());
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
