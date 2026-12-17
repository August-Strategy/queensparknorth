// The Queen's Park North 3D map. Plain Three.js, no framework.
//
// createMap(root, options) builds the map inside `root` and returns {focus(key), destroy()}.
// Geometry (ground, roads, trees, buildings, café...) lives in ../data and in this package's code.
// Landmark content (names, text, images, links) is passed in, so it can come from Sanity.
// Landmarks are joined to the map by key (see ../src/keys.ts); a key with no landmark is left off the map.
//
// History: this started as a one-file prototype (Dec 2026). The sections below follow that file;
// textures, café/washrooms, styles and the Model library are split out into their own modules.
import * as THREE from 'three'
import {M, inPoly} from './geom.js'
import {grassTex, swardTex, flowerTex, aggTex, leafTex, facadeTex} from './textures.js'
import {CAFE, createArchitecture} from './architecture.js'
import {STY} from './styles.js'
import {DEFAULT_STRINGS} from './strings.js'
import {loadEz, decodeTree, mergeModels} from './tree-models.js'

export async function createMap(root, {landmarks = [], assets, dev = false, strings, onSelect, fontFamily, intro: introOption = false, study = false} = {}) {
// study: the plain massing preset for showing the map as work in progress (see STY.study)
const STUDY = !!study
let alive = true, raf = 0, focusKey = () => false
const disposers = [], timers = new Set(), listeners = new AbortController(), signal = listeners.signal
const later = (fn, ms) => {const id = setTimeout(() => {timers.delete(id); if (alive) fn()}, ms); timers.add(id)}
const TXT = {...DEFAULT_STRINGS, ...strings, status: {...DEFAULT_STRINGS.status, ...strings?.status}}
fontFamily ||= '"Haskoy", system-ui, sans-serif'
// street names are painted into textures, so wait for the map font first
try{await Promise.race([document.fonts.load(`500 54px ${fontFamily.split(',')[0]}`),new Promise(r=>setTimeout(r,1500))])}catch(e){}
const api = {
  /** Fly to a landmark and open its panel; focus(null) goes back to the whole park. */
  focus: (key) => focusKey(key),
  /** Plays the build-up intro (mounted with intro: true); does nothing otherwise or the second time. */
  playIntro: () => {},
  destroy() {
    if (!alive) return
    alive = false
    cancelAnimationFrame(raf)
    listeners.abort()
    for (const id of timers) clearTimeout(id)
    for (const fn of disposers.reverse()) {try {fn()} catch (e) {console.error(e)}}
    root.innerHTML = ''
    root.classList.remove('qpn-map')
    if (dev) delete window.__qpn
  },
}
root.classList.add('qpn-map');root.innerHTML=markup(dev,TXT,STUDY);
const $=id=>root.querySelector('#qpn-'+id);
const stage=$('stage'),cv=$('c'),pinsEl=$('pins'),load=$('load'),tip=$('tip');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=matchMedia('(max-width: 700px)').matches;
const touch=matchMedia('(hover: none)').matches;
const zl=$('zl'),drawer=$('drawer'),dbody=$('dbody');
// The open panel scrolls on its own, apart from the page and the map: the host page's smooth scroll (Lenis) leaves it
// alone (data-lenis-prevent), wheel and touch stop here, and .has-more shows a soft fade while there is more below.
const panelMore=()=>drawer.classList.toggle('has-more',drawer.scrollHeight-drawer.clientHeight-drawer.scrollTop>4);
drawer.addEventListener('scroll',panelMore,{passive:true,signal});
for(const t of ['wheel','touchmove'])drawer.addEventListener(t,e=>e.stopPropagation(),{passive:true,signal});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STATUS=[{k:'preserved',n:'Preserved',c:'#4f6a3a'},{k:'removed',n:'Removed',c:'#a2482b'},{k:'relocated',n:'Relocated',c:'#b8860b'},{k:'new',n:'New',c:'#2f6b8c'}];
let data,scene=null,flatMode=false,season='summer',dirty=true,filter=-1;

data=mergeLandmarks(await loadJSON(assets.map),landmarks);if(!alive)return api;
// ---------- intro (option intro: true): the park builds up in layers when playIntro() is called.
// Ground fades up from the page colour, paths spread out from The Heart, buildings rise, trees grow
// in a ripple outward from The Heart, labels come last. Until then the map waits, empty. Off for reduced motion.
let INTRO=introOption&&!reduce?{t:-1,last:0,set:false}:null;
const HZ=data.zones.find(z=>z.key==='the-heart'),HEART=HZ?(HZ.c||HZ.l):[0,0];
const IPATH={value:INTRO?0:1e6},IHEART={value:new THREE.Vector2(HEART[0],HEART[1])};
const BUILT=[];let IDMAX=0;
const ie=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return 1-Math.pow(1-x,3)};
function treeGrow(t){if(!INTRO)return 1;if(INTRO.t<0)return 0;
  if(!IDMAX)for(const [x,z] of data.trees)IDMAX=Math.max(IDMAX,Math.hypot(x-HEART[0],z-HEART[1]));
  const d=Math.hypot(t.x-HEART[0],t.z-HEART[1])/(IDMAX||1),a=1.1+d*1.1;return ie(INTRO.t,a,a+.7)}
load.style.transform='scaleX(.3)';

const SKIP=new Set(data.skip||[]);const counts=STATUS.map((s,i)=>data.trees.filter((t,j)=>t[4]===i&&!SKIP.has(j)).length);

// Frosted glass labels (Gabriel, Dec 17): a one-line glass tag beside a white dot on the zone's true map point (zone.dot,
// zone.side in map.json); features keep a small glass tag
stage.classList.add('glass');
zl.innerHTML=data.zones.map((z,i)=>`<button class="zone" data-z="${i}" data-side="${z.side||'r'}" aria-expanded="false" aria-controls="qpn-drawer"><em aria-hidden="true">${i+1}</em><span class="t"><b>${esc(z.name)}</b></span><i class="pt" aria-hidden="true"></i></button>`).join('');
const zbtn=[...zl.children];
const KC={existing:'#6e6a63',new:'#5f7346',relocated:'#c08a2e'};
const fl=$('fl');
fl.innerHTML=(data.features||[]).map((f,j)=>`<button class="feat" data-f="${j}" aria-controls="qpn-drawer" aria-expanded="false"><i style="background:${KC[f.status]||'#141414'}" aria-hidden="true"></i><span class="t"><b>${esc(f.name)}</b></span></button>`).join('');
const fbtn=[...fl.children];let featOn=-1;
// tour order for previous / next: the four zones, then the features north to south
const TOUR=[...data.zones.map((z,i)=>({t:'z',i,name:z.name,z:z.c[1]})),...(data.features||[]).map((f,i)=>({t:'f',i,name:f.name,z:f.p[1]})).sort((a,b)=>a.z-b.z)];
// fallback plan view (no WebGL): one pin per landmark, linking to its page when it has one
pinsEl.innerHTML=data.pins.map((h,i)=>h.href?`<a class="pin" data-i="${i}" href="${esc(h.href)}" aria-label="${esc(h.name)}"><span aria-hidden="true">${esc(h.name)}</span></a>`:`<span class="pin" data-i="${i}"><span>${esc(h.name)}</span></span>`).join('');
const pins=[...pinsEl.children];
pinsEl.classList.add('hide');

let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});}catch(e){renderer=null}
if(renderer)disposers.push(()=>{scene&&disposeScene(scene);renderer.dispose();renderer.forceContextLoss()});
if(!renderer){setFlat(true);load.style.display='none';}
else{
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
// The sun never moves, so the shadow map is redrawn only when something changes it (shadowDirty), not on every frame
// (mouse parallax alone would otherwise redraw the 4096 px map each frame).
renderer.shadowMap.autoUpdate=false;
renderer.outputColorSpace=THREE.SRGBColorSpace;
scene=new THREE.Scene();const bg=new THREE.Color('#f1f2ed');scene.background=bg;scene.fog=new THREE.Fog(bg,500,900);
// Radial fade: Three's fog is measured from the park instead of the camera, so the city thins out and dissolves into the
// page colour the further it is from the park (an ellipse round the park, roughened with noise so the edge reads as organic).
// fog.near / fog.far are in park radii (1 = park edge); STY sets them.
const PARK={cx:-8,cz:-2,ax:108,az:156};
const parkR=(x,z)=>Math.hypot((x-PARK.cx)/PARK.ax,(z-PARK.cz)/PARK.az);
// the traced plan ends 312.6 m east/west and 176.1 m north/south of the origin; everything also fades out just before that edge
const PLAN=[312.6,176.1],planEdge=(x,z)=>Math.max(Math.abs(x)-PLAN[0],Math.abs(z)-PLAN[1]);
const EFADE=[.25,.48,.68,.84];
const elemFade=(x,z)=>{const u=Math.max((parkR(x,z)+edgeNoise(x,z)-1)/(FOGK[1]-1),(planEdge(x,z)+30)/32);return u<=0?0:EFADE[Math.min(3,Math.floor(u*4))]};
const withFade=(g,v)=>{g.setAttribute('efade',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(v),1));return g};
const edgeNoise=(x,z)=>{const h=Math.sin(x*.043+z*.021)*.5+Math.sin(x*.017-z*.051+1.7)*.35+Math.sin(x*.11+z*.083)*.15;return h*.24};
if(!THREE.ShaderChunk.fog_vertex.includes('vFogW')){
 THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\n\tvarying float vFogDepth;\n\tvarying vec2 vFogW;\n#endif\n#ifdef USE_EFADE\n\tattribute float efade;\n\tvarying float vEfade;\n#endif';
 THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\n\tvFogDepth = - mvPosition.z;\n\tvFogW = ( inverse( viewMatrix ) * vec4( mvPosition.xyz, 1.0 ) ).xz;\n#endif\n#ifdef USE_EFADE\n\tvEfade = efade;\n#endif';
 THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\n\tuniform vec3 fogColor;\n\tvarying float vFogDepth;\n\tvarying vec2 vFogW;\n\t#ifdef FOG_EXP2\n\t\tuniform float fogDensity;\n\t#else\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\t#endif\n#endif\n#ifdef USE_EFADE\n\tvarying float vEfade;\n#endif';
 THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
	vec2 fq = vFogW;
	float fe = length( ( fq - vec2( ${PARK.cx.toFixed(1)}, ${PARK.cz.toFixed(1)} ) ) / vec2( ${PARK.ax.toFixed(1)}, ${PARK.az.toFixed(1)} ) );
	fe += ( sin( fq.x * .043 + fq.y * .021 ) * .5 + sin( fq.x * .017 - fq.y * .051 + 1.7 ) * .35 + sin( fq.x * .11 + fq.y * .083 ) * .15 ) * .24;
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * fe * fe );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, fe );
		fogFactor = max( fogFactor, smoothstep( -30.0, 4.0, max( abs( fq.x ) - 312.6, abs( fq.y ) - 176.1 ) + ( fe - length( ( fq - vec2( ${PARK.cx.toFixed(1)}, ${PARK.cz.toFixed(1)} ) ) / vec2( ${PARK.ax.toFixed(1)}, ${PARK.az.toFixed(1)} ) ) ) * 40.0 ) );
	#endif
	#ifdef USE_EFADE
		fogFactor = vEfade;
	#endif
	#ifdef EFADE_ALPHA
		gl_FragColor.a *= 1.0 - vEfade; fogFactor = 0.0;
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`}
const cam=new THREE.PerspectiveCamera(34,1,5,2500);

// fine detail: tileable grass blades + paving grain, blended in by colour so it only lands on lawns and paths
const grass=grassTex();
// render style: a sward of short lit blades over dark thatch, and a sparse map of white flower heads
const sward=swardTex(),flowers=flowerTex();
// pave.png (scripts/pave.py): for each point on the paved paths, the path's axis and the distance to its edge, so the paving courses can follow every path
const paveTex=await new THREE.TextureLoader().loadAsync(assets.pave);if(!alive)return api;paveTex.flipY=false;paveTex.colorSpace=THREE.NoColorSpace;paveTex.generateMipmaps=false;paveTex.minFilter=paveTex.magFilter=THREE.LinearFilter;
// ---------- ground, drawn as vector shapes traced from the concept plan (ground.json), not an image
const G=await loadJSON(assets.ground);
// running path, benches, picnic tables and gateway seat walls, traced from the concept plan's colours (scripts/track.py)
const RUN=await loadJSON(assets.run);if(!alive)return api;
{const P=RUN.track;G.khaki=G.khaki.filter(rg=>{const r=rg[0],n=r.length/2;let cx=0,cz=0,A=0;for(let i=0;i<n;i++){const j=(i+1)%n;cx+=r[2*i];cz+=r[2*i+1];A+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}
  cx/=n*10;cz/=n*10;if(Math.abs(A)/200>300)return true;let d=1e9;for(let k=0;k<P.length;k+=2)d=Math.min(d,Math.hypot(P[k]-cx,P[k+1]-cz));return d>4.5})}
load.style.transform='scaleX(.7)';
// kind: 1 grass, 2 gravel, 3 paving, 4 water, 0 plain
const LAYERS=[['outlawn','#e2ecd3',1],['park','#adc390',1],['meadow','#9cb47f',1],['forest','#869f6c',1],['khaki','#d2c5a0',6],['gravel','#cdd3d0',2],['paving','#dfe0d8',5],['water','#97cdd3',4]];
// aggregate textures for paths, sand, gravel and asphalt (grey, used as a multiplier)
const TX={5:[aggTex(11,7000,1.2,3.4,90,190,140,0),7.0,.55],   // resin-bound / paving aggregate
          6:[aggTex(23,9000,1,2.6,95,175,135,0),5.0,.45],  // sand / fine granular
          2:[aggTex(37,1400,5,12,80,205,130,.45),6.0,.55],   // gravel beds
          7:[aggTex(53,12000,.8,2,70,170,125,0),6.0,.3]};  // asphalt
let WALKP=[];let style='render';let shadowDirty=true;const MODELS=[];const REND={value:0},WASH={value:0},GM={},roadLines=[],roadLabels=[],FOGK=[...STY.render.fog];
function groundMat(color,kind){const m=new THREE.MeshBasicMaterial({color,depthWrite:false});m.customProgramCacheKey=()=>'ground'+kind;
  m.onBeforeCompile=sh=>{sh.uniforms.grassMap={value:grass};sh.uniforms.aggMap={value:(TX[kind]||TX[5])[0]};sh.uniforms.uWash=WASH;sh.uniforms.uRend=REND;sh.uniforms.swardMap={value:sward};sh.uniforms.flowerMap={value:flowers};sh.uniforms.paveMap={value:paveTex};sh.uniforms.uPathR=IPATH;sh.uniforms.uHeart=IHEART;
    sh.vertexShader='varying vec2 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xz;');
    sh.fragmentShader='uniform sampler2D grassMap;uniform sampler2D aggMap;uniform float uWash;uniform float uRend;uniform sampler2D swardMap;uniform sampler2D flowerMap;uniform sampler2D paveMap;uniform float uPathR;uniform vec2 uHeart;varying vec2 vWp;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 w=vWp;vec3 c=diffuseColor.rgb;
      float n1=texture2D(grassMap,w/2.6).r,n2=texture2D(grassMap,w/9.+vec2(.37,.11)).r,n3=texture2D(grassMap,w/31.+vec2(.7,.2)).r;
      #if ${kind}==1
        float gd=n1*.45+n2*.3+n3*.25-.5;c*=1.+gd*1.1;
      #elif ${kind}==2||${kind}==5||${kind}==6||${kind}==7
        float ag=texture2D(aggMap,w/${(TX[kind]||TX[5])[1].toFixed(2)}).r-.55,ag2=texture2D(aggMap,w/${((TX[kind]||TX[5])[1]*3.7).toFixed(2)}+vec2(.31,.77)).r-.55;
        c*=1.+ag*${(TX[kind]||TX[5])[2].toFixed(2)}+ag2*.12+(n3-.5)*.08+(n2-.5)*.05;
        #if ${kind}==6
          c=mix(c,c*vec3(1.04,1.,.93),smoothstep(.45,.6,n2));
        #endif
      #elif ${kind}==3
        c*=1.+(texture2D(grassMap,w/.8+vec2(.5)).r-.5)*.07+(n3-.5)*.05;
      #elif ${kind}==4
        c=mix(c,c*1.12,smoothstep(.3,.7,n2));
      #endif
      // watercolour: soft uneven washes, streaky water, lifted toward paper
      float wsh=(n3-.5)*.22+(n2-.5)*.1+(texture2D(grassMap,w/57.+vec2(.13,.6)).r-.5)*.18;
      #if ${kind}==4
        wsh+=(texture2D(grassMap,vec2(w.x/14.,w.y/2.2)).r-.5)*.22;
      #endif
      #if ${kind}==1
        float big=texture2D(grassMap,w/42.+vec2(.2,.5)).r*.6+texture2D(grassMap,w/110.+vec2(.6,.1)).r*.4;
        vec3 cw=diffuseColor.rgb*(1.+(n2-.5)*.1+(n3-.5)*.12);
        cw=mix(cw*vec3(.78,.88,.9),cw*vec3(1.1,1.08,.84),smoothstep(.44,.56,big));
        c=mix(c,cw,uWash);
      #else
      c=mix(c,c*(1.+wsh),uWash);
      #endif
      // render style: tufted sward with lit tips, dark gaps and white flower drifts; smooth warm concrete
      #if ${kind}==1
        vec2 w2=vec2(w.x*.82-w.y*.57,w.x*.57+w.y*.82);
        float bl=texture2D(swardMap,w/3.4).r*.6+texture2D(swardMap,w2/1.5+vec2(.37,.11)).r*.4;bl=smoothstep(.22,.74,bl);
        float pat=texture2D(grassMap,w/14.+vec2(.33,.9)).r*.5+n3*.5;
        vec3 cr=diffuseColor.rgb*(.3+bl*1.25)*(.62+pat*.72);
        cr=mix(cr,cr*vec3(1.12,1.08,.8),smoothstep(.5,.72,bl));
        cr=mix(cr,cr*vec3(.8,.95,.97),smoothstep(.52,.4,pat)*.5);
        float drift=smoothstep(.44,.6,texture2D(grassMap,w/27.+vec2(.4,.15)).r*.55+n2*.45);
        float fl=max(texture2D(flowerMap,w/7.1).r,texture2D(flowerMap,w2/5.2+vec2(.5,.2)).r*drift);
        cr=mix(cr,vec3(.97,.97,.92),fl*(.5+.5*drift));
        c=mix(c,cr,uRend);
      #elif ${kind}==5||${kind}==7||${kind}==3
        vec3 cc=diffuseColor.rgb*(1.+(texture2D(aggMap,w/2.1).r-.55)*.07+(n3-.5)*.06+(texture2D(grassMap,w/70.+vec2(.2,.8)).r-.5)*.07);
        c=mix(c,cc,uRend);
      #elif ${kind}==2||${kind}==6
        vec3 cg=diffuseColor.rgb*(1.+(texture2D(aggMap,w/1.3).r-.55)*.3+(texture2D(aggMap,w/.45+vec2(.3,.6)).r-.55)*.18+(n3-.5)*.07);
        c=mix(c,cg,uRend);
      #endif
      // main paths, as in the deck renders: long courses of pale paving that run with the path, each a slightly different tone, with fine joints and a darker edge
      #if ${kind}==5
        vec4 pv=texture2D(paveMap,vec2((w.x+312.575)/625.15,(w.y+176.12)/352.24));
        vec2 a2=pv.rg*2.-1.;float coh=clamp(length(a2),0.,1.),th=.5*atan(a2.y,a2.x),pd=pv.b*6.;vec2 dir=vec2(cos(th),sin(th));
        float px=max(fwidth(w.x),fwidth(w.y));
        float on=smoothstep(.5,.8,coh)*smoothstep(4.2,3.4,pd)*step(.01,pv.b)*(1.-.75*uWash)*mix(.6,1.,uRend);
        float bw=.74,bi=floor(pd/bw),bf=fract(pd/bw);
        float h1=fract(sin(bi*12.9898+4.1)*43758.5453);
        float al=dot(w,dir)/2.6+h1*7.,si=floor(al),sf=fract(al);
        float h2=fract(sin(dot(vec2(bi,si),vec2(127.1,311.7)))*43758.5453);
        float far=clamp(.22/px,0.,1.),lw=max(.022,px*.9);
        float jl=1.-smoothstep(0.,lw,min(bf,1.-bf)*bw),jt=1.-smoothstep(0.,lw,min(sf,1.-sf)*2.6);
        c*=1.+on*far*((h1-.5)*.11+(h2-.5)*.1);c*=mix(vec3(1.),mix(vec3(1.02,1.,.985),vec3(.985,1.,1.02),h2),on*far);
        c*=1.-on*clamp(.1/px,0.,1.)*.27*max(jl,jt*.8);
        c*=1.-.07*smoothstep(.55,0.,pd)*step(.01,pv.b)*(1.-uWash);
      #endif
      ${STUDY?'c=diffuseColor.rgb; // study: flat clay tones, no texture':''}
      diffuseColor.rgb=c;
      #if ${kind}==2||${kind}==5||${kind}==6
        if(length(w-uHeart)>uPathR+(n2-.5)*14.)discard; // intro: paths spread out from The Heart
      #endif`)};
  return m}
