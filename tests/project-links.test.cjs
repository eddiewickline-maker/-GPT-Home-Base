const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const project='https://chatgpt.com/g/g-p-example/project';
const chat='https://chatgpt.com/c/example';
const item=(id,kind,url)=>({id,kind,url,room:'writing',title:id,note:'A private note',tags:['tag'],favorite:true,created:123});
function boot(saved){
 class Node {
  constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.dataset={};this.value='';this.textContent='';this.attributes={};}
  addEventListener(type,fn){this.handlers[type]=fn}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=[...children]}
  setAttribute(name,value){this.attributes[name]=value}
  showModal(){this.open=true}
  close(){this.open=false}
 }
 const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Node()]));
 const storage=new Map(saved?[['home-base.chatgpt.v1',JSON.stringify(saved)]]:[]);
 const context=vm.createContext({URL,crypto:globalThis.crypto,structuredClone,document:{getElementById:id=>elements.get(id),createElement:t=>new Node(t),querySelectorAll:()=>[]},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){}},navigator:{},location:{protocol:'https:'},setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
 vm.runInContext(script,context);
 return {run:s=>vm.runInContext(s,context),get:id=>elements.get(id),storage,all:(node,fn)=>{const a=[];function walk(n){if(fn(n))a.push(n);n.children.forEach(walk)}walk(node);return a}};
}
test('recognizes private project URLs, including query/hash and trailing slash, without matching other sites or conversations',()=>{
 const {run}=boot();
 for(const url of [project,project+'/',project+'?x=y#section','https://chat.openai.com/g/example/project'])assert.equal(run('isProjectUrl('+JSON.stringify(url)+')'),true);
 for(const url of [chat,'https://example.com/project','https://chatgpt.com.evil.test/project','https://chatgpt.com/g/example/project/c/abc','https://chatgpt.com/c/example?x=/project','javascript:alert(1)','https://user:secret@chatgpt.com/g/example/project'])assert.equal(run('isProjectUrl('+JSON.stringify(url)+')'),false);
});
test('legacy backups retain all fields, migrate prior project links, and round-trip new project types',()=>{
 const a=boot();
 const old={version:1,rooms:JSON.parse(a.run('JSON.stringify(defaults().rooms)')),items:[item('existing-chat','chat',chat),item('legacy-project','link',project),item('website','link','https://example.com/'),item('note','note','')]};
 const b=boot(old);
 assert.deepEqual(JSON.parse(b.run('JSON.stringify(state.items)')),[old.items[0],{...old.items[1],kind:'project'},old.items[2],old.items[3]]);
 assert.equal(b.run('JSON.stringify(validate(JSON.parse(JSON.stringify(state))))'),b.run('JSON.stringify(state)'));
 assert.equal(JSON.parse(b.storage.get('home-base.chatgpt.v1')).items[1].kind,'link','reading old data does not rewrite disk');
 assert.throws(()=>b.run('validate({...state,items:[{...state.items[1],url:"https://example.com/project"}]})'),/Invalid item/);
});
test('pasting a project auto-selects the type; saving keeps the private address, folder icon, notes, and tags',()=>{
 const b=boot(), {get,run,all}=b;
 run('openItem()');
 get('urlField').value=project+'?x=1';get('urlField').handlers.input();
 assert.equal(get('kind').value,'project');
 assert.match(get('urlHint').textContent,/No public Share link/);
 get('titleField').value='A project';get('noteField').value='note';get('tagsField').value='work, private';
 get('itemForm').handlers.submit({preventDefault(){}});
 const saved=JSON.parse(b.storage.get('home-base.chatgpt.v1')).items[0];
 assert.equal(saved.kind,'project');assert.equal(saved.url,project+'?x=1');assert.equal(saved.note,'note');assert.deepEqual(saved.tags,['work','private']);
 assert.ok(all(get('content'),n=>n.className==='typeicon'&&n.textContent==='📁').length);
 assert.ok(all(get('content'),n=>n.tag==='a'&&n.href===saved.url).length);
 assert.ok(all(get('content'),n=>n.textContent==='ChatGPT project').length);
 assert.equal(boot(JSON.parse(b.storage.get('home-base.chatgpt.v1'))).run('state.items[0].kind'),'project');
 run('openItem()');get('urlField').value=project;get('urlField').handlers.input();get('urlField').value=chat;get('urlField').handlers.input();assert.equal(get('kind').value,'chat');
});
test('manually choosing project rejects unrelated links and keeps the existing item when editing',()=>{
 const b=boot(),{get,run}=b;
 run('openItem()');get('kind').value='project';get('kind').handlers.change();get('titleField').value='Test';get('urlField').value='https://example.com/project';get('itemForm').handlers.submit({preventDefault(){}});
 assert.match(get('itemError').textContent,/ending in \/project/);assert.equal(run('state.items.length'),0);
 get('urlField').value=project;get('itemForm').handlers.submit({preventDefault(){}});
 const id=run('state.items[0].id');run('openItem('+JSON.stringify(id)+')');get('titleField').value='Renamed';get('itemForm').handlers.submit({preventDefault(){}});
 assert.equal(run('state.items.length'),1);assert.equal(run('state.items[0].id'),id);assert.equal(run('state.items[0].title'),'Renamed');
});

