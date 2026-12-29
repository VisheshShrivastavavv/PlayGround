(()=>{
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),mini=document.querySelector('#minimap'),mc=mini.getContext('2d'),big=document.querySelector('#bigmap'),bc=big.getContext('2d');
const W=2160,H=1570,roadX=[270,570,870,1170,1470,1770],roadY=[190,450,710,970,1230,1490],ROAD=76;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let dpr=1,cw=innerWidth,ch=innerHeight,cam={x:0,y:0},last=performance.now(),time=0,mode='story',started=false,toastTimer=0,stars=0,cash=2450,missionStep=0,online=false,roof=null,fallTimer=0;
const people=[{name:'JASON DUAVEL',role:'THE DRIVER',color:'#dc8b66',shirt:'#bb5058',x:310,y:206},{name:'LUCIA CAMINOS',role:'THE PLANNER',color:'#ce8b6a',shirt:'#df784b',x:310,y:206},{name:'TOMMY VERCITY',role:'THE WILDCARD',color:'#e4b18a',shirt:'#447fa0',x:310,y:206}];let active=0;
const player={x:310,y:206,a:0,inCar:false,car:null,health:100,fuel:76,speed:0,walk:0};
const sites=[
 {name:'OCEAN DRIVE BANK',sub:'Vice Beach · Vice City',type:'bank',x:1169,y:418,building:{x:1100,y:332,w:124,h:88},color:'#b9b79d',label:'BANK',icon:'$',action:'Rob the bank'},
 {name:'SUNSET FUEL',sub:'Vice Beach · Vice City',type:'gas',x:1470,y:193,building:{x:1515,y:131,w:95,h:73},color:'#e0bd79',label:'FUEL',icon:'⛽',action:'Refuel · $80'},
 {name:'AMMU-NATION',sub:'Little Havana · Vice City',type:'gun',x:870,y:738,building:{x:802,y:654,w:133,h:78},color:'#a59f8b',label:'AMMU-NATION',icon:'✚',action:'Browse the gun shop'},
 {name:'THREADS & NEEDLES',sub:'Downtown · Vice City',type:'clothes',x:570,y:479,building:{x:494,y:511,w:139,h:78},color:'#bb8b87',label:'THREADS',icon:'✦',action:'Browse clothes'},
 {name:'FRESH MARKET',sub:'Little Havana · Vice City',type:'grocery',x:270,y:738,building:{x:191,y:654,w:145,h:78},color:'#8eaa8b',label:'MARKET',icon:'✿',action:'Shop for groceries'},
 {name:'VICE CENTRAL',sub:'Downtown · Vice City',type:'train',x:1170,y:977,building:{x:1085,y:1005,w:170,h:84},color:'#879da2',label:'CENTRAL STATION',icon:'↔',action:'Board train · ride to the marina'},
 {name:'PALM GROVE HOMES',sub:'Vice Beach · Vice City',type:'house',x:1770,y:457,building:{x:1810,y:395,w:95,h:73},color:'#caa077',label:'PALM GROVE',icon:'⌂',action:'Check out the open house'},
 {name:'VICE CITY HIGH',sub:'Little Havana · Vice City',type:'school',x:570,y:1235,building:{x:495,y:1277,w:149,h:93},color:'#d2b579',label:'VC HIGH',icon:'▤',action:'Visit the school'},
 {name:'PORT OF VICE',sub:'Port District · Vice City',type:'dock',x:1770,y:1235,building:{x:1697,y:1275,w:144,h:84},color:'#a18b71',label:'PORT OF VICE',icon:'⚓',action:'Explore the dockyard'},
 {name:'SKYLINE TOWER',sub:'Downtown · Vice City',type:'tower',x:1470,y:738,building:{x:1390,y:635,w:160,h:112},color:'#748f92',label:'SKYLINE TOWER',icon:'↟',action:'Climb to the rooftop'}
];
let buildings=[];function buildCity(){const palette=['#334749','#354850','#39464b','#4a4b49','#384d50','#4a4a4a','#344c4c'];let seed=867;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let ix=0;ix<roadX.length-1;ix++)for(let iy=0;iy<roadY.length-1;iy++){let x1=roadX[ix]+ROAD/2+12,x2=roadX[ix+1]-ROAD/2-12,y1=roadY[iy]+ROAD/2+12,y2=roadY[iy+1]-ROAD/2-12;
let site=sites.find(s=>s.building.x>=x1-100&&s.building.x<=x2+100&&s.building.y>=y1-100&&s.building.y<=y2+100);let n=site?1:(r()>.55?2:1);for(let j=0;j<n;j++){let w=(x2-x1)/n-14,h=(y2-y1)-25,x=x1+j*((x2-x1)/n)+8,y=y1+12;if(site&&j===0){buildings.push({...site.building,fill:site.color,site});continue;}let bw=clamp(w*(.68+r()*.26),60,160),bh=clamp(h*(.65+r()*.3),65,160);buildings.push({x:x+r()*Math.max(1,w-bw),y:y+r()*Math.max(1,h-bh),w:bw,h:bh,fill:palette[Math.floor(r()*palette.length)],height:1+Math.floor(r()*4)});}}
for(const s of sites)if(!buildings.some(b=>b.site===s))buildings.push({...s.building,fill:s.color,site:s});
}
buildCity();
const cars=[];const carColors=['#d25165','#45b7aa','#e3b15f','#6680aa','#c2c7ba','#8e5c76','#6eaaa1','#cc7951','#74a4b0','#d3d9cd','#59666b','#d0a6a0'];
function makeCar(x,y,a,color,police=false,parked=false){return{x,y,a,speed:0,color,police,parked,w:police?25:24,h:police?13:12,fuel:rand(34,99),siren:rand(0,6)}}
for(let i=0;i<38;i++){let horizontal=Math.random()<.54,rx=roadX[Math.floor(rand(0,roadX.length))],ry=roadY[Math.floor(rand(0,roadY.length))];if(horizontal){cars.push(makeCar(rand(40,W-50),ry+(Math.random()<.5?-22:22),Math.random()<.5?0:Math.PI,carColors[i%carColors.length],false,false));}else cars.push(makeCar(rx+(Math.random()<.5?-22:22),rand(40,H-50),Math.random()<.5?Math.PI/2:-Math.PI/2,carColors[i%carColors.length],false,false));}
// a few street-side rides ready to borrow
cars.push(makeCar(352,208,0,'#d7ad64',false,true),makeCar(624,454,Math.PI,'#9b6477',false,true),makeCar(923,714,0,'#72a2a3',false,true));
let cops=[],peds=[];for(let i=0;i<26;i++)peds.push({x:rand(50,W-50),y:rand(50,H-50),a:rand(0,6.28),speed:rand(5,14),color:['#dfa77f','#a96d58','#dbb38e','#b87d70'][i%4],shirt:['#f0a467','#83c5b2','#ce6682','#8392c6'][i%4],wait:rand(0,5)});
const keys={};window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='q')switchCrew();if(k==='m')toggleMap();if(k==='f')vehicleAction();if(k==='e')interact();if(k==='escape'){document.querySelector('#mapOverlay').classList.remove('show');}});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('resize',resize);function resize(){dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;canvas.width=cw*dpr;canvas.height=ch*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}resize();
const $=s=>document.querySelector(s);function message(t){let el=$('#toast');el.textContent=t;el.classList.add('show');toastTimer=3.2;}function setMission(title,text,p){$('#missionTitle').textContent=title;$('#missionText').textContent=text;$('#missionProgress').style.width=p+'%';}
function showPhone(text){$('#phoneMessage').textContent=text;$('#phone').classList.add('show');setTimeout(()=>$('#phone').classList.remove('show'),4500);}
function money(n){cash=Math.max(0,cash+n);$('#cash').textContent='$'+cash.toLocaleString();$('#cashChange').textContent=n>=0?'+$'+n.toLocaleString():'-$'+Math.abs(n).toLocaleString();$('#cashChange').style.color=n>=0?'#6be0b8':'#ff8294';}
function switchCrew(){if(player.inCar){message('Step out before changing crew.');return;}active=(active+1)%people.length;people[active].x=player.x;people[active].y=player.y;updateCrew();message(people[active].name+' is up.');}
function updateCrew(){let el=$('#crew');el.className='crew-list';el.innerHTML=people.map((p,i)=>`<div class="crew-card ${i===active?'active':''}" data-i="${i}" style="--avatar:${p.color};--shirt:${p.shirt}"><div class="crew-avatar"></div><b>${p.name.split(' ')[0]}</b><small>${p.role}</small></div>`).join('');el.querySelectorAll('.crew-card').forEach(c=>c.onclick=()=>{active=Number(c.dataset.i);people[active].x=player.x;people[active].y=player.y;updateCrew();});}
updateCrew();
function nearestSite(){let best=null,dd=Infinity;for(const s of sites){let d=Math.hypot(player.x-s.x,player.y-s.y);if(d<dd){best=s;dd=d;}}return dd<75?best:null;}
function nearestCar(){let best=null,dd=Infinity;for(const c of cars){if(c===player.car)continue;let d=Math.hypot(player.x-c.x,player.y-c.y);if(d<dd){best=c;dd=d;}}return dd<45?best:null;}
function interact(){if(!started)return;let s=nearestSite();if(!s){let c=nearestCar();if(c){message('Press F to take the '+(c.police?'cruiser':'vehicle')+'.');return;}message('Nothing to interact with nearby.');return;}
switch(s.type){case'bank':if(missionStep<1){missionStep=1;money(5200);setMission('A clean getaway','Lose the heat and get the crew to Vice Central.',54);setWanted(Math.max(3,stars));message('BANK JOB! $5,200 secured — police are on the way.');spawnPolice(3);showPhone('You actually did it. Cops are rolling. Get clear, then meet me at Vice Central.');}else{message('The bank is closed up tight after the last visit.');}break;
case'gas':if(player.inCar){if(player.fuel>=99){message('Tank is already full.');break;}money(-80);player.fuel=100;message('Tank topped up. $80 charged.');}else{message('Bring a vehicle to the pump to refuel.');}break;
case'train':message('All aboard. Next stop: Port of Vice.');player.x=1770;player.y=1175;player.a=-Math.PI/2;if(player.inCar){player.car.x=player.x;player.car.y=player.y;}if(missionStep===1){missionStep=2;setMission('Loose ends','Explore the port. The crew will be in touch.',100);setTimeout(()=>showPhone('Good work. Lay low at the port. We will figure out the next move.'),700);}break;
case'tower':if(!roof){roof={x:s.building.x,y:s.building.y,w:s.building.w,h:s.building.h};player.x=s.building.x+s.building.w/2;player.y=s.building.y+s.building.h/2;message('Rooftop access. Watch your step.');}else{roof=null;message('You climbed back down safely.');}break;
case'house':message('A sunlit little place, with a view of the water. Not bad.');break;
case'dock':message('The port is alive tonight. Freight trains roll out every few minutes.');break;
case'school':message('Vice City High — closed for the night.');break;
case'gun':message('Ammu-Nation: browse responsibly. Online catalog coming soon.');break;
case'clothes':message('New look, same crew. Outfit refresh: $120.');money(-120);break;
case'grocery':message('Fresh fruit, cold drinks, and a decent cafecito. $18.');money(-18);break;}}
function vehicleAction(){if(!started)return;if(player.inCar){let c=player.car;player.inCar=false;player.car=null;player.x=c.x+Math.sin(c.a)*30;player.y=c.y-Math.cos(c.a)*30;player.speed=0;c.parked=true;$('#vehiclePanel').classList.remove('show');message('You stepped out.');return;}let c=nearestCar();if(!c){message('Get closer to a vehicle.');return;}if(c.police&&stars<2){message('Probably best not to borrow a police cruiser.');return;}player.inCar=true;player.car=c;c.parked=false;player.x=c.x;player.y=c.y;player.a=c.a;player.fuel=c.fuel;$('#vehicleName').textContent=c.police?'VCPD CRUISER':'SENTINEL XS';$('#vehiclePanel').classList.add('show');message(c.police?'You took a VCPD cruiser!':'You got in the '+(c.color==='#d7ad64'?'Tropico':'car')+'.');}
function setWanted(n){stars=clamp(n,0,5);$('#stars').textContent='★'.repeat(stars)+'☆'.repeat(5-stars);$('#wantedCaption').textContent=stars?'POLICE SEARCHING':'KEEP IT CLEAN';$('#wantedCaption').style.color=stars?'#ff8b8b':'';}
function spawnPolice(n){for(let i=0;i<n;i++){let a=player.a+Math.PI+rand(-.8,.8),c=makeCar(clamp(player.x+Math.cos(a)*rand(320,480),30,W-30),clamp(player.y+Math.sin(a)*rand(320,480),30,H-30),a,'#e3e5dd',true,false);c.siren=0;cops.push(c);cars.push(c);}}
function beginDeath(){if(fallTimer>0||$('#deathOverlay').classList.contains('show'))return;fallTimer=1.5;message('FALLING!');}
$('#startBtn').onclick=()=>{mode=document.querySelector('.mode-card.active').dataset.mode;online=mode==='online';$('#modeLabel').textContent=online?'ONLINE FREE ROAM':'STORY MODE';$('#onlineCount').textContent=(online?'2,409':'2,408');$('#overlay').classList.add('hidden');started=true;if(online){setMission('Free roam','Explore Vice City. Your crew, your rules.',14);message('Online session ready · 2,409 players in Vice City.');}else{showPhone('Jason, Lucia, Tommy — welcome to Vice City. Meet me downtown.');setMission('A warm welcome','Get to know the neighborhood. Find the bank downtown.',12);}};
document.querySelectorAll('.mode-card').forEach(b=>b.onclick=()=>{document.querySelectorAll('.mode-card').forEach(c=>c.classList.remove('active'));b.classList.add('active');});
function toggleMap(){if(!started)return;let o=$('#mapOverlay');o.classList.toggle('show');if(o.classList.contains('show'))drawMap(bc,720,490,true);}$('#mapBtn').onclick=toggleMap;$('#closeMap').onclick=toggleMap;$('#respawn').onclick=()=>{$('#deathOverlay').classList.remove('show');fallTimer=0;roof=null;player.x=310;player.y=206;player.inCar=false;player.car=null;money(-500);setWanted(0);cops=[];cars.splice(0,cars.length,...cars.filter(c=>!c.police));$('#vehiclePanel').classList.remove('show');};
// Mobile controls
const touch=document.createElement('div');touch.className='touch-controls';touch.innerHTML='<div class="touch-pad"><button data-k="w">▲</button><div><button data-k="a">◀</button><button data-k="s">▼</button><button data-k="d">▶</button></div></div><div class="touch-actions"><button data-action="e">E<br><small>USE</small></button><button data-action="f">F<br><small>CAR</small></button><button data-action="q">Q<br><small>CREW</small></button></div>';document.querySelector('#game').append(touch);touch.querySelectorAll('[data-k]').forEach(b=>{let k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();keys[k]=true};b.onpointerup=b.onpointercancel=()=>keys[k]=false;});touch.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{let a=b.dataset.action;if(a==='e')interact();if(a==='f')vehicleAction();if(a==='q')switchCrew();});
function collides(x,y,r=8){if(x<12||y<12||x>W-25||y>H-20)return true;if(x>1855)return true;for(const b of buildings){if(x+r>b.x+4&&x-r<b.x+b.w-4&&y+r>b.y+4&&y-r<b.y+b.h-4)return true;}return false;}
function update(dt){time+=dt;if(toastTimer>0&&(toastTimer-=dt)<=0)$('#toast').classList.remove('show');if(!started)return;
if(fallTimer>0){fallTimer-=dt;if(fallTimer<=0){$('#deathOverlay').classList.add('show');setWanted(Math.max(0,stars-1));}return;}
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),moving=dx||dy;
if(player.inCar){let c=player.car;let throttle=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);let steer=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);c.speed=clamp(c.speed+throttle*dt*105,-65,145);c.speed*=Math.pow(.985,dt*60);c.a+=steer*dt*(c.speed>=0?1:-1)*Math.min(2.1,Math.abs(c.speed)/22);let nx=c.x+Math.cos(c.a)*c.speed*dt,ny=c.y+Math.sin(c.a)*c.speed*dt;if(!collides(nx,ny,14)){c.x=nx;c.y=ny;}else{c.speed*=-.23;if(Math.abs(c.speed)>65){setWanted(Math.min(5,stars+1));message('Collision reported. VCPD alerted.');}}player.x=c.x;player.y=c.y;player.a=c.a;player.speed=Math.abs(c.speed)*.62;player.fuel=Math.max(0,player.fuel-Math.abs(c.speed)*dt*.00017);c.fuel=player.fuel;if(player.fuel<=0)c.speed*=.96;$('#speed').textContent=Math.round(player.speed);$('#fuelText').textContent=Math.round(player.fuel)+'%';$('#fuelBar').style.width=player.fuel+'%';
}else if(roof){if(moving){let l=Math.hypot(dx,dy)||1;let nx=player.x+dx/l*112*dt,ny=player.y+dy/l*112*dt;player.a=Math.atan2(dy,dx);if(nx<roof.x+5||nx>roof.x+roof.w-5||ny<roof.y+5||ny>roof.y+roof.h-5){beginDeath();}else{player.x=nx;player.y=ny;}}}
else if(moving){let l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;let sp=(keys.shift?190:125);let nx=player.x+dx*sp*dt,ny=player.y+dy*sp*dt;player.a=Math.atan2(dy,dx);if(!collides(nx,player.y))player.x=nx;if(!collides(player.x,ny))player.y=ny;player.walk+=dt*10;}
// Civilians wander along the sidewalks; their movement stays lightweight.
for(const p of peds){p.wait-=dt;if(p.wait<=0){p.a+=rand(-.4,.4);p.wait=rand(1.5,5);}let nx=p.x+Math.cos(p.a)*p.speed*dt,ny=p.y+Math.sin(p.a)*p.speed*dt;if(!collides(nx,ny,5)){p.x=nx;p.y=ny;}else p.a+=Math.PI*.65;}
for(const c of cars){
  if(c===player.car)continue;
  if(c.police){
   if(stars>0){
    const target=player,d=dist(c,target),aim=Math.atan2(target.y-c.y,target.x-c.x);
    const diff=Math.atan2(Math.sin(aim-c.a),Math.cos(aim-c.a));
    c.a+=clamp(diff,-1.7*dt,1.7*dt);
    c.speed=clamp(c.speed+dt*35,50,stars>2?112:76);
    const nx=c.x+Math.cos(c.a)*c.speed*dt,ny=c.y+Math.sin(c.a)*c.speed*dt;
    if(!collides(nx,ny,14)){c.x=nx;c.y=ny;}else{c.a+=rand(1,2.4);c.speed*=.42;}
    c.siren+=dt;
    if(d<125&&!c.stopped&&!c.onfoot){c.stopped=true;c.exit=1.5;c.speed=0;message('Officers are getting out! Keep moving.');}
    if(c.stopped){c.exit-=dt;if(c.exit<=0){c.onfoot=true;let a=Math.atan2(player.y-c.y,player.x-c.x);c.x+=Math.cos(a)*25;c.y+=Math.sin(a)*25;c.stopped=false;}}
    if(c.onfoot){let a=Math.atan2(player.y-c.y,player.x-c.x);c.x+=Math.cos(a)*45*dt;c.y+=Math.sin(a)*45*dt;if(d<27&&!player.inCar){money(-Math.min(cash,250));setWanted(Math.max(1,stars-1));c.x=player.x-90;c.y=player.y-70;c.onfoot=false;message('Police caught up. You paid a $250 fine.');}}
   }
  }else{c.x+=Math.cos(c.a)*c.speed*dt;c.y+=Math.sin(c.a)*c.speed*dt;if(c.x<-60)c.x=W+30;if(c.x>W+60)c.x=-30;if(c.y<-60)c.y=H+30;if(c.y>H+60)c.y=-30;}
 }
