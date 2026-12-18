(()=>{
'use strict';
/* ===== Données du plan (pixels de l'image du plan, 1242×888 ; 80 px = 1 m) ===== */
const S=80,W=1242,H=888,WH=2.6,RAD=.22,EYE=1.6,TAU=Math.PI*2;
const WALLS=[[175,16,490,45],[175,16,200,135],[175,250,200,300],[195,282,497,298],[175,300,200,318],[175,415,205,458],[178,415,200,572],
[28,552,200,572],[195,565,492,578],[480,283,492,495],[480,568,492,715],[480,815,492,860],[462,16,492,98],
[576,90,590,318],[578,395,590,446],[578,508,590,528],[578,596,590,655],[492,65,610,96],[738,65,768,98],[768,65,856,96],
[828,65,856,410],[740,380,856,410],[740,380,766,480],[578,428,766,446],[578,510,745,526],[782,520,796,655],[578,640,796,655],
[28,552,52,650],[28,780,52,860],[28,848,765,870],[960,495,1085,520],[1080,437,1106,765],[740,745,1085,765],
[1105,430,1242,455],[855,185,1242,200],[1226,198,1236,432]];
const WINDOWS=[[610,66,725,92],[175,135,200,250],[175,318,200,415],[28,650,52,780],[880,495,960,520],[745,480,782,520]];
// Portes : ouverture r, charnière h, direction fermée c, direction ouverte o
const DOORDEFS=[
 {r:[497,283,577,298],h:[497,290.5],c:[1,0],o:[0,1]},
 {r:[480,495,492,568],h:[486,495],c:[0,1],o:[-1,0]},
 {r:[480,715,492,815],h:[486,715],c:[0,1],o:[-1,0]},
 {r:[576,318,590,395],h:[583,318],c:[0,1],o:[1,0]},
 {r:[578,446,590,508],h:[584,446],c:[0,1],o:[1,0]},
 {r:[578,528,590,596],h:[584,528],c:[0,1],o:[1,0]}];
const ROOMS=[
 {n:'Hall',r:[492,655,745,848],p:[620,780,0]},
 {n:'Séjour',r:[52,578,480,848],p:[265,710,-1]},
 {n:'Couloir',r:[492,298,577,655],p:[535,560,0]},
 {n:'Chambre 03',r:[200,298,480,565],p:[330,430,-1]},
 {n:'Chambre 02',r:[200,45,576,283],p:[390,165,-1]},
 {n:'Chambre 01',r:[590,96,828,430],p:[710,250,0]},
 {n:'WC',r:[590,446,745,510],p:[665,478,0]},
 {n:'SDB',r:[590,528,782,640],p:[690,590,0]},
 {n:'Cuisine',r:[796,520,1080,745],p:[940,650,1]},
 {n:'Cour',r:[857,200,1226,430],p:[1050,320,0]}];
// Visite guidée : [x, y, pause en secondes]
const TOUR=[[620,790,2],[530,740],[486,765],[420,765],[270,710,3],[420,765],[486,765],[540,740],[535,600],[535,531],[486,531],[400,470],[340,430,3],
 [486,531],[535,531],[535,420],[535,330],[537,290],[537,230],[400,170,3],[537,230],[537,290],[535,330],[535,356],[583,356],[650,330],[710,250,3],
 [650,330],[583,356],[535,356],[535,478],[584,478],[640,478,2],[584,478],[535,478],[535,562],[584,562],[690,585,2],[584,562],[535,562],[535,660],
 [580,720],[700,720],[800,700],[940,650,3],[800,700],[700,740],[620,790,1]];

const $=i=>document.getElementById(i), mx=x=>x/S;
const lerp=(a,b,t)=>a+(b-a)*t, angd=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};

/* ===== Scène ===== */
const renderer=new THREE.WebGLRenderer({canvas:$('scene'),antialias:true});
renderer.toneMapping=THREE.LinearToneMapping;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(70,1,.05,120); cam.rotation.order='YXZ';
const hemi=new THREE.HemisphereLight(0xffffff,0x8a8576,.9), sun=new THREE.DirectionalLight(0xffffff,.45);
sun.position.set(6,10,4); scene.add(hemi,sun);
const lamps=ROOMS.map(r=>{const l=new THREE.PointLight(0xffd9a0,0,8);l.position.set(mx((r.r[0]+r.r[2])/2),2.35,mx((r.r[1]+r.r[3])/2));scene.add(l);return l;});

const wallMat=new THREE.MeshLambertMaterial({color:0xf2efe8});
const glassMat=new THREE.MeshLambertMaterial({color:0x9ed3e6,transparent:true,opacity:.35});
const doorMat=new THREE.MeshLambertMaterial({color:0xb99468});
const solids=[];
function box(r,y0,y1,mat,solid){
  const m=new THREE.Mesh(new THREE.BoxGeometry((r[2]-r[0])/S,y1-y0,(r[3]-r[1])/S),mat);
  m.position.set(mx((r[0]+r[2])/2),(y0+y1)/2,mx((r[1]+r[3])/2)); scene.add(m);
  if(solid) solids.push({x0:mx(r[0]),x1:mx(r[2]),z0:mx(r[1]),z1:mx(r[3])});
}
WALLS.forEach(r=>box(r,0,WH,wallMat,true));
WINDOWS.forEach(r=>{box(r,0,.9,wallMat,true);box(r,2.1,WH,wallMat,false);box(r,.9,2.1,glassMat,true);});
DOORDEFS.forEach(d=>box(d.r,2.1,WH,wallMat,false));

const doors=DOORDEFS.map(d=>{
  const along=d.c[0]?1:0, L=((along?d.r[2]-d.r[0]:d.r[3]-d.r[1]))/S;
  const g=new THREE.Group(); g.position.set(mx(d.h[0]),0,mx(d.h[1]));
  const m=new THREE.Mesh(new THREE.BoxGeometry(L,2.1,.05),doorMat); m.position.set(L/2,1.05,0); g.add(m); scene.add(g);
  const a0=Math.atan2(-d.c[1],d.c[0]), diff=angd(Math.atan2(-d.o[1],d.o[0])-a0);
  return {g,a0,diff,t:1,target:1,box:{x0:mx(d.r[0]),x1:mx(d.r[2]),z0:mx(d.r[1]),z1:mx(d.r[3])},
          cx:mx((d.r[0]+d.r[2])/2),cz:mx((d.r[1]+d.r[3])/2)};
});

const floorMat=new THREE.MeshLambertMaterial({color:0xdcd8cc});
const planImg=new Image(); let planReady=false;
planImg.onload=()=>{const t=new THREE.Texture(planImg);t.anisotropy=8;t.needsUpdate=true;floorMat.map=t;floorMat.color.set(0xffffff);floorMat.needsUpdate=true;planReady=true;$('loadMsg').hidden=true;$('bEnter').hidden=false;};
planImg.src=window.PLAN_DATA_URI; $('planImg').src=window.PLAN_DATA_URI;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(W/S,H/S),floorMat);
floor.rotation.x=-Math.PI/2; floor.position.set(W/S/2,0,H/S/2); scene.add(floor);