test('notebook filters notes, opens directly, and preserves Markdown in existing backup schema',()=>{
 const b=boot(),{get,run,all}=b;
 get('openNotebook').onclick();assert.equal(run('view'),null);
 run("openItem(null,'note')");assert.equal(get('kind').value,'note');assert.equal(get('noteToolbar').hidden,false);
 get('titleField').value='Chapter idea';get('noteField').value='A *quiet* thought.\n\n**Ending.**';
 get('itemForm').handlers.submit({preventDefault(){}});
 let saved=JSON.parse(b.storage.get('home-base.chatgpt.v1'));
 assert.equal(saved.items[0].note,'A *quiet* thought.\n\n**Ending.**');assert.equal(saved.items[0].format,'markdown');
 assert.equal(boot(saved).run('state.items[0].format'),'markdown');
 assert.ok(all(get('content'),n=>n.tag==='em'&&n.textContent==='quiet').length);
 assert.ok(all(get('content'),n=>n.tag==='strong'&&n.textContent==='Ending.').length);
 run("openItem(state.items[0].id)");assert.equal(get('noteField').value,saved.items[0].note);
 run('setPreview(true)');assert.equal(get('noteField').hidden,true);assert.ok(all(get('notePreview'),n=>n.tag==='em').length);
});
test('Markdown preview treats HTML as inert literal text and keeps paragraph breaks',()=>{
 const b=boot();b.run('renderMarkdown(document.getElementById("notePreview"), "<img src=x onerror=alert(1)>\\n\\n***both***")');
 assert.equal(b.all(b.get('notePreview'),n=>n.tag==='img').length,0);
 assert.ok(b.all(b.get('notePreview'),n=>n.textContent==='<img src=x onerror=alert(1)>').length);
 assert.ok(b.all(b.get('notePreview'),n=>n.tag==='br').length);
 assert.ok(b.all(b.get('notePreview'),n=>n.tag==='em'&&n.textContent==='both').length);
});
test('note toolbar wraps a selected range without destroying other text',()=>{
 const b=boot(), f=b.get('noteField');b.run("openItem(null,'note')");
 f.value='A quiet thought';f.selectionStart=2;f.selectionEnd=7;f.maxLength=12000;
 f.setRangeText=(s,a,z)=>{f.value=f.value.slice(0,a)+s+f.value.slice(z)};f.focus=()=>{};f.setSelectionRange=(a,z)=>{f.selectionStart=a;f.selectionEnd=z};
 b.get('formatItalic').onclick();assert.equal(f.value,'A *quiet* thought');assert.equal(f.value.slice(f.selectionStart,f.selectionEnd),'quiet');
});

test('Ghost Deck preserves the manifest identity and storage key, and separates workspace views from spaces',()=>{
 const b=boot();
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.webmanifest'),'utf8'));
 assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
 assert.equal(b.run('KEY'),'home-base.chatgpt.v1');
 assert.equal(b.get('primaryNav').children.length,3);
 assert.equal(b.get('nav').children.length,6);
 assert.match(html,/assets\/ghost-console\.webp/);
 for(const icon of manifest.icons)assert.ok(fs.existsSync(path.join(__dirname,'..',icon.src)));
 const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
 for(const match of sw.matchAll(/'\.\/(assets\/[^']+|deck\.css)'/g))assert.ok(fs.existsSync(path.join(__dirname,'..',match[1])));
});

