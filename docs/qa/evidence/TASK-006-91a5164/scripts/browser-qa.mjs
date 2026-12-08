import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve(process.env.TEMP, 'pokefile-task006-20261201');
const source = resolve(root, 'source');
const { chromium, expect } = await import(pathToFileURL(resolve(source, 'node_modules/@playwright/test/index.mjs')));
const { preview } = await import(pathToFileURL(resolve(source, 'node_modules/vite/dist/node/index.js')));
const out = resolve(root, 'browser');
await mkdir(resolve(out, 'screenshots'), { recursive: true });
const server = await preview({ root: source, preview: { host: '127.0.0.1', port: 4186, strictPort: true } });
const browser = await chromium.launch({ headless: true });
const base = 'http://127.0.0.1:4186/pokefile/';
const report = { sha: '91a5164c183a77b03a4753bbfae9f898e5ceb2cd', at: new Date().toISOString(), results: [], failures: [] };
const evo = page => page.getByRole('region', { name: '진화', exact: true });
const enc = page => page.getByRole('region', { name: '출현 정보', exact: true });
async function run(name, fn, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  try {
    const details = await fn(page, context);
    report.results.push({ name, status: 'PASS', ...details });
    console.log('PASS', name, JSON.stringify(details));
  } catch (error) {
    report.failures.push({ name, error: String(error), stack: error.stack });
    await page.screenshot({ path: resolve(out, 'screenshots', `FAIL-${name}.png`), fullPage: true }).catch(() => {});
    console.log('FAIL', name, String(error));
  } finally {
    await writeFile(resolve(out, 'results.json'), JSON.stringify(report, null, 2));
    await context.close();
  }
}
async function api(page, path, label) {
  const response = await page.request.get('https://pokeapi.co/api/v2/' + path);
  expect(response.ok()).toBeTruthy();
  const raw = await response.json();
  await writeFile(resolve(out, label + '.json'), JSON.stringify(raw, null, 2));
  return raw;
}
const fixture = (area, version, min, max, method) => ({ location_area: { name: area, url: '' }, version_details: [{ version: { name: version, url: '' }, encounter_details: [{ min_level: min, max_level: max, method: { name: method, url: '' } }] }] });
try {
  await run('eevee-branches-current-and-navigation', async page => {
    const species = await api(page, 'pokemon-species/133', 'species-133');
    const chain = await api(page, 'evolution-chain/' + species.evolution_chain.url.match(/(\d+)\/$/)[1], 'chain-eevee');
    const expectedIds = [chain.chain, ...chain.chain.evolves_to].map(n => Number(n.species.url.match(/(\d+)\/$/)[1])).sort((a,b)=>a-b);
    await page.goto(base + '#/pokemon/133');
    await expect(evo(page).getByRole('link', { name: /님피아/ })).toBeVisible();
    const links = await evo(page).getByRole('link').evaluateAll(els => els.map(el => ({ text: el.textContent, href: el.getAttribute('href'), current: el.getAttribute('aria-current') })));
    expect(links.map(x => Number(x.href.match(/pokemon\/(\d+)/)[1])).sort((a,b)=>a-b)).toEqual(expectedIds);
    expect(links.filter(x => x.current === 'page')).toHaveLength(1);
    expect(links.find(x => x.current === 'page').href).toBe('#/pokemon/133');
    await evo(page).screenshot({ path: resolve(out, 'screenshots/eevee-branches.png') });
    await evo(page).getByRole('link', { name: /님피아/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: '님피아', exact: true })).toBeVisible();
    return { source: 'live API', expectedIds, links, navigation: page.url() };
  });
  await run('generation9-kingambit', async page => {
    await page.goto(base + '#/pokemon/625');
    const target = evo(page).getByRole('link', { name: /대도각참/ });
    await expect(target).toHaveAttribute('href', '#/pokemon/983');
    const links = await evo(page).getByRole('link').allTextContents();
    await target.click();
    await expect(page.getByRole('heading', { level: 1, name: '대도각참', exact: true })).toBeVisible();
    return { links, destination: page.url() };
  });
  await run('single-stage-tauros', async page => {
    await page.goto(base + '#/pokemon/128');
    await expect(evo(page).getByText('진화하지 않는 포켓몬입니다.', { exact: true })).toBeVisible();
    return { text: await evo(page).innerText() };
  });
  await run('pikachu-red-korean-keyboard-and-game-filter', async page => {
    const raw = await api(page, 'pokemon/25/encounters', 'encounters-25');
    const expectedRanges = raw.filter(x => x.location_area.name === 'viridian-forest-area').flatMap(x => x.version_details).filter(x => x.version.name === 'red').flatMap(x => x.encounter_details);
    const minimum = Math.min(...expectedRanges.map(x=>x.min_level));
    const maximum = Math.max(...expectedRanges.map(x=>x.max_level));
    await page.goto(base + '#/pokemon/25');
    const card = enc(page).getByRole('region', { name: '레드 출현 장소', exact: true });
    const toggle = card.getByRole('button');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.focus(); await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const forest = card.locator('li').filter({ hasText: '상록숲' });
    await expect(forest).toHaveText(new RegExp('상록숲.*풀숲·동굴.*Lv\\.'+minimum+(minimum===maximum?'':'~'+maximum)));
    const rows = await card.locator('li').allTextContents();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(forest).not.toBeVisible();
    await page.getByRole('combobox', { name: '내 게임', exact: true }).selectOption('red');
    await expect(enc(page).getByRole('region', { name: '골드 출현 장소', exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('combobox', { name: '내 게임', exact: true })).toHaveValue('red');
    await expect(enc(page).getByText('내 게임 레드 기준입니다.', { exact: true })).toBeVisible();
    await enc(page).getByRole('button', { name: '모든 게임 보기', exact: true }).click();
    await expect(enc(page).getByRole('region', { name: '골드 출현 장소', exact: true })).toBeVisible();
    return { rows, APIrange: [minimum, maximum], keyboard: 'Enter opens, Space closes', reload: 'red retained' };
  });
  await run('slowpoke-dlc-and-games-without-data', async page => {
    const raw = await api(page, 'pokemon/79/encounters', 'encounters-79');
    const dlc = raw.filter(x => x.location_area.name.startsWith('fields-of-honor')).flatMap(x=>x.version_details).filter(x=>x.version.name==='the-isle-of-armor-sword');
    expect(dlc.length).toBeGreaterThan(0);
    await page.goto(base + '#/pokemon/79?game=sword');
    const card = enc(page).getByRole('region', { name: '소드 출현 장소', exact: true });
    await expect(card).toBeVisible();
    await card.getByRole('button').click();
    await expect(card.getByText('인사의 들판', { exact: true })).toBeVisible();
    const labels = await card.locator('.encounters__place > span:first-child').allTextContents();
    expect(new Set(labels).size).toBe(labels.length);
    await enc(page).screenshot({ path: resolve(out, 'screenshots/slowpoke-dlc.png') });
    const games = ['brilliant-diamond', 'shining-pearl', 'legends-arceus', 'scarlet', 'violet', 'legends-za'];
    for (const game of games) {
      await page.getByRole('combobox', { name: '내 게임', exact: true }).selectOption(game);
      await expect(enc(page).getByText('이 게임의 출현 장소 데이터가 없습니다.', { exact: true })).toBeVisible();
      await expect(enc(page).getByText(/야생에서 만날 수 없습니다/)).toHaveCount(0);
    }
    return { source: 'live API', dlcRecords: dlc.length, distinctLocations: labels.length, noDataGames: games };
  });
  await run('synthetic-grouping-min-max-methods-and-unknown', async page => {
    const fixtureData = [fixture('mt-moon-1f','red',7,9,'walk'),fixture('mt-moon-b2f','red',10,12,'old-rod'),fixture('mt-moon-b1f','red',8,11,'walk'),fixture('qa-unknown-area','red',21,24,'qa-new-method'),fixture('mt-moon-1f','red-japan',99,99,'walk')];
    await page.route('**/api/v2/pokemon/25/encounters', r => r.fulfill({ json: fixtureData }));
    await page.goto(base + '#/pokemon/25');
    const card=enc(page).getByRole('region',{name:'레드 출현 장소',exact:true});
    await card.getByRole('button').click();
    await expect(card.locator('li')).toHaveCount(2);
    await expect(card.locator('li').filter({hasText:'달맞이산'})).toHaveText('달맞이산풀숲·동굴 · 낡은낚싯대Lv.7~12');
    await expect(card.locator('li').filter({hasText:'Qa Unknown'})).toHaveText('Qa Unknown기타Lv.21~24');
    return { source:'synthetic fixture', rows:await card.locator('li').allTextContents() };
  });
  await run('synthetic-encounter-loading-error-retry-isolation', async page => {
    let failing=true, calls=0;
    await page.route('**/api/v2/pokemon/25/encounters', async r => {calls++;await new Promise(resolve=>setTimeout(resolve,700));await r.fulfill(failing?{status:500,body:'QA induced failure'}:{json:[fixture('viridian-forest-area','red',3,5,'walk')]});});
    await page.goto(base + '#/pokemon/25');
    await expect(enc(page).getByText('출현 정보를 불러오는 중입니다.',{exact:true})).toBeVisible();
    await expect(enc(page).getByRole('alert')).toHaveText('출현 정보를 불러오지 못했습니다.');
    await expect(page.getByRole('heading',{level:1,name:'피카츄',exact:true})).toBeVisible();
    await expect(evo(page).getByRole('link',{name:/피츄/})).toBeVisible();
    failing=false;
    await enc(page).getByRole('button',{name:'다시 시도',exact:true}).click();
    await expect(enc(page).getByRole('region',{name:'레드 출현 장소',exact:true})).toBeVisible();
    return { source:'synthetic failure then recovery', calls, otherSections:'heading and evolution usable' };
  });
  for (const status of [200,404]) await run('synthetic-encounter-empty-'+status,async page=>{
    await page.route('**/api/v2/pokemon/25/encounters',r=>r.fulfill(status===200?{json:[]}:{status:404,body:''}));
    await page.goto(base+'#/pokemon/25');
    await expect(enc(page).getByText('지원하는 게임에서 야생 출현 정보가 없습니다.',{exact:true})).toBeVisible();
    await expect(enc(page).getByRole('alert')).toHaveCount(0);
    return { source:'synthetic empty response',status };
  });
  await run('synthetic-evolution-error-retry-isolation',async page=>{
    const species=await api(page,'pokemon-species/25','species-25');
    const chain=await api(page,'evolution-chain/'+species.evolution_chain.url.match(/(\d+)\/$/)[1],'chain-pikachu');
    let failing=true;
    await page.route('**/api/v2/evolution-chain/*',r=>r.fulfill(failing?{status:500,body:'QA induced failure'}:{json:chain}));
    await page.goto(base+'#/pokemon/25');
    await expect(evo(page).getByRole('alert')).toHaveText('진화 정보를 불러오지 못했습니다.');
    await expect(enc(page).getByRole('region',{name:'레드 출현 장소',exact:true})).toBeVisible();
    failing=false;
    await evo(page).getByRole('button',{name:'다시 시도',exact:true}).click();
    await expect(evo(page).getByRole('link',{name:/피츄/})).toBeVisible();
    return { source:'synthetic failure using captured live chain', recovery:'evolution links restored' };
  });
  for(const width of [320,390]) for(const theme of ['light','dark']) await run(`responsive-${width}-${theme}`,async(page,context)=>{
    await context.addInitScript(theme=>localStorage.setItem('pokefile:theme',theme),theme);
    await page.goto(base+'#/pokemon/133?game=red');
    await expect(evo(page).getByRole('link',{name:/님피아/})).toBeVisible();
    const card=enc(page).getByRole('region',{name:'레드 출현 장소',exact:true});
    await card.getByRole('button').click();
    const links=evo(page).getByRole('link');
    const bounds=await links.evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return{left:r.left,right:r.right}}));
    const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme}));
    expect(metrics.document).toBeLessThanOrEqual(width);
    expect(bounds.every(r=>r.left>=-1&&r.right<=width+1)).toBeTruthy();
    await evo(page).scrollIntoViewIfNeeded();
    await page.screenshot({path:resolve(out,`screenshots/evolution-${width}-${theme}.png`)});
    await enc(page).scrollIntoViewIfNeeded();
    await page.screenshot({path:resolve(out,`screenshots/encounters-${width}-${theme}.png`)});
    return {metrics,branchCount:bounds.length};
  },{viewport:{width,height:900},colorScheme:theme});
} finally {
  await writeFile(resolve(out,'results.json'),JSON.stringify(report,null,2));
  await browser.close(); await server.httpServer.close();
}
console.log('SUMMARY',report.results.length,'PASS',report.failures.length,'FAIL');
if(report.failures.length)process.exitCode=1;