const base=new THREE.Mesh(new THREE.PlaneGeometry(data.W*3,data.H*3).rotateX(-Math.PI/2),groundMat('#f2f2ee',3));base.renderOrder=-30;scene.add(base);
function shapesOf(polys){return polys.map(rings=>{const toV=r=>{const v=[];for(let i=0;i<r.length;i+=2)v.push(new THREE.Vector2(r[i]/10,-r[i+1]/10));return v};
  const sh=new THREE.Shape(toV(rings[0]));for(let k=1;k<rings.length;k++)sh.holes.push(new THREE.Path(toV(rings[k])));return sh})}
const edgeMat=new THREE.LineBasicMaterial({color:'#b7bdb2',transparent:true,opacity:.8,depthWrite:false});
const edgePts=[],edgeAll=[];GM.base=base.material;
LAYERS.forEach(([name,color,kind],li)=>{const polys=G[name];if(!polys||!polys.length)return;
  const thin=[],rest=[];for(const rg of polys){const r=rg[0];let A=0,P=0;const n=r.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;A+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1];P+=Math.hypot(r[2*j]-r[2*i],r[2*j+1]-r[2*i+1])}A=Math.abs(A)/2;rest.push(rg)}
  for(const [set,key] of [[rest,name],[thin,'track']]){if(!set.length)continue;
    const geo=new THREE.ShapeGeometry(shapesOf(set),2).rotateX(-Math.PI/2);
    const gm=groundMat(color,kind);GM[key]=gm;const m=new THREE.Mesh(geo,gm);m.renderOrder=-29+li;scene.add(m);}
  for(const rings of polys)for(const r of rings){const n=r.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;edgeAll.push(r[2*i]/10,.012,r[2*i+1]/10,r[2*j]/10,.012,r[2*j+1]/10)}}
  if(name==='paving'||name==='water'||name==='gravel')for(const rings of polys)for(const r of rings){const n=r.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;edgePts.push(r[2*i]/10,.01,r[2*i+1]/10,r[2*j]/10,.01,r[2*j+1]/10)}}
});
// the running path: one closed ribbon all the way round the park
{const P=RUN.track,n=P.length/2,w=RUN.w,pos=[],idx=[];
 for(let i=0;i<n;i++){const a=(i+n-1)%n,b=(i+1)%n;let tx=P[2*b]-P[2*a],tz=P[2*b+1]-P[2*a+1];const l=Math.hypot(tx,tz);tx/=l;tz/=l;pos.push(P[2*i]-tz*w/2,0,P[2*i+1]+tx*w/2,P[2*i]+tz*w/2,0,P[2*i+1]-tx*w/2)}
 for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(2*i,2*j,2*i+1,2*i+1,2*j,2*j+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*4),2));g.setIndex(idx);g.computeVertexNormals();
 const gm=groundMat('#d2c5a0',6);gm.side=THREE.DoubleSide;GM.track=gm;const m=new THREE.Mesh(g,gm);m.renderOrder=-24.6;scene.add(m)}
const rimMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});let rimMesh=null;
function buildRims(az){if(rimMesh){scene.remove(rimMesh);rimMesh.geometry.dispose()}
  const sx=Math.sin(az),sz=-Math.cos(az),pos=[],col=[];
  for(const name of ['park','meadow','forest','outlawn']){const polys=G[name];if(!polys)continue;
    for(const rings of polys)rings.forEach((r,ri)=>{const n=r.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}
      const sg=(A>0?1:-1)*(ri?-1:1);
      for(let i=0;i<n;i++){const j=(i+1)%n,ax=r[2*i]/10,az2=r[2*i+1]/10,bx=r[2*j]/10,bz=r[2*j+1]/10;let tx=bx-ax,tz=bz-az2;const l=Math.hypot(tx,tz);if(l<.05)continue;tx/=l;tz/=l;
        const ix=-tz*sg,iz=tx*sg;            // into the lawn
        const f=-(ix*sx+iz*sz);              // >0: edge faces the sun
        const lit=f>0,a0=Math.min(.45,Math.abs(f)*.6),w=lit?.16:.34,cr=lit?[1,.97,.84]:[.1,.17,.2];
        const o=lit?1:-1;                    // lit rim sits on the lawn, contact shadow falls on the path
        const cx=ax+ix*w*o,cz=az2+iz*w*o,dx=bx+ix*w*o,dz2=bz+iz*w*o;
        pos.push(ax,.014,az2,bx,.014,bz,dx,.014,dz2,ax,.014,az2,dx,.014,dz2,cx,.014,cz);
        col.push(...cr,a0,...cr,a0,...cr,0,...cr,a0,...cr,0,...cr,0)}})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));
  rimMat.side=THREE.DoubleSide;rimMesh=new THREE.Mesh(g,rimMat);rimMesh.renderOrder=-11;scene.add(rimMesh)}
{const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(edgePts,3));const ln=new THREE.LineSegments(lg,edgeMat);ln.renderOrder=-10;scene.add(ln)}
const edgeWc=new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false});
{const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(edgeAll,3));const ln=new THREE.LineSegments(lg,edgeWc);ln.renderOrder=-10;scene.add(ln)}
// ---------- streets: asphalt ribbons along centrelines traced from the plan (roads.json), with curbs, lane lines, crossings and names
{const RD=(await loadJSON(assets.roads)).roads;
 const asph=groundMat('#b0b2ac',7);GM.asph=asph;asph.polygonOffset=true;
 const curbPts=[],dashPts=[],zebra=[];
 function frames(R){const P=R.p,n=P.length;return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;return {x:p[0],z:p[1],tx,tz,nx:-tz,nz:tx,w:R.w[i]}})}
 const ALL=RD.map(frames);
 const inOther=(x,z,ri,pad=0)=>ALL.some((F2,rj)=>rj!==ri&&F2.some(f=>(f.x-x)**2+(f.z-z)**2<(f.w/2+pad)**2));
 RD.forEach((R,ri)=>{const F=ALL[ri],n=F.length,pos=[],idx=[];
   F.forEach(f=>{pos.push(f.x+f.nx*f.w/2,0,f.z+f.nz*f.w/2,f.x-f.nx*f.w/2,0,f.z-f.nz*f.w/2)});
   for(let i=0;i<n-1;i++)idx.push(2*i,2*i+2,2*i+1,2*i+1,2*i+2,2*i+3);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
   const m=new THREE.Mesh(g,asph);m.renderOrder=-12;scene.add(m);
   for(let i=0;i<n-1;i++){const a=F[i],b=F[i+1];const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
     for(const sg of [1,-1]){const ex=mx+(a.nx+b.nx)/2*sg*a.w/2,ez=mz+(a.nz+b.nz)/2*sg*a.w/2;if(inOther(ex,ez,ri,-.3))continue;{for(const ins of [0,.45]){const wa=a.w/2-ins,wb=b.w/2-ins;(ins?dashPts:curbPts).push(a.x+a.nx*wa*sg,.02,a.z+a.nz*wa*sg,b.x+b.nx*wb*sg,.02,b.z+b.nz*wb*sg)}}}
     if(i%4<2&&!inOther(mx,mz,ri,1))dashPts.push(a.x,.02,a.z,b.x,.02,b.z)}
   // crossings where side streets meet the crescent
   const cross=[];if(/Hoskin/.test(R.name))cross.push(n-8);if(/St Joseph|Wellesley Street East/.test(R.name))cross.push(7);if(/Wellesley Street West/.test(R.name))cross.push(7,n-8);
   for(const i of cross){const f=F[i];for(let k=-f.w/2+1;k<=f.w/2-1;k+=1.1)zebra.push([f.x+f.nx*k,f.z+f.nz*k,Math.atan2(f.tx,f.tz)])}
   // street name painted on the ground
   const mid=F[Math.floor(n*(/Crescent$/.test(R.name)?.5:.62))];const cv2=document.createElement('canvas');cv2.width=1024;cv2.height=96;const c2=cv2.getContext('2d');
   c2.font=`500 54px ${fontFamily}`;c2.fillStyle='rgba(255,255,255,.9)';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(R.name.toUpperCase().split('').join(String.fromCharCode(8202)),512,50);
   const tx=new THREE.CanvasTexture(cv2);tx.anisotropy=8;tx.colorSpace=THREE.SRGBColorSpace;
   const lab=new THREE.Mesh(new THREE.PlaneGeometry(32,3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));roadLabels.push(lab.material);
   let ang=Math.atan2(-mid.tz,mid.tx);if(Math.abs(ang)>Math.PI/2)ang+=Math.PI;lab.rotation.y=ang;lab.position.set(mid.x+mid.nx*(mid.w*.22),.03,mid.z+mid.nz*(mid.w*.22));lab.renderOrder=-8;scene.add(lab)});
 const lmat=(c,o)=>new THREE.LineBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
 for(const [pts,c,o] of [[curbPts,'#ffffff',.95],[dashPts,'#f4f2ea',.8]]){const lm=lmat(c,o);roadLines.push(lm);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const l=new THREE.LineSegments(g,lm);l.renderOrder=-9;scene.add(l)}
 const zg=new THREE.PlaneGeometry(.55,3.2).rotateX(-Math.PI/2);const zmat=new THREE.MeshBasicMaterial({color:'#f6f5ef',transparent:true,opacity:.9,depthWrite:false});roadLabels.push(zmat);const zm=new THREE.InstancedMesh(zg,zmat,zebra.length);
 const mz=new THREE.Matrix4(),qz=new THREE.Quaternion();zebra.forEach(([x,z,a],k)=>{qz.setFromAxisAngle(new THREE.Vector3(0,1,0),a);mz.compose(new THREE.Vector3(x,.025,z),qz,new THREE.Vector3(1,1,1));zm.setMatrixAt(k,mz)});zm.renderOrder=-8;scene.add(zm);
}
const builtA=scene.children.length;
// ---------- Tree Walk: raised boardwalk swept along the centreline traced from the plan (walk.json)
{const WK=await loadJSON(assets.walk);const P=WK.p,n=P.length,L=n-1;WALKP=P;
 // height profile: deck p11 gives 2.7 m max at a 5% slope; the rise and fall here are a guess until we get sections
 const hAt=i=>Math.max(.15,2.7*Math.min(1,i/54,(L-i)/47));
 const fr=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
   return {x:p[0],z:p[1],nx:-tz,nz:tx,h:hAt(i),w:Math.max(2,WK.w[i])}});
 function sweep(sec,mat,shadow=true){// sec: closed loop of [lateral(in half-widths or m), dy], lateral given as fn of frame
   const pos=[],idx=[],uv=[],m=sec.length;
   fr.forEach((f,i)=>{sec.forEach(([lat,dy],k)=>{const o=lat(f);pos.push(f.x+f.nx*o,f.h+dy,f.z+f.nz*o);uv.push(i,k/(m-1))})});
   for(let i=0;i<n-1;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m,c=a+m,d=b+m;idx.push(a,c,b,b,c,d)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const g2=g.toNonIndexed();g2.computeVertexNormals();const me=new THREE.Mesh(g2,mat);me.castShadow=shadow;me.receiveShadow=true;scene.add(me);return me}
 const pc=document.createElement('canvas');pc.width=256;pc.height=64;const pg=pc.getContext('2d');let ps=9;const pr=()=>(ps=(ps*16807)%2147483647)/2147483647;
 for(let k=0;k<7;k++){const l=Math.round(200+pr()*40);pg.fillStyle=`rgb(${l},${l-14},${l-34})`;pg.fillRect(k*256/7,0,256/7,64);
   for(let j=0;j<10;j++){pg.strokeStyle=`rgba(120,90,60,${.08+pr()*.1})`;pg.beginPath();const y=pr()*64;pg.moveTo(k*256/7,y);pg.lineTo((k+1)*256/7,y+(pr()-.5)*4);pg.stroke()}
   pg.fillStyle='rgba(70,50,35,.55)';pg.fillRect(k*256/7,0,1.6,64)}
 const plank=new THREE.CanvasTexture(pc);plank.wrapS=plank.wrapT=THREE.RepeatWrapping;plank.colorSpace=THREE.SRGBColorSpace;plank.anisotropy=8;
 const deckMat=new THREE.MeshLambertMaterial({color:'#e6dccb',map:plank,side:THREE.DoubleSide});GM.deck=deckMat;
 const corten=new THREE.MeshLambertMaterial({color:'#9c5432',side:THREE.DoubleSide});
 const hw=f=>f.w/2;
 sweep([[f=>-hw(f),0],[f=>hw(f),0],[f=>hw(f),-.3],[f=>-hw(f),-.3]].map(([l,d])=>[l,d]).reverse(),deckMat);
 for(const sgn of [-1,1]){
   sweep([[f=>sgn*(hw(f)-.02),1.02],[f=>sgn*(hw(f)+.1),1.02],[f=>sgn*(hw(f)+.1),1.1],[f=>sgn*(hw(f)-.02),1.1]],corten);
   sweep([[f=>sgn*(hw(f)+.02),.05],[f=>sgn*(hw(f)+.05),.05],[f=>sgn*(hw(f)+.05),1.02],[f=>sgn*(hw(f)+.02),1.02]],new THREE.MeshLambertMaterial({color:'#7f8a6e',transparent:true,opacity:.35,side:THREE.DoubleSide}),false);
 }
 // supports every 6 m
 const cols=[];for(let i=3;i<n-3;i+=6){const f=fr[i];if(f.h<.5)continue;for(const sgn of [-1,1])cols.push([f.x+f.nx*sgn*(hw(f)-.3),f.z+f.nz*sgn*(hw(f)-.3),f.h-.3])}
 const cg=new THREE.CylinderGeometry(.09,.09,1,8);cg.translate(0,.5,0);
 const cim=new THREE.InstancedMesh(cg,corten,cols.length);const mm=new THREE.Matrix4();
 cols.forEach(([x,z,h],k)=>{mm.makeScale(1,h,1);mm.setPosition(x,0,z);cim.setMatrixAt(k,mm)});cim.castShadow=true;scene.add(cim);
 // library copy: a 14 m stretch of the same deck, rails, mesh guard and posts
 MODELS.push({key:'walk',build:()=>{const g=new THREE.Group(),N=44,F=[];
  for(let i=0;i<N;i++){const t=i/(N-1)*14-7,x=t,z=Math.sin(t/3.2)*1.6,dz=Math.cos(t/3.2)*.5,l=Math.hypot(1,dz);F.push({x,z,nx:-dz/l,nz:1/l,h:1+(t+7)*.07,w:2})}
  const sw=(sec,mat)=>{const pos=[],idx=[],uv=[],m=sec.length;F.forEach((f,i)=>sec.forEach(([lat,dy],k)=>{const o=lat(f);pos.push(f.x+f.nx*o,f.h+dy,f.z+f.nz*o);uv.push(i,k/(m-1))}));
   for(let i=0;i<N-1;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m;idx.push(a,a+m,b,b,a+m,b+m)}
   const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);const g2=bg.toNonIndexed();g2.computeVertexNormals();g.add(new THREE.Mesh(g2,mat))};
  sw([[f=>-hw(f),0],[f=>hw(f),0],[f=>hw(f),-.3],[f=>-hw(f),-.3]].reverse(),deckMat);
  for(const sgn of [-1,1]){sw([[f=>sgn*(hw(f)-.02),1.02],[f=>sgn*(hw(f)+.1),1.02],[f=>sgn*(hw(f)+.1),1.1],[f=>sgn*(hw(f)-.02),1.1]],corten);
   sw([[f=>sgn*(hw(f)+.02),.05],[f=>sgn*(hw(f)+.05),.05],[f=>sgn*(hw(f)+.05),1.02],[f=>sgn*(hw(f)+.02),1.02]],new THREE.MeshLambertMaterial({color:'#7f8a6e',transparent:true,opacity:.35,side:THREE.DoubleSide}))}
  for(let i=3;i<N;i+=7){const f=F[i];for(const sgn of [-1,1]){const c=new THREE.Mesh(cg,corten);c.scale.set(1,f.h-.3,1);c.position.set(f.x+f.nx*sgn*(hw(f)-.3),0,f.z+f.nz*sgn*(hw(f)-.3));g.add(c)}}
  return g}});
}

BUILT.push(...scene.children.slice(builtA));
const shade=new THREE.Mesh(new THREE.PlaneGeometry(data.W,data.H),new THREE.ShadowMaterial({color:'#1f2a17',opacity:.38}));
shade.rotation.x=-Math.PI/2;shade.position.y=.05;shade.receiveShadow=true;scene.add(shade);
// render style: shadows multiply the ground, so paving goes violet-grey and grass goes deep blue-green, as in the design team's renders
const shadeR=new THREE.Mesh(shade.geometry,new THREE.ShadowMaterial({color:'#6f7d96',opacity:.92}));
shadeR.material.blending=THREE.CustomBlending;shadeR.material.blendSrc=THREE.DstColorFactor;shadeR.material.blendDst=THREE.ZeroFactor;
shadeR.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('mix( gl_FragColor.rgb, fogColor, fogFactor )','mix( gl_FragColor.rgb, vec3( 1.0 ), fogFactor )')).replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );','gl_FragColor = vec4( mix( vec3( 1.0 ), color, opacity * ( 1.0 - getShadowMask() ) ), 1.0 );')};
shadeR.rotation.x=-Math.PI/2;shadeR.position.y=.05;shadeR.receiveShadow=true;shadeR.visible=false;scene.add(shadeR);

const hemi=new THREE.HemisphereLight('#f4f6ee','#7c8468',2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fffaf0',2.2);sun.castShadow=true;
const sm=small?2048:4096;sun.shadow.mapSize.set(sm,sm);
Object.assign(sun.shadow.camera,{left:-330,right:330,top:260,bottom:-260,near:1,far:1200});
sun.shadow.bias=-.0001;sun.shadow.normalBias=.18;
sun.target.position.set(0,0,0);scene.add(sun,sun.target);

let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function lumpy(detail,amp,ph){const g=new THREE.IcosahedronGeometry(1,detail);const p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+amp*Math.sin(v.x*5.3+ph)*Math.cos(v.z*4.1-v.y*3.7+ph*2)+amp*.6*Math.sin(v.y*7+ph);v.multiplyScalar(n);if(v.y<-.3)v.y*=.7;p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g}
function merge(parts){
  let n=0;const gs=parts.map(([g,m])=>{const c=(g.index?g.toNonIndexed():g.clone());c.applyMatrix4(m);n+=c.attributes.position.count;return c});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
  for(const g of gs){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(pos,3));r.setAttribute('normal',new THREE.BufferAttribute(nor,3));r.setAttribute('uv',new THREE.BufferAttribute(uv,2));r.computeBoundingSphere();return r}
const cyl=new THREE.CylinderGeometry(.6,1,1,7,1,true);cyl.translate(0,.5,0);
function limb(a,b,r0){
  const d=new THREE.Vector3().subVectors(b,a),len=d.length();
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  return [cyl,new THREE.Matrix4().compose(a,q,new THREE.Vector3(r0,len,r0))]}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// study: crowns are faceted low-poly stones, each blob one of a few randomly pushed-about icosahedra (flat shaded)
const BLOBS=[11,23,37,53,71].map(sd=>{let h=sd;const r=()=>(h=(h*16807)%2147483647)/2147483647;const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,v=new THREE.Vector3(),key=new Map();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(3)+v.y.toFixed(3)+v.z.toFixed(3);let n=key.get(k);if(n==null){n=.8+r()*.34;key.set(k,n)}v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g});
function variant(t,blobs,{stems=1,cone=false,trunkR=.035}={}){
  const crown=[],wood=[];
  const tops=[];for(let s=0;s<stems;s++){const a=stems>1?s/stems*6.28:0,off=stems>1?.06:0;const base=V(Math.cos(a)*off*.4,0,Math.sin(a)*off*.4),top=V(Math.cos(a)*off,t,Math.sin(a)*off);wood.push(limb(base,top,trunkR/(stems>1?1.5:1)));tops.push(top)}
  blobs.forEach(([x,y,z,s,sy],i)=>{
    if(cone){const g=new THREE.ConeGeometry(1,1,16,1);g.translate(0,.5,0);crown.push([g,M(x,y,z,s,sy||s*1.6,s)]);return}
    crown.push([STUDY?BLOBS[(i*3+blobs.length)%BLOBS.length]:cards(Math.round(22+s*70)),M(x,y,z,s,(sy||s*.85),s,i)]);
    const from=tops[i%tops.length];if(Math.hypot(x,z)>.12)wood.push(limb(from,V(x*.75,y-.05*s,z*.75),trunkR*.45));
  });
  return {crown:merge(crown),wood:merge(wood)}}
// leaf cards: small textured quads scattered through a sphere, each lit as if it sat on the sphere's surface
function cards(n){const P=[],N=[],U=[];const q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Vector3(),nn=new THREE.Vector3();
  const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
  for(let k=0;k<n;k++){
    let u=rnd()*2-1,a=rnd()*6.283,rr=Math.pow(rnd(),.35);const sq=Math.sqrt(1-u*u);
    c.set(sq*Math.cos(a)*rr,u*rr*.9,sq*Math.sin(a)*rr);
    nn.copy(c).normalize();nn.y+=.35;nn.normalize();
    e.set(rnd()*6.28,rnd()*6.28,rnd()*6.28);q.setFromEuler(e);const sz=.42+rnd()*.24;
    for(const[cx,cy]of corners){const v=new THREE.Vector3(cx*sz,cy*sz,0).applyQuaternion(q).add(c);P.push(v.x,v.y,v.z);
      const vn=v.clone().normalize().lerp(nn,.6).normalize();N.push(vn.x,vn.y,vn.z);U.push((cx+1)/2,(cy+1)/2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g}
function ring(n,rad,y,s,jit=0,ph=0){const a=[];for(let i=0;i<n;i++){const t=i/n*6.28+ph;a.push([Math.cos(t)*rad*(1+jit*(rnd()-.5)),y+jit*.1*(rnd()-.5),Math.sin(t)*rad*(1+jit*(rnd()-.5)),s*(1+jit*.4*(rnd()-.5))])}return a}
const VARS=[
 variant(.32,[[0,.66,0,.5],...ring(6,.52,.6,.4,.5),[0,.9,0,.32]]),
 variant(.45,[...ring(5,.55,.78,.38,.4),[0,.92,0,.35],[0,.7,0,.3]],{trunkR:.03}),
 variant(.3,[[0,.6,0,.45,.3],...ring(7,.68,.55,.34,.4,.4)]),
 variant(.18,[[0,.35,0,.34,.5],[0,.6,0,.3,.5],[0,.83,0,.22,.4]],{trunkR:.03}),
 variant(.3,[[.2,.62,.1,.46],[-.35,.55,-.1,.4],[.05,.8,-.3,.38],[-.1,.7,.4,.36],[.45,.5,-.3,.3]]),
 variant(.08,[[0,.06,0,.42,.45],[0,.33,0,.34,.4],[0,.58,0,.24,.42]],{cone:true,trunkR:.03}),
 variant(.25,[[0,.55,0,.5,.4],...ring(4,.45,.5,.35,.5,.8)],{trunkR:.03}),
 variant(.38,ring(11,.55,.7,.24,.8).concat([[0,.85,0,.26],[.2,.6,.1,.22]]),{trunkR:.03}),
 variant(.33,[[.3,.62,0,.5],[-.25,.72,.15,.36],[.55,.5,-.2,.32],[.1,.85,-.1,.3]]),
 variant(.22,[[0,.6,0,.38],...ring(5,.45,.55,.3,.6)],{stems:3,trunkR:.03}),
];
const leafy=leafTex(),bare=leafy;
const crownMat=new THREE.MeshLambertMaterial(STUDY?{flatShading:true}:{map:leafy,alphaTest:.45,side:THREE.DoubleSide});
const woodMat=new THREE.MeshLambertMaterial({color:STUDY?'#c9c1b4':'#6a5644'});

// ---------- EZ-Tree test (MIT, Dan Greenheck): species-inspired procedural models baked offline to ez.json
// the study preset never loads the detailed models: every tree stays the simple one
const [EZ0,REF]=STUDY?[[],[]]:await Promise.all([loadEz(assets.ez),loadEz(assets.trees)]);if(!alive)return api;
// Trees rebuilt from the client's scans (tools/reftree) replace the EZ-Tree model of the same species
const EZ=mergeModels(EZ0,REF);
const ezLeafMats={};const ezLeafMat=(type,vc)=>{const key=type+(vc?'+vc':'');if(!ezLeafMats[key]){const t=new THREE.TextureLoader().load(assets.leaves[type],()=>{dirty=true});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  ezLeafMats[key]=new THREE.MeshLambertMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,vertexColors:!!vc})}return ezLeafMats[key]};
const EZV0=VARS.length,EZNAME={},EZALL={};
EZ.forEach((e,k)=>{const {crown,wood}=decodeTree(e);
  VARS.push({crown,wood,mat:ezLeafMat(e.leaf,!!e.l.c),ez:e.name,tag:e.tag,asp:e.asp});
  if(!(e.name in EZNAME))EZNAME[e.name]=EZV0+k;(EZALL[e.name]||(EZALL[e.name]=[])).push(EZV0+k)});
const pipZ=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))c=!c}return c};
const LARGE=[0,1,2,4,7,8,0,2],MED=[0,4,7,8,9,6,1],SMALL=[6,9,3,4,5],NEWV=[3,6,9,4,6,5];
seed=29;
const T=data.trees.map(([x,z,r,h,st],i)=>{
  const pool=st===3?NEWV:(r>7?LARGE:r>4.2?MED:SMALL);
  const v=pool[Math.floor(rnd()*pool.length)];
  const o={i,x,z,r:r*(.9+rnd()*.2),h:h*(.9+rnd()*.2),st,v,rot:rnd()*6.28,tone:rnd(),num:String(i+1).padStart(3,'0')};
  {const w=rnd(),pickW=L=>{let a=0;for(const [n,p] of L){a+=p;if(w<a)return n}return L[L.length-1][0]};
    o.sp=st===3?pickW([['White oak',.35],['Sugar maple',.2],['Hackberry',.2],['Tulip tree',.15],['Honey locust',.1]])
      :r>7?pickW([['Red oak',.36],['White oak',.12],['London planetree',.12],['Norway maple',.14],['Pin oak',.1],['European ash',.1],['Elm',.06]])
      :r>4.2?pickW([['Norway maple',.3],['Red oak',.15],['Honey locust',.13],['Pin oak',.1],['White oak',.1],['Butternut',.12],['Elm',.1]])
      :pickW([['Norway maple',.35],['Honey locust',.25],['Yellowwood',.2],['Butternut',.2]]);
    const vs=EZALL[o.sp];o.ev=vs?vs[i%vs.length]:null}
  return o});
