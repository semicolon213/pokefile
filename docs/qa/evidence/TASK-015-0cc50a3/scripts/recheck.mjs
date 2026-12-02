import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.env.TEMP,'pokefile-task015-0cc50a3-20261201'),source=resolve(root,'source'),out=resolve(root,'evidence');
await mkdir(resolve(out,'data'),{recursive:true});await mkdir(resolve(out,'screenshots'),{recursive:true});
const {createServer,preview}=await import(pathToFileURL(resolve(source,'node_modules/vite/dist/node/index.js')));
const {chromium,expect}=await import(pathToFileURL(resolve(source,'node_modules/@playwright/test/index.mjs')));
const config={root:source,configFile:false,base:'/pokefile/',cacheDir:resolve(root,'vite-cache'),resolve:{alias:{'@':resolve(source,'src')}}};
const ssr=await createServer({...config,server:{middlewareMode:true},appType:'custom'});
const server=await preview({...config,preview:{host:'127.0.0.1',port:4192,strictPort:true}});
const browser=await chromium.launch({headless:true}),base='http://127.0.0.1:4192/pokefile/';
const report={sha:'0cc50a3f46c3cf35c614320ea9bb62504f074257',at:new Date().toISOString(),results:[],failures:[]};
const section=p=>p.getByRole('region',{name:'기술',exact:true}),game=p=>section(p).getByRole('combobox',{name:'게임',exact:true}),header=p=>p.getByRole('combobox',{name:'내 게임',exact:true});
async function run(name,fn){if(process.env.QA_CASE&&!name.includes(process.env.QA_CASE))return;try{const details=await fn();report.results.push({name,status:'PASS',...details});console.log('PASS',name,JSON.stringify(details));}catch(e){report.failures.push({name,status:'FAIL',error:String(e),stack:e.stack});console.log('FAIL',name,String(e));}await writeFile(resolve(out,process.env.QA_REPORT||'results.json'),JSON.stringify(report,null,2));}
async function withPage(fn,opts={}){const ctx=await browser.newContext({viewport:{width:1280,height:960},...opts});const p=await ctx.newPage();p.setDefaultTimeout(20000);try{return await fn(p,ctx)}finally{await ctx.close()}}
async function download(path,name){const url=path.startsWith('http')?path:'https://pokeapi.co/api/v2/'+path;const r=await fetch(url,{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200,url);const text=await r.text();await writeFile(resolve(out,'data',name),text);return name.endsWith('.json')?JSON.parse(text):text;}
try{
 const data=JSON.parse(await readFile(resolve(source,'src/features/pokemon-detail/data/moves.json'),'utf8'));
 const {movesForGame}=await ssr.ssrLoadModule('/src/features/pokemon-detail/model/moves.ts');
 const row=(name,g)=>movesForGame({[g]:[{move:name,method:'level-up',level:1}]},g,data).levelUp[0];
 await run('D-015-01-R1-source-and-model-boundary',async()=>{
  const text=await download('https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/mods/gen6/moves.ts','showdown-gen6-moves.ts.txt');
  const block=/watershuriken:\s*\{([^}]+)\}/.exec(text)?.[0];assert.ok(block);assert.match(block,/category:\s*["']Physical["']/);
  const raw=await download('move/water-shuriken','water-shuriken.json');assert.equal(raw.damage_class.name,'special');
  const rows=['x-y','omega-ruby-alpha-sapphire','sun-moon','ultra-sun-ultra-moon','scarlet-violet'].map(g=>({game:g,...row('water-shuriken',g)}));
  assert.deepEqual(rows.map(x=>x.damageClass),['physical','physical','special','special','special']);return{showdownBlock:block,liveLatestClass:raw.damage_class.name,rows,storedPast:data.moves['water-shuriken'][6]};
 });
 await run('D-015-01-original-cases-and-live-past-values',async()=>{
  const findings=[];for(const name of ['flamethrower','hydro-pump','thunder-punch','bite','curse']){
   const raw=await download('move/'+name,name+'.json'),stored=data.moves[name];assert.deepEqual(stored.slice(1,6),[raw.type.name,raw.damage_class.name,raw.power,raw.accuracy,raw.pp]);
   for(const past of raw.past_values){const tuple=[past.version_group.name,past.type?.name??null,past.power,past.accuracy,past.pp],match=(stored[6]||[]).find(x=>x[0]===tuple[0]);assert.ok(match);assert.deepEqual(match.slice(0,5),tuple)}
   findings.push({name,current:stored.slice(1,6),past:stored[6]||[],red:row(name,'red-blue'),xy:row(name,'x-y')});
  }
  assert.equal(row('flamethrower','red-blue').power,95);assert.equal(row('flamethrower','x-y').power,90);assert.equal(row('hydro-pump','red-blue').power,120);assert.equal(row('hydro-pump','x-y').power,110);
  assert.equal(row('bite','red-blue').type,'normal');assert.equal(row('bite','gold-silver').type,'dark');assert.equal(row('thunder-punch','ruby-sapphire').damageClass,'special');assert.equal(row('thunder-punch','diamond-pearl').damageClass,'physical');assert.equal(row('curse','diamond-pearl').type,'unknown');assert.equal(row('curse','black-white').type,'ghost');return{findings};
 });
 await run('D-015-01-R1-real-ui-generation-switch',()=>withPage(async p=>{
  await p.goto(base+'#/pokemon/658?game=x');await expect(game(p)).toHaveValue('x-y');const xy=section(p).getByRole('row',{name:/^Lv\.36 물수리검/});await expect(xy).toContainText('물리');
  const rows=[{game:'x-y',rows:await section(p).getByRole('row',{name:/물수리검/}).allTextContents()}];await xy.scrollIntoViewIfNeeded();await p.screenshot({path:resolve(out,'screenshots/water-shuriken-xy-physical.png')});
  for(const[g,expected]of [['omega-ruby-alpha-sapphire','물리'],['sun-moon','특수'],['scarlet-violet','특수']]){await game(p).selectOption(g);const moveRows=section(p).getByRole('row',{name:/물수리검/});await expect(moveRows.first()).toContainText(expected);rows.push({game:g,rows:await moveRows.allTextContents()})}
  await game(p).selectOption('x-y');await expect(xy).toContainText('물리');return{source:'real API learnset',rows};
 }));
 await run('D-015-02-R1-real-ui-red-shield-red',()=>withPage(async p=>{
  await p.goto(base+'#/pokemon/6?game=red');await expect(game(p)).toHaveValue('red-blue');await game(p).selectOption('scarlet-violet');await expect(section(p).getByText('내 게임은 레드입니다.',{exact:true})).toBeVisible();const steps=[];
  for(const[version,table,label]of [['shield','sword-shield','실드'],['red','red-blue','레드'],['shield','sword-shield','실드'],['red','red-blue','레드']]){await header(p).selectOption(version);await expect(game(p)).toHaveValue(table);await expect(section(p).getByText(`내 게임 ${label} 기준입니다.`,{exact:true})).toBeVisible();steps.push({header:await header(p).inputValue(),table:await game(p).inputValue(),notice:await section(p).locator('.moves__notice').innerText(),url:p.url()})}
  await section(p).scrollIntoViewIfNeeded();await p.screenshot({path:resolve(out,'screenshots/my-game-red-shield-red.png')});await p.reload();await expect(header(p)).toHaveValue('red');await expect(game(p)).toHaveValue('red-blue');return{steps,reload:'red-blue',storage:await p.evaluate(()=>localStorage.getItem('pokefile:my-game'))};
 }));
 await run('D-015-02-R1-clear-reselect-and-same-group',()=>withPage(async p=>{
  await p.goto(base+'#/pokemon/6?game=red');await expect(game(p)).toHaveValue('red-blue');await game(p).selectOption('scarlet-violet');await header(p).selectOption('');const latest=await game(p).locator('option').first().getAttribute('value');await expect(game(p)).toHaveValue(latest);await header(p).selectOption('red');await expect(game(p)).toHaveValue('red-blue');
  await game(p).selectOption('scarlet-violet');await header(p).selectOption('blue');await expect(game(p)).toHaveValue('red-blue');await expect(section(p).getByText('내 게임 블루 기준입니다.',{exact:true})).toBeVisible();return{noGameDefault:latest,afterReselect:'red-blue',afterSameGroupSwitch:'red-blue'};
 }));
 await run('D-015-01-real-ui-flamethrower-original',()=>withPage(async p=>{
  await p.goto(base+'#/pokemon/6?game=red');await expect(game(p)).toHaveValue('red-blue');const r=section(p).getByRole('row',{name:/^Lv\.46 화염방사/});await expect(r).toHaveText(/화염방사.*특수.*95.*100.*15/);await r.scrollIntoViewIfNeeded();await p.screenshot({path:resolve(out,'screenshots/flamethrower-red-95.png')});return{row:await r.innerText()};
 }));
 for(const width of [320,390])for(const theme of ['light','dark'])await run(`mobile-${width}-${theme}`,()=>withPage(async(p,ctx)=>{
  await ctx.addInitScript(theme=>localStorage.setItem('pokefile:theme',theme),theme);await p.goto(base+'#/pokemon/658?game=x');await expect(game(p)).toHaveValue('x-y');const r=section(p).getByRole('row',{name:/^Lv\.36 물수리검/});await expect(r).toContainText('물리');await r.scrollIntoViewIfNeeded();
  const metrics=await p.evaluate(()=>{const table=document.querySelector('.moves__table-wrap');return{viewport:innerWidth,document:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme,table:table?{client:table.clientWidth,scroll:table.scrollWidth,overflow:getComputedStyle(table).overflowX}:null}});expect(metrics.document).toBeLessThanOrEqual(width);await p.screenshot({path:resolve(out,`screenshots/water-shuriken-${width}-${theme}.png`)});return{metrics,row:await r.innerText()};
 },{viewport:{width,height:900},colorScheme:theme}));
 await run('D-015-03-document-regression',async()=>{const text=await readFile(resolve(source,'docs/OPEN_QUESTIONS.md'),'utf8'),rows=text.split(/\r?\n/),oq18=rows.find(x=>x.startsWith('| OQ-18 |')),oq23=rows.find(x=>x.startsWith('| OQ-23 |'));assert.ok(oq18?.includes('OPEN'));assert.ok(!oq18.includes('ADR-020'));assert.ok(oq23?.includes('ADR-020')&&oq23.includes('팀 확인 대기'));return{oq18,oq23};});
}finally{await writeFile(resolve(out,process.env.QA_REPORT||'results.json'),JSON.stringify(report,null,2));await browser.close();await ssr.close();await server.httpServer.close();}
console.log('SUMMARY',report.results.length,'PASS',report.failures.length,'FAIL');if(report.failures.length)process.exitCode=1;
