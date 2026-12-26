const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { setTimeout: wait } = require('node:timers/promises');

const root = path.resolve(__dirname, '..');
const base = process.argv[2] || pathToFileURL(path.join(root, 'index.html')).href;
const shots = path.join(root, '.local-test');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function until(check, label) {
  const deadline = Date.now() + 10000;
  do {
    const value = await check();
    if (value) return value;
    await wait(50);
  } while (Date.now() < deadline);
  throw new Error(`Timed out waiting for ${label}`);
}

function cdp(ws, errors) {
  let next = 0;
  const pending = new Map();
  const guest = url => url?.endsWith('/api/v1/auth/me/');
  ws.onmessage = event => {
    const { id, result, error, method, params } = JSON.parse(event.data);
    if (id) {
      const request = pending.get(id);
      pending.delete(id);
      if (error) request.reject(new Error(error.message));
      else request.resolve(result);
    } else if (method === 'Runtime.exceptionThrown') {
      errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    } else if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(params.type)) {
      errors.push(params.args.map(arg => arg.description ?? arg.value).join(' '));
    } else if (method === 'Log.entryAdded') {
      const { level, text, url, source } = params.entry;
      if (level === 'error' && !(source === 'network' && guest(url) && /\b403\b/.test(text))) {
        errors.push(`${url || source}: ${text}`);
      }
    } else if (method === 'Network.responseReceived') {
      const { status, url } = params.response;
      if (status >= 400 && !(status === 403 && guest(url))) errors.push(`${status} ${url}`);
    }
  };
  ws.onclose = () => {
    for (const request of pending.values()) request.reject(new Error('Chrome disconnected'));
  };
  return (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function checkPage(send, width) {
  const touch = width === 360;
  const evaluate = async expression => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression, returnByValue: true, awaitPromise: true
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  const element = selector => `document.querySelector(${JSON.stringify(selector)})`;
  const click = selector => evaluate(`${element(selector)}.click()`);
  const key = async code => {
    for (const type of ['rawKeyDown', 'keyUp']) {
      await send('Input.dispatchKeyEvent', { type, code, key: code,
        windowsVirtualKeyCode: { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[code] });
    }
  };
  const layout = async label => {
    await evaluate('document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))');
    const [viewport,available,content] = await evaluate('[innerWidth, document.documentElement.clientWidth, document.documentElement.scrollWidth]');
    assert.equal(viewport,width);
    assert.equal(content,available,`${label}: available/content widths ${available}/${content}`);
    const small=await evaluate(`Array.from(document.querySelectorAll('.topbar button,main :is(a,button,input),#trainer,.mobile-nav button')).filter(b=>{
      const r=b.getBoundingClientRect();return r.width && r.height && (r.width<44 || r.height<44);
    }).map(b=>b.id||b.textContent)`);
    assert.deepEqual(small,[],`${label}: small targets ${small}`);
  };
  const done = '#vor-bench[data-stage="done"]';
  const position = () => evaluate(`(() => {
    const matrix = document.querySelector('#trainer').transform.baseVal.getItem(0).matrix;
    return [matrix.e, matrix.f];
  })()`);
  const radial = async () => {
    const [x, y] = await position();
    return Math.round(Math.atan2(x - 200, 200 - y) * 180 / Math.PI + 360) % 360;
  };

  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: touch });
  await send('Emulation.setTouchEmulationEnabled', { enabled: touch });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if(base.startsWith('file:'))await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const navigation = await send('Page.navigate', { url: base });
  assert(!navigation.errorText, navigation.errorText);
  await until(() => evaluate(`document.readyState === 'complete' && !!document.querySelector('.academy-hero')`), 'Academy poster');
  assert.equal(await evaluate(`document.querySelectorAll('#labs [data-launch]').length`), 5);
  assert.equal(await evaluate(`document.querySelectorAll('#vor-bench,#flight').length`),0);
  await layout('Academy');
  const poster=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
  fs.writeFileSync(path.join(shots,`academy-${width}.png`),Buffer.from(poster.data,'base64'));
  await click('.academy-hero [data-nav="flight"]');
  await until(()=>evaluate(`!!document.querySelector('#vor-map g#trainer')`),'VOR trainer');
  assert.equal(await evaluate(`document.querySelector('#vor-map').getAttribute('viewBox')`), '0 0 400 400');
  assert.equal(await radial(), 130);
  assert.equal(await evaluate(`!!${element(done)}`), false);
  assert.equal(await evaluate(`matchMedia('(prefers-reduced-motion: reduce)').matches`), true);
  assert.equal(await evaluate(`getComputedStyle(document.documentElement).scrollBehavior`), 'auto');
  await layout('initial');
  assert.deepEqual(await evaluate(`document.getAnimations().filter(a => a.playState === 'running' &&
    a.effect.getTiming().iterations === Infinity).map(a => a.animationName || 'continuous animation')`), []);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(path.join(shots, `flight-${width}.png`), Buffer.from(shot.data, 'base64'));

  const initial = await position();
  await evaluate(`document.querySelector('#trainer').focus()`);
  for (const arrow of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']) {
    const before = await position();
    await key(arrow);
    assert.notDeepEqual(await position(), before, `${arrow} did not move trainer`);
  }
  await key('ArrowRight');
  assert.notDeepEqual(await position(), initial);
  await click('#vor-reset');
  assert.deepEqual(await position(), initial);

  // Convert SVG units to viewport CSS pixels, including any viewBox letterboxing.
  const [start, end] = await evaluate(`(() => {
    const map = document.querySelector('#vor-map');
    map.scrollIntoView({block:'center', behavior:'instant'});
    return [${JSON.stringify(initial)}, [320, 200]].map(([x,y]) => {
      const p = new DOMPoint(x,y).matrixTransform(map.getScreenCTM());
      return {x:p.x, y:p.y};
    });
  })()`);
  const pointer = (phase, point) => touch
    ? send('Input.dispatchTouchEvent', { type: ['touchStart','touchMove','touchEnd'][phase], touchPoints: point ? [point] : [] })
    : send('Input.dispatchMouseEvent', { type: ['mousePressed','mouseMoved','mouseReleased'][phase],
      ...(point || end), button: 'left', buttons: phase === 2 ? 0 : 1, clickCount: phase === 1 ? 0 : 1 });
  await pointer(0, start);
  await pointer(1, end);
  await wait(600);
  await pointer(2);
  const [x, y] = await position();
  assert(Math.hypot(x - 320, y - 200) < 3, `Drag ended at ${x},${y}`);
  assert(Math.abs(await radial() - 90) <= 1);

  const instruments = () => evaluate(`[document.querySelector('#vor-flag').textContent.trim(),
    document.querySelector('#needle').getAttribute('transform') || getComputedStyle(document.querySelector('#needle')).transform]`);
  const readings = await instruments();
  assert.deepEqual(readings,['FROM','translate(0 0)']);
  await click(width === 768 ? '[data-predict="stays"]' : '[data-predict="moves"]');
  assert.equal(await evaluate(`!!${element(done)}`), false, 'Prediction alone completed the bench');
  const heading = '#hdg[type="range"]';
  const before = await evaluate(`${element(heading)}.value`);
  await evaluate(`(() => {
    const range = ${element(heading)};
    if (range.disabled) throw new Error('Heading still disabled');
    range.value = range.valueAsNumber < 180 ? 270 : 90;
    range.dispatchEvent(new Event('input', {bubbles:true}));
    range.dispatchEvent(new Event('change', {bubbles:true}));
  })()`);
  await until(() => evaluate(`!!${element(done)}`), 'heading debrief');
  assert.notEqual(await evaluate(`${element(heading)}.value`), before);
  assert.deepEqual(await position(), [x, y], 'Heading changed aircraft position');
  assert.deepEqual(await instruments(), readings, 'Heading changed the VOR indication');
  await layout('debrief');

  // Wait for a new document, not the completed bench still visible during reload.
  for(const n of [0,90,270]){
    await evaluate(`document.querySelector('#hdg').value=${n};document.querySelector('#hdg').dispatchEvent(new Event('input'))`);
    assert.deepEqual(await instruments(),readings);
    assert.deepEqual(await position(),[x,y]);
  }
  const origin = await evaluate('performance.timeOrigin');
  await send('Page.reload');
  await until(async () => {
    try {
      return await evaluate(`performance.timeOrigin !== ${origin} && document.readyState === 'complete' && !!${element(done)}`);
    } catch (error) {
      if (!/context.*destroyed|Cannot find context/i.test(error.message)) throw error;
      return false;
    }
  }, 'restored debrief');

  const tabs = '#flight [role="tab"]';
  const selected = () => evaluate(`Array.from(document.querySelectorAll('${tabs}'),
    t => t.getAttribute('aria-selected') === 'true')`);
  const states = await selected();
  assert.equal(states.length, 5);
  assert.equal(states.filter(Boolean).length, 1);
  await evaluate(`document.querySelector('${tabs}[aria-selected="true"]').focus()`);
  for (let i = 1; i <= 5; i++) {
    await key('ArrowRight');
    const index = (states.indexOf(true) + i) % 5;
    assert.deepEqual(await selected(), states.map((_, j) => j === index));
    assert.equal(await evaluate(`document.activeElement === document.querySelectorAll('${tabs}')[${index}]`), true);
    await layout(`tab ${index}`);
  }
  await key('ArrowLeft');
  assert.equal((await selected()).indexOf(true), (states.indexOf(true) + 4) % 5);
  await key('ArrowRight');
  const choices = `Array.from(document.querySelectorAll('#flight [data-choice]')).filter(b => b.getClientRects().length && !b.disabled)`;
  assert(await evaluate(`${choices}.length >= 2`), 'Missing answer choices');
  const question = await evaluate(`document.querySelector('#flight').innerHTML`);
  await evaluate(`${choices}[0].click()`);
  await until(() => evaluate(`document.querySelector('#flight').innerHTML`).then(html => html !== question), 'answer feedback');
  await layout('answer');
  for(const [leg,answer] of [1,1,0,1,1].entries()){
    await click(`#leg-${leg}`);
    await click(`#decision [data-choice="${answer}"]`);
    assert.equal(await evaluate(`document.querySelector('#decision .answer-key').dataset.choice`),String(answer));
    assert.equal(await evaluate(`document.querySelectorAll('#decision [data-choice]:enabled').length`),0);
    if(leg!==1)continue;
    for(const [x,cg,limit] of [[1,'1.000','inside'],[2.2,'1.150','inside'],[3,'1.250','outside']]){
      await evaluate(`document.querySelector('#cargo-arm').value=${x};document.querySelector('#cargo-arm').dispatchEvent(new Event('input'))`);
      assert.deepEqual(await evaluate(`[document.querySelector('#cg-value strong').textContent,document.querySelector('#cg-value').dataset.limit]`),[`CG ${cg} m`,limit]);
    }
    await layout('cargo exercise');
    await evaluate(`document.querySelector('#flight').scrollIntoView({behavior:'instant'})`);
    const cargo=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(shots,`load-${width}.png`),Buffer.from(cargo.data,'base64'));
  }

  for (const lang of ['fa', 'en']) {
    await click('#languageBtn');
    assert.deepEqual(await evaluate('[document.documentElement.lang, document.documentElement.dir]'), [lang, 'ltr']);
    await layout(lang);
  }
  await send('Emulation.setEmulatedMedia',{features:[]});
  await click('#settingsBtn');
  await click('#motionToggle');
  assert.equal(await evaluate(`document.documentElement.classList.contains('reduce-motion') && getComputedStyle(document.documentElement).scrollBehavior==='auto'`),true);
  await evaluate(`window.confirm=()=>true`);
  await click('#resetBtn');
  assert.equal(await evaluate(`document.querySelector('#vor-bench').dataset.stage`),'find');
  assert.equal(await evaluate(`localStorage.getItem('flightlab.vor.explored')`),null);
  await evaluate(`document.querySelector('#trainer').focus()`);
  for(let i=0;i<16;i++)await key('ArrowUp');
  await until(()=>evaluate(`document.querySelector('#vor-bench').dataset.stage==='predict'`),'keyboard capture');
  await click('[data-predict="stays"]');
  await key('ArrowRight');
  assert.equal(await evaluate(`!!${element(done)}`),true);
}

async function run(width) {
  const profile = fs.mkdtempSync(path.join(shots, 'flight-profile-'));
  const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
  const exited = once(browser, 'exit');
  const errors = [];
  let ws;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    const port = await until(() => fs.existsSync(portFile) && parseInt(fs.readFileSync(portFile, 'utf8'), 10), 'Chrome port');
    const target = await until(async () => {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      return (await response.json()).find(item => item.type === 'page');
    }, 'Chrome page');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await once(ws, 'open');
    const send = cdp(ws, errors);
    for (const domain of ['Page', 'Runtime', 'Network', 'Log']) await send(`${domain}.enable`);
    await checkPage(send, width);
    assert.deepEqual(errors, []);
    console.log(`${width}px passed: flight-${width}.png`);
  } catch (error) {
    console.error(`${width}px: ${base}`, errors);
    throw error;
  } finally {
    ws?.close();
    browser.kill();
    await exited;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

async function main() {
  assert(fs.existsSync(chrome), `Chrome not found: ${chrome}`);
  assert.equal(typeof WebSocket, 'function', 'Use Node with global WebSocket support');
  fs.mkdirSync(shots, { recursive: true });
  for (const width of [360, 768, 1440]) await run(width);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