const byVar=VARS.map(()=>[]);T.forEach(t=>{if(t.st!==1&&t.st!==2)byVar[t.v].push(t)});
const crowns=[],woods=[];
VARS.forEach((g,v)=>{const list=byVar[v];if(!list.length)return;
  const c=new THREE.InstancedMesh(g.crown,g.mat||crownMat,list.length),w=new THREE.InstancedMesh(g.wood,woodMat,list.length);
  c.castShadow=w.castShadow=true;c.userData.list=w.userData.list=list;
  list.forEach((t,k)=>{t.mesh=c;t.wood=w;t.k=k});crowns.push(c);woods.push(w);scene.add(c,w)});
// detailed EZ-Tree versions: shown for trees near the zoom target only
const ezCrowns=[],ezWoods=[];
{const byEz={};T.forEach(t=>{if(t.st!==1&&t.st!==2&&t.ev!=null)(byEz[t.ev]||(byEz[t.ev]=[])).push(t)});
 for(const ev in byEz){const g=VARS[ev],list=byEz[ev];
  const c=new THREE.InstancedMesh(g.crown,g.mat,list.length),w=new THREE.InstancedMesh(g.wood,woodMat,list.length);
  c.castShadow=w.castShadow=true;c.userData.list=w.userData.list=list;
  list.forEach((t,k)=>{t.emesh=c;t.ewood=w;t.ek=k});ezCrowns.push(c);ezWoods.push(w);crowns.push(c);woods.push(w);scene.add(c,w)}}
// Tree Walk focus: trees over or in front of the boardwalk thin out by half (screen-door, per instance) so the walk reads; trees west of it stay solid
const TREEFADE=.5;
const fadeMats=new Set([crownMat,woodMat,...VARS.map(g=>g.mat).filter(Boolean)]);
for(const m of fadeMats){const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float tfade;\nvarying float vTfade;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTfade=tfade;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTfade;').replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(vTfade>0.){float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(ign<vTfade)discard;}')};
  m.customProgramCacheKey=()=>'tfade|'+m.type+'|'+(m.vertexColors?1:0)+(m.map?1:0)+m.alphaTest;m.needsUpdate=true}
// each instanced mesh gets its own tfade attribute; the shared vertex data is referenced, not copied
for(const im of [...crowns,...woods]){const g=im.geometry,ng=new THREE.BufferGeometry();for(const k in g.attributes)ng.setAttribute(k,g.attributes[k]);ng.setIndex(g.index);for(const gr of g.groups)ng.addGroup(gr.start,gr.count,gr.materialIndex);
  ng.boundingSphere=g.boundingSphere;ng.boundingBox=g.boundingBox;ng.setAttribute('tfade',new THREE.InstancedBufferAttribute(new Float32Array(im.count),1));im.geometry=ng}
const TF=new Set();
function overWalk(t,ax,az){if(!WALKP.length)return false;
  {let bi=0,bd=1e9;for(let i=0;i<WALKP.length;i++){const d=Math.hypot(WALKP[i][0]-t.x,WALKP[i][1]-t.z);if(d<bd){bd=d;bi=i}}if(t.x<WALKP[bi][0]-Math.max(4,t.r*.7))return false}
  const reach=t.h*.55,ex=t.x+ax*reach,ez=t.z+az*reach,R=t.r*.9+2;
  for(let i=0;i<WALKP.length;i++){const [wx,wz]=WALKP[i];const dx=ex-t.x,dz=ez-t.z,L2=dx*dx+dz*dz||1;let u=((wx-t.x)*dx+(wz-t.z)*dz)/L2;u=Math.max(0,Math.min(1,u));if(Math.hypot(t.x+u*dx-wx,t.z+u*dz-wz)<R)return true}return false}
function setWalkFade(on){const d=new THREE.Vector3();cam.getWorldDirection(d);const l=Math.hypot(d.x,d.z)||1,ax=d.x/l,az=d.z/l;
  for(const t of T){if(t.st===1||t.st===2||!t.mesh)continue;const want=on&&overWalk(t,ax,az)?TREEFADE:0;if((t.tft||0)!==want||(t.tf||0)!==want){t.tft=want;if(t.tf==null)t.tf=0;TF.add(t)}}dirty=true}
function stepTreeFade(){if(!TF.size)return;for(const t of [...TF]){t.tf+=(t.tft-t.tf)*(reduce?1:.14);if(Math.abs(t.tf-t.tft)<.01){t.tf=t.tft;TF.delete(t)}
  for(const [m,k] of [[t.mesh,t.k],[t.wood,t.k],[t.emesh,t.ek],[t.ewood,t.ek]]){if(!m||k==null)continue;const a=m.geometry.attributes.tfade;if(a){a.array[k]=t.tf;a.needsUpdate=true}}}dirty=true}
function ezFocus(){try{return ezF()}catch(e){return null}}
function ezF(){if(zoneOn>=0){const Z=data.zones[zoneOn];return [Z.fc||Z.c,Math.max(Z.rx||60,Z.rz||60)+50]}if(featOn>=0)return [data.features[featOn].p,75];return null}
const ZERO=new THREE.Matrix4().makeScale(0,0,0);
const gone=T.filter(t=>t.st===1||t.st===2);
const ghost=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,12),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),gone.length);
const ringM=new THREE.InstancedMesh(new THREE.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false}),gone.length);
const stump=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false}),gone.length);
let hideGone=false;
ghost.userData.list=gone;gone.forEach((t,k)=>{t.mesh=ghost;t.k=k});scene.add(ghost,ringM,stump);

const SEAS={summer:{el:58,cols:['#6b8250','#5f7747','#7a8f56','#71874e','#86995e','#5a7046'],leaf:1},
 autumn:{el:38,cols:['#b5713f','#9c5a34','#c39446','#7d5a35','#8a8a4a','#a8683a'],leaf:1},
 winter:{el:22,cols:['#6e5f50','#63564a','#76695a'],leaf:0}};
let OUT_COLS=['#b9c3a4','#b1bb9b','#c1caad'];
const bldMat=new THREE.MeshLambertMaterial({color:'#e2e2de'}),bldEdge=new THREE.LineBasicMaterial({color:'#b9b8b0',transparent:true});
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s3=new THREE.Vector3(),p3=new THREE.Vector3(),col=new THREE.Color(),up=new THREE.Vector3(0,1,0),fade=new THREE.Color('#e4e6dc');
let hovered=null,found=null;const GROW=new Set(),easeG=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;let lastG=0;
// Each tree has a simple and a detailed model; only one shows. Hidden instances aren't drawn at all: visible trees are
// packed at the front of each instanced mesh and mesh.count stops there (a zero-scaled instance still costs every vertex).
// t.k / t.ek are the tree's current slot in its simple / detailed mesh (null when it isn't shown there).
const packN=new Map();
function pack(mesh,wood,t,mat,c){const i=packN.get(mesh)||0;packN.set(mesh,i+1);mesh.setMatrixAt(i,mat);wood.setMatrixAt(i,mat);mesh.setColorAt(i,c);mesh.userData.list[i]=t;
  for(const m of [mesh,wood]){const a=m.geometry.attributes.tfade;if(a)a.array[i]=t.tf||0}return i}
function paint(){
  const S=SEAS[season],EZF=ezFocus();packN.clear();
  for(const t of T){
    if(SKIP.has(t.i)&&t.mesh){if(t.st===1||t.st===2){for(const g of [ghost,ringM,stump])g.setMatrixAt(t.k,ZERO)}else t.k=t.ek=null;continue}
    const on=!SKIP.has(t.i)&&(filter<0||filter===t.st),hi=t===hovered||t===found;if(t.g==null)t.g=0;if(reduce)t.g=hi?1:0;else if(t.g!==(hi?1:0))GROW.add(t);const ge=easeG(t.g);
    q.setFromAxisAngle(up,t.rot);
    if(t.st===1||t.st===2){
      const vis=(on&&!hideGone?1:0.0001)*Math.max(treeGrow(t),1e-4),R0=Math.min(2.8,Math.max(1.8,t.r*.35))*(1+.15*ge);
      p3.set(t.x,.6,t.z);s3.set(R0*1.4*vis,1.2*vis,R0*1.4*vis);m4.compose(p3,q,s3);ghost.setMatrixAt(t.k,m4);
      col.set(STATUS[t.st].c);if(hi)col.offsetHSL(0,0,.12);
      p3.set(t.x,.14,t.z);s3.set(R0*vis,1,R0*vis);m4.compose(p3,q,s3);ringM.setMatrixAt(t.k,m4);ringM.setColorAt(t.k,col);
      p3.set(t.x,.15,t.z);s3.set(.4*vis,1,.4*vis);m4.compose(p3,q,s3);stump.setMatrixAt(t.k,m4);stump.setColorAt(t.k,col);
      continue}
    const k=(1+.035*ge)*Math.max(treeGrow(t),1e-4);
    p3.set(t.x,0,t.z);s3.set(t.r*k,t.h*k,t.r*k);m4.compose(p3,q,s3);
    const ez=t.emesh&&EZF&&Math.hypot(t.x-EZF[0][0],t.z-EZF[0][1])<EZF[1];
    col.set(S.cols[Math.floor(t.tone*S.cols.length)]);
    if(STUDY)col.set(t.st===3?STY.study.treeNew:S.cols[0]).offsetHSL(0,0,(t.tone-.5)*.04);
    if(style==='render'&&t.st===3&&t.r<3.4&&t.tone>.55)col.set(t.tone>.8?'#f7e6e9':'#ecc6d0');
    if(filter>=0&&!on)col.lerp(fade,.9);
    if(filter>=0&&on&&season!=='winter')col.lerp(new THREE.Color(STATUS[t.st].c),.35);
    if(hi)col.offsetHSL(0,.06,.14);
    if(ez){t.ek=pack(t.emesh,t.ewood,t,m4,col);t.k=null}else{t.k=pack(t.mesh,t.wood,t,m4,col);t.ek=null}
  }
  crowns.forEach((c,j)=>{c.count=woods[j].count=packN.get(c)||0;for(const m of [c,woods[j]]){const a=m.geometry.attributes.tfade;if(a)a.needsUpdate=true}});
  for(const c of [...crowns,...woods,ghost,ringM,stump]){c.instanceMatrix.needsUpdate=true;if(c.instanceColor)c.instanceColor.needsUpdate=true;c.computeBoundingSphere()}
  if(!STUDY){crownMat.map=S.leaf?leafy:bare;crownMat.needsUpdate=true}dirty=true;shadowDirty=true;
}
const outside=[],outCrown=crownMat.clone(),outWood=woodMat.clone();outCrown.transparent=true;outCrown.opacity=.7;outCrown.depthWrite=false;outWood.transparent=true;outWood.opacity=0;outWood.visible=false;outWood.depthWrite=false;outCrown.defines={USE_EFADE:''};outWood.defines={USE_EFADE:''};
{const groups=[0,2,4,1];const lists=groups.map(()=>[]);seed=5;
 data.outside.filter(([x,z])=>!STUDY&&parkR(x,z)+edgeNoise(x,z)<FOGK[1]&&planEdge(x,z)<2).forEach(([x,z,r])=>lists[Math.floor(rnd()*groups.length)].push({x,z,r,h:Math.min(22,6+r*1.5)*(.9+rnd()*.2),rot:rnd()*6.28,tone:rnd()}));
 lists.forEach((list,gi)=>{if(!list.length)return;const v=VARS[groups[gi]];
  const ef=new THREE.InstancedBufferAttribute(new Float32Array(list.map(t=>elemFade(t.x,t.z))),1),cg=v.crown.clone(),wg=v.wood.clone();cg.setAttribute('efade',ef);wg.setAttribute('efade',ef);
  const c=new THREE.InstancedMesh(cg,outCrown,list.length),w=new THREE.InstancedMesh(wg,outWood,list.length);c.renderOrder=w.renderOrder=2;
  list.forEach((t,k)=>{q.setFromAxisAngle(up,t.rot);m4.compose(p3.set(t.x,0,t.z),q,s3.set(t.r,t.h,t.r));c.setMatrixAt(k,m4);w.setMatrixAt(k,m4)});
  c.userData.list=list;outside.push(c);scene.add(c,w)});
}
function paintOutside(){const S=SEAS[season];for(const c of outside){c.userData.list.forEach((t,k)=>{col.set(season==='summer'?OUT_COLS[Math.floor(t.tone*3)]:S.cols[Math.floor(t.tone*S.cols.length)]);if(filter>=0)col.lerp(fade,.6);c.setColorAt(k,col)});c.instanceColor.needsUpdate=true}}

