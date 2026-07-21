const c=document.getElementById('game'),x=c.getContext('2d'),$=i=>document.getElementById(i);let W,H,d=Math.min(devicePixelRatio||1,2),run=0,pause=0,last=0,score=0,coins=0,lives=3,best=+localStorage.dgBest||0,targetLane=1,laneBusy=0,safeLane=1,obs=[],pick=[],parts=[],scenery=[],smoke=[],spawn=0,coinT=0,powT=0,off=0,power='',powLeft=0,inv=0,rain=0,sound=localStorage.dgSound!=='off',ac;const p={x:0,y:0,w:62,h:108};function rs(){W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';x.setTransform(d,0,0,d,0,0);p.y=H-150;if(run)p.x=lane(targetLane,p.w)}onresize=rs;rs();const road=()=>{let w=Math.min(W*.78,520);return{x:(W-w)/2,w}};function beep(f=600,t=.08){if(!sound)return;ac ||= new(window.AudioContext||window.webkitAudioContext)();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.stop(ac.currentTime+t)}function start(){score=coins=0;lives=3;obs=[];pick=[];parts=[];smoke=[];spawn=.5;coinT=1;powT=5;power='';powLeft=inv=0;targetLane=1;safeLane=1;scenery=[];for(let i=0;i<14;i++)scenery.push({side:i%2,y:i*125,type:i%3});p.x=lane(targetLane,p.w);run=1;pause=0;last=performance.now();['startScreen','gameOverScreen','pauseScreen'].forEach(i=>$(i).classList.add('hidden'));['controls','hud','pauseBtn'].forEach(i=>$(i).classList.remove('hidden'));requestAnimationFrame(loop)}function over(){run=0;['controls','hud','pauseBtn'].forEach(i=>$(i).classList.add('hidden'));best=Math.max(best,score|0);localStorage.dgBest=best;$('finalScore').textContent='Score: '+(score|0);$('finalCoins').textContent='Munten: '+coins;$('bestScore').textContent='Highscore: '+best;$('gameOverScreen').classList.remove('hidden');beep(100,.3)}function lane(n,w){let r=road(),lw=r.w/3;return r.x+n*lw+lw/2-w/2}function car(){
const models=[
{name:'hatch',w:48,h:82,weight:34},
{name:'sedan',w:52,h:94,weight:26},
{name:'suv',w:56,h:100,weight:18},
{name:'van',w:58,h:106,weight:12},
{name:'tractor',w:58,h:96,weight:5},
{name:'camper',w:60,h:112,weight:3},
{name:'police',w:53,h:94,weight:1},
{name:'ambulance',w:59,h:108,weight:1}
];
let pool=[];models.forEach(m=>{for(let i=0;i<m.weight;i++)pool.push(m)});
let choices=[safeLane];if(safeLane>0)choices.push(safeLane-1);if(safeLane<2)choices.push(safeLane+1);
safeLane=choices[Math.random()*choices.length|0];
let blocked=[0,1,2].filter(n=>n!==safeLane);if(Math.random()<.34)blocked.splice(Math.random()*blocked.length|0,1);
let rowSpeed=270+score/3;
blocked.forEach(n=>{let m=pool[Math.random()*pool.length|0];obs.push({x:lane(n,m.w),y:-135,w:m.w,h:m.h,s:rowSpeed,hue:Math.random()*360,type:m.name,flash:Math.random()*6})});
}function item(type){let w=34;pick.push({type,x:lane(Math.random()*3|0,w),y:-50,w,h:w,s:245,a:0})}function hit(a,b){return a.x+8<b.x+b.w&&a.x+a.w-8>b.x&&a.y+8<b.y+b.h&&a.y+a.h-8>b.y}function burst(X,Y,col){for(let i=0;i<18;i++)parts.push({x:X,y:Y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,l:.7,s:3+Math.random()*5,col})}function update(dt){let r=road(),targetX=lane(targetLane,p.w),slide=power==='turbo'?15:12;p.x+=(targetX-p.x)*Math.min(1,slide*dt);if(Math.abs(targetX-p.x)<.15)p.x=targetX;off=(off+330*dt)%72;spawn-=dt;coinT-=dt;powT-=dt;if(spawn<0){car();spawn=Math.max(.62,1.05-score/1400)}if(coinT<0){item('coin');coinT=1+Math.random()}if(powT<0){item(['shield','turbo','slow'][Math.random()*3|0]);powT=7+Math.random()*5}let slow=power==='slow'?.58:1;for(let i=obs.length-1;i>=0;i--){let o=obs[i];o.y+=o.s*dt*slow;if(hit(p,o)){obs.splice(i,1);burst(p.x+p.w/2,p.y+p.h/2,'#ff5a36');if(power!=='shield'&&inv<=0){lives--;inv=1.4;beep(150,.18);if(navigator.vibrate)navigator.vibrate(100);if(!lives)return over()}}else if(o.y>H+100){obs.splice(i,1);score+=10}}for(let i=pick.length-1;i>=0;i--){let q=pick[i];q.y+=q.s*dt*slow;q.a+=dt*5;if(hit(p,q)){pick.splice(i,1);if(q.type==='coin'){coins++;score+=25;beep(900);burst(q.x,q.y,'#ffd54a')}else{power=q.type;powLeft=q.type==='shield'?7:5;score+=40;beep(700);burst(q.x,q.y,'#74efff')}}else if(q.y>H+60)pick.splice(i,1)}if(power&&(powLeft-=dt)<=0)power='';if(inv>0)inv-=dt;score+=dt*4;$('score').textContent='Score '+(score|0);$('coins').textContent='🪙 '+coins;$('lives').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);$('power').textContent=power?({shield:'Schild',turbo:'Turbo',slow:'Vertraging'}[power])+' '+powLeft.toFixed(1)+'s':'Geen power-up';for(let i=parts.length-1;i>=0;i--){let q=parts[i];q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;if(q.l<0)parts.splice(i,1)}
if(lives===1&&Math.random()<dt*9)smoke.push({x:p.x+p.w/2+(Math.random()-.5)*10,y:p.y+8,vx:(Math.random()-.5)*12,vy:-22-Math.random()*18,l:.65,s:4+Math.random()*5});
for(let i=smoke.length-1;i>=0;i--){let q=smoke[i];q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.s+=dt*5;if(q.l<=0)smoke.splice(i,1)}
rain=Math.sin(score/120)>.45}function rr(a,b,w,h,r,col){x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=col;x.fill()}function drawWheel(cx,cy,r=6){
x.fillStyle='#111';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
x.fillStyle='#aeb4ba';x.beginPath();x.arc(cx,cy,r*.48,0,7);x.fill();
x.strokeStyle='#646b72';x.lineWidth=1;for(let a=0;a<6;a++){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a*Math.PI/3)*r*.42,cy+Math.sin(a*Math.PI/3)*r*.42);x.stroke()}}
function plate(o,text){let pw=Math.min(34,o.w-16),ph=8;rr(o.x+o.w/2-pw/2,o.y+o.h-13,pw,ph,2,'#ffd52f');x.fillStyle='#171717';x.font='bold 5px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(text,o.x+o.w/2,o.y+o.h-9)}
function drawCar(o,me=0){
x.save();if(me&&inv>0&&(inv*10|0)%2)x.globalAlpha=.4;
let type=me?'service':(o.type||'sedan'),body=me?'#1677ff':`hsl(${o.hue},68%,52%)`;
x.shadowColor='rgba(0,0,0,.38)';x.shadowBlur=13;x.shadowOffsetY=8;
let radius=type==='van'||type==='camper'||type==='ambulance'?10:15;
rr(o.x,o.y,o.w,o.h,radius,body);x.shadowColor='transparent';
// Model-specific silhouette and roof details
if(type==='hatch'){rr(o.x+6,o.y+13,o.w-12,29,9,'#bfe8ff')}
else if(type==='suv'){rr(o.x+7,o.y+12,o.w-14,31,7,'#a9d8ee');x.fillStyle='rgba(0,0,0,.25)';x.fillRect(o.x+6,o.y+48,o.w-12,4)}
else if(type==='van'||type==='ambulance'){rr(o.x+7,o.y+12,o.w-14,28,6,'#bfe8ff');x.fillStyle='rgba(255,255,255,.17)';x.fillRect(o.x+5,o.y+47,o.w-10,30)}
else if(type==='camper'){rr(o.x+6,o.y+10,o.w-12,27,5,'#c9ecff');x.fillStyle='#f3efe4';x.fillRect(o.x+5,o.y+45,o.w-10,34);x.fillStyle='#7fc4e8';x.fillRect(o.x+10,o.y+52,12,12);x.fillRect(o.x+o.w-22,o.y+52,12,12)}
else if(type==='tractor'){x.fillStyle='#1f6f35';x.fillRect(o.x+5,o.y+38,o.w-10,o.h-45);rr(o.x+12,o.y+13,o.w-24,34,5,'#bfe8ff');x.fillStyle='#222';x.fillRect(o.x+o.w/2-3,o.y-8,6,20)}
else{rr(o.x+8,o.y+15,o.w-16,27,8,'#bfe8ff')}
// Gloss and windows
rr(o.x+7,o.y+8,o.w-14,9,5,'rgba(255,255,255,.18)');
x.fillStyle='rgba(255,255,255,.36)';x.fillRect(o.x+12,o.y+19,Math.max(10,o.w-25),5);
rr(o.x+9,o.y+o.h-39,o.w-18,19,7,'#25384b');
// Wheels and rims
let wr=type==='tractor'?9:6;drawWheel(o.x+2,o.y+25,wr);drawWheel(o.x+o.w-2,o.y+25,wr);drawWheel(o.x+2,o.y+o.h-29,wr);drawWheel(o.x+o.w-2,o.y+o.h-29,wr);
// Headlights with glow during darker moments
let dark=.5+.5*Math.sin(score/180);if(dark>.7){x.shadowColor='rgba(255,236,150,.75)';x.shadowBlur=12}
x.fillStyle='#fff3a8';x.fillRect(o.x+8,o.y+3,12,5);x.fillRect(o.x+o.w-20,o.y+3,12,5);x.shadowColor='transparent';
x.fillStyle='#e53935';x.fillRect(o.x+8,o.y+o.h-7,11,4);x.fillRect(o.x+o.w-19,o.y+o.h-7,11,4);
// Special vehicles
if(type==='police'||type==='ambulance'){let blink=((performance.now()/180+o.flash)|0)%2;x.fillStyle=blink?'#1e88e5':'#e53935';x.fillRect(o.x+o.w/2-12,o.y-4,11,5);x.fillStyle=blink?'#e53935':'#1e88e5';x.fillRect(o.x+o.w/2+1,o.y-4,11,5)}
if(type==='police'){x.fillStyle='#fff';x.fillRect(o.x+5,o.y+50,o.w-10,10);x.fillStyle='#1e4d8f';x.font='bold 7px system-ui';x.textAlign='center';x.fillText('POLITIE',o.x+o.w/2,o.y+58)}
if(type==='ambulance'){x.fillStyle='#fff';x.fillRect(o.x+5,o.y+47,o.w-10,28);x.fillStyle='#e53935';x.fillRect(o.x+o.w/2-3,o.y+51,6,18);x.fillRect(o.x+o.w/2-9,o.y+57,18,6)}
if(type==='tractor'){x.fillStyle='#ffd52f';x.fillRect(o.x+8,o.y+o.h-19,o.w-16,7)}
plate(o,me?'DG-001':['12-AB-3','GX-28-K','9-VRD-2','TR-404'][Math.floor((o.hue||0))%4]);
if(me){
 x.fillStyle='#fff';x.font='bold 10px system-ui';x.textAlign='center';x.textBaseline='alphabetic';x.fillText('DORPSGARAGE',o.x+o.w/2,o.y+59);x.fillStyle='#0f4f9e';x.fillRect(o.x+9,o.y+65,o.w-18,3);
 // Roof beacon
 x.fillStyle='#ffb300';x.fillRect(o.x+o.w/2-7,o.y-5,14,6);
 // Visible damage states
 if(lives<=2){x.strokeStyle='#e8edf2';x.lineWidth=1.5;x.beginPath();x.moveTo(o.x+13,o.y+21);x.lineTo(o.x+23,o.y+31);x.lineTo(o.x+18,o.y+38);x.moveTo(o.x+23,o.y+31);x.lineTo(o.x+31,o.y+23);x.stroke();x.strokeStyle='#263238';x.lineWidth=2;x.beginPath();x.moveTo(o.x+8,o.y+76);x.lineTo(o.x+25,o.y+72);x.stroke()}
 if(lives===1){x.fillStyle='#333';x.fillRect(o.x+8,o.y+3,12,5);x.strokeStyle='#7a1d1d';x.lineWidth=3;x.beginPath();x.moveTo(o.x+o.w-11,o.y+72);x.lineTo(o.x+o.w-25,o.y+79);x.stroke()}
 if(power==='shield'){x.strokeStyle='#78f4ff';x.lineWidth=4;x.globalAlpha=.72+.18*Math.sin(performance.now()/130);x.beginPath();x.ellipse(o.x+o.w/2,o.y+o.h/2,o.w*.78,o.h*.64,0,0,7);x.stroke()}
 if(power==='turbo'){x.fillStyle='#ff8a00';x.beginPath();x.moveTo(o.x+17,o.y+o.h);x.lineTo(o.x+23,o.y+o.h+20);x.lineTo(o.x+30,o.y+o.h);x.fill();x.beginPath();x.moveTo(o.x+o.w-30,o.y+o.h);x.lineTo(o.x+o.w-23,o.y+o.h+20);x.lineTo(o.x+o.w-17,o.y+o.h);x.fill()}
}
x.restore()}
function drawScenery(r){
for(let i=0;i<scenery.length;i++){
let s=scenery[i];
let scenerySpeed=s.type===1?0.38:s.type===0?0.62:0.48;
s.y=(s.y+scenerySpeed+score/2600)%(H+150)-75;
let sx=s.side?Math.min(W-34,r.x+r.w+34):Math.max(34,r.x-34);
if(s.type===0){
x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(sx+5,s.y+18,20,8,0,0,7);x.fill();
x.fillStyle='#6b4b2a';x.fillRect(sx-3,s.y,6,20);
x.fillStyle='#2f7d32';x.beginPath();x.arc(sx,s.y-5,18,0,7);x.fill();
x.fillStyle='#439a46';x.beginPath();x.arc(sx-7,s.y-9,10,0,7);x.fill()
}else if(s.type===1&&W>430){
x.fillStyle='rgba(0,0,0,.15)';x.fillRect(sx-20,s.y+26,42,7);
x.fillStyle='#f0d6a0';x.fillRect(sx-18,s.y,36,28);
x.fillStyle='#9a4f38';x.beginPath();x.moveTo(sx-22,s.y);x.lineTo(sx,s.y-18);x.lineTo(sx+22,s.y);x.fill();
x.fillStyle='#7fc4e8';x.fillRect(sx-10,s.y+8,8,9);x.fillRect(sx+3,s.y+8,8,9)
}else{
x.fillStyle='#666';x.fillRect(sx-2,s.y-6,4,28);
x.fillStyle='#ffec9f';x.beginPath();x.arc(sx,s.y-9,5,0,7);x.fill()
}}
}
function draw(){
let dusk=.5+.5*Math.sin(score/180);
x.fillStyle=dusk>.75?'#4b657c':'#71bf68';x.fillRect(0,0,W,H);
let r=road();
drawScenery(r);
x.fillStyle='#5e6369';x.fillRect(r.x,0,r.w,H);
x.fillStyle='#c7c9cb';x.fillRect(r.x,0,5,H);x.fillRect(r.x+r.w-5,0,5,H);
x.fillStyle='rgba(255,255,255,.10)';x.fillRect(r.x+r.w*.12,0,2,H);x.fillRect(r.x+r.w*.88,0,2,H);
x.fillStyle='#fff';for(let l=1;l<3;l++)for(let y=-70+off;y<H;y+=72)x.fillRect(r.x+r.w*l/3-3,y,6,36);
x.fillStyle='rgba(0,0,0,.08)';for(let y=-40+off*.7;y<H;y+=110)x.fillRect(r.x,y,r.w,3);
pick.forEach(q=>{x.save();x.translate(q.x+17,q.y+17);x.rotate(Math.sin(q.a)*.3);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=8;x.fillStyle=q.type==='coin'?'#ffd54a':q.type==='shield'?'#57e5ff':q.type==='turbo'?'#ff8a00':'#b388ff';x.beginPath();x.arc(0,0,15,0,7);x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 15px system-ui';x.fillText(q.type==='coin'?'€':q.type[0].toUpperCase(),0,1);x.restore()});
obs.forEach(o=>drawCar(o));drawCar(p,1);
parts.forEach(q=>{x.globalAlpha=q.l;x.fillStyle=q.col;x.beginPath();x.arc(q.x,q.y,q.s,0,7);x.fill()});smoke.forEach(q=>{x.globalAlpha=Math.max(0,q.l);x.fillStyle='rgba(75,82,88,.72)';x.beginPath();x.arc(q.x,q.y,q.s,0,7);x.fill()});x.globalAlpha=1;
if(dusk>.72){x.fillStyle='rgba(8,15,32,.20)';x.fillRect(0,0,W,H)}
if(rain){x.strokeStyle='rgba(190,225,255,.6)';for(let i=0;i<55;i++){let a=(i*53+score*7)%W,b=(i*91+score*11)%H;x.beginPath();x.moveTo(a,b);x.lineTo(a-6,b+18);x.stroke()}x.fillStyle='rgba(10,20,40,.14)';x.fillRect(0,0,W,H)}
}
function loop(t){if(!run||pause)return;let dt=Math.min(.033,(t-last)/1000);last=t;update(dt);draw();if(run&&!pause)requestAnimationFrame(loop)}function changeLane(dir){if(!run||pause||laneBusy)return;targetLane=Math.max(0,Math.min(2,targetLane+dir));laneBusy=1;setTimeout(()=>laneBusy=0,110)}$('leftBtn').onpointerdown=e=>{e.preventDefault();changeLane(-1)};$('rightBtn').onpointerdown=e=>{e.preventDefault();changeLane(1)};c.onpointerdown=e=>{if(run&&!pause)changeLane(e.clientX<W/2?-1:1)};document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowLeft'){e.preventDefault();changeLane(-1)}if(e.key==='ArrowRight'){e.preventDefault();changeLane(1)}if(e.key===' '&&run){e.preventDefault();$('pauseBtn').click()}});$('startBtn').onclick=$('restartBtn').onclick=start;$('pauseBtn').onclick=()=>{pause=1;$('pauseScreen').classList.remove('hidden');$('controls').classList.add('hidden')};$('resumeBtn').onclick=()=>{pause=0;$('pauseScreen').classList.add('hidden');$('controls').classList.remove('hidden');last=performance.now();requestAnimationFrame(loop)};$('soundBtn').onclick=()=>{sound=!sound;localStorage.dgSound=sound?'on':'off';$('soundBtn').textContent='Geluid: '+(sound?'aan':'uit');if(sound)beep()};$('soundBtn').textContent='Geluid: '+(sound?'aan':'uit');draw();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