/* ===== État ===== */
const P={x:7.75,z:9.5,yaw:0,pitch:0};
const st={mode:'loading',tod:0,todTarget:0,quality:1,adapt:true,steady:false,wide:false,ev:0,joy:{x:0,y:0},keys:{},locked:false,paused:false};
const blocked=(x,z)=>x<.2||z<.2||x>W/S-.2||z>H/S-.2||solids.some(b=>x>b.x0-RAD&&x<b.x1+RAD&&z>b.z0-RAD&&z<b.z1+RAD)
  ||doors.some(d=>d.t<.6&&x>d.box.x0-RAD&&x<d.box.x1+RAD&&z>d.box.z0-RAD&&z<d.box.z1+RAD);
window.__dbg={blocked,TOUR,S,doors};

/* ===== Entrées ===== */
const cv=$('scene'), coarse=matchMedia('(pointer:coarse)').matches;
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'&&e.code!=='Enter')return;
  st.keys[e.code]=true;
  if(e.code==='Enter'){ if(st.mode==='ready'){if(planReady)enter();} else toggleDoor(); e.preventDefault(); }
  else if(e.code==='Space'){ toggleTod(); e.preventDefault(); }
  else if(e.code==='KeyH'){ document.body.classList.toggle('nohud'); }
});
addEventListener('keyup',e=>st.keys[e.code]=false);
let drag=null;
cv.addEventListener('click',()=>{ if(!coarse&&st.mode==='walk'&&cv.requestPointerLock)cv.requestPointerLock(); $('hint').style.opacity=0; });
document.addEventListener('pointerlockchange',()=>st.locked=document.pointerLockElement===cv);
document.addEventListener('mousemove',e=>{ if(st.locked&&st.mode==='walk'){P.yaw-=e.movementX*.0022;P.pitch=Math.max(-1.3,Math.min(1.3,P.pitch-e.movementY*.0022));} });
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{ if(!drag||st.locked||st.mode!=='walk')return;
  P.yaw-=(e.clientX-drag.x)*.005;P.pitch=Math.max(-1.3,Math.min(1.3,P.pitch-(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY; });
cv.addEventListener('pointerup',()=>drag=null);
const joyEl=$('joy'),knob=$('knob');let jid=null;
function joyMove(e){const b=joyEl.getBoundingClientRect();let dx=(e.clientX-(b.left+55))/45,dy=(e.clientY-(b.top+55))/45;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}st.joy={x:dx,y:dy};knob.style.left=35+dx*35+'px';knob.style.top=35+dy*35+'px';}
joyEl.addEventListener('pointerdown',e=>{jid=e.pointerId;joyEl.setPointerCapture(jid);joyMove(e);});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===jid)joyMove(e);});
const joyEnd=()=>{jid=null;st.joy={x:0,y:0};knob.style.left=knob.style.top='35px';};
joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);

