import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';

// Modèle de présentation reconstitué depuis le plan photographié.
// L'échelle est approchée à partir de la cote horizontale 6,30 m.
const SCALE=1/62.2, H=2.8, T=.15, ORIGIN=[75,557];
const cv=(x,y)=>new THREE.Vector2((x-ORIGIN[0])*SCALE,(y-ORIGIN[1])*SCALE);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x182633);scene.fog=new THREE.Fog(0x182633,18,38);
const camera=new THREE.PerspectiveCamera(48,1,.1,100);camera.position.set(8.7,8.4,10.7);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;document.querySelector('#viewport').appendChild(renderer.domElement);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(4.5,0,4.7);orbit.enableDamping=true;orbit.maxPolarAngle=Math.PI*.49;orbit.minDistance=3;orbit.maxDistance=23;
const walk=new PointerLockControls(camera,renderer.domElement);scene.add(new THREE.HemisphereLight(0xf1f4ff,0x76624e,1.65));
const sun=new THREE.DirectionalLight(0xffe5c8,2.25);sun.position.set(-6,11,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;scene.add(sun);
const root=new THREE.Group();scene.add(root);
function mat(c,r=.75,m=0){return new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})}
const wallMat=mat(0xe9e5dc), innerMat=mat(0xf1eee7), trimMat=mat(0xddd5c8), wood=mat(0x88684b), oak=mat(0xb18b61), black=mat(0x242d34), metal=mat(0x606d75,.35,.65), glass=new THREE.MeshPhysicalMaterial({color:0x8db8c2,roughness:.12,metalness:.1,transparent:true,opacity:.48});
function box(g,x,y,z,sx,sy,sz,m){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function wall(a,b,h=H,t=T,m=wallMat){const A=cv(...a),B=cv(...b),dx=B.x-A.x,dz=B.y-A.y,l=Math.hypot(dx,dz);const o=box(root,(A.x+B.x)/2,h/2,(A.y+B.y)/2,l,h,t,m);o.rotation.y=-Math.atan2(dz,dx);return o}
function floorPoly(points,material){const pts=points.map(q=>cv(...q));const s=new THREE.Shape();s.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(v=>s.lineTo(v.x,v.y));s.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(s),material);m.rotation.x=-Math.PI/2;m.position.y=.005;m.receiveShadow=true;root.add(m);return m}
function floorMat(color,rough=.85){return mat(color,rough)}
// Textures procédurales discrètes : terrazzo accueil, carrelage labo et bois bureau.
function tileTexture(base, grout, size=512){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,size,size);x.strokeStyle=grout;x.lineWidth=3;for(let k=0;k<=size;k+=64){x.beginPath();x.moveTo(k,0);x.lineTo(k,size);x.stroke();x.beginPath();x.moveTo(0,k);x.lineTo(size,k);x.stroke()}for(let i=0;i<1200;i++){x.fillStyle=`rgba(100,90,80,${Math.random()*.08})`;x.fillRect(Math.random()*size,Math.random()*size,2,2)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t}
const tile=new THREE.MeshStandardMaterial({map:tileTexture('#d9d5cc','#bdb8ae'),roughness:.88});
const porcelain=new THREE.MeshStandardMaterial({map:tileTexture('#e5e4df','#c8c9c7'),roughness:.65});
const woodFloor=new THREE.MeshStandardMaterial({map:tileTexture('#a88765','#8c6d4f'),roughness:.8});
const outline=[[75,557],[467,557],[467,754],[635,754],[635,1165],[75,1165]];
floorPoly(outline,porcelain);
// Accent zones floors
floorPoly([[75,557],[467,557],[467,754],[343,754],[343,700],[123,700],[123,609],[75,609]],tile);
floorPoly([[75,770],[260,770],[260,965],[75,965]],porcelain);
floorPoly([[75,965],[467,965],[467,1165],[75,1165]],tile);
floorPoly([[467,875],[635,875],[635,1165],[467,1165]],woodFloor);
floorPoly([[467,754],[635,754],[635,875],[467,875]],porcelain);
// External walls and inner partitions: gaps approximate door openings; lintels omitted for readability.
wall([75,557],[467,557]);wall([467,557],[467,754]);wall([467,754],[635,754]);wall([635,754],[635,1165]);wall([635,1165],[75,1165]);wall([75,1165],[75,557]);
wall([75,770],[260,770]);wall([260,770],[260,812]);wall([75,852],[196,852]);wall([196,852],[196,965]);wall([75,965],[196,965]);
wall([123,609],[343,609]);wall([343,609],[343,699]);wall([343,699],[343,762]);wall([343,762],[465,762]);
wall([467,754],[548,754]);wall([548,754],[548,875]);wall([548,875],[625,875]);
wall([467,875],[485,875]);wall([485,875],[485,930]);wall([485,1030],[485,1160]);wall([485,1030],[592,1030]);wall([592,1030],[592,1155]);
// Wall thickness accents / baseboards
// Door leaf objects, simple hinges and dark frames.
function door(x,z,w,angle=0){const d=box(root,x,1.03,z,w,.045,.055,oak);d.rotation.y=angle;box(root,x-w/2,1.03,z,.045,2.06,.07,metal)}
door(3.05,3.45,.78,0);door(1.9,4.75,.72,Math.PI/2);door(1.95,6.55,.72,Math.PI/2);door(7.1,5.15,.82,Math.PI/2);door(8.35,5.0,.72,0);
// Windows on the south and east-facing walls, framed and glazed.
function windowWall(x,z,w,h=1.15){box(root,x,1.42,z,w,h,.045,glass);box(root,x,.82,z,w,.055,.09,metal);box(root,x,2.02,z,w,.055,.09,metal);box(root,x-w/2,.1+1.42,z,.04,h,.08,metal);box(root,x+w/2,1.42,z,.04,h,.08,metal)}
windowWall(2.0,9.76,1.2);windowWall(7.85,9.76,1.15);
box(root,8.98,1.35,4.9,.04,1.15,1.05,glass);
// Ceiling with transparency, toggle C. A ceiling shell helps present a finished room.
const ceilingShape=new THREE.Shape();const pp=outline.map(q=>cv(...q));ceilingShape.moveTo(pp[0].x,pp[0].y);pp.slice(1).forEach(v=>ceilingShape.lineTo(v.x,v.y));ceilingShape.closePath();
const ceiling=new THREE.Mesh(new THREE.ShapeGeometry(ceilingShape),new THREE.MeshStandardMaterial({color:0xf7f5f0,transparent:true,opacity:.22,side:THREE.DoubleSide}));ceiling.rotation.x=-Math.PI/2;ceiling.position.y=H;root.add(ceiling);
// Lighting fixtures
function ceilingLight(x,z){const g=new THREE.Group();g.position.set(x,H-.06,z);root.add(g);box(g,0,0,0,.75,.035,.16,mat(0xffffff,.25));const l=new THREE.PointLight(0xffe7c5,.65,5);l.position.y=-.3;g.add(l)}
[[2.1,1.1],[4.3,1.2],[1.3,4.2],[1.3,6.3],[3.1,7.5],[5.1,5.2],[7.9,8.5]].forEach(v=>ceilingLight(...v));
// Furniture details
function cabinet(x,z,w,d,h,color=oak){box(root,x,h/2,z,w,h,d,mat(color));box(root,x,h-.08,z,w+.025,.045,d+.025,trimMat)}
function desk(x,z,w,d){cabinet(x,z,w,d,.78,0x866746);box(root,x,.82,z,w-.08,.035,d-.08,mat(0xd6c4a6));box(root,x,.4,z-d*.28,.12,.75,.12,black)}
// Reception counter, shelves and workstation
desk(5.05,5.05,2.05,.72);box(root,5.05,1.03,4.69,1.95,.35,.08,oak);
cabinet(6.05,1.05,.52,.52,1.75,0xb7b3a9);cabinet(6.05,1.72,.52,.52,1.35,0x9da7a8);cabinet(6.05,2.4,.52,.52,1.1,0xddd9d0);
// Lab counter and upper shelves
cabinet(3.45,1.0,1.25,.55,.92,0xd4d0c7);cabinet(3.45,1.0,1.25,.55,1.9,0xe4e1da);cabinet(6.45,1.05,.48,1.2,1.65,0xd9d6ce);
for(const z of [.68,1.5,2.32]){box(root,6.45,1.1,z,.52,.025,.03,metal)}
// Sink and cooktop-like equipment on worktop
box(root,3.3,.95,.98,.48,.04,.34,metal);box(root,3.3,.98,.98,.3,.012,.19,glass);
for(const x of [4.55,5.55]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.025,8,32),metal);ring.rotation.x=Math.PI/2;ring.position.set(x,.94,3.38);root.add(ring);box(root,x,.88,3.38,.68,.08,.68,mat(0x333c43))}
 // Box workstations / examination beds
