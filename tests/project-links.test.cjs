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
