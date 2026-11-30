const canvas=document.createElement('canvas');document.getElementById('game').appendChild(canvas);const ctx=canvas.getContext('2d');
const ui={start:document.getElementById('start'),end:document.getElementById('end'),hp:document.getElementById('hpbar'),ammo:document.getElementById('ammo'),reserve:document.getElementById('reserve'),obj:document.getElementById('obj'),hurt:document.getElementById('hurt'),toast:document.getElementById('toast'),endtitle:document.getElementById('endtitle'),endtext:document.getElementById('endtext'),endk:document.getElementById('endk')};
let W,H,DPR,started=false,over=false,last=0,keys={},camera=0,shake=0,flash=0,hp=100,ammo=6,reserve=18,found=0,reloading=false;
const world={w:2400,ground:0};
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);world.ground=H*.73}addEventListener('resize',resize);resize();
const player={x:120,y:0,vx:0,vy:0,w:34,h:72,facing:1,ground:false,inv:0};player.y=world.ground-player.h;
const relics=[{x:680,y:0,t:false},{x:1370,y:0,t:false},{x:2050,y:0,t:false}];relics.forEach(r=>r.y=world.ground-95);
const enemies=[{x:520,y:0,s:1,hp:3,a:0,dead:false},{x:1120,y:0,s:-1,hp:3,a:0,dead:false},{x:1580,y:0,s:1,hp:3,a:0,dead:false},{x:2220,y:0,s:-1,hp:4,a:0,dead:false}];enemies.forEach(e=>e.y=world.ground-68);
const bullets=[],particles=[],prophecies=[520,925,1470,1880];
const keysNames={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',KeyW:'jump',ArrowUp:'jump',KeyJ:'shoot',KeyK:'reload',ShiftLeft:'sprint'};
addEventListener('keydown',e=>{keys[keysNames[e.code]||e.code]=true;if(e.code==='KeyR'||e.code==='KeyK')reload();if(!started&&e.code==='Enter')begin()});addEventListener('keyup',e=>keys[keysNames[e.code]||e.code]=false);
document.getElementById('play').onclick=begin;document.getElementById('again').onclick=()=>location.reload();
function begin(){started=true;ui.start.classList.add('hidden')}
function reload(){if(reloading||ammo===6||reserve<=0)return;reloading=true;showToast('Recarregando');setTimeout(()=>{let n=Math.min(6-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateUI()},850)}
function updateUI(){ui.hp.style.width=hp+'%';ui.ammo.textContent=ammo;ui.reserve.textContent=reserve;ui.obj.textContent=found<3?`Relíquias: ${found}/3 · continue pela estrada`:'Entre na casa vermelha'}
function showToast(t){ui.toast.textContent=t;ui.toast.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>ui.toast.classList.remove('show'),1300)}
function shoot(){if(!started||over||reloading)return;if(ammo<=0){reload();return}ammo--;flash=1;updateUI();bullets.push({x:player.x+(player.facing>0?38:-38),y:player.y+30,vx:player.facing*720,life:.9})}
addEventListener('mousedown',e=>{if(e.target===canvas)shoot()});

// Mobile
const stick=document.getElementById('stick'),knob=document.getElementById('knob');let joy=0;
stick.addEventListener('touchmove',e=>{e.preventDefault();const r=stick.getBoundingClientRect(),dx=e.touches[0].clientX-(r.left+r.width/2);joy=Math.max(-1,Math.min(1,dx/45));knob.style.transform=`translate(${joy*36}px,0)`},{passive:false});stick.addEventListener('touchend',()=>{joy=0;knob.style.transform=''});document.getElementById('shoot').addEventListener('touchstart',e=>{e.preventDefault();shoot()});document.getElementById('reload').addEventListener('touchstart',e=>{e.preventDefault();reload()});

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x-camera,y,w,h)}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1-camera,y1);ctx.lineTo(x2-camera,y2);ctx.stroke()}
function drawBackground(t){const grd=ctx.createLinearGradient(0,0,0,H);grd.addColorStop(0,'#b7d0d0');grd.addColorStop(.58,'#d8d2bd');grd.addColorStop(1,'#9aa69a');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
// distant hills
ctx.fillStyle='#71867a';ctx.beginPath();ctx.moveTo(0,world.ground);for(let x=-100;x<W+200;x+=180){let wx=x+camera*.18;ctx.lineTo(x,(world.ground-150-Math.sin(wx*.006)*35))}ctx.lineTo(W,world.ground);ctx.fill();
// fog light bands
ctx.fillStyle='rgba(239,238,217,.32)';ctx.fillRect(0,world.ground-170,W,28);ctx.fillStyle='rgba(239,238,217,.18)';ctx.fillRect(0,world.ground-240,W,18);
// trees, cabins, signs
for(let i=-2;i<14;i++){const x=i*230-(camera*.42%230),r=150+(i%3)*25;ctx.fillStyle='#3f5548';ctx.fillRect(x-7,world.ground-r,r*.12,r);ctx.beginPath();ctx.arc(x,world.ground-r*.72,68,0,Math.PI*2);ctx.fill();ctx.fillStyle='#5d7564';ctx.beginPath();ctx.arc(x-20,world.ground-r*.82,36,0,Math.PI*2);ctx.fill()}
// buildings / road
rect(160,world.ground-170,175,170,'#5a5b52');rect(178,world.ground-124,45,124,'#272923');rect(310,world.ground-230,330,230,'#596150');rect(365,world.ground-145,62,145,'#30342d');rect(327,world.ground-210,270,12,'#7b806f');
rect(920,world.ground-200,240,200,'#4b5148');rect(1040,world.ground-75,54,75,'#252922');rect(950,world.ground-170,42,42,'#a4a08b');
rect(1920,world.ground-320,300,320,'#6d5a50');rect(1980,world.ground-130,72,130,'#292322');rect(2078,world.ground-195,74,70,'#252829');
// road and grass
ctx.fillStyle='#777969';ctx.fillRect(0,world.ground,W,H-world.ground);ctx.fillStyle='#4d5c3f';ctx.fillRect(0,world.ground,W,18);for(let i=0;i<80;i++){const x=(i*67-camera*.25)% (W+100)-50;ctx.fillStyle=i%3?'#68785a':'#879178';ctx.fillRect(x,world.ground+20+(i%5)*10,38,3)}
// fences
for(let x=-((camera*.85)%180);x<W+180;x+=180){line(x,world.ground-25,x,world.ground-80,'#655e4d',5);line(x+38,world.ground-30,x+38,world.ground-77,'#655e4d',5)}line(0,world.ground-42,W,world.ground-42,'#655e4d',4);
}
function drawRelic(r,t){if(r.t)return;const sx=r.x-camera,yy=r.y+Math.sin(t*.003+r.x)*8;ctx.save();ctx.translate(sx,yy);ctx.rotate(t*.001);ctx.fillStyle='#b5a64d';ctx.shadowColor='#e7d96e';ctx.shadowBlur=24;ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(18,0);ctx.lineTo(0,25);ctx.lineTo(-18,0);ctx.closePath();ctx.fill();ctx.restore();ctx.shadowBlur=0}
function drawPlayer(t){const sx=player.x-camera,sy=player.y;ctx.save();ctx.translate(sx+player.w/2,sy);ctx.scale(player.facing,1);ctx.translate(-player.w/2,0);
// coat, head, weapon
ctx.fillStyle='#1f2423';ctx.beginPath();ctx.moveTo(7,30);ctx.lineTo(28,30);ctx.lineTo(34,72);ctx.lineTo(-2,72);ctx.closePath();ctx.fill();ctx.fillStyle='#c0aa8f';ctx.beginPath();ctx.arc(17,17,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2a2926';ctx.fillRect(4,6,27,8);ctx.fillRect(27,9,7,16);ctx.fillStyle='#dadbd2';ctx.fillRect(31,34,34,7);ctx.fillStyle='#171918';ctx.fillRect(61,33,18,4);ctx.fillStyle='#9a332c';ctx.fillRect(15,43,5,29);ctx.restore()}
function drawEnemy(e,t){if(e.dead)return;const sx=e.x-camera,yy=e.y+Math.sin(t*.002+e.x)*2;ctx.save();ctx.translate(sx,yy);ctx.scale(e.s,1);
ctx.fillStyle='#252623';ctx.beginPath();ctx.moveTo(-22,68);ctx.lineTo(-10,18);ctx.lineTo(22,18);ctx.lineTo(32,68);ctx.closePath();ctx.fill();ctx.fillStyle='#b4aa94';ctx.beginPath();ctx.arc(4,10,17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ddd8c5';ctx.fillRect(-11,3,30,19);ctx.fillStyle='#2c0d0d';ctx.fillRect(-4,9,5,4);ctx.fillRect(9,9,5,4);ctx.strokeStyle='#8a8172';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(22,39);ctx.lineTo(58,22);ctx.stroke();ctx.restore()}
function drawParticles(){for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x-camera,p.y, p.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}

function update(dt,t){if(!started||over)return;
const run=(keys.sprint?1.45:1);let dir=(keys.left?-1:0)+(keys.right?1:0)+joy;if(dir){player.vx+=dir*dt*1500*run;player.facing=dir<0?-1:1}player.vx*=Math.pow(.001,dt);player.vx=Math.max(-280*run,Math.min(280*run,player.vx));
if((keys.jump||keys.ArrowUp)&&player.ground){player.vy=-520;player.ground=false}player.vy+=1250*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;if(player.y>=world.ground-player.h){player.y=world.ground-player.h;player.vy=0;player.ground=true}player.x=Math.max(20,Math.min(world.w-80,player.x));
camera+=(player.x-W*.42-camera)*Math.min(1,dt*3);camera=Math.max(0,Math.min(world.w-W,camera));
player.inv=Math.max(0,player.inv-dt);
relics.forEach(r=>{if(!r.t&&Math.abs(player.x-r.x)<55&&Math.abs(player.y-r.y)<100){r.t=true;found++;showToast(found===3?'A casa vermelha está aberta':'Relíquia encontrada');updateUI()}});
if(found===3&&player.x>2170){finish(true)}
for(const e of enemies){if(e.dead)continue;const d=player.x-e.x;if(Math.abs(d)<420){e.s=d<0?-1:1;e.x+=e.s*55*dt}else e.x+=Math.sin(t*.001+e.x*.01)*18*dt;e.x=Math.max(60,Math.min(world.w-60,e.x));if(Math.abs(d)<44&&player.inv<=0){hp-=12;player.inv=.8;shake=12;ui.hurt.style.opacity=.85;setTimeout(()=>ui.hurt.style.opacity=0,130);updateUI();if(hp<=0){hp=0;finish(false)}}}
for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.x+=b.vx*dt;b.life-=dt;if(b.life<=0){bullets.splice(i,1);continue}for(const e of enemies){if(!e.dead&&Math.abs(b.x-e.x)<34&&Math.abs(b.y-(e.y+34))<55){e.hp--;bullets.splice(i,1);for(let n=0;n<8;n++)particles.push({x:e.x+(Math.random()-1)*18,y:e.y+25,c:'#8b2020',r:2+Math.random()*4,life:.7,vx:(Math.random()-.5)*180,vy:-Math.random()*180});if(e.hp<=0)e.dead=true;break}}}
for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.y+=40*dt;p.x+=((p.vx||0)*dt)}for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
shake*=Math.pow(.03,dt);flash*=Math.pow(.01,dt)}

function draw(t){ctx.save();if(shake>.2)ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);drawBackground(t);for(const r of relics)drawRelic(r,t);for(const e of enemies)drawEnemy(e,t);drawPlayer(t);
ctx.fillStyle='#ffd078';for(const b of bullets){ctx.fillRect(b.x-camera,b.y,18,4)}drawParticles();ctx.restore();if(flash>.05){ctx.fillStyle=`rgba(255,245,210,${flash*.18})`;ctx.fillRect(0,0,W,H)}}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt,t);draw(t);requestAnimationFrame(loop)}function finish(win){over=true;ui.end.classList.remove('hidden');ui.endk.textContent=win?'AMANHECER · 06:12':'ALGUÉM ESTÁ AQUI';ui.endtitle.textContent=win?'Você escapou':'Não escapou';ui.endtext.textContent=win?'Você entrou no carro. Atrás de você, a casa ficou em silêncio.':'As pegadas terminaram exatamente onde você caiu.'}updateUI();loop(0);
