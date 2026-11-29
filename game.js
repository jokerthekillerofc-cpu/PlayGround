import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game=document.getElementById('game'), start=document.getElementById('start'), end=document.getElementById('end');
const hpbar=document.getElementById('hpbar'), stabar=document.getElementById('stabar'), ammoEl=document.getElementById('ammo'), reserveEl=document.getElementById('reserve'), obj=document.getElementById('obj'), hurt=document.getElementById('hurt'), flash=document.getElementById('flash'), toast=document.getElementById('toast');

const scene=new THREE.Scene(); scene.background=new THREE.Color(0x08090a); scene.fog=new THREE.FogExp2(0x08090a,.035);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,180); camera.position.set(0,1.7,18);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x7a8890,.080704,.55));
const moon=new THREE.DirectionalLight(0xbac5cf,1.35); moon.position.set(-18,28,10); moon.castShadow=true; moon.shadow.mapSize.set(1024,1024); moon.shadow.camera.left=-40; moon.shadow.camera.right=40; moon.shadow.camera.top=40; moon.shadow.camera.bottom=-40; scene.add(moon);

const matStone=new THREE.MeshStandardMaterial({color:0x252724,roughness:.95});
const matDark=new THREE.MeshStandardMaterial({color:0x11110f,roughness:.9});
const matWood=new THREE.MeshStandardMaterial({color:0x24170f,roughness:.85});

const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x10130f,roughness:1})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function box(w,h,d,x,y,z,m=matStone){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
// stone ruin perimeter and central building
box(48,.8,.8,0,.4,-24,matStone); box(48,.8,.8,0,.4,24,matStone); box(.8,.8,48,-24,.4,0,matStone); box(.8,.8,48,24,.4,0,matStone);
box(9,6,.7,-24,3,-10,matStone); box(9,6,.7,-24,3,10,matStone); box(.7,6,9,-24,3,0,matStone);
box(12,5,.8,24,2.5,-10,matStone); box(12,5,.8,24,2.5,10,matStone);
box(20,7,1,0,3.5,24,matStone); box(1,7,12,19,3.5,18,matStone); box(1,7,12,-19,3.5,18,matStone);
// gate
box(2,7,2,-8,3.5,23,matWood); box(2,7,2,8,3.5,23,matWood); box(18,1.2,2,0,7,23,matWood);

// trees
const trunks=[];
function tree(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*s,.38*s,4*s,7),matWood);trunk.position.y=2*s;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry((1.8-i*.35)*s,2.4*s,8),new THREE.MeshStandardMaterial({color:i===0?0x182119:0x101713,roughness:1}));c.position.y=(3.4+i*1.4)*s;c.castShadow=true;g.add(c)}g.position.set(x,0,z);scene.add(g);trunks.push(g)}
for(let i=0;i<72;i++){let x=(Math.random()-0.5)*64,z=(Math.random()-0.5)*64;if(Math.abs(x)<9&&z>10&&z<22)continue;if(Math.abs(x)>21||Math.abs(z)>21) tree(x,z,.75+Math.random()*.6)}
// stones and grave markers
for(let i=0;i<20;i++){let x=(Math.random()-.5)*38,z=(Math.random()-.5)*38;const r=box(.6+Math.random(),1.2+Math.random(),.25,x,.6,z,matStone);r.rotation.z=(Math.random()-.5)*.2;r.rotation.y=Math.random()*6}

// weapon view model
const weapon=new THREE.Group(); const gunMat=new THREE.MeshStandardMaterial({color:0x161616,metalness:.7,roughness:.35});
const barrel=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.9),gunMat);barrel.position.z=-.55;weapon.add(barrel);const body=new THREE.Mesh(new THREE.BoxGeometry(.32,.38,.65),gunMat);body.position.z=-.25;weapon.add(body);const grip=new THREE.Mesh(new THREE.BoxGeometry(.18,.5,.22),gunMat);grip.position.set(0,-.38,.05);grip.rotation.x=-.18;weapon.add(grip);weapon.position.set(.42,-.42,-.72);camera.add(weapon);scene.add(camera);

// relics
const relicPositions=[[-14,-12],[14,-8],[10,16]], relics=[];
relicPositions.forEach((p,i)=>{const g=new THREE.Group();const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshStandardMaterial({color:0xb7aa75,emissive:0x5d5029,emissiveIntensity:1.5,roughness:.3}));orb.position.y=1.15;g.add(orb);const ring=new THREE.Mesh(new THREE.TorusGeometry(.7,.025,8,24),new THREE.MeshBasicMaterial({color:0x806f43}));ring.position.y=1.15;ring.rotation.x=Math.PI/2;g.add(ring);const light=new THREE.PointLight(0xd5c17b,1.2,6);light.position.y=1.2;g.add(light);g.position.set(p[0],0,p[1]);g.userData={taken:false,base:p};scene.add(g);relics.push(g)});