test('arcade credit slot opens official usage settings in a separate tab',()=>{
 const link=html.match(/<a id="credits"[^>]*>/)?.[0];
 assert.ok(link);
 assert.match(link,/href="https:\/\/chatgpt\.com\/settings\/usage"/);
 assert.match(link,/target="_blank"/);
 assert.match(link,/rel="noopener noreferrer"/);
 assert.match(link,/aria-label="Check ChatGPT usage and limits"/);
 const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
 assert.match(html,/deck\.css\?v=12/);
 assert.match(sw,/deck\.css\?v=12/);
});

test('terminal amount is local, accurately formatted, and never implies a live balance',()=>{
 const b=boot();
 assert.equal(b.get('terminalAmount').textContent,'—');
 assert.equal(b.get('terminalBalanceTime').textContent,'Not entered');
 assert.equal(b.run("parseTerminalAmount('12.34')"),1234);
 assert.equal(b.run("parseTerminalAmount('-0.05')"),-5);
 assert.throws(()=>b.run("parseTerminalAmount('1e9')"));
 assert.throws(()=>b.run("parseTerminalAmount('12.345')"));
 b.get('terminalBalanceInput').value='26.05';
 b.get('terminalBalanceForm').handlers.submit({preventDefault(){}});
 assert.equal(b.get('terminalAmount').textContent,'$26.05');
 assert.match(b.get('terminalBalanceTime').textContent,/Manual/);
 assert.equal(JSON.parse(b.storage.get('ghost-deck.daily-tools.v1')).cents,2605);
 assert.equal(b.storage.has('home-base.chatgpt.v1'),false);
 b.get('terminalBalanceInput').value='';b.get('terminalBalanceForm').handlers.submit({preventDefault(){}});
 assert.equal(b.get('terminalAmount').textContent,'—');
});
test('terminal artifact configuration rejects unsafe URLs and stores only valid local links',()=>{
 const b=boot();
 b.get('terminalTrackerUrl').value='https://claude.ai/artifacts/example';
 b.get('terminalRosaryUrl').value='javascript:alert(1)';
 b.get('terminalForm').handlers.submit({preventDefault(){}});
 assert.equal(b.storage.has('ghost-deck.daily-tools.v1'),false);
 b.get('terminalRosaryUrl').value='https://example.com/rosary';
 b.get('terminalFieldUrl').value='https://example.com/field';
 b.get('terminalForm').handlers.submit({preventDefault(){}});
 assert.equal(b.get('terminalRosaryStatus').textContent,'Open artifact');
 assert.equal(b.get('terminalTrackerLink').href,'https://claude.ai/artifacts/example');
 assert.equal(JSON.parse(b.storage.get('ghost-deck.daily-tools.v1')).field,'https://example.com/field');
 assert.equal(b.run("terminalUrl('https://u:p@example.com')"),null);
});

test('unified console includes all four daily tool links and retains local overrides',()=>{
 const b=boot();
 const expected={consoleBill:'https://claude.ai/artifact/QoEH3GqECaMDYZ1nmj8j31',terminalRosary:'https://claude.ai/artifact/GHCi8yrZSvEhRVeCsF6thp',terminalField:'https://claude.ai/artifact/D3CKRwW8FSE1sZmgVpRrub',consoleScriptorium:'https://eddiewickline-maker.github.io/scriptorium/'};
 for(const [id,url] of Object.entries(expected)){const tag=html.match(new RegExp('<a id="'+id+'"[^>]*>'))[0];assert.ok(tag.includes('href="'+url+'"'));assert.ok(tag.includes('target="_blank"'));assert.ok(tag.includes('rel="noopener noreferrer"'));}
 assert.equal(b.get('terminalRosary').href,expected.terminalRosary);
 b.get('terminalRosaryUrl').value='https://example.com/custom';b.get('terminalForm').handlers.submit({preventDefault(){}});
 assert.equal(b.get('terminalRosary').href,'https://example.com/custom');
 b.get('terminalRosaryUrl').value='';b.get('terminalForm').handlers.submit({preventDefault(){}});
 assert.equal(b.get('terminalRosary').href,expected.terminalRosary);
});
