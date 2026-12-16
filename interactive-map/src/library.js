// Model library (internal tool, dev mode only): collectible-style cards with a turnable 3D model each,
// drawn by one renderer scissored per card.
import * as THREE from 'three'

export const SPEC=[
 {n:'Red oak',lat:'Quercus rubra',st:'In the park today',orig:'Eastern North America, including southern Ontario.',park:'The largest trees in the park today, across the lawns and the Tree Walk.',ht:'20–30 m',c:['#9fb27a','#4f6a3a'],leaf:'#5f7a45'},
 {n:'White oak',lat:'Quercus alba',st:'In the park today',orig:'Eastern North America, including southern Ontario.',park:'In the park today, and the anchor of the White Oak Savanna planting in the restoration zones. Considered more resistant to oak wilt than red oak.',ht:'20–30 m',c:['#9fb27a','#4f6a3a'],leaf:'#6f8a4e'},
 {n:'Pin oak',lat:'Quercus palustris',st:'In the park today',orig:'Eastern North America, reaching the far southwest of Ontario.',park:'Scanned by the design team as one of the park’s trees.',ht:'18–25 m',c:['#9fb27a','#4f6a3a'],leaf:'#5f7a45'},
 {n:'European ash',lat:'Fraxinus excelsior',st:'In the park today',orig:'Europe and western Asia.',park:'Scanned by the design team as one of the park’s trees.',ht:'20–35 m',c:['#c9c4b4','#6e6a63'],leaf:'#66804a'},
 {n:'Butternut',lat:'Juglans cinerea',st:'In the park today',orig:'Eastern North America, including southern Ontario, where it is endangered by butternut canker.',park:'Scanned by the design team as one of the park’s trees.',ht:'12–25 m',c:['#9fb27a','#4f6a3a'],leaf:'#71894f'},
 {n:'Norway maple',lat:'Acer platanoides',st:'In the park today',orig:'Europe and western Asia.',park:'Common across the park. Some will be managed in the restoration zones; some near the café are transplant candidates.',ht:'12–20 m',c:['#d7b48a','#8e4b30'],leaf:'#4f6e3e'},
 {n:'London planetree',lat:'Platanus × acerifolia',st:'In the park today',orig:'A cross of American sycamore and Oriental plane, first grown in 17th-century Europe.',park:'Named on the café pages of the design deck.',ht:'20–35 m',c:['#d7b48a','#8e4b30'],leaf:'#748c4f'},
 {n:'Honey locust',lat:'Gleditsia triacanthos',st:'In the park today',orig:'Central and eastern North America, reaching the far southwest of Ontario.',park:'Named on the café pages of the design deck.',ht:'10–20 m',c:['#9fb27a','#4f6a3a'],leaf:'#9aae5a'},
 {n:'Elm',lat:'Ulmus sp.',st:'In the park today',orig:'Depends on the species, which the deck does not name. American elm is native to Ontario.',park:'Named on the café pages of the design deck.',ht:'15–30 m',c:['#c9c4b4','#6e6a63'],leaf:'#62804a'},
 {n:'Yellowwood',lat:'Cladrastis kentukea',st:'In the park today',orig:'Southeastern United States; planted in Ontario as an ornamental.',park:'Named on the café pages of the design deck.',ht:'9–15 m',c:['#d7b48a','#8e4b30'],leaf:'#8aa05a'},
 {n:'Sugar maple',lat:'Acer saccharum',st:'Proposed planting',orig:'Eastern North America, including southern Ontario.',park:'On the restoration-zone planting palette (Dougan Ecology).',ht:'20–35 m',c:['#9fb27a','#4f6a3a'],leaf:'#5e7f42'},
 {n:'Tulip tree',lat:'Liriodendron tulipifera',st:'Proposed planting',orig:'Eastern North America, reaching Ontario’s Carolinian zone.',park:'On the restoration-zone planting palette (Dougan Ecology).',ht:'25–35 m',c:['#9fb27a','#4f6a3a'],leaf:'#7a9a50'},
 {n:'Hackberry',lat:'Celtis occidentalis',st:'Proposed planting',orig:'Central and eastern North America, including southern Ontario.',park:'On the restoration-zone planting palette (Dougan Ecology).',ht:'12–20 m',c:['#9fb27a','#4f6a3a'],leaf:'#6d8650'}];