/* ===== Portes, jour/nuit ===== */
function nearestDoor(){let b=null,bd=1.7;doors.forEach(d=>{const k=Math.hypot(P.x-d.cx,P.z-d.cz);if(k<bd){bd=k;b=d;}});return b;}
function toggleDoor(){
  if(st.mode!=='walk')return; const d=nearestDoor(); if(!d)return;
  if(d.target===1){ const b=d.box; if(P.x>b.x0-RAD-.15&&P.x<b.x1+RAD+.15&&P.z>b.z0-RAD-.15&&P.z<b.z1+RAD+.15)return; d.target=0; } else d.target=1;
}
function toggleTod(){ setTod(st.todTarget?0:1); }
function setTod(v){ st.todTarget=v; document.querySelectorAll('#tod button').forEach(b=>b.classList.toggle('on',+b.dataset.t===v)); $('bSun').textContent=v?'☾':'☀'; }
document.querySelectorAll('#tod button').forEach(b=>b.onclick=()=>setTod(+b.dataset.t));
$('bSun').onclick=toggleTod; $('bDoor').onclick=toggleDoor;
const cDay=new THREE.Color(0xaecfe6),cNight=new THREE.Color(0x0b1020),hDay=new THREE.Color(0xffffff),hNight=new THREE.Color(0x3a4a78);
function applyTod(dt){
  st.tod+=(st.todTarget-st.tod)*Math.min(1,dt*2.5); const k=st.tod;
  scene.background=cDay.clone().lerp(cNight,k); hemi.color.copy(hDay).lerp(hNight,k);
  hemi.intensity=lerp(.9,.16,k); sun.intensity=lerp(.45,.04,k); lamps.forEach(l=>l.intensity=k*1.25); glassMat.opacity=lerp(.35,.16,k);
}