// enemies
const enemies=[];
function makeEnemy(x,z){const g=new THREE.Group();const coat=new THREE.Mesh(new THREE.CylinderGeometry(.32,.48,1.55,8),new THREE.MeshStandardMaterial({color:0x191918,roughness:.9}));coat.position.y=1.1;coat.castShadow=true;g.add(coat);const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,8),new THREE.MeshStandardMaterial({color:0x8b7d6c,roughness:.75}));head.position.y=2.05;head.castShadow=true;g.add(head);const mask=new THREE.Mesh(new THREE.BoxGeometry(.5,.32,.12),new THREE.MeshStandardMaterial({color:0xc8c1ac,roughness:.65}));mask.position.set(0,2.05,.34);g.add(mask);for(let s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),new THREE.MeshBasicMaterial({color:0x220000}));eye.position.set(s*.12,2.09,.405);g.add(eye)}const blade=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.25),new THREE.MeshStandardMaterial({color:0xaab0ab,metalness:.8,roughness:.25}));blade.position.set(.55,1.25,.45);blade.rotation.x=-.7;g.add(blade);g.position.set(x,0,z);g.userData={hp:3,attack:0,stagger:0,alive:true,phase:Math.random()*6};scene.add(g);enemies.push(g)}
makeEnemy(-12,8);makeEnemy(12,4);makeEnemy(-4,-15);

let started=false, gameover=false, yaw=0,pitch=0,hp=100,stamina=100,ammo=6,reserve=18,found=0,reloading=false;
const keys={}; let vel=new THREE.Vector3();
function reset(){camera.position.set(0,1.7,18);yaw=0;pitch=0;hp=100;stamina=100;ammo=6;reserve=18;found=0;gameover=false;reloading=false;relics.forEach(r=>{r.visible=true;r.userData.taken=false});enemies.forEach((e,i)=>{e.visible=true;e.userData.alive=true;e.userData.hp=3;e.position.set([[-12,8],[12,4],[-4,-15]][i][0],0,[[-12,8],[12,4],[-4,-15]][i][1])});updateHUD();end.classList.add('hidden')}
function updateHUD(){hpbar.style.width=hp+'%';stabar.style.width=stamina+'%';ammoEl.textContent=ammo;reserveEl.textContent=reserve;obj.textContent=found<3?'Encontre '+(3-found)+' relíquia'+(found===2?'':'s'):'Alcance o portão' }
function toastMsg(t){toast.textContent=t;toast.classList.add('show');clearTimeout(toastMsg.t);toastMsg.t=setTimeout(()=>toast.classList.remove('show'),1800)}

start.querySelector('button').onclick=()=>{start.classList.add('hidden');started=true;renderer.domElement.requestPointerLock?.()};
document.getElementById('again').onclick=()=>{reset();start.classList.remove('hidden')};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&started&&!gameover){yaw-=e.movementX*.0023;pitch-=e.movementY*.0020;pitch=Math.max(-1.25,Math.min(1.25,pitch))}});
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyR')reloadGun()});addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('mousedown',()=>{if(document.pointerLockElement!==renderer.domElement&&started&&!gameover)renderer.domElement.requestPointerLock();else shoot()});