export const objSpec=RUN=>[
 {key:'cafe',sec:'Buildings',n:'Café',sub:'Park café pavilion',st:'New element',c:['#d9b48a','#8e4b30'],rows:[['Designed by','Shim-Sutcliffe Architects'],['Inside','Indoor dining of 122.4 m² with 43 seats, a 26.2 m² service core, and a 79.4 m² multi-purpose education space shared by the City and the University.'],['Roof','A planted roof and a timber roof terrace for up to 60 people, with a skylight over every column.'],['Materials','Cross-laminated timber, vertical Douglas fir, brick and terracotta, repurposed clay pipes.'],['In the park','Southeast of the Heart, on a spot with a long history of park amenities and no mature trees.'],['Source','Deck pp. 32 to 50 and 57 to 59']],note:'Built from the November 4 ground and roof plans (4.5 m column grid) and the elevation. Our footprint comes to about 270 m²; the March deck gives about 275 m². Cladding of the stair drum and the glass pattern are our reading.'},
 {key:'wash',sec:'Buildings',n:'Public washrooms',sub:'Washroom pavilion',st:'New element',c:['#d9b48a','#8e4b30'],rows:[['Designed by','Shim-Sutcliffe Architects'],['Form','Eight stalls set like wedges around a centre, each with a rounded terracotta alcove, under one round timber roof.'],['In the park','South of the café, within view of the Heart.'],['Size','Roof about 8 m across (measured from the plan).'],['Source','Deck pp. 28, 35, 47 and 48']],note:'Built from the washroom plan and the study model photo. Heights and rooflights are estimates.'},
 {key:'walk',sec:'Landscape elements',n:'Tree Walk',sub:'Elevated boardwalk',st:'New element',c:['#e2d3b6','#7f8a6e'],rows:[['Length','116 m'],['Highest point','2.7 m'],['Width','2 m'],['Slope','5%'],['In the park','Through the Learning Forest, on the west side.'],['Source','Deck p. 11']],note:'Shown here as a 14 m stretch. The rise and fall along the route is a guess until we have sections.'},
 {key:'bench',sec:'Landscape elements',n:'Linear benches',sub:'Long wooden benches',st:'New element',c:['#dcc49c','#8a5a34'],rows:[['Form','Long linear wooden benches that line the paths, much as they do today.'],['Accessibility','Backed and backless stretches, arm rests, and gaps for mobility devices.'],['On this map',RUN.benches.length+' benches'],['Source','Deck p. 55']],note:'Positions and lengths are read from the concept plan. The bench itself follows the p. 55 drawing; which side the back faces is our guess.'},
 {key:'picnic',sec:'Landscape elements',n:'Picnic tables',sub:'Tables in the lawns',st:'New element',c:['#dcc49c','#8a5a34'],rows:[['Form','Picnic tables dot the softscape, in groups and on their own.'],['On this map',RUN.tables.length+' tables'],['Source','Deck p. 55']],note:'Positions are read from the concept plan. Dimensions are estimated from the p. 55 drawing.'},
 {key:'seatwall',sec:'Landscape elements',n:'Gateway seat walls',sub:'Fixed seating at the entrances',st:'New element',c:['#ddd6c8','#6e6a63'],rows:[['Form','Curved stone seat walls with a timber seat, a place to pause that marks the park’s entrances.'],['On this map',RUN.walls.length+' seat walls'],['Source','Deck p. 55']],note:'Curves are read from the concept plan. Height and width are estimates.'},
 {key:'boulders',sec:'Landscape elements',n:'Seating boulders',sub:'Natural stone seating',st:'New element',c:['#d6d0c4','#6e6a63'],rows:[['Material','Stone boulders set in and near the planting.'],['In the park','Around the Heart, inviting people into the restoration planting.'],['On this map','41 boulders'],['Source','Deck pp. 26 and 55']],note:'Shapes are generated; positions on the map are traced from the concept plan.'},
 {key:'platform',sec:'Landscape elements',n:'Performance platform',sub:'Flexible stage of cut stone',st:'New element',c:['#ddd6c8','#6e6a63'],rows:[['Form','A simple plane at seat-wall height that grows out of the planting.'],['In the park','In the Heart, on axis with the Al Purdy lawn.'],['Source','Deck p. 25']],note:'Paver shapes are generated; the outline is traced from the concept plan.'},
 {key:'water',sec:'Landscape elements',n:'Interactive water feature',sub:'Jets, fog and wet stone',st:'New element',c:['#b4ccd2','#364f66'],rows:[['Form','An undulating landscape of moving water, jets and fog.'],['Material','Limestone and granite.'],['In the park','In the Heart.'],['Source','Deck pp. 21 and 29']],note:'Jets and mist are shown still; slab shapes are generated.'}];
