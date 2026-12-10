const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(data={}){this.dataset=data;this.attrs={};this.events={};this.textContent='';this.hidden=false;this.value='';this.style={setProperty(){},removeProperty(){}};this.classList={add(){},remove(){},contains(){return false}};}
 addEventListener(name,fn){this.events[name]=fn;}
 click(){this.events.click?.({target:this});}
 setAttribute(k,v){this.attrs[k]=v;} removeAttribute(k){delete this.attrs[k];}
 querySelectorAll(){return [];} focus(){} getBoundingClientRect(){return {top:0,width:100,height:100,left:0}}
}
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const unescape=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const cards=[...html.matchAll(/data-category="([^"]*)" data-project="([^"]*)" data-search="([^"]*)"/g)].map(m=>new Element({category:m[1],project:m[2],search:unescape(m[3])}));
const filters=['all','Full stack','Front end','Back end','Web'].map(filter=>new Element({filter}));
const root=new Element({theme:'dark'}),elements=new Map();const get=s=>{if(!elements.has(s))elements.set(s,new Element());return elements.get(s)};
const storage=new Map();
const doc={documentElement:root,body:new Element(),querySelector:get,querySelectorAll:s=>s==='.project-card'?cards:s==='[data-filter]'?filters:[],addEventListener(){}};
const context={document:doc,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:()=>1,cancelAnimationFrame(){},Date};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../assets/js/script.js'),'utf8'),context);
const visible=()=>cards.filter(c=>!c.hidden);
assert.equal(visible().length,13);
filters[1].click();assert.equal(visible().length,3);assert.equal(get('#results').textContent,'3 progetti');
const search=get('#project-search');search.value='websocket';search.events.input();assert.equal(visible().length,1);assert.equal(visible()[0].dataset.project,'orbit');
search.value='nonexistent';search.events.input();assert.equal(visible().length,0);assert.equal(get('#empty').hidden,false);
get('#clear').click();assert.equal(visible().length,13);assert.equal(get('#empty').hidden,true);
search.value='pokedex';search.events.input();assert.equal(visible().length,1);
get('#clear').click();
get('#language').click();assert.equal(root.lang,'en');assert.equal(get('#results').textContent,'13 projects');
get('#theme').click();assert.equal(root.dataset.theme,'light');assert.equal(storage.get('fc-theme'),'light');
get('#language').click();assert.equal(root.lang,'it');
console.log('PASS: filter, multi-word accent-insensitive search, no-results state, reset, Italian/English, light/dark theme, persistence (DOM mock).');