const builtB=scene.children.length;
// ---------- surrounding buildings: Overture Maps footprints (OSM + others), heights from the same source
const BLD=await loadJSON(assets.buildings);if(!alive)return api;
const BCOL={stone:'#d8ccb4',brick:'#ad6c52',concrete:'#c2bfb7',glass:'#9aaab4',other:'#d9d5cb'},BROOF={stone:'#9c948a',brick:'#7d6a60',concrete:'#b3b0a8',glass:'#a9b2b6',other:'#c4c0b6'};
const NAMEDCOL={'Ontario Legislative Building':'#b98d78','Whitney Block':'#cfc1a8','Hart House':'#cdbfa3','Soldiers\' Tower':'#cdbfa3','Victoria College':'#a9705a'};
const bMats=[];const bKinds=['stone','brick','concrete','glass','other'];const BWp={},BR={};
for(const k of bKinds)BWp[k]=facadeTex(k,true)
const roofCache={},wallCache={};
function wallMat(k,colr){const key=k+colr;if(!wallCache[key]){const m=new THREE.MeshLambertMaterial({color:colr,map:BWp[k]});m.userData={k,col:colr};wallCache[key]=m;bMats.push(m)}return wallCache[key]}
function roofMat(k){if(!roofCache[k]){const m=new THREE.MeshLambertMaterial({color:BROOF[k]});m.userData={roof:k};roofCache[k]=m;bMats.push(m)}return roofCache[k]}
const shp=(P,H)=>{const sh=new THREE.Shape(P.map(([x,z])=>new THREE.Vector2(x,-z)));for(const h of (H||[]))sh.holes.push(new THREE.Path(h.map(([x,z])=>new THREE.Vector2(x,-z))));return sh};
for(const b of BLD){
  // the city thins out away from the park: buildings past the fade are left out altogether
  let bf=0;{let cx=0,cz=0;for(const p of b.p){cx+=p[0];cz+=p[1]}cx/=b.p.length;cz/=b.p.length;if(parkR(cx,cz)+edgeNoise(cx,cz)>FOGK[1]+.05||planEdge(cx,cz)>2)continue;bf=elemFade(cx,cz)}
  const k=b.mat==='stone'||b.mat==='brick'||b.mat==='concrete'||b.mat==='glass'?b.mat:(b.h>30?'concrete':'other');
  const colr=NAMEDCOL[b.n]||BCOL[k],H=b.h*.9;
  const g=new THREE.ExtrudeGeometry(shp(b.p,b.holes),{depth:H,bevelEnabled:false,curveSegments:2});g.rotateX(-Math.PI/2);withFade(g,bf);
  const m=new THREE.Mesh(g,[roofMat(k),wallMat(k,colr)]);m.castShadow=m.receiveShadow=true;scene.add(m);
  scene.add(new THREE.LineSegments(withFade(new THREE.EdgesGeometry(g,30),bf),bldEdge));
  if(b.rf){const rh=Math.min(4.5,Math.max(2,Math.sqrt(Math.abs(b.p.reduce((a,p,i)=>{const q=b.p[(i+1)%b.p.length];return a+p[0]*q[1]-q[0]*p[1]},0))/2)*.12));
    const r=new THREE.ExtrudeGeometry(shp(b.rf),{depth:rh,bevelEnabled:true,bevelThickness:.01,bevelSize:-0.01,bevelSegments:1,curveSegments:2});r.rotateX(-Math.PI/2);r.translate(0,H,0);withFade(r,bf);
    const rm=new THREE.Mesh(r,roofMat(k));rm.castShadow=true;scene.add(rm);scene.add(new THREE.LineSegments(withFade(new THREE.EdgesGeometry(r,30),bf),bldEdge))}
  if(b.h>28){const P=b.p;let cx=0,cz=0;for(const p of P){cx+=p[0];cz+=p[1]}cx/=P.length;cz/=P.length;
    const u=new THREE.Mesh(withFade(new THREE.BoxGeometry(7,3,5),bf),roofMat('concrete'));u.position.set(cx,H+1.5,cz);u.castShadow=true;scene.add(u)}}

// faded buildings mix toward the paper colour; their outlines fade out instead of turning paper-white against the ground
for(const m of [...bMats,bldEdge])m.defines={...(m.defines||{}),USE_EFADE:''};bldEdge.defines.EFADE_ALPHA='';
// --- The Heart: boulders, stone platform, water feature (positions traced from the concept plan, p4) ---
{
const PXS=3200/data.W,hx=u=>(1369+u/3)/PXS-data.W/2,hz=v=>(824+v/3)/PXS-data.H/2,hm=p=>p/15.36;
let hs=7;const hr=()=>(hs=(hs*16807)%2147483647)/2147483647;
function rockGeo(seedv,detail=1){hs=seedv;const g=new THREE.IcosahedronGeometry(1,detail);const p=g.attributes.position,v=new THREE.Vector3(),key=new Map();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(3)+v.y.toFixed(3)+v.z.toFixed(3);let n=key.get(k);if(n==null){n=.78+hr()*.38;key.set(k,n)}
    v.multiplyScalar(n);v.x*=1.05;v.z*=.95;v.y=v.y*.62;if(v.y<-.05)v.y=-.05+(v.y+.05)*.15;p.setXYZ(i,v.x,v.y+.05,v.z)}
  g.computeVertexNormals();return g}
function paverGeo(seedv){hs=seedv;const sides=5+Math.floor(hr()*3);const g=new THREE.CylinderGeometry(1,1,1,sides,1).toNonIndexed();const p=g.attributes.position,v=new THREE.Vector3(),key=new Map();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.atan2(v.z,v.x).toFixed(2);let n=key.get(a);if(n==null){n=.82+hr()*.3;key.set(a,n)}
    if(Math.hypot(v.x,v.z)>.01){v.x*=n;v.z*=n}if(v.y>0){v.x*=.94;v.z*=.94}p.setXYZ(i,v.x,v.y+.5,v.z)}
  g.computeVertexNormals();return g}
const stoneCols=['#d6d0c4','#cbc4b6','#bfb8aa','#ddd7cc','#b3ada1','#c8c1b2'];
const rockMat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.92,metalness:0,flatShading:true});
const wetMat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.25,metalness:.05,flatShading:true});
function place(list,geos,mat,shadow=true,colsArr=stoneCols){
  const per=geos.map(()=>[]);list.forEach((r,i)=>per[i%geos.length].push(r));
  per.forEach((arr,gi)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(geos[gi],mat,arr.length);im.castShadow=shadow;im.receiveShadow=true;
    const col=new THREE.Color();arr.forEach(([x,z,sx,sy,sz,ry],k)=>{im.setMatrixAt(k,M(x,0,z,sx,sy,sz,ry));col.set(colsArr[(k*7+gi)%colsArr.length]);im.setColorAt(k,col)});
    scene.add(im)})}
const RG=[1,2,3,4,5,6].map(i=>rockGeo(i*977+13)),PG=[1,2,3,4].map(i=>paverGeo(i*331+5)),SG=[1,2,3].map(i=>paverGeo(i*71+9));
// seating boulders: [u,v,diameter px] on the 1230x1077 trace
const B=[[395,125,12],[425,100,11],[430,130,12],[402,150,13],[420,168,11],[385,180,12],[362,186,10],[415,186,11],
 [335,236,13],[348,256,12],[322,266,11],[282,256,10],[310,286,14],[328,298,13],[300,302,11],[345,288,12],[356,318,11],[352,352,12],[307,405,11],
 [470,634,15],[503,628,14],[444,660,14],[480,665,15],[530,668,15],[508,690,16],[470,700,13],[548,708,14],[575,712,14],[522,732,15],[552,770,15],[562,804,13],[600,814,13],
 [450,820,18],[500,852,17],[518,862,14],[545,842,16],[572,836,12],[665,855,16],[420,795,10],[600,860,12],[640,830,11]];
const rocks=[];hs=99;B.forEach(([u,v,d])=>{const m=hm(d)*(1.05+hr()*.2);rocks.push([hx(u),hz(v),m*.55,m*(.5+hr()*.25),m*(.42+hr()*.12),hr()*6.28])});
place(rocks,RG,rockMat);
// flexible performance platform: cut-stone pavers at seat-wall height
const P=[[312,490],[340,488],[366,500],[298,515],[326,512],[352,512],[378,518],[318,537],[344,536],[370,538],[330,560],[356,560],[382,562],[346,582],[372,580],[348,645]];
const pav=[];hs=5;P.forEach(([u,v])=>{const r=hm(12.5)*(.9+hr()*.2);pav.push([hx(u),hz(v),r,.42+hr()*.08,r,hr()*6.28])});
place(pav,PG,rockMat,true,['#ddd6c8','#d2cbbd','#e4dfd4','#cfc7b8']);
// wet stone slabs in the water feature
const SL=[[482,786,22],[516,790,20],[505,822,20],[470,826,18],[545,822,18],[530,850,16],[566,808,14],[490,806,14]];
const slabs=[];hs=21;SL.forEach(([u,v,d])=>{const r=hm(d)*.55;slabs.push([hx(u),hz(v),r,.14+hr()*.06,r*(.85+hr()*.2),hr()*6.28])});
place(slabs,SG,wetMat,true,['#9fb3b6','#8ea4a8','#a9bcbe']);
// gravel and pebble margins
const peb=[];hs=3;const patch=(u,v,R,n)=>{for(let i=0;i<n;i++){const a=hr()*6.28,d=Math.sqrt(hr())*R,s=.12+hr()*.22;peb.push([hx(u+Math.cos(a)*d),hz(v+Math.sin(a)*d*.8),s,s*.7,s*.85,hr()*6.28])}};
patch(388,772,38,70);patch(630,815,52,110);patch(610,760,30,40);patch(440,745,26,30);
if(!STUDY)place(peb,RG.slice(0,3),rockMat,false);
// shallow water sheet + mist from the fog jets
const wx=hx(515),wz=hz(720);
const wc=document.createElement('canvas');wc.width=wc.height=128;const wg=wc.getContext('2d'),wr=wg.createRadialGradient(64,64,10,64,64,64);wr.addColorStop(0,'#fff');wr.addColorStop(.6,'#bbb');wr.addColorStop(1,'#000');wg.fillStyle=wr;wg.fillRect(0,0,128,128);
const water=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#b4ccd2',roughness:.08,metalness:.1,transparent:true,opacity:.6,alphaMap:new THREE.CanvasTexture(wc),depthWrite:false}));
water.visible=!STUDY;water.scale.set(hm(95),1,hm(80));water.position.set(wx,.06,wz);water.receiveShadow=true;scene.add(water);
const mc=document.createElement('canvas');mc.width=mc.height=128;const mg=mc.getContext('2d'),grd=mg.createRadialGradient(64,64,0,64,64,64);
grd.addColorStop(0,'rgba(255,255,255,.9)');grd.addColorStop(.5,'rgba(255,255,255,.35)');grd.addColorStop(1,'rgba(255,255,255,0)');mg.fillStyle=grd;mg.fillRect(0,0,128,128);
const mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;hs=41;
for(let i=0;i<(STUDY?0:22);i++){const a=hr()*6.28,d=Math.sqrt(hr())*hm(85);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,opacity:.22+hr()*.22,depthWrite:false}));
  const s=3+hr()*4;sp.scale.set(s,s*.7,1);sp.position.set(wx+Math.cos(a)*d,.6+hr()*1.4,wz+Math.sin(a)*d*.85);scene.add(sp)}
// fine jets
const jg=new THREE.CylinderGeometry(.05,.09,1,6,1,true);jg.translate(0,.5,0);hs=77;
const jets=new THREE.InstancedMesh(jg,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false}),24);
for(let i=0;i<24;i++){const a=hr()*6.28,d=Math.sqrt(hr())*hm(60);jets.setMatrixAt(i,M(wx+Math.cos(a)*d,0,wz+Math.sin(a)*d*.85,1,1.2+hr()*1.8,1))}
if(!STUDY)scene.add(jets);
// library copies
const grpInst=(list,geos,mat,colsArr=stoneCols)=>{const g=new THREE.Group(),per=geos.map(()=>[]);list.forEach((r,i)=>per[i%geos.length].push(r));
  per.forEach((arr,gi)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(geos[gi],mat,arr.length),col=new THREE.Color();
    arr.forEach(([x,z,sx,sy,sz,ry],k)=>{im.setMatrixAt(k,M(x,0,z,sx,sy,sz,ry));col.set(colsArr[(k*7+gi)%colsArr.length]);im.setColorAt(k,col)});g.add(im)});return g};
const mid=l=>[l.reduce((a,r)=>a+r[0],0)/l.length,l.reduce((a,r)=>a+r[1],0)/l.length],shift=(l,[cx,cz])=>l.map(([x,z,...r])=>[x-cx,z-cz,...r]);
MODELS.push({key:'boulders',build:()=>{hs=123;const l=[];for(let i=0;i<5;i++){const m=hm(12)*(1.05+hr()*.25),a=i/5*6.28+hr(),d=i?1.3+hr()*.5:0;l.push([Math.cos(a)*d,Math.sin(a)*d,m*.55,m*(.5+hr()*.25),m*(.42+hr()*.12),hr()*6.28])}return grpInst(l,RG,rockMat)}},
 {key:'platform',build:()=>grpInst(shift(pav,mid(pav)),PG,rockMat,['#ddd6c8','#d2cbbd','#e4dfd4','#cfc7b8'])},
 {key:'water',build:()=>{const c=[wx,wz],g=grpInst(shift(slabs,c),SG,wetMat,['#9fb3b6','#8ea4a8','#a9bcbe']);
   const w=water.clone();w.position.set(0,.06,0);g.add(w);hs=77;const j=new THREE.InstancedMesh(jg,jets.material,24);for(let i=0;i<24;i++){const a=hr()*6.28,d=Math.sqrt(hr())*hm(60);j.setMatrixAt(i,M(Math.cos(a)*d,0,Math.sin(a)*d*.85,1,1.2+hr()*1.8,1))}g.add(j);return g}});
}