/* ===== Interface ===== */
const rn=$('roomName'), marker=$('marker'), roomList=$('roomList');
function roomAt(){const px=P.x*S,pz=P.z*S;return ROOMS.find(r=>px>=r.r[0]&&px<=r.r[2]&&pz>=r.r[1]&&pz<=r.r[3]);}
function goRoom(r){ if(st.mode==='tour')endTour(); st.mode='walk'; P.x=mx(r.p[0]);P.z=mx(r.p[1]);P.yaw=r.p[2]*Math.PI/2;P.pitch=0; }
ROOMS.forEach(r=>{const b=document.createElement('button');b.textContent=r.n;b.dataset.n=r.n;b.onclick=()=>goRoom(r);roomList.appendChild(b);});
$('planBox').addEventListener('pointerdown',e=>{const b=$('planBox').getBoundingClientRect();const x=(e.clientX-b.left)/b.width*W/S,z=(e.clientY-b.top)/b.height*H/S;
  if(st.mode!=='walk'&&st.mode!=='tour')return; if(!blocked(x,z)){if(st.mode==='tour')endTour();st.mode='walk';P.x=x;P.z=z;}});
const panel=id=>{const p=$(id),was=p.hidden;['planPanel','infoPanel'].forEach(i=>$(i).hidden=true);p.hidden=!was;if(document.pointerLockElement)document.exitPointerLock();};
$('bPlan').onclick=()=>panel('planPanel'); $('bInfo').onclick=()=>panel('infoPanel');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).hidden=true);
document.querySelectorAll('#quality button').forEach(b=>b.onclick=()=>{st.quality=+b.dataset.q;document.querySelectorAll('#quality button').forEach(x=>x.classList.toggle('on',x===b));resize();});
$('ev').oninput=e=>{st.ev=+e.target.value;$('evOut').textContent=st.ev.toFixed(1).replace('.',',')+' EV';renderer.toneMappingExposure=Math.pow(2,st.ev);};
$('oWide').onchange=e=>{st.wide=e.target.checked;cam.fov=st.wide?90:70;cam.updateProjectionMatrix();};
$('oSteady').onchange=e=>st.steady=e.target.checked;
$('oAdapt').onchange=e=>st.adapt=e.target.checked;
$('oFps').onchange=e=>$('fps').hidden=!e.target.checked;
$('bHide').onclick=()=>document.body.classList.toggle('nohud');
$('bFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();};
$('bReplay').onclick=()=>{$('infoPanel').hidden=true;startEntrance();};
$('bTour').onclick=()=>{$('infoPanel').hidden=true;startTour();};
$('bPause').onclick=()=>{st.paused=!st.paused;$('bPause').textContent=st.paused?'Reprendre':'Pause';};
$('bEnd').onclick=()=>endTour();

/* ===== Entrée et visite guidée ===== */
let ent=null, tr=null;
function startEntrance(){ endTour(true); ent={t:0}; st.mode='entrance'; }
function startTour(){ st.mode='tour'; st.paused=false; $('bPause').textContent='Pause'; $('bPause').hidden=$('bEnd').hidden=false;
  tr={i:0,pos:0,pause:TOUR[0][2]||0}; P.x=mx(TOUR[0][0]);P.z=mx(TOUR[0][1]);P.pitch=0; }
function endTour(silent){ if(st.mode==='tour'||silent){ $('bPause').hidden=$('bEnd').hidden=true; tr=null; if(st.mode==='tour')st.mode='walk'; } }
function enter(){ $('loader').classList.add('gone'); startEntrance(); }
$('bEnter').onclick=enter;
function stepEntrance(dt){
  ent.t+=dt/2.6; const k=Math.min(1,ent.t), e=k*k*(3-2*k);
  P.x=lerp(790/S,640/S,e);P.z=lerp(805/S,785/S,e);P.yaw+=angd(Math.PI/2-P.yaw)*Math.min(1,dt*3);P.pitch*=.95;
  if(k>=1){ent=null;st.mode='walk';}
}
function stepTour(dt){
  if(st.paused)return;
  const a=TOUR[tr.i],b=TOUR[tr.i+1];
  if(!b){endTour();return;}
  if(tr.pause>0){tr.pause-=dt;P.yaw+=.6*dt;return;}
  const ax=mx(a[0]),az=mx(a[1]),bx=mx(b[0]),bz=mx(b[1]),len=Math.hypot(bx-ax,bz-az)||1;
  tr.pos+=1.5*dt/len; const k=Math.min(1,tr.pos);
  P.x=lerp(ax,bx,k);P.z=lerp(az,bz,k);
  P.yaw+=angd(Math.atan2(-(bx-ax),-(bz-az))-P.yaw)*Math.min(1,dt*3);P.pitch*=.95;
  if(k>=1){tr.i++;tr.pos=0;tr.pause=b[2]||0;}
}

/* ===== Boucle ===== */
function resize(moving){
  const pr=Math.min(devicePixelRatio,2)*st.quality*(moving&&st.adapt?.75:1);
  if(Math.abs(pr-(resize.pr||0))<.01&&!resize.force)return; resize.pr=pr;
  renderer.setPixelRatio(pr);renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
}
addEventListener('resize',()=>{resize.pr=0;resize();});
let last=performance.now(),bob=0,fN=0,fT=0;
function frame(t){
  const dt=Math.min(.05,(t-last)/1000); last=t; let moving=false;
  if(st.mode==='walk'){
    const K=st.keys, f=(K.KeyW?1:0)-(K.KeyS?1:0)-st.joy.y, s=(K.KeyD?1:0)-(K.KeyA?1:0)+st.joy.x;
    P.yaw+=((K.ArrowLeft?1:0)-(K.ArrowRight?1:0))*1.8*dt; P.pitch=Math.max(-1.3,Math.min(1.3,P.pitch+((K.ArrowUp?1:0)-(K.ArrowDown?1:0))*1.2*dt));
    const sp=(K.ShiftLeft?3.2:2)*dt, dx=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)*sp, dz=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)*sp;
    if(dx||dz){moving=true; if(!blocked(P.x+dx,P.z))P.x+=dx; if(!blocked(P.x,P.z+dz))P.z+=dz;}
  } else if(st.mode==='entrance'){stepEntrance(dt);moving=true;} else if(st.mode==='tour'){stepTour(dt);moving=!st.paused;}
  if(moving&&!st.steady)bob+=dt*8;
  doors.forEach(d=>{d.t+=Math.sign(d.target-d.t)*Math.min(Math.abs(d.target-d.t),dt*2.2);d.g.rotation.y=d.a0+d.diff*d.t;});
  applyTod(dt);
  if(st.mode!=='loading'||planReady){
    cam.position.set(P.x,EYE+(moving&&!st.steady?Math.sin(bob)*.025:0),P.z); cam.rotation.set(P.pitch,P.yaw,0);
  } else {cam.position.set(7.75,EYE,9.5);}
  const r=roomAt(), nm=r?r.n:''; if(rn.textContent!==nm){rn.textContent=nm;document.querySelectorAll('#roomList button').forEach(b=>b.classList.toggle('on',b.dataset.n===nm));}
  marker.style.left=(P.x*S/W*100)+'%';marker.style.top=(P.z*S/H*100)+'%';marker.style.setProperty('--rot',(-P.yaw)+'rad');
  const nd=st.mode==='walk'?nearestDoor():null; $('bDoor').hidden=!nd; if(nd)$('bDoor').firstChild.textContent=nd.target?'Fermer la porte ':'Ouvrir la porte ';
  resize(moving); renderer.render(scene,cam);
  fN++;fT+=dt; if(fT>=.5){$('fps').textContent=Math.round(fN/fT)+' i/s';fN=0;fT=0;}
  requestAnimationFrame(frame);
}
resize.force=true;resize();resize.force=false;
st.mode='ready'; $('loadMsg').hidden=false;
requestAnimationFrame(frame);
})();