const NATIVE=new Set(['Red oak','Pin oak','Butternut','Honey locust','White oak','Sugar maple','Tulip tree','Hackberry']);

export function createLibrary(ctx) {
  const {$, reduce, MODELS, T, VARS, EZNAME, EZALL, EZ, woodMat, RUN, getStyle} = ctx
 const OBJSPEC=objSpec(RUN)
const lib=$('lib'),grid=$('libgrid'),btn=$('libbtn'),lc=$('libc'),pauseB=$('libpause');
 let lr=null,ls,lcam,open=false,paused=reduce,raf=0,LREND=null;const cards=[];
 const esc2=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let html='',sec='';
 OBJSPEC.forEach((o,i)=>{if(o.sec!==sec){sec=o.sec;html+=`<h3 class="libsec">${sec}</h3>`}
  html+=`<article class="tcard" style="--c1:${o.c[0]};--c2:${o.c[1]}"><div class="tin">
   <div class="thd"><h3>${esc2(o.n)}</h3><span class="no">No. ${String(i+1).padStart(2,'0')}</span></div>
   <div class="lat">${esc2(o.sub)}</div>
   <div class="tv" tabindex="0" role="img" aria-label="${esc2(o.n)} 3D model. Use the left and right arrow keys to turn it." data-m="${o.key}"><span aria-hidden="true">Drag to turn</span></div>
   <dl class="tst"><dt>Status</dt><dd><span class="tag" style="background:${o.c[1]}">${esc2(o.st)}</span></dd>${o.rows.map(([k,v])=>`<dt>${esc2(k)}</dt><dd>${esc2(v)}</dd>`).join('')}</dl>
   <p class="tnote">${esc2(o.note)}</p></div></article>`});
 let no=OBJSPEC.length;
 SPEC.forEach((sp,i)=>{(EZALL[sp.n]||[]).forEach(vi=>{const v=VARS[vi];if(sp.st!==sec){sec=sp.st;html+=`<h3 class="libsec">${sec}</h3>`}
  const cnt=T.filter(t=>t.sp===sp.n).length,kind=sp.lat.includes('×')?'Hybrid':NATIVE.has(sp.n)?'Native':sp.n==='Elm'?'Native or introduced':'Introduced';
  const note=v.tag?`Rebuilt from the design team’s scan of tree ${v.tag}: trunk and limbs traced from the scan, twigs grown into its outline, depth and summer leaves added by us.`:'Model is illustrative, generated with EZ-Tree.';
  html+=`<article class="tcard" style="--c1:${sp.c[0]};--c2:${sp.c[1]}"><div class="tin">
   <div class="thd"><h3>${esc2(sp.n)}</h3><span class="no">${v.tag?esc2(v.tag):'No. '+String(++no).padStart(2,'0')}</span></div>
   <div class="lat">${esc2(sp.lat)}</div>
   <div class="tv" tabindex="0" role="img" aria-label="${esc2(sp.n)} 3D model. Use the left and right arrow keys to turn it." data-i="${i}" data-v="${vi}"><span aria-hidden="true">Drag to turn</span></div>
   <dl class="tst"><dt>Status</dt><dd><span class="tag" style="background:${sp.c[1]}">${esc2(sp.st)}</span></dd><dt>Type</dt><dd>${esc2(kind)}</dd><dt>Origin</dt><dd>${esc2(sp.orig)}</dd><dt>In the park</dt><dd>${esc2(sp.park)}</dd><dt>Mature height</dt><dd>${esc2(sp.ht)}</dd><dt>On this map</dt><dd>${cnt} trees</dd></dl>
   <p class="tnote">${esc2(note)} Which trees are which species is a placeholder until we have the arborist’s inventory.</p></div></article>`})});
 grid.innerHTML=html;
 function setup(){lr=new THREE.WebGLRenderer({canvas:lc,antialias:true,alpha:true});lr.setPixelRatio(Math.min(2,devicePixelRatio));lr.outputColorSpace=THREE.SRGBColorSpace;lr.setScissorTest(true);
  ls=new THREE.Scene();const lh=new THREE.HemisphereLight('#fffaf0','#55705a',2.4);ls.add(lh);const d=new THREE.DirectionalLight('#fff6e4',2.2);d.position.set(3,6,4);ls.add(d);
  // Render style: the same low, warm, backlit sun as the map, with real shadows that multiply a pale concrete ground
  lr.shadowMap.enabled=true;lr.shadowMap.type=THREE.PCFShadowMap;
  const dR=new THREE.DirectionalLight('#ffe7c6',3.0);dR.position.set(-4.4,3.4,-1.6);dR.castShadow=true;dR.shadow.mapSize.set(1024,1024);Object.assign(dR.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:.5,far:14});dR.shadow.bias=-.0006;dR.shadow.normalBias=.02;ls.add(dR);
  const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.75,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(3.3,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ebe4de',alphaMap:gt,transparent:true,depthWrite:false}));gnd.position.y=-.004;gnd.renderOrder=-2;ls.add(gnd);
  const gsh=new THREE.Mesh(new THREE.CircleGeometry(3.3,48).rotateX(-Math.PI/2),new THREE.ShadowMaterial({color:'#828e9a',opacity:.95,fog:false}));
  gsh.material.blending=THREE.CustomBlending;gsh.material.blendSrc=THREE.DstColorFactor;gsh.material.blendDst=THREE.ZeroFactor;
  gsh.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );','gl_FragColor = vec4( mix( vec3( 1.0 ), color, opacity * ( 1.0 - getShadowMask() ) ), 1.0 );')};
  gsh.position.y=-.002;gsh.renderOrder=-1;gsh.receiveShadow=true;ls.add(gsh);
  LREND={lh,d,dR,gnd,gsh};const shadowOn=o=>o.traverse(m=>{if(m.isMesh&&!(m.material&&m.material.transparent&&m.material.opacity<.6)){m.castShadow=true;m.receiveShadow=true}});
  lcam=new THREE.PerspectiveCamera(32,1,.1,100);
  const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(40,50,30,.35)');gr.addColorStop(1,'rgba(40,50,30,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  grid.querySelectorAll('.tv[data-m]').forEach((el,i)=>{const mod=MODELS.find(m=>m.key===el.dataset.m).build();
   const bb=new THREE.Box3().setFromObject(mod),ctr=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
   const sc=2.0/Math.max(sz.x,sz.z,sz.y*1.2);mod.position.set(-ctr.x*sc,-bb.min.y*sc,-ctr.z*sc);mod.scale.setScalar(sc);
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
   const holder=new THREE.Group();holder.add(mod,sh);holder.visible=false;ls.add(holder);shadowOn(mod);
   const c={el,holder,sh,lm:null,sp:null,asp:Math.max(sz.y*sc,.5),obj:true,yaw:.6+i*.9,vy:0};cards.push(c);drag(el,c)});
  grid.querySelectorAll('.tv[data-i]').forEach(el=>{const i=+el.dataset.i,sp=SPEC[i],v=VARS[+el.dataset.v],e={asp:v.asp};
   const grp=new THREE.Group();const lm=new THREE.MeshLambertMaterial({map:v.mat.map,alphaTest:.5,side:THREE.DoubleSide,color:sp.leaf,vertexColors:v.mat.vertexColors});
   grp.add(new THREE.Mesh(v.crown,lm),new THREE.Mesh(v.wood,woodMat));grp.scale.set(1,e.asp,1);
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
   const holder=new THREE.Group();holder.add(grp,sh);holder.visible=false;ls.add(holder);shadowOn(grp);
   const c={el,holder,sh,lm,sp,asp:e.asp,yaw:i*.7,vy:0};cards.push(c);drag(el,c)})}
 function drag(el,c){
   let dx=null;el.addEventListener('pointerdown',ev=>{dx=ev.clientX;el.setPointerCapture(ev.pointerId)});
   el.addEventListener('pointermove',ev=>{if(dx==null)return;c.yaw+=(ev.clientX-dx)*.012;dx=ev.clientX});
   const end=()=>{dx=null};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
   el.addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'){c.yaw-=.25;ev.preventDefault()}if(ev.key==='ArrowRight'){c.yaw+=.25;ev.preventDefault()}})}
 function tint(){const style=getStyle(),R=style==='render';lib.classList.toggle('render',R);
  if(LREND){LREND.d.visible=!R;LREND.dR.visible=R;LREND.gnd.visible=LREND.gsh.visible=R;LREND.lh.intensity=R?2.7:2.4;LREND.lh.color.set(R?'#dfe6f2':'#fffaf0');LREND.lh.groundColor.set(R?'#6b7566':'#55705a')}
  for(const c of cards){c.sh.visible=!R;if(!c.lm)continue;c.lm.color.set(c.sp.leaf);if(style==='wc')c.lm.color.lerp(new THREE.Color('#9dad85'),.4);}}
 let last=0;
 function loop(t){if(!open)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  const W=innerWidth,H=innerHeight;if(lc.width!==Math.round(W*lr.getPixelRatio())||lc.height!==Math.round(H*lr.getPixelRatio()))lr.setSize(W,H,false);
  lr.setScissor(0,0,W,H);lr.setClearColor(0,0);lr.clear();
  for(const c of cards){const r=c.el.getBoundingClientRect();if(r.bottom<60||r.top>H||r.right<0||r.left>W)continue;
   if(!paused)c.yaw+=dt*.35;for(const o of cards)o.holder.visible=o===c;c.holder.rotation.y=c.yaw;
   const hh=Math.max(c.asp,1.6);lcam.aspect=r.width/r.height;if(c.obj){lcam.position.set(0,2.4,3.7);lcam.lookAt(0,c.asp*.35,0)}else{lcam.position.set(0,hh*.6,hh*1.75+.9);lcam.lookAt(0,hh*.5,0)}lcam.updateProjectionMatrix();
   const top=Math.max(r.top,64),y=H-r.bottom,hgt=r.bottom-top;if(hgt<=0)continue;
   lr.setViewport(r.left,y,r.width,r.height);lr.setScissor(r.left,y,r.width,hgt);lr.render(ls,lcam)}}
 function show(){if(!lr)setup();tint();lib.hidden=false;open=true;document.body.style.overflow='hidden';last=0;raf=requestAnimationFrame(loop);$('libx').focus()}
 function hide(){if(!open)return;open=false;cancelAnimationFrame(raf);lib.hidden=true;document.body.style.overflow='';btn.focus()}
 btn.addEventListener('click',show);$('libx').addEventListener('click',hide);
 lib.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide()}
   if(e.key==='Tab'){const f=[...lib.querySelectorAll('button,[tabindex="0"]')];const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}});
 pauseB.setAttribute('aria-pressed',String(paused));
 pauseB.addEventListener('click',()=>{paused=!paused;pauseB.setAttribute('aria-pressed',String(paused))});
 function dispose(){hide();if(lr){ls.traverse(o=>{if(o.geometry&&o.geometry!==undefined)o.geometry.dispose()});lr.dispose();lr.forceContextLoss()}}
 return {show,hide,dispose,tint}
}