// ---------- Café pavilion and public washrooms (architecture.js)
const {ARCH,archMat,TXA,AM,inst,makeCafe,makeWash}=createArchitecture();
{const cafe=makeCafe();cafe.position.set(CAFE.c[0],0,CAFE.c[1]);scene.add(cafe);
 const w=makeWash();w.position.set(CAFE.wash.c[0],0,CAFE.wash.c[1]);scene.add(w)}
MODELS.push({key:'cafe',build:makeCafe},{key:'wash',build:makeWash});

// ---------- Seating from the deck's "Design Details | Seating" page (p. 55): linear benches along the paths, picnic tables in the lawns, gateway seat walls.
// Positions, lengths and angles are read from the concept plan (run.json); the furniture itself is modelled after the p. 55 drawings.
{const FM={tim:archMat('#c4ad8e',{map:TXA.fir}),steel:archMat('#4c4945'),stone:archMat('#d9d3c7',{side:THREE.DoubleSide}),timD:archMat('#c4ad8e',{map:TXA.fir,side:THREE.DoubleSide})},UB=new THREE.BoxGeometry(1,1,1);
 const at=(x,z,a,lx,lz)=>[x+Math.cos(a)*lx-Math.sin(a)*lz,z+Math.sin(a)*lx+Math.cos(a)*lz];
 function benchSet(list){const wood=[],metal=[];for(const [x,z,a,L,s] of list){const ry=-a;
   for(const dz of [-.17,0,.17])wood.push([...sp(x,z,a,0,dz,.45),L,.05,.15,ry]);
   if(s){wood.push([...sp(x,z,a,0,-s*.3,.63),L,.11,.04,ry],[...sp(x,z,a,0,-s*.32,.8),L,.11,.04,ry])}
   const k=Math.max(2,Math.round(L/1.9)+1);for(let i=0;i<k;i++){const lx=-L/2+.25+(L-.5)*i/(k-1);metal.push([...sp(x,z,a,lx,0,.215),.05,.43,.44,ry]);
     if(s)metal.push([...sp(x,z,a,lx,-s*.31,.64),.05,.5,.04,ry]);
     if(s&&(i===0||i===k-1||i%2===0))metal.push([...sp(x,z,a,lx,s*.02,.66),.045,.035,.5,ry],[...sp(x,z,a,lx,s*.24,.56),.045,.2,.04,ry])}}
   return [wood,metal]}
 function sp(x,z,a,lx,lz,y){const [px,pz]=at(x,z,a,lx,lz);return [px,y,pz]}
 function tableSet(list){const wood=[],metal=[];for(const [x,z,a] of list){const ry=-a,L=1.9;
   for(const dz of [-.3,-.1,.1,.3])wood.push([...sp(x,z,a,0,dz,.75),L,.045,.18,ry]);
   for(const sd of [-1,1])for(const dz of [.62,.8])wood.push([...sp(x,z,a,0,sd*dz,.45),L,.045,.16,ry]);
   for(const lx of [-.62,.62]){metal.push([...sp(x,z,a,lx,0,.41),.05,.05,1.72,ry],[...sp(x,z,a,lx,0,.7),.05,.05,.72,ry]);for(const sd of [-1,1])metal.push([...sp(x,z,a,lx,sd*.3,.36),.05,.72,.06,ry])}}
   return [wood,metal]}
 const grp=([wood,metal])=>{const g=new THREE.Group();g.add(inst(UB,FM.tim,wood),inst(UB,FM.steel,metal));return g};
 function sweep(pl,w,y0,y1,mat){const n=pl.length,pos=[],idx=[];for(let i=0;i<n;i++){const a=pl[Math.max(0,i-1)],b=pl[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const [x,z]=pl[i];
    pos.push(x-tz*w/2,y0,z+tx*w/2,x-tz*w/2,y1,z+tx*w/2,x+tz*w/2,y1,z-tx*w/2,x+tz*w/2,y0,z-tx*w/2)}
   for(let i=0;i<n-1;i++){const o=4*i,q=o+4;for(const [a,b] of [[0,1],[1,2],[2,3]])idx.push(o+a,q+a,o+b,o+b,q+a,q+b)}
   const e=4*(n-1);idx.push(0,1,2,0,2,3,e,e+2,e+1,e,e+3,e+2);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const g2=g.toNonIndexed();g2.computeVertexNormals();
   g2.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:g2.attributes.position.count},(_,i)=>[g2.attributes.position.getX(i)*.8,g2.attributes.position.getZ(i)*.8]).flat(),2));
   const m=new THREE.Mesh(g2,mat);m.castShadow=m.receiveShadow=true;return m}
 // seat wall: a low stone wall that follows the gateway curve, with a timber seat let into the middle stretch
 function seatWall(pl){const g=new THREE.Group();g.add(sweep(pl,.62,0,.44,FM.stone));const n=pl.length,a=Math.round(n*.16),b=Math.round(n*.84);if(b-a>=2)g.add(sweep(pl.slice(a,b+1),.5,.44,.49,FM.timD));return g}
 if(!STUDY)scene.add(grp(benchSet(RUN.benches)),grp(tableSet(RUN.tables)));
 for(const wl of RUN.walls){const pl=[];for(let i=0;i<wl.length;i+=2)pl.push([wl[i],wl[i+1]]);scene.add(seatWall(pl))}
 MODELS.push({key:'bench',build:()=>grp(benchSet([[0,0,0,4.2,1]]))},{key:'picnic',build:()=>grp(tableSet([[0,0,0]]))},
  {key:'seatwall',build:()=>{const pl=[];for(let i=0;i<=24;i++){const t=-.75+1.5*i/24;pl.push([Math.sin(t)*4.2,(1-Math.cos(t))*4.2])}return seatWall(pl)}});
}

BUILT.push(...scene.children.slice(builtB));
// study: every built object (buildings, café, washrooms, Tree Walk, boulders, seat walls) in one plain clay, like a massing model.
// Ground (basic materials), trees and shadows keep their own materials.
if(STUDY){const keep=new Set([...crowns,...woods,ghost,ringM,stump]),cache=new Map();
  const clay=(m,fade)=>{const key=(fade?'f':'')+(m.transparent?'t'+m.opacity:'')+(m.side===THREE.DoubleSide?'d':'');
    if(!cache.has(key)){const c=new THREE.MeshLambertMaterial({color:STY.study.clay,side:m.side,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite});if(fade)c.defines={USE_EFADE:''};cache.set(key,c)}return cache.get(key)};
  scene.traverse(o=>{if(!o.isMesh||keep.has(o))return;const one=m=>m&&(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial)&&m!==crownMat&&m!==woodMat?clay(m,!!o.geometry?.attributes?.efade):m;
    o.material=Array.isArray(o.material)?o.material.map(one):one(o.material)})}
// ---------- zones: organic outlines traced along the paths and planting edges (data.zones[i].poly)
const zoneFill=[],zoneLine=[],zoneFade=[];
const zmat=(color,op,ro)=>{const m=new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,depthTest:false});return m};
function bandGeo(P,w){// thin band just inside the outline
  const n=P.length,pos=[],idx=[];let area=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}const sg=area>0?1:-1;
  for(let i=0;i<n;i++){const p0=P[(i-1+n)%n],p=P[i],p1=P[(i+1)%n];let ax=p[0]-p0[0],az=p[1]-p0[1],bx=p1[0]-p[0],bz=p1[1]-p[1];const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;
    let nx=-(az/la+bz/lb),nz=(ax/la+bx/lb);const ln=Math.hypot(nx,nz)||1;nx/=ln;nz/=ln;nx*=sg;nz*=sg;
    pos.push(p[0],0,p[1],p[0]-nx*w,0,p[1]-nz*w)}
  for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(2*i,2*j,2*i+1,2*i+1,2*j,2*j+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);return g}
const toShape=P=>new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));
// hover overlay: a fine grid of hairline crosses with a crisp outline. White (normal blending) on every zone but The Heart,
// which keeps Canopy crosses over a paper wash and a multiplied Lichen tint on its pale paving (Gabriel, Dec 17)
const HATCH_GREEN='#2f3d24',HATCH_DARK=i=>data.zones[i]?.key==='the-heart';
const HATCH_M=2.8,HATCH_LW='0.6',HATCH_ARM='0.24';// metres between crosses at the overview (scaled with zoom, about 6 px apart); line width in CSS px; arm half-length in tiles
const hatchTex=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);hatchTex.wrapS=hatchTex.wrapT=THREE.RepeatWrapping;hatchTex.needsUpdate=true;// only carries the uv transform; the crosses are drawn in the shader
const zoneHatch=[],zoneEdge=[],zoneTint=[];
const multiply=m=>{m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.DstColorFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.premultipliedAlpha=true};
data.zones.forEach((z,i)=>{const P=z.poly[0];
  const fill=new THREE.Mesh(new THREE.ShapeGeometry(toShape(P)).rotateX(-Math.PI/2),zmat('#f4f4f1',.12));
  const hm=zmat(HATCH_DARK(i)?HATCH_GREEN:'#fdfcf8',0);hm.alphaMap=hatchTex;
  // crosses drawn analytically (not sampled), so they stay hairline-crisp at any zoom
  hm.onBeforeCompile=sh=>{sh.uniforms.hpx={value:Math.min(devicePixelRatio,2)};
    sh.fragmentShader='uniform float hpx;\n'+sh.fragmentShader.replace('#include <alphamap_fragment>',`
      vec2 hg=vAlphaMapUv,hf=fract(hg)-.5,hw=max(fwidth(hg),vec2(1e-5));
      float hl=${HATCH_LW}*hpx*.5,ha=${HATCH_ARM};
      float hx=clamp(.5+(hl-abs(hf.y)/hw.y),0.,1.)*clamp(.5+(ha-abs(hf.x))/hw.x,0.,1.);
      float hy=clamp(.5+(hl-abs(hf.x)/hw.x),0.,1.)*clamp(.5+(ha-abs(hf.y))/hw.y,0.,1.);
      diffuseColor.a*=max(hx,hy);`)};
  hm.customProgramCacheKey=()=>'qpn-hatch';
  const hatch=new THREE.Mesh(new THREE.ShapeGeometry(toShape(P)).rotateX(-Math.PI/2),hm);
  const edge=new THREE.Mesh(bandGeo(P,.32),zmat(HATCH_DARK(i)?HATCH_GREEN:'#fdfcf8',0));edge.material.side=THREE.DoubleSide;
  const tint=new THREE.Mesh(new THREE.ShapeGeometry(toShape(P)).rotateX(-Math.PI/2),zmat('#e1e6cc',0));
  if(HATCH_DARK(i))multiply(tint.material);
  tint.renderOrder=20.2;hatch.renderOrder=20.5;edge.renderOrder=21.5;
  for(const o of [tint,hatch,edge]){o.position.y=.3;scene.add(o)}
  zoneTint.push(tint);zoneHatch.push(hatch);zoneEdge.push(edge);
  const line=new THREE.Mesh(bandGeo(P,.45),zmat('#ffffff',.95));line.material.side=THREE.DoubleSide;
  // everything outside this zone, washed out while it is hovered
  const big=new THREE.Shape([new THREE.Vector2(-data.W*1.5,-data.H*1.5),new THREE.Vector2(data.W*1.5,-data.H*1.5),new THREE.Vector2(data.W*1.5,data.H*1.5),new THREE.Vector2(-data.W*1.5,data.H*1.5)]);
  big.holes.push(new THREE.Path(P.map(p=>new THREE.Vector2(p[0],-p[1])).reverse()));
  const fade=new THREE.Mesh(new THREE.ShapeGeometry(big).rotateX(-Math.PI/2),zmat('#f5f4f0',0));
  fade.renderOrder=19;fill.renderOrder=20;line.renderOrder=21;
  for(const o of [fill,line,fade]){o.position.y=.3;scene.add(o)}
  let top=P[0];for(const p of P)if(p[1]<top[1])top=p;z.top=top;
  zoneFill.push(fill);zoneLine.push(line);zoneFade.push(fade)});
const zMats=[...zoneFill,...zoneLine,...zoneFade,...zoneHatch,...zoneEdge,...zoneTint].map(o=>o.material);
function zoneAt(x,z){for(let i=0;i<data.zones.length;i++)if(inPoly(x,z,data.zones[i].poly[0]))return i;return -1}
function paintZones(){const zoomed=zoneOn>=0||featOn>=0,hov=zoomed?-1:zoneHover;
  zoneFill.forEach((f,i)=>{f.material.userData.t=zoomed?0:i===hov?.06:hov>=0?0:.12;
    zoneLine[i].material.userData.t=zoomed?0:hov<0||i===hov?.95:.25;
    zoneFade[i].material.userData.t=i===hov?.32:0;
    zoneHatch[i].material.userData.t=zoneEdge[i].material.userData.t=i===hov?1:0;zoneTint[i].material.userData.t=i===hov&&HATCH_DARK(i)?.35:0;
    if(i===hov){zoneLine[i].material.userData.t=0;f.material.userData.t=HATCH_DARK(i)?.38:0}f.material.color.set(i===hov?'#fdfcf8':'#f4f4f1')});
  if(zoomed)for(const m of zMats)m.opacity=m.userData.t;
  fbtn.forEach((b,j)=>{const f=data.features[j];b.classList.toggle('dim',hov>=0&&zoneAt(f.p[0],f.p[1])!==hov)});
  zbtn.forEach((b,i)=>{b.classList.toggle('on',i===zoneOn||i===zoneHover);b.classList.toggle('dim',hov>=0&&i!==hov);b.setAttribute('aria-expanded',i===zoneOn)});dirty=true}
