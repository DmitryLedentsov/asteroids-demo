'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const planck = require(path.join(root, 'vendor/planck.min.js'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const source = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
const exposed = source.replace(
  'start(0,false);menu();requestAnimationFrame(frame);',
  'start(0,false);menu();window.test={start,simulate,draw,camera,keys,shoot,hurt,bodyEntity,rock,frame,menu,pause,resume,get:()=>({world,map,player,entities,shots,particles,score,state,cam,charge})};'
);
assert.notEqual(source, exposed, 'Test hook must match startup code');
const ctx = new Proxy({}, {
  get: (o,k) => k in o ? o[k] : (() => {}),
  set: (o,k,v) => (o[k]=v,true)
});
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    style:{},hidden:false,innerHTML:'',textContent:'',
    getContext:()=>ctx,querySelectorAll:()=>[],addEventListener:()=>{}
  });
  return elements.get(id);
}
const document = {
  getElementById:element,createElement:()=>({getContext:()=>ctx}),
  querySelectorAll:()=>[],addEventListener:()=>{},hidden:false
};
const window = {planck};
let seed = 115;
const math = Object.create(Math);
math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
vm.runInNewContext(exposed, {
  window,document,innerWidth:1280,innerHeight:720,Math:math,
  addEventListener:()=>{},requestAnimationFrame:()=>{},HTMLButtonElement:class {}
});
const t=window.test;
assert.ok(t);
function checkBodies() {
  const a=t.get();
  assert.equal(a.world.getBodyCount(),a.entities.length+a.shots.length+4);
  assert.ok(Number.isFinite(a.cam.x)&&Number.isFinite(a.cam.y)&&Number.isFinite(a.cam.z));
}
for (const [i,n] of [7,11,14].entries()) {
  t.start(i,true);
  assert.equal(t.get().entities.filter(e=>e.type==='enemy').length,n);
  t.keys.add('KeyW');t.keys.add('Space');
  for(let j=0;j<600;j++){
    if(j===60)t.keys.add('KeyD');
    if(j===130)t.keys.delete('KeyD');
    if(j===160)t.keys.add('ShiftLeft');
    if(j===250)t.keys.delete('ShiftLeft');
    t.simulate();t.camera(1/60,.5);
    if(j%30===0)t.draw(.5);
    checkBodies();
    if(t.get().state==='dead')break;
  }
  console.log('Sector',i+1,'simulation OK');
}
// Place a solid target directly ahead and let the real collision engine process a shot.
t.start(0,true);
let a=t.get(), p=a.player.body.getPosition();
a.player.body.setTransform(planck.Vec2(p.x,p.y),0);
const rock=t.rock(p.x+8,p.y,1.7,()=>.5);
const hp=rock.hp;
t.shoot(a.player);
for(let j=0;j<20;j++)t.simulate();
assert.ok(rock.hp<hp,'Projectile must damage a real physics fixture');
checkBodies();
t.start(0,true);
t.keys.add('KeyW');t.keys.add('ShiftLeft');
for(let j=0;j<30;j++)t.simulate();
assert.ok(t.get().charge<100,'Boost must consume charge');
t.start(0,true);
for(const e of t.get().entities.filter(e=>e.type==='enemy'))t.hurt(e,1000);
t.simulate();
assert.equal(t.get().state,'clear');
checkBodies();
t.start(0,true);
t.hurt(t.get().player,1000);
t.simulate();
assert.equal(t.get().state,'dead');
checkBodies();
console.log('Projectile damage, boost, body cleanup, victory and defeat OK');