if(stars>0){if(!update.wantedTimer)update.wantedTimer=0;update.wantedTimer+=dt;if(update.wantedTimer>28&&(!player.inCar||player.speed>60)){update.wantedTimer=0;setWanted(stars-1);if(stars===0){cops.forEach(c=>{c.speed=0;c.x=-500;c.y=-500;});message('You lost the cops. Lay low.');}}}else update.wantedTimer=0;
if(missionStep===0&&Math.hypot(player.x-sites[0].x,player.y-sites[0].y)<260){$('#missionText').textContent='The Ocean Drive bank is just ahead. Get close to scope the place.';$('#missionProgress').style.width='35%';}
if(online&&Math.random()<dt*.015)$('#onlineCount').textContent=(2408+Math.floor(rand(-15,25))).toLocaleString();
const target=nearestSite();if(target){$('#locationName').textContent=target.name;$('#locationSub').textContent=target.sub;}else{$('#locationName').textContent=player.x>1550?'PORT DISTRICT':player.y>930?'LITTLE HAVANA':player.x>1000?'DOWNTOWN':'OCEAN DRIVE';$('#locationSub').textContent='Vice City · Miami, FL';}
const near=player.inCar?nearestSite():nearestSite()||nearestCar();let prompt=$('#prompt');if(near&&!player.inCar){prompt.classList.add('show');let vehicle=!near.action;prompt.querySelector('.key').textContent=vehicle?'F':'E';$('#promptText').textContent=near.action||'Enter vehicle';}else if(player.inCar&&target&&target.type==='gas'){prompt.classList.add('show');prompt.querySelector('.key').textContent='E';$('#promptText').textContent='Refuel · $80';}else prompt.classList.remove('show');
cam.x=clamp(player.x-cw/2,0,W-cw);cam.y=clamp(player.y-ch/2,0,H-ch);}
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function drawWorld(){ctx.clearRect(0,0,cw,ch);ctx.save();ctx.translate(-cam.x,-cam.y);let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2c4844');g.addColorStop(.52,'#304743');g.addColorStop(1,'#243b3d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
// Coastal water and animated harbor glints
ctx.fillStyle='#13515a';ctx.fillRect(1900,0,260,H);ctx.fillStyle='#0a3b48';ctx.fillRect(1870,0,30,H);for(let i=0;i<36;i++){let y=((i*53+time*28)%H),x=1900+((i*71)%225);ctx.strokeStyle=`rgba(109,224,205,${.12+Math.sin(time*1.6+i)*.06})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18+Math.sin(time+i)*9,y);ctx.stroke();}
// Street grid
ctx.fillStyle='#303c40';for(const x of roadX)ctx.fillRect(x-ROAD/2,0,ROAD,H);for(const y of roadY)ctx.fillRect(0,y-ROAD/2,W,ROAD);
ctx.fillStyle='#414c4c';for(const x of roadX){ctx.fillRect(x-ROAD/2-9,0,8,H);ctx.fillRect(x+ROAD/2+1,0,8,H);}for(const y of roadY){ctx.fillRect(0,y-ROAD/2-9,W,8);ctx.fillRect(0,y+ROAD/2+1,W,8);}
// Lane dashes and crosswalks
ctx.strokeStyle='#c8c0a04a';ctx.lineWidth=2;ctx.setLineDash([17,17]);for(const x of roadX){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(const y of roadY){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}ctx.setLineDash([]);
for(const x of roadX)for(const y of roadY){ctx.fillStyle='#d3d4c433';for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++){ctx.fillRect(x+j*7-ROAD/2-17,y+k*7-ROAD/2-17,3,14);ctx.fillRect(x+j*7-ROAD/2-17,y+k*7+ROAD/2+3,3,14);}}
// sidewalk trees / palms
for(let x=90;x<W-130;x+=155)for(let y=100;y<H-80;y+=145){if(Math.abs(roadX.reduce((a,b)=>Math.abs(x-b)<Math.abs(x-a)?b:a,roadX[0])-x)<54||Math.abs(roadY.reduce((a,b)=>Math.abs(y-b)<Math.abs(y-a)?b:a,roadY[0])-y)<50)continue;if(x>1840)continue;drawPalm(x,y);}
// buildings
for(const b of buildings){if(b.x+b.w<cam.x-40||b.x>cam.x+cw+40||b.y+b.h<cam.y-40||b.y>cam.y+ch+40)continue;let isRoof=roof&&roof.x===b.x&&roof.y===b.y;ctx.fillStyle='#111f24';ctx.fillRect(b.x+7,b.y+11,b.w,b.h);ctx.fillStyle=isRoof?'#8a6e6a':b.fill;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#ffffff0b';ctx.fillRect(b.x+4,b.y+4,b.w-8,5);ctx.fillStyle='#1b2b30';ctx.fillRect(b.x+7,b.y+b.h-14,b.w-14,10);
if(b.site){ctx.fillStyle=b.site.color;ctx.globalAlpha=.72;ctx.fillRect(b.x+5,b.y+5,b.w-10,b.h-16);ctx.globalAlpha=1;ctx.fillStyle='#192e34';for(let wx=b.x+12;wx<b.x+b.w-12;wx+=24){ctx.fillRect(wx,b.y+15,12,17);ctx.fillStyle='#f9cf8a55';ctx.fillRect(wx+2,b.y+17,8,13);ctx.fillStyle='#192e34';}ctx.fillStyle='#f3e7cb';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText(b.site.label,b.x+b.w/2,b.y+b.h-21);ctx.fillStyle='#f3cc79';ctx.font='16px sans-serif';ctx.fillText(b.site.icon,b.x+b.w/2,b.y+b.h/2+2);}else{ctx.fillStyle='#f4d28a22';for(let wx=b.x+11;wx<b.x+b.w-8;wx+=18)for(let wy=b.y+15;wy<b.y+b.h-18;wy+=20)if(Math.sin(wx*3+wy*7)>-.35)ctx.fillRect(wx,wy,7,9);ctx.fillStyle='#0000001c';ctx.fillRect(b.x+b.w*.58,b.y+8,Math.max(3,b.w*.37),b.h-18);}
}
// site markers
for(const s of sites){let pulse=1+Math.sin(time*3+s.x)*.15;ctx.globalAlpha=.25;ctx.fillStyle='#6be8d5';ctx.beginPath();ctx.arc(s.x,s.y,15*pulse,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#74f0d7';ctx.beginPath();ctx.arc(s.x,s.y,3,0,Math.PI*2);ctx.fill();}
for(const p of peds)drawPerson(p.x,p.y,p.a,p.color,p.shirt,false);
for(const c of cars)if(c.x>-200)drawCar(c);
// online ghost players
if(online){for(let i=0;i<3;i++){let x=860+Math.sin(time*.3+i*2)*90,y=490+Math.cos(time*.4+i)*65;ctx.globalAlpha=.45;drawPerson(x,y,i, '#a78ee0','#66d5ca',true);ctx.globalAlpha=1;}}
drawPerson(player.x,player.y,player.a,people[active].color,people[active].shirt,true);
if(roof){ctx.strokeStyle='#f5818e';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.strokeRect(roof.x,roof.y,roof.w,roof.h);ctx.setLineDash([]);}
// decorative dock piers
ctx.fillStyle='#775f47';for(let i=0;i<4;i++){ctx.fillRect(1840,1110+i*88,110,14);ctx.fillStyle='#ad8860';for(let j=0;j<4;j++)ctx.fillRect(1852+j*26,1106+i*88,6,23);ctx.fillStyle='#775f47';}
ctx.restore();}
function drawPalm(x,y){ctx.fillStyle='#132e2e77';ctx.beginPath();ctx.ellipse(x+4,y+9,13,7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#78694e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y+5);ctx.quadraticCurveTo(x-3,y-9,x+2,y-18);ctx.stroke();ctx.fillStyle='#357b63';for(let i=0;i<6;i++){let a=i*Math.PI/3;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*13,y-18+Math.sin(a)*7,14,4,a,0,Math.PI*2);ctx.fill();}}
function drawPerson(x,y,a,skin,shirt,hero){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#09141690';ctx.beginPath();ctx.ellipse(-1,5,hero?8:6,hero?4:3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=shirt;ctx.beginPath();ctx.ellipse(0,0,hero?6:4,hero?9:6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=skin;ctx.beginPath();ctx.arc(5,0,hero?4:3,0,Math.PI*2);ctx.fill();if(hero){ctx.fillStyle='#f8e9ba';ctx.fillRect(-2,-3,3,2);}ctx.restore();}
function drawCar(c){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);let w=c.w,h=c.h;ctx.fillStyle='#0713169c';ctx.beginPath();ctx.ellipse(-1,3,w*.66,h*.72,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#101719';ctx.fillRect(-w*.37,-h*.67,w*.22,h*.3);ctx.fillRect(w*.16,-h*.67,w*.22,h*.3);ctx.fillRect(-w*.37,h*.37,w*.22,h*.3);ctx.fillRect(w*.16,h*.37,w*.22,h*.3);ctx.fillStyle=c.police?'#eceee9':c.color;roundRect(ctx,-w/2,-h/2,w,h,4);ctx.fill();ctx.fillStyle=c.police?'#222b35':'#223a43';roundRect(ctx,-w*.22,-h*.38,w*.44,h*.76,3);ctx.fill();ctx.fillStyle='#fff5bd';ctx.fillRect(w*.39,-h*.35,3,3);ctx.fillRect(w*.39,h*.16,3,3);ctx.fillStyle='#ed5362';ctx.fillRect(-w*.5,-h*.35,2,3);ctx.fillRect(-w*.5,h*.16,2,3);if(c.police){ctx.fillStyle=(Math.floor(c.siren*5)%2)?'#438eff':'#ff5169';ctx.fillRect(-4,-h*.47,8,3);}ctx.restore();}
function drawMap(c,w,h,large=false){c.clearRect(0,0,w,h);c.fillStyle='#234442';c.fillRect(0,0,w,h);let sx=w/W,sy=h/H;c.save();c.scale(sx,sy);c.fillStyle='#12515a';c.fillRect(1900,0,260,H);c.fillStyle='#303c40';for(const x of roadX)c.fillRect(x-ROAD/2,0,ROAD,H);for(const y of roadY)c.fillRect(0,y-ROAD/2,W,ROAD);for(const b of buildings){c.fillStyle=b.site?'#b39c74':'#526562';c.fillRect(b.x,b.y,b.w,b.h);}for(const s of sites){c.fillStyle=s.type==='bank'?'#ff6487':s.type==='train'?'#e7cc77':'#71e6d3';c.fillRect(s.x-8,s.y-8,16,16);}c.fillStyle='#5cf2d5';c.beginPath();c.arc(player.x,player.y,large?12:19,0,Math.PI*2);c.fill();c.strokeStyle='#e7fff5';c.lineWidth=large?3:4;c.beginPath();c.moveTo(player.x,player.y);c.lineTo(player.x+Math.cos(player.a)*28,player.y+Math.sin(player.a)*28);c.stroke();if(stars){c.fillStyle='#ff5a78';for(const cop of cops)if(cop.x>0){c.beginPath();c.arc(cop.x,cop.y,large?9:14,0,7);c.fill();}}c.restore();if(!large){let vw=w*cw/W,vh=h*ch/H;c.strokeStyle='#d5fff080';c.lineWidth=1;c.strokeRect((cam.x/W)*w,(cam.y/H)*h,vw,vh);}}
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;update(dt);drawWorld();drawMap(mc,mini.width,mini.height);requestAnimationFrame(frame);}requestAnimationFrame(frame);
})();