let lastZoneBtn=null;
// Carbon icons, as in the site's Icon.astro: close, and the arrow (turned for back)
const ICON=(paths,turn)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"${turn?' style="transform:rotate(180deg)"':''}>${paths.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const ARROW=turn=>ICON(['M4 12h16','M13 5l7 7-7 7'],turn),CLOSE=ICON(['M6 6l12 12','M18 6L6 18']);
// The panel's images: an infinite smooothy slider (the engine of the site's carousels), the native scroll-snap row until it loads
let galSlider=null;const SMOOOTHY=import('smooothy').then(m=>m.default);
const dropSlider=()=>{if(galSlider){galSlider.destroy();galSlider=null}};
function openDrawer(Z,extra='',key=-1){const imgs=Z.images||[];
    dropSlider();
    dbody.innerHTML=(imgs.length?`<div class="gwrap"><div class="gal" id="qpn-gal">${imgs.map((m,k)=>`<img src="${esc(m.src)}"${m.srcset?` srcset="${esc(m.srcset)}" sizes="(max-width: 600px) 100vw, 576px"`:''} alt="${esc(m.alt||'')}" loading="lazy" draggable="false">`).join('')}</div>`+
      (imgs.length>1?`<div class="gdots" aria-hidden="true">${imgs.map((m,k)=>`<i${k?'':' class="on"'}></i>`).join('')}</div><button type="button" class="garr p" data-g="-1" aria-label="${esc(TXT.prevImage)}">${ARROW(true)}</button><button type="button" class="garr n" data-g="1" aria-label="${esc(TXT.nextImage)}">${ARROW(false)}</button>`:'')+`</div>`:'')+
      (Z.status?`<span class="kind" style="${imgs.length?'':'margin-top:84px'}">${esc(TXT.status[Z.status]||Z.status)}</span>`:'')+
      `<h2 id="qpn-dname" tabindex="-1" style="${!imgs.length&&!Z.status?'margin-top:84px':''}">${esc(Z.name)}</h2>`+(Z.summary?`<p class="ld">${esc(Z.summary)}</p>`:'')+
      (Z.facts&&Z.facts.length?`<div class="facts">${Z.facts.map(f=>`<div><strong>${esc(f.value)}</strong>${esc(f.label)}</div>`).join('')}</div>`:'')+
      (Z.body||[]).map(p=>`<p>${esc(p)}</p>`).join('')+extra+
      (STUDY&&imgs.length?`<p class="snote">${esc(TXT.studyNote)}</p>`:'')+
      (Z.href?`<p class="more"><a href="${esc(Z.href)}">${esc(TXT.viewMore)}<span class="vh"> ${esc(TXT.about)} ${esc(Z.name)}</span></a></p>`:'')+
      (key>=0&&TOUR.length>1?(()=>{const n=TOUR.length,a=TOUR[(key-1+n)%n],b=TOUR[(key+1)%n];return `<nav class="tour" aria-label="${esc(TXT.otherAreas)}"><button type="button" data-t="${key-1}" aria-label="${esc((TXT.prevArea||'Previous area: {name}').replace('{name}',a.name))}">${ARROW(true)}<b>${esc(a.name)}</b></button><button type="button" data-t="${key+1}" aria-label="${esc((TXT.nextArea||'Next area: {name}').replace('{name}',b.name))}"><b>${esc(b.name)}</b>${ARROW(false)}</button></nav>`})():'')+
      (dev&&Z.source?`<p class="dsrc">From the design team's deck, ${esc(Z.source.replace('Deck p','p'))}. Text to be replaced by the final copy.</p>`:'');
    drawer.hidden=false;requestAnimationFrame(()=>{drawer.classList.add('open');panelMore()});drawer.scrollTop=0;later(panelMore,500);
    dbody.querySelectorAll('[data-t]').forEach(btn=>btn.addEventListener('click',()=>goTour(+btn.dataset.t)));
    const g=$('gal');
    if(g){const dots=[...dbody.querySelectorAll('.gdots i')],n=imgs.length;
      const show=k=>dots.forEach((d,j)=>d.classList.toggle('on',j===((k%n)+n)%n));
      const step=d=>{if(galSlider){d>0?galSlider.goToNext():galSlider.goToPrev()}else g.scrollBy({left:g.clientWidth*d,behavior:reduce?'auto':'smooth'})};
      dbody.querySelectorAll('[data-g]').forEach(btn=>btn.addEventListener('click',()=>step(+btn.dataset.g)));
      g.addEventListener('scroll',()=>{if(!galSlider)show(Math.round(g.scrollLeft/g.clientWidth))},{passive:true});
      g.tabIndex=0;g.setAttribute('aria-label',TXT.gallery);g.setAttribute('role','region');g.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
      if(n>1)SMOOOTHY.then(Core=>{if(!g.isConnected||!alive)return;g.scrollLeft=0;g.classList.add('ready');
        const sl=galSlider=new Core(g,{infinite:true,snap:true,lerpFactor:reduce?1:.3,scrollInput:false,onSlideChange:c=>show(c)});
        const tick=()=>{if(galSlider!==sl)return;sl.update();requestAnimationFrame(tick)};tick()}).catch(()=>{});}
    later(()=>$('dname').focus({preventScroll:true}),50);onSelect&&onSelect(Z.key)}
function focusFeature(j){const f=data.features[j];featOn=j;zoneOn=-1;hideGone=true;paint();setWalkFade(false);
  const wide=stage.clientWidth>800,dzz=.17,rr=dzz*80;lookT.set(f.p[0]+(wide?rr*1.03:0),0,f.p[1]+(wide?0:rr*.9));dzT=dzz;
  openDrawer(f,'',TOUR.findIndex(e=>e.t==='f'&&e.i===j));paintZones()}
function goTour(k){const n=TOUR.length,e=TOUR[(k+n)%n];if(e.t==='z'){lastZoneBtn=zbtn[e.i];focusZone(e.i)}else{lastZoneBtn=fbtn[e.i];focusFeature(e.i)}}
function focusZone(i){zoneOn=i;featOn=-1;hideGone=i>=0;paint();setWalkFade(data.zones[i]?.key==='tree-walk');
  if(i<0){lookT.copy(home);dzT=HOME_DZ;drawer.classList.remove('open');later(()=>{if(zoneOn<0&&featOn<0){drawer.hidden=true;dropSlider()}},450);if(lastZoneBtn)lastZoneBtn.focus({preventScroll:true});onSelect&&onSelect(null)}
  else{const Z=data.zones[i];const wide=stage.clientWidth>800;
    const C=Z.fc||Z.c,dzz=Z.zoom||Math.max(.3,Math.max(Z.rx,Z.rz)/120),rr=dzz*80;lookT.set(C[0]+(wide?rr*1.03*(Z.zoom?1:1.35):0),0,C[1]+(wide?0:rr*.9));dzT=dzz;
    const inZ=T.filter(tr=>zoneAt(tr.x,tr.z)===i),c=STATUS.map((s,k)=>inZ.filter(tr=>tr.st===k).length);
    // a zone with no surveyed trees inside its outline (The Heart, the paved hub) shows no count line
    openDrawer(Z,inZ.length?`<p class="tc">${esc(TXT.treesInZone.replace('{n}',inZ.length).replace('{list}',c.map((n,k)=>n?`${n} ${TXT.treeStatus[k].toLowerCase()}`:'').filter(Boolean).join(', ')))}</p>`:'',TOUR.findIndex(e=>e.t==='z'&&e.i===i))}
  paintZones()}
$('dclose').addEventListener('click',()=>focusZone(-1));
zl.addEventListener('click',e=>{const b=e.target.closest('.zone');if(b){lastZoneBtn=b;focusZone(+b.dataset.z)}});
fl.addEventListener('click',e=>{const b=e.target.closest('.feat');if(b){lastZoneBtn=b;focusFeature(+b.dataset.f)}});
zl.addEventListener('pointerover',e=>{const b=e.target.closest('.zone');zoneHover=b?+b.dataset.z:-1;paintZones()});
zl.addEventListener('pointerout',()=>{zoneHover=-1;paintZones()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(zoneOn>=0||featOn>=0))focusZone(-1)},{signal});
// Labels stay on screen (phones especially): a zone's tag flips to the other side of its dot, or failing that slides, and a
// feature's tag slides, so each keeps EDGE px inside the stage. Tag widths are measured once and again on resize.
const EDGE=8;let tagW=null;addEventListener('resize',()=>{tagW=null},{signal});
const tagWidths=()=>tagW||(tagW={z:zbtn.map(b=>b.querySelector('.t').offsetWidth),f:fbtn.map(b=>b.querySelector('.t')?.offsetWidth||b.offsetWidth)});
function placeFeats(){const W=stage.clientWidth,Hh=stage.clientHeight;(data.features||[]).forEach((f,j)=>{const b=fbtn[j];
    const show=f.z!=null?zoneOn===f.z||featOn===j:(zoneOn<0||true);
    if(!show){b.hidden=true;return}
    const L=f.l||f.p,[x,y]=project(L[0],2,L[1]);if(x<-50||y<-30||x>W+50||y>Hh+30){b.hidden=true;return}
    b.hidden=false;const w=tagWidths().f[j]||0,cx=w&&W>2*w?Math.min(Math.max(x,EDGE+w/2),W-EDGE-w/2):x;b.style.transform=`translate(${cx}px,${y}px) translateX(-50%)`;b.classList.toggle('on',j===featOn);b.setAttribute('aria-expanded',j===featOn)})}
function placeZones(){placeFeats();data.zones.forEach((Z,i)=>{const D=Z.dot,L=Z.l||Z.top,[x,y]=D?project(D[0],D[1],D[2]):project(L[0],1,L[1]);zbtn[i].style.transform=`translate(${x}px,${y}px) translateX(-50%)`;
  const W=stage.clientWidth,w=tagWidths().z[i],want=Z.side||'r',fits=sd=>sd==='l'?x-13-w>=EDGE:x+13+w<=W-EDGE;
  const side=fits(want)||!fits(want==='l'?'r':'l')?want:want==='l'?'r':'l';
  const shift=fits(side)?0:side==='l'?EDGE-(x-13-w):W-EDGE-(x+13+w);
  if(zbtn[i].dataset.side!==side)zbtn[i].dataset.side=side;zbtn[i].querySelector('.t').style.translate=shift?`${shift}px -50%`:''})}
const gplane=new THREE.Plane(new THREE.Vector3(0,1,0),0),gp=new THREE.Vector3();

const SUND=new THREE.Vector3(-.33,.85,.42);let shExt=0;const shAt=new THREE.Vector3(1e9,0,0);
// render style: the shadow map follows the view, so shadows stay crisp when zoomed in
function fitShadow(force){const tight=style!=='wc';const ext=tight?Math.min(330,Math.max(70,330*dz+40)):330;
  const at=tight?look:ZEROV;if(!force&&Math.abs(ext-shExt)<ext*.04&&shAt.distanceTo(at)<ext*.05)return;shExt=ext;shAt.copy(at);
  const c=sun.shadow.camera;c.left=-ext;c.right=ext;c.top=tight?ext:260;c.bottom=tight?-ext:-260;c.updateProjectionMatrix();
  sun.target.position.copy(at);sun.target.updateMatrixWorld();sun.position.copy(at).addScaledVector(SUND,600);
  sun.shadow.radius=tight?.8:1;sun.shadow.normalBias=tight?Math.max(.05,.2*ext/330):.18;dirty=true;shadowDirty=true}
const ZEROV=new THREE.Vector3();
function setSun(){
  const S=SEAS[season];const az=THREE.MathUtils.degToRad(218),el=THREE.MathUtils.degToRad(S.el);
  sun.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).multiplyScalar(600);
  sun.intensity=season==='winter'?1.9:2.2;dirty=true;shadowDirty=true;
}
setSun();paint();paintOutside();

let px=0,py=0,tpx=0,tpy=0;
// overview: pulled back far enough that the city fades out on every side, the south end included
const HOME_DZ=1.1/1.05;// map 5% bigger (Gabriel, Dec 17), was 1.1
const home=new THREE.Vector3(-8,0,3),look=home.clone(),lookT=home.clone(),L=new THREE.Vector3();
let dz=HOME_DZ,dzT=HOME_DZ,zoneOn=-1,zoneHover=-1;
function placeCam(){hatchTex.repeat.setScalar(HOME_DZ/(HATCH_M*dz));
  const aspect=stage.clientWidth/stage.clientHeight;
  const yaw=THREE.MathUtils.degToRad(px*3.2),tilt=THREE.MathUtils.degToRad(63-py*2.6);
  const d=(aspect<1?(small?650:760):560)*dz;// phones in portrait: closer, so the park nearly meets the screen edges (Gabriel, Dec 17)
  L.copy(look);L.x+=px*4*dz;L.z-=py*4*dz;
  cam.position.set(L.x+Math.sin(yaw)*Math.cos(tilt)*d,Math.sin(tilt)*d,L.z+Math.cos(yaw)*Math.cos(tilt)*d);
  cam.lookAt(L);scene.fog.near=FOGK[0];scene.fog.far=FOGK[1];
}
function size(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
{const ro=new ResizeObserver(size);ro.observe(stage);disposers.push(()=>ro.disconnect())}size();

const pv=new THREE.Vector3();
function project(x,y,z){pv.set(x,y,z).project(cam);return[(pv.x*.5+.5)*stage.clientWidth,(-pv.y*.5+.5)*stage.clientHeight]}
function placePins(){data.pins.forEach((d,i)=>{const[x,y]=project(d.p[0],3,d.p[1]);pins[i].style.transform=`translate(${x}px,${y}px)`})}

const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let mouseOn=false,mx=0,my=0;
function showTip(tr,x,y){
  if(!tr){tip.style.display='none';return}
  const s=STATUS[tr.st];
  tip.innerHTML=`<i style="background:${s.c}"></i><b>${esc(TXT.tree)} ${tr.num}</b><span>${esc(TXT.treeStatus[tr.st])}</span>`;
  tip.style.display='flex';
  const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.transform=`translate(${Math.min(stage.clientWidth-w-8,Math.max(8,x+12))}px,${Math.max(8,y-h-10)}px)`;
}
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;mouse.set(mx/r.width*2-1,-my/r.height*2+1);
  if(!reduce&&!touch&&e.pointerType!=='touch'){tpx=mouse.x;tpy=mouse.y}mouseOn=true;dirty=true});
cv.addEventListener('click',()=>{if(zoneHover>=0&&zoneHover!==zoneOn){lastZoneBtn=zbtn[zoneHover];focusZone(zoneHover)}else if(zoneOn>=0||featOn>=0)focusZone(-1)});// clicking the map elsewhere goes back to the overview
// touch screens: the phone's tilt moves the view the way the mouse does on desktop (prototype lib/tilt.ts sends qpn:tilt)
addEventListener('qpn:tilt',e=>{if(reduce||!touch)return;tpx=e.detail.x;tpy=-e.detail.y;dirty=true},{signal});
stage.addEventListener('pointerleave',()=>{zoneHover=-1;paintZones();mouseOn=false;tpx=tpy=0;if(hovered){hovered=null;paint()}if(!found)showTip(null);dirty=true});
function hover(){
  if(!mouseOn||flatMode)return;
  ray.setFromCamera(mouse,cam);
  const hits=ray.intersectObjects([...crowns,...woods,ghost],false).filter(h=>{const l=h.object.userData.list;const t=l&&l[h.instanceId];return t&&(filter<0||filter===t.st)&&!(hideGone&&(t.st===1||t.st===2))});
  const t=hits[0]?hits[0].object.userData.list[hits[0].instanceId]:null;
  if(t!==hovered){hovered=t;paint()}
  let zh=-1;if(ray.ray.intersectPlane(gplane,gp))zh=zoneAt(gp.x,gp.z);
  if(zh!==zoneHover&&!zl.matches(':hover')){zoneHover=zh;paintZones()}
  stage.style.cursor=(t||zh>=0)?'pointer':''
  if(hovered)showTip(hovered,mx,my);else if(!found)showTip(null);
}