function bed(x,z){cabinet(x,z,.66,1.35,.7,0x29343c);box(root,x,.73,z,.58,1.3,.05,mat(0xdfe2df));box(root,x,.18,z,.08,.36,1.18,metal)}
bed(1.1,6.0);bed(1.1,7.45);bed(2.15,6.0);bed(2.15,7.45);bed(3.2,6.0);bed(3.2,7.45);
// Office: desk, chair, storage
desk(7.8,8.75,1.35,.72);cabinet(8.95,8.8,.35,1.5,1.9,0x73583f);
const chair= new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.08,24),black);chair.position.set(7.8,.48,9.45);root.add(chair);box(root,7.8,.78,9.45,.48,.5,.12,black);
// Vestiaire: lockers
for(let i=0;i<3;i++){cabinet(7.75+i*.38,3.65,.31,.45,1.9,0x9aa2a4);box(root,7.75+i*.38,1.0,3.41,.02,.035,.025,metal)}
// Toilet
const wc= new THREE.Mesh(new THREE.CylinderGeometry(.19,.23,.43,24),mat(0xfafafa));wc.position.set(7.35,.22,3.3);root.add(wc);box(root,7.35,.48,3.1,.35,.28,.3,mat(0xfafafa));
// Plant accents
function plant(x,z){const pot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.32,16),mat(0x6c5b4d));pot.position.set(x,.16,z);root.add(pot);for(let i=0;i<5;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.09,.7,8),mat(0x55755d));leaf.position.set(x+Math.sin(i*1.25)*.12,.65,z+Math.cos(i*1.25)*.12);leaf.rotation.z=(i-2)*.18;root.add(leaf)}}
plant(4.4,8.9);plant(8.9,10.0);
// Ground plane
box(scene,4.6,-.22,5.1,35,.18,35,mat(0x18232d));
// Labels
function label(txt,x,z){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='rgba(18,28,37,.78)';q.fillRect(0,0,512,128);q.fillStyle='#e4c99b';q.font='600 39px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,256,64);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.position.set(x,2.52,z);s.scale.set(2.15,.54,1);root.add(s)}
label('LABORATOIRE',3.2,1.8);label('BOX 01',1.05,3.8);label('BOX 02',1.05,5.65);label('ACCUEIL',4.0,7.35);label('RÉCEPTION',5.1,4.45);label('VESTIAIRE',7.9,3.8);label('BUREAU',7.9,9.55);
// room navigation data (approximate center positions)
const rooms=[
{name:'Laboratoire',x:3.1,z:1.7,area:'Surface indicative',desc:'Espace principal de travail avec paillasses, rangements et zone technique.'},
{name:'Box 01',x:1.0,z:3.8,area:'Box individuel',desc:'Premier box indépendant situé sur le côté gauche du plan.'},
{name:'Box 02',x:1.0,z:5.65,area:'Box individuel',desc:'Deuxième box individuel avec accès depuis la circulation.'},
{name:'Accueil',x:4.0,z:7.35,area:'19,66 m² indiqué sur le plan',desc:'Espace d’accueil et d’attente, avec assises et accès vers les autres espaces.'},
{name:'Réception',x:5.15,z:4.7,area:'Zone de réception',desc:'Comptoir de réception et zone de service au centre du local.'},
{name:'Vestiaire',x:7.9,z:3.8,area:'Vestiaire',desc:'Espace vestiaire indépendant dans l’aile droite.'},
{name:'Bureau',x:7.9,z:9.0,area:'5,33 m² indiqué sur le plan',desc:'Bureau indépendant dans l’aile droite.'}
];
const list=document.querySelector('#spaceList'),nameEl=document.querySelector('#roomName'),descEl=document.querySelector('#roomDescription'),areaEl=document.querySelector('#roomArea');let selected=3;
rooms.forEach((r,i)=>{const b=document.createElement('button');b.className='space-item'+(i===selected?' selected':'');b.innerHTML=`<span class="num">0${i+1}</span><span>${r.name}</span><span class="arrow">↗</span>`;b.onclick=()=>selectRoom(i,true);list.appendChild(b)});
function selectRoom(i,move){selected=i;const r=rooms[i];document.querySelectorAll('.space-item').forEach((b,j)=>b.classList.toggle('selected',j===i));nameEl.textContent=r.name;descEl.textContent=r.desc;areaEl.textContent=r.area;document.querySelector('#sceneCaption').textContent=r.name+' · Vue rapprochée';if(move){walk.unlock();orbit.enabled=true;camera.position.set(r.x+2.7,4.1,r.z+3.3);orbit.target.set(r.x,0,r.z);setMode('orbit')}}
selectRoom(3,false);
function setMode(mode){document.querySelectorAll('.mode').forEach(b=>b.classList.remove('active'));document.querySelector(mode==='walk'?'#walkBtn':mode==='top'?'#topBtn':'#orbitBtn').classList.add('active');document.querySelector('#walkHint').classList.toggle('show',mode==='walk');}
document.querySelector('#orbitBtn').onclick=()=>{walk.unlock();orbit.enabled=true;setMode('orbit')};
document.querySelector('#walkBtn').onclick=()=>{orbit.enabled=false;camera.position.set(4.3,1.65,9.3);camera.lookAt(4.3,1.6,3);setMode('walk');walk.lock()};
document.querySelector('#topBtn').onclick=()=>{walk.unlock();orbit.enabled=true;camera.position.set(4.5,16,4.8);orbit.target.set(4.5,0,4.8);setMode('top')};
walk.addEventListener('unlock',()=>{if(document.querySelector('#walkBtn').classList.contains('active')){orbit.enabled=true;setMode('orbit')}});
const keys={};window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyC')ceiling.visible=!ceiling.visible});window.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelector('#goRoom').onclick=()=>selectRoom(selected,true);
document.querySelector('#hideSide').onclick=()=>document.querySelector('#sidebar').classList.add('hidden');
document.querySelector('#showSide').onclick=()=>document.querySelector('#sidebar').classList.remove('hidden');
document.querySelector('#fullscreenBtn').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
document.querySelector('#closePlan').onclick=()=>document.querySelector('#planOverlay').classList.remove('show');
// Guided tour visits each space sequentially.
let tourTimer=null,tourIndex=0;document.querySelector('#tourBtn').onclick=()=>{if(tourTimer){clearInterval(tourTimer);tourTimer=null;document.querySelector('#tourBtn').textContent='▶ Visite guidée';return}walk.unlock();orbit.enabled=true;setMode('orbit');tourIndex=0;const step=()=>{selectRoom(tourIndex,true);tourIndex++;if(tourIndex>=rooms.length){clearInterval(tourTimer);tourTimer=null;document.querySelector('#tourBtn').textContent='▶ Recommencer la visite'}};document.querySelector('#tourBtn').textContent='Ⅱ Arrêter la visite';step();tourTimer=setInterval(step,4200)};
function resize(){const el=document.querySelector('#viewport');camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)}window.addEventListener('resize',resize);resize();
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(walk.isLocked){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();const r=new THREE.Vector3().crossVectors(f,camera.up).normalize();const v=2.25*dt;if(keys.KeyW||keys.KeyZ||keys.ArrowUp)camera.position.addScaledVector(f,v);if(keys.KeyS||keys.ArrowDown)camera.position.addScaledVector(f,-v);if(keys.KeyA||keys.KeyQ||keys.ArrowLeft)camera.position.addScaledVector(r,-v);if(keys.KeyD||keys.ArrowRight)camera.position.addScaledVector(r,v);camera.position.y=1.65;camera.position.x=THREE.MathUtils.clamp(camera.position.x,.3,9.3);camera.position.z=THREE.MathUtils.clamp(camera.position.z,.3,10.2)}orbit.update();renderer.render(scene,camera)}animate();
setTimeout(()=>document.querySelector('#loading').classList.add('done'),900);
