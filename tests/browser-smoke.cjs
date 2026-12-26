const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const shots = path.join(root, '.local-test');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function cdp(ws) {
  let next = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const request = pending.get(message.id);
      if (request) {
        pending.delete(message.id);
        message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result);
      }
    } else events.push(message);
  });
  return {
    events,
    send(method, params = {}) {
      const id = ++next;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    },
    async eval(expression) {
      const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    }
  };
}

async function main() {
  assert(fs.existsSync(chromePath), `Chrome not found: ${chromePath}`);
  fs.mkdirSync(shots, { recursive: true });
  const server = http.createServer((request, response) => {
    let urlPath = new URL(request.url, 'http://localhost').pathname;
    if (urlPath === '/flight-lab') urlPath = '/flight-lab/';
    if (!urlPath.startsWith('/flight-lab/')) { response.writeHead(404).end('Not found'); return; }
    urlPath = decodeURIComponent(urlPath.slice('/flight-lab'.length));
    if (urlPath === '/') urlPath = '/index.html';
    const file = path.resolve(root, `.${urlPath}`);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) { response.writeHead(403).end(); return; }
    fs.readFile(file, (error, data) => {
      if (error) { response.writeHead(404).end(); return; }
      const mime = file.endsWith('.html') ? 'text/html; charset=utf-8' : file.endsWith('.css') ? 'text/css; charset=utf-8' : file.endsWith('.js') ? 'text/javascript; charset=utf-8' : file.endsWith('.webp') ? 'image/webp' : 'application/octet-stream';
      response.writeHead(200, { 'content-type': mime, 'cache-control': 'no-store' }).end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = process.argv[2] || `http://127.0.0.1:${server.address().port}/flight-lab/`;
  const debugPort = 9222;
  const profile = path.join(shots, `chrome-profile-${Date.now()}`);
  const browser = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, `--remote-debugging-port=${debugPort}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let browserLog = '';
  browser.stderr.on('data', chunk => { browserLog += chunk.toString(); });
  let client;
  try {
    let target, debugError;
    for (let i = 0; i < 50; i++) {
      try {
        target = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then(r => r.json()).then(list => list.find(item => item.type === 'page'));
        break;
      } catch (error) { debugError = error.message; await wait(100); }
    }
    assert(target?.webSocketDebuggerUrl, `Chrome DevTools did not start: ${debugError || ''} ${browserLog}`);
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
    client = cdp(ws);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Network.enable');
    await client.send('Console.enable');
    await client.send('Log.enable');
    await client.send('Page.navigate', { url: base });
    await wait(1200);
    const capture = async name => {
      const shot = await client.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      fs.writeFileSync(path.join(shots, `${name}.png`), Buffer.from(shot.data, 'base64'));
    };

    const cards = await client.eval(`document.querySelectorAll('.library-grid .lab-card').length`);
    const launchButtons = await client.eval(`Array.from(document.querySelectorAll('#labs [data-launch]')).map(b=>b.dataset.launch)`);
    if (cards !== 5) {
      console.error(JSON.stringify({ url: await client.eval('location.href'), mainHTML: await client.eval('document.querySelector("#appMain").innerHTML'), events: client.events }, null, 2));
    }
    assert.equal(cards, 5, `Expected five game cards, saw ${cards}`);
    assert.deepEqual(launchButtons, ['radial-hunter','loadmaster','climb-lab','aerolab','aerolingua']);
    await client.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1024, deviceScaleFactor: 1, mobile: false });
    await wait(100);
    await capture('desktop-play');

    const gameUrls = {
      'radial-hunter':'https://aliajam2000.github.io/radial-hunter-radio-navigation/',
      loadmaster:'https://aliajam2000.github.io/aircraft-mass-game/',
      'climb-lab':'https://climb-lab-vx-vy.aliajam9731.chatgpt.site/',
      aerolab:'https://aliajam2000.github.io/aerolab/',
      aerolingua:'https://aliajam2000.github.io/aerolingua/'
    };
    await client.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await client.eval(`Promise.all([...document.images].map(img=>img.decode()))`);
    await capture('wide-academy');
    assert.equal(await client.eval(`document.documentElement.scrollWidth > innerWidth`),false);
    for (const id of launchButtons) {
      await client.eval(`document.querySelector('.lab-links [data-detail="${id}"]').click()`);
      await wait(100);
      assert.equal(await client.eval(`document.querySelector('.detail-hero [data-launch]').dataset.launch`),id);
      if(id==='radial-hunter')assert.equal(await client.eval(`document.querySelectorAll('.detail-image .cdi g text').length`),12);
      else await client.eval(`document.querySelector('.detail-image img').decode()`);
      await client.eval(`document.querySelector('.back-link').click()`);
      await wait(100);
      assert.equal(await client.eval(`location.hash`),'#labs');
    }
    await client.eval(`window.open=()=>null;document.querySelector('#labs [data-launch]').click()`);
    assert.equal(await client.eval(`FlightLab.Storage.load().activity.lastGameId`)==null,true);
    await client.eval(`document.querySelector('#toast').hidden=true;window.__opened=[];window.open=()=>({location:{replace:url=>window.__opened.push(url)}})`);
    for (const [id, url] of Object.entries(gameUrls)) {
      await client.eval(`document.querySelector('#labs [data-launch="${id}"]').click()`);
      assert.equal(await client.eval(`window.__opened.at(-1)`), url, `Wrong launch target for ${id}`);
    }

    for (const [nav, marker] of [['progress','stats-grid'],['profile','profile-layout'],['plans','plans-grid']]) {
      await client.eval(`document.querySelector('[data-nav="${nav}"]').click()`);
      await wait(30);
      assert.equal(await client.eval(`!!document.querySelector('.${marker}')`), true, `${nav} page did not render`);
      await capture(`desktop-${nav}`);
    }
    await client.eval(`document.querySelector('[data-duration="6"]').click()`);
    assert.equal(await client.eval(`document.querySelector('[data-duration="6"]').classList.contains('selected')`), true);
    await client.eval(`document.querySelector('[data-plan="planB"]').click()`);
    await wait(30);
    assert.equal(await client.eval(`!!document.querySelector('.payment-layout')`), true, 'payment page did not render');
    assert.equal(await client.eval(`document.querySelector('.pending-banner strong').textContent`), 'Preview only');
    await capture('desktop-payment');

    await client.eval(`location.hash='game/radial-hunter'`);
    await wait(30);
    assert.equal(await client.eval(`!!document.querySelector('.detail-hero')`), true, 'details page did not render');
    await capture('desktop-game');
    await client.eval(`document.querySelector('#languageBtn').click()`);
    assert.equal(await client.eval(`document.documentElement.lang`), 'fa');
    assert.equal(await client.eval(`document.documentElement.dir`), 'ltr', 'Persian copy must not mirror the full aviation interface');
    await capture('desktop-persian');
    await client.eval(`document.querySelector('#languageBtn').click()`);
    assert.equal(await client.eval(`document.documentElement.dir`), 'ltr');

    await client.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await client.eval(`location.hash='play'`);
    await wait(100);
    assert.equal(await client.eval(`document.querySelectorAll('.library-grid .lab-card').length`), 5, 'mobile library is missing cards');
    const mobileOverflow = await client.eval(`document.documentElement.scrollWidth > window.innerWidth`);
    assert.equal(mobileOverflow, false, 'mobile layout overflows horizontally');
    const mobileStacked = await client.eval(`(()=>{const a=document.querySelectorAll('.library-grid .lab-card');return Math.abs(a[0].getBoundingClientRect().left-a[1].getBoundingClientRect().left)<2&&a[1].getBoundingClientRect().top>a[0].getBoundingClientRect().top})()`);
    if (!/^https:/i.test(base)) assert.equal(mobileStacked, true, 'mobile cards do not follow the single-column Stitch layout');
    await client.eval(`Promise.all([...document.images].map(img=>img.decode()))`);
    await capture('mobile-play');
    for (const width of [390,1280,1440]) {
      await client.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width===390 });
      await client.eval(`location.hash='play'`);
      await wait(100);
      await client.eval(`location.hash='demo'`);
      await wait(100);
      if(width===390)await client.eval(`document.querySelector('#languageBtn').click()`);
      const answer=n=>client.eval(`document.querySelector('[data-answer="${n}"]').click()`);
      const before=await client.eval(`localStorage.getItem('flightlab.state')`);
      await answer('070');
      assert.equal(await client.eval(`document.querySelector('#advance').hidden`),true);
      await client.eval(`document.querySelector('#turn').click()`);
      assert.equal(await client.eval(`document.querySelector('.heading-control bdi').textContent`),'HDG 160°');
      await answer('000');
      assert.equal(await client.eval(`document.querySelector('#advance').hidden`),false);
      await capture(`demo-${width}`);
      await client.eval(`document.querySelector('#advance').click()`);
      await answer('270');
      assert.equal(await client.eval(`document.querySelector('#advance').hidden`),false);
      assert.equal(await client.eval(`document.documentElement.scrollWidth > innerWidth`),false);
      await client.eval(`document.querySelector('#advance').click()`);
      assert.equal(await client.eval(`document.querySelector('#advance').hidden`),true);
      assert.equal(await client.eval(`localStorage.getItem('flightlab.state')`),before);
      if(width===390)await client.eval(`document.querySelector('#languageBtn').click()`);
    }
    await client.send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:1, mobile:true });
    for (const [view, marker] of [['game/radial-hunter','detail-hero'],['progress','stats-grid'],['profile','profile-layout'],['plans','plans-grid']]) {
      await client.eval(`location.hash=${JSON.stringify(view)}`);
      await wait(60);
      assert.equal(await client.eval(`!!document.querySelector('.${marker}')`), true, `mobile ${view} page did not render`);
      assert.equal(await client.eval(`document.documentElement.scrollWidth > window.innerWidth`), false, `mobile ${view} page overflows horizontally`);
      await capture(`mobile-${view.replace('/','-')}`);
    }
    await client.eval(`document.querySelector('[data-plan="planB"]').click()`);
    await wait(60);
    assert.equal(await client.eval(`!!document.querySelector('.payment-layout')`), true, 'mobile payment page did not render');
    assert.equal(await client.eval(`document.documentElement.scrollWidth > window.innerWidth`), false, 'mobile payment page overflows horizontally');
    await capture('mobile-payment');

    const errors = client.events.filter(e => (e.method === 'Runtime.exceptionThrown') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error' && !(e.params.entry.url?.endsWith('/api/v1/auth/me/') && e.params.entry.text.includes('403'))));
    const badResponses = client.events.filter(e => e.method === 'Network.responseReceived' && e.params.response.status >= 400 && !(e.params.response.status === 403 && /\/api\/v1\/auth\/me\/$/.test(e.params.response.url))).map(e => `${e.params.response.status} ${e.params.response.url}`);
    assert.equal(errors.length, 0, `Browser console errors: ${JSON.stringify(errors)}`);
    assert.deepEqual(badResponses, [], `Failed requests: ${JSON.stringify(badResponses)}`);
    console.log(JSON.stringify({ base, cards, launchButtons, pages:['play','game','progress','profile','plans','payment'], language:'en/fa left-to-right', mobileOverflow, mobileStacked, consoleErrors:errors.length, badResponses, screenshots:fs.readdirSync(shots).filter(name=>name.endsWith('.png')).map(name=>path.join(shots,name)) }, null, 2));
    ws.close();
  } finally {
    if (client) await wait(20);
    browser.kill();
    server.close();
  }
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