let visible=true;{const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});io.observe(stage);disposers.push(()=>io.disconnect())}
function frame(){
  if(!alive)return;raf=requestAnimationFrame(frame);
  if(!visible||flatMode)return;
  const ex=px,ey=py;px+=(tpx-px)*.06;py+=(tpy-py)*.06;if(Math.abs(px-ex)+Math.abs(py-ey)>2e-4)dirty=true;
  const k=reduce?1:.07;
  for(const m of zMats){const t=m.userData.t??m.opacity;if(Math.abs(m.opacity-t)>.003){m.opacity+=(t-m.opacity)*(reduce?1:.12);dirty=true}else m.opacity=t}if(look.distanceTo(lookT)>.05||Math.abs(dz-dzT)>.001){look.lerp(lookT,k);dz+=(dzT-dz)*k;dirty=true}
  {const now=performance.now(),dt=Math.min(.05,(now-lastG)/1000||0);lastG=now;
   if(GROW.size){for(const t of [...GROW]){const tg=(t===hovered||t===found)?1:0;t.g+=Math.sign(tg-t.g)*dt/.28;if((tg-t.g)*(tg?1:-1)<=0){t.g=tg;GROW.delete(t)}}paint()}}
  if(INTRO)stepIntro();
  stepTreeFade();
  if(style!=='wc')fitShadow(false);
  if(!dirty)return;dirty=false;
  placeCam();hover();if(shadowDirty){renderer.shadowMap.needsUpdate=true;shadowDirty=false}renderer.render(scene,cam);placePins();placeZones();
  if(found&&!hovered){const[x,y]=project(found.x,found.h,found.z);showTip(found,x,y)}
}
load.style.transform='scaleX(1)';later(()=>load.style.opacity=0,300);
function introStart(){for(const o of BUILT){o.userData.sy=o.scale.y;o.geometry?.computeBoundingSphere?.();const c=o.geometry?.boundingSphere?.center;
  o.userData.d=c?Math.hypot(c.x+o.position.x-HEART[0],c.z+o.position.z-HEART[1]):0}
  const dm=Math.max(1,...BUILT.map(o=>o.userData.d));for(const o of BUILT)o.userData.d/=dm}
function stepIntro(){
  const now=performance.now();
  if(INTRO.t>=0){INTRO.t+=Math.min(.05,(now-INTRO.last)/1000);dirty=true}else if(INTRO.set)return;
  INTRO.last=now;if(!INTRO.set){introStart();INTRO.set=true}
  const t=Math.max(0,INTRO.t),on=INTRO.t>=0;
  cv.style.opacity=on?ie(t,0,.9):0;
  IPATH.value=on?ie(t,.35,1.7)*(IDMAX*1.6+60):0;edgeMat.opacity=.8*ie(t,1.2,1.8);
  shadowDirty=true;for(const o of BUILT)o.scale.y=Math.max(1e-4,o.userData.sy*(on?ie(t,.8+o.userData.d*.7,1.5+o.userData.d*.7):0));
  outCrown.opacity=.7*ie(t,1.2,2.2);
  zl.style.opacity=fl.style.opacity=on?ie(t,2.4,3):0;
  paint();
  if(t>3.1){INTRO=null;IPATH.value=1e6;edgeMat.opacity=.8;outCrown.opacity=.7;for(const o of BUILT)o.scale.y=o.userData.sy;
    cv.style.opacity=zl.style.opacity=fl.style.opacity='';paint();dirty=true}
}
api.playIntro=()=>{if(INTRO&&INTRO.t<0){INTRO.t=0;INTRO.last=performance.now();dirty=true}};
// Build every shader before the first draw without blocking the page: compileAsync lets the browser compile them in the
// background (KHR_parallel_shader_compile) and only resolves when they're ready. Drawn straight away, the first frame
// would compile ~60 programs in one go and freeze scrolling (and the carousels above) for a good third of a second.
placeCam();try{await renderer.compileAsync(scene,cam)}catch(e){console.warn('Park map: shader warm-up',e)}if(!alive)return api;
// The first draw also uploads the geometry and textures; the shadow map follows on the next frame, so the work is split in two
renderer.shadowMap.needsUpdate=false;renderer.render(scene,cam);await new Promise(r=>requestAnimationFrame(r));if(!alive)return api;
frame();
if(dev)window.__qpn={R:renderer,cam,goto:(x,z,d)=>{lookT.set(x,0,z);dzT=d;dirty=true},T,focusZone,zMats,scene,draw:()=>{look.copy(lookT);dz=dzT;fitShadow(true);paint();placeCam();renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);placePins();placeZones()},hoverAt:(x,y)=>{const r=stage.getBoundingClientRect();mx=x;my=y;mouse.set(x/r.width*2-1,-y/r.height*2+1);mouseOn=true;placeCam();hover();renderer.render(scene,cam)},setFilter:f=>{filter=f;paint();paintOutside()},proj:t=>{placeCam();return project(t.x,t.h*.8,t.z)}};
// Model library: internal tool, dev mode only (library.js)
let library=null;
if(dev&&!STUDY){const {createLibrary}=await import('./library.js');if(!alive)return api;library=createLibrary({$,reduce,MODELS,T,VARS,EZNAME,EZALL,EZ,woodMat,RUN,getStyle:()=>style});window.__qpn.lib=library;disposers.push(()=>library.dispose())}
focusKey=key=>{const zi=data.zones.findIndex(z=>z.key===key);if(zi>=0){focusZone(zi);return true}const fi=data.features.findIndex(f=>f.key===key);if(fi>=0){focusFeature(fi);return true}if(key==null)focusZone(-1);return false};
function applyStyle(n){if(!STY[n])n='render';style=n;const S=STY[n];shadowDirty=true;
 WASH.value=S.wash;REND.value=S.render?1:0;bg.set(S.clear||S.bg);scene.fog.color.set(S.clear||S.bg);FOGK[0]=S.fog[0];FOGK[1]=S.fog[1];
 for(const k in S.ground)if(GM[k])GM[k].color.set(S.ground[k]);
 edgeWc.opacity=S.edgeWc;edgeMat.color.set(S.edge[0]);edgeMat.opacity=S.edge[1];
 shade.visible=!S.render;shadeR.visible=!!S.render;(S.render?shadeR:shade).material.color.set(S.shade[0]);(S.render?shadeR:shade).material.opacity=S.shade[1];sun.intensity=S.sun;
 {const az=THREE.MathUtils.degToRad(S.az||218),el=THREE.MathUtils.degToRad(S.el||58);SUND.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
  if(S.render&&(!rimMesh||rimMesh.userData.az!==az)){buildRims(az);rimMesh.userData.az=az}if(rimMesh)rimMesh.visible=!!S.render;fitShadow(true)}hemi.intensity=S.hemi;hemi.color.set(S.sky);hemi.groundColor.set(S.gnd);sun.color.set(S.sunC);
 SEAS.summer.cols=S.trees.slice();OUT_COLS=S.out.slice();for(const m of [crownMat,outCrown,...Object.values(ezLeafMats)]){m.emissive.set(S.emiC||'#8a9d76');m.emissiveIntensity=S.emi}outCrown.opacity=.7;bldMat.color.set(S.bld);for(const m of bMats){if(m.userData.roof){m.color.set(n==='wc'?'#f4efe4':BROOF[m.userData.roof])}else{m.color.set(n==='wc'?'#fdfcf8':m.userData.col);m.map=BWp[m.userData.k];m.needsUpdate=true}}bldEdge.color.set(S.bldE[0]);bldEdge.opacity=S.bldE[1];
 // the city around the park: S.city = [fade toward the background, desaturation], so the park stays the focus
 {const [cf,cd]=S.city||[0,0],hsl={};const calm=c=>{c.getHSL(hsl);c.setHSL(hsl.h,hsl.s*(1-cd),hsl.l);return c.lerp(bg,cf)};
  for(const m of bMats){calm(m.color);m.emissive.copy(bg).multiplyScalar(cf*.35)}
  if(GM.asph)calm(GM.asph.color);if(GM.outlawn&&cf){GM.outlawn.color.getHSL(hsl);GM.outlawn.color.setHSL(hsl.h,hsl.s*(1-cd*.8),hsl.l).lerp(bg,cf*.4)}if(cf)OUT_COLS=OUT_COLS.map(c=>'#'+calm(new THREE.Color(c)).getHexString());bldEdge.opacity*=1-cf*.6;
  roadLines.forEach((m,i)=>m.opacity=S.road[i%2]*(1-cf*.6));roadLabels.forEach(m=>m.opacity=.9*(1-cf*.6))
  for(const m of [...roadLines,...roadLabels])m.visible=n!=='study'}
 for(const m of ARCH)m.color.copy(m.userData.c0).lerp(new THREE.Color('#fdfcf8'),n==='wc'?.28:0);
 paint();paintOutside();
 stage.classList.toggle('wc',n==='wc');stage.classList.toggle('render',n==='render');stage.classList.toggle('study',n==='study');
 root.querySelectorAll('.sty button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.s===n)));
 if(library)library.tint();
 if(dev)try{history.replaceState(null,'',n==='wc'?'#watercolour':n==='render'?'#render':location.pathname+location.search)}catch(e){}
 placeCam();dirty=true}
{const g=document.createElement('canvas');g.width=g.height=256;const x=g.getContext('2d'),im=x.createImageData(256,256);
 for(let i=0;i<im.data.length;i+=4){const r=Math.random();im.data[i]=90;im.data[i+1]=84;im.data[i+2]=70;im.data[i+3]=r*r*16|0}x.putImageData(im,0,0);
 const el=$('grain');el.style.background=`url(${g.toDataURL()})`;el.style.mixBlendMode='normal';
 el.style.backgroundBlendMode='normal';}
root.querySelectorAll('.sty button').forEach(b=>b.addEventListener('click',()=>applyStyle(b.dataset.s)));
// the site ships the Render style; dev mode can switch to Watercolour with the toggle or #watercolour in the URL
applyStyle(STUDY?'study':dev&&location.hash==='#watercolour'?'wc':'render');
if(dev)window.__qpn.applyStyle=applyStyle;
}

const flatImg=$('flat');flatImg.src=assets.plan;
function placeFlat(){
  const r=flatImg.getBoundingClientRect(),sr=stage.getBoundingClientRect();
  const ar=data.W/data.H;let w=r.width,h=r.width/ar;if(h>r.height){h=r.height;w=h*ar}
  const ox=r.left-sr.left+(r.width-w)/2,oy=r.top-sr.top+(r.height-h)/2;
  data.pins.forEach((d,i)=>{pins[i].style.transform=`translate(${ox+(d.p[0]/data.W+.5)*w}px,${oy+(d.p[1]/data.H+.5)*h}px)`});
}
function setFlat(on){flatMode=on;stage.classList.toggle('two',on);zl.style.display=on?'none':'';pinsEl.classList.toggle('hide',!on);if(on){if(flatImg.complete)placeFlat();else flatImg.onload=placeFlat}tip.style.display='none';dirty=true}
addEventListener('resize',()=>{if(flatMode)placeFlat()},{signal});
return api
}

const loadJSON = async (url) => {const r = await fetch(url); if (!r.ok) throw new Error(`Map data ${url}: ${r.status}`); return r.json()}

/** Joins landmark content to map geometry by key. Zones and features without a landmark are left off. */
function mergeLandmarks(geo, landmarks) {
  const byKey = new Map(landmarks.map((l) => [l.key, l]))
  const zones = geo.zones.filter((z) => byKey.has(z.key)).map((z) => ({...z, ...byKey.get(z.key)}))
  const features = geo.features.filter((f) => byKey.has(f.key)).map((f) => {
    const o = {...f, ...byKey.get(f.key)}
    if (f.z != null) {const zi = zones.findIndex((z) => z.key === geo.zones[f.z].key); o.z = zi >= 0 ? zi : null}
    return o
  })
  const pins = [...zones.map((z) => ({name: z.name, href: z.href, p: z.c})), ...features.map((f) => ({name: f.name, href: f.href, p: f.p}))]
  return {...geo, zones, features, pins}
}

function disposeScene(scene) {
  const seen = new Set()
  const drop = (x) => {if (x && !seen.has(x)) {seen.add(x); x.dispose()}}
  scene.traverse((o) => {
    drop(o.geometry)
    for (const m of [].concat(o.material || [])) {
      for (const v of Object.values(m)) if (v && v.isTexture) drop(v)
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) drop(u.value)
      drop(m)
    }
  })
}

function markup(dev, TXT, study = false) {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c])
  return `<div class="stage" id="qpn-stage" role="region" aria-label="${esc(TXT.mapLabel)}">
  <canvas id="qpn-c" aria-hidden="true"></canvas>
  <div class="grain" id="qpn-grain" aria-hidden="true"></div>
  <div class="glow" aria-hidden="true"></div>
  ${study ? `<p class="study-tag">${esc(TXT.studyTag)}</p>` : ''}
  ${dev && !study ? `<button type="button" class="libbtn" id="qpn-libbtn" aria-haspopup="dialog">Model library</button>
  <div class="sty" role="group" aria-label="Render style"><button type="button" data-s="render" aria-pressed="true">Render</button><button type="button" data-s="wc" aria-pressed="false">Watercolour</button></div>` : ''}
  <div class="flat"><img id="qpn-flat" src="" alt="${esc(TXT.planAlt)}"></div>
  <div class="zl" id="qpn-fl"></div>
  <div class="zl" id="qpn-zl"></div>
  <div class="pins" id="qpn-pins"></div>
  <div class="tip" id="qpn-tip" role="status" aria-live="polite"></div>
  <div class="skey" aria-hidden="true">${TXT.treeStatus.map((n, k) => `<span><i style="background:${['#4f6a3a', '#a2482b', '#b8860b', '#2f6b8c'][k]}"></i>${esc(n)}</span>`).join('')}</div>
  <aside class="drawer" id="qpn-drawer" aria-labelledby="qpn-dname" tabindex="-1" data-lenis-prevent hidden>
    <div class="xw"><button type="button" class="x" id="qpn-dclose" aria-label="${esc(TXT.close)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg></button></div>
    <div class="dbody" id="qpn-dbody"></div>
  </aside>
  <div class="load" id="qpn-load"></div>
</div>
${dev ? `<div class="lib" id="qpn-lib" role="dialog" aria-modal="true" aria-labelledby="qpn-libh" hidden>
  <div class="libhd"><h2 id="qpn-libh">Model library</h2><p>Every model on the map: buildings, landscape elements and trees. Drag a model, or focus it and use the arrow keys, to turn it.</p><button type="button" id="qpn-libpause" aria-pressed="false">Pause turning</button><button type="button" id="qpn-libx">Back to the map</button></div>
  <div class="libgrid" id="qpn-libgrid"></div>
  <canvas id="qpn-libc" aria-hidden="true"></canvas>
</div>` : ''}`
}