function reloadGun(){if(reloading||ammo===6||reserve<=0)return;reloading=true;toastMsg('Recarregando');setTimeout(()=>{const n=Math.min(6-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHUD()},1100)}
function shoot(){if(!started||gameover||reloading)return;if(ammo<=0){reloadGun();return}ammo--;updateHUD();flash.style.opacity=.13;setTimeout(()=>flash.style.opacity=0,55);
const origin=camera.position.clone(),dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);weapon.position.z=-.62;setTimeout(()=>weapon.position.z=-.72,80);
let hit=null,best=Infinity;for(const e of enemies){if(!e.visible)continue;const to=e.position.clone().add(new THREE.Vector3(0,1.2,0)).sub(origin);const dist=to.length();const angle=dir.dot(to.normalize());if(angle>.965&&dist<best){best=dist;hit=e}}
if(hit){hit.userData.hp--;hit.userData.stagger=.35;if(hit.userData.hp<=0){hit.userData.alive=false;hit.visible=false;spawnGore(hit.position)}}
}
function spawnGore(pos){for(let i=0;i<12;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.06,5,4),new THREE.MeshBasicMaterial({color:0x6f0808}));s.position.set(pos.x+(Math.random()-.5),1+(Math.random()-.5),pos.z+(Math.random()-.5));s.userData.v=new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2);scene.add(s);setTimeout(()=>scene.remove(s),1000)}}

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
if(started&&!gameover){camera.rotation.set(pitch,yaw,0,'YXZ');const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);const running=(keys.ShiftLeft||keys.ShiftRight)&&stamina>2&&move.lengthSq()>0;move.normalize().multiplyScalar(running?7.2:4.2);camera.position.addScaledVector(move,dt);camera.position.x=Math.max(-22,Math.min(22,camera.position.x));camera.position.z=Math.max(-22,Math.min(22,camera.position.z));if(running)stamina=Math.max(0,stamina-18*dt);else stamina=Math.min(100,stamina+12*dt);updateHUD();camera.position.y=1.7+(move.lengthSq()?Math.sin(performance.now*.012)*.025:0);
for(const r of relics){r.rotation.y+=dt*.8;r.children[0].position.y=1.15+Math.sin(performance.now*.003+r.position.x)*.12;if(!r.userData.taken&&camera.position.distanceTo(r.position.clone().add(new THREE.Vector3(0,1.2,0)))<1.5){r.userData.taken=true;r.visible=false;found++;updateHUD();toastMsg(found===3?'As sombras estão próximas':'Relíquia encontrada')}}
for(const e of enemies){if(!e.userData.alive)continue;const dx=camera.position.x-e.position.x,dz=camera.position.z-e.position.z;const d=Math.hypot(dx,dz);e.lookAt(camera.position.x,0,camera.position.z);e.userData.phase+=dt*2;e.position.y=Math.sin(e.userData.phase)*.025;if(d<12&&d>.8){const speed=d<3?1.9:1.15;e.position.x+=dx/d*speed*dt;e.position.z+=dz/d*speed*dt}if(d<1.55){e.userData.attack-=dt;if(e.userData.attack<=0){hp-=11+Math.random()*7;hurt.style.opacity=.8;setTimeout(()=>hurt.style.opacity=0,180);e.userData.attack=.85;if(hp<=0){hp=0;finish(false)}}}updateHUD()};
if(found===3&&camera.position.z>20){finish(true)} }
renderer.render(scene,camera)}
function finish(win){gameover=true;document.exitPointerLock?.();end.classList.remove('hidden');document.getElementById('endk').textContent=win?'Amanhecer · 04:12':'Fim da noite · 23:58';document.getElementById('endtitle').textContent=win?'Sobreviveu':'Capturado';document.getElementById('endtext').textContent=win?'O portão cedeu. Atrás de você, a floresta ficou em silêncio.':'A floresta levou mais uma vítima.'}
updateHUD();animate();

// touch controls
let touchMove={x:0,y:0},lookId=null,lastTouch={x:0,y:0};
const stick=document.getElementById('stick'), knob=document.getElementById('knob');
stick.addEventListener('touchstart',e=>e.preventStop?.(),{passive:false});stick.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0],r=stick.getBoundingRect(),dx=t.clientX-(r.left+60),dy=t.clientY-(r.top+60),len=Math.hypot(dx,dy)||1,m=Math.min(38,len);touchMove.x=dx/len*m/38;touchMove.y=-dy/len*m/38;knob.style.transform=`translate(${dx/len*m}px,${dy/len*m}px)`},{passive:false});stick.addEventListener('touchend',()=>{touchMove={x:0,y:0};knob.style.transform=''});
renderer.domElement.addEventListener('touchstart',e=>{if(!started)return;const t=e.touches[0];lookId=t.identifier;lastTouch={x:t.clientX,y:t.clientY}});renderer.domElement.addEventListener('touchmove',e=>{for(const t of e.touches){if(t.identifier===lookId){yaw-=(t.clientX-lastTouch.x)*.004;pitch-=(t.clientY-lastTouch.y)*.004;pitch=Math.max(-1.25,Math.min(1.25,pitch));lastTouch={x:t.clientX,y:t.clientY}}}},{passive:true});
document.getElementById('shoot').addEventListener('touchstart',e=>{e.preventDefault();shoot()});document.getElementById('reload').addEventListener('touchstart',e=>{e.preventDefault();reloadGun()});
