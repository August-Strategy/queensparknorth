// Café pavilion and public washrooms (Shim-Sutcliffe, DRP Nov 4 2026). Built from the ground and roof plans (deck pp. 40, 43: 4.5 m triangular column grid),
// the elevation (p46: 3.9 m to the roof slab, stair drum to about 7 m), the render (p33) and the washroom plan and study model (pp. 47-48).
// Placed on the concept plan's footprint, turned 12 degrees. tools/cafe2.py traces the plans.
import * as THREE from 'three'
import {M} from './geom.js'
import {cvTex, woodDraw} from './textures.js'

export const CAFE={"glass":[[15.54,35.33],[15.83,35.38],[16.05,35.58],[16.26,36.57],[16.55,37.1],[17.0,37.48],[17.52,37.68],[18.11,37.69],[18.63,37.51],[19.16,37.06],[19.61,36.24],[19.87,36.12],[20.2,36.2],[20.76,36.78],[21.47,37.19],[21.64,37.37],[21.71,38.44],[21.89,39.18],[22.25,39.87],[22.75,40.46],[23.38,40.93],[24.09,41.24],[24.85,41.38],[25.63,41.34],[26.57,41.03],[27.47,40.39],[28.06,39.59],[28.48,38.54],[28.66,38.4],[29.45,38.11],[30.05,37.68],[30.52,37.1],[31.01,36.1],[32.31,35.67],[32.84,35.34],[33.24,34.98],[33.68,34.39],[33.97,33.71],[34.1,32.98],[34.07,32.24],[33.73,31.25],[33.16,30.48],[32.49,29.96],[31.49,29.58],[31.29,29.43],[31.19,29.2],[31.14,28.37],[30.81,27.77],[30.21,28.05],[29.56,28.19],[28.89,28.18],[28.28,28.04],[28.1,28.52],[28.08,29.03],[28.23,29.52],[28.59,30.06],[28.6,30.4],[28.01,31.25],[27.59,32.34],[27.21,32.51],[26.86,32.37],[26.73,32.16],[26.56,31.36],[26.68,30.45],[26.62,29.7],[26.43,29.1],[25.95,28.14],[26.03,27.83],[26.49,27.36],[26.78,26.83],[26.39,25.84],[26.38,24.77],[25.95,24.41],[25.27,24.13],[25.05,23.93],[24.62,21.84],[24.33,21.24],[23.91,20.71],[23.39,20.29],[22.7,19.98],[22.03,19.86],[21.36,19.89],[20.62,20.12],[19.97,20.52],[19.45,21.08],[19.06,21.84],[18.93,22.41],[18.92,23.07],[19.37,25.04],[19.25,25.31],[18.67,25.94],[18.42,26.52],[18.35,27.27],[18.55,28.09],[18.44,28.41],[17.59,28.86],[17.03,29.28],[16.53,29.41],[15.54,29.07],[14.92,28.97],[14.18,29.0],[13.55,29.17],[12.9,29.5],[12.41,29.91],[11.95,30.49],[11.67,31.05],[11.47,31.89],[11.52,32.83],[11.79,33.63],[12.27,34.34],[12.99,34.95],[13.76,35.3],[14.6,35.44]],"roof":[[10.94,26.21],[11.67,27.02],[11.86,27.43],[11.9,28.2],[11.67,28.77],[10.77,29.93],[10.35,30.88],[10.16,32.17],[10.31,33.38],[10.75,34.44],[11.4,35.32],[12.19,35.99],[13.5,36.68],[13.91,37.15],[14.08,37.58],[14.12,38.05],[13.69,39.52],[13.68,40.1],[13.79,40.63],[14.03,41.19],[14.44,41.72],[14.94,42.11],[15.55,42.39],[16.49,42.5],[17.44,42.27],[18.22,41.72],[19.08,40.6],[19.64,40.31],[20.11,40.24],[20.87,40.44],[22.34,41.8],[23.0,42.2],[23.7,42.48],[24.46,42.64],[25.24,42.68],[26.11,42.57],[26.87,42.32],[27.67,41.9],[28.37,41.33],[28.9,40.71],[29.55,39.64],[30.95,38.61],[31.97,37.34],[33.28,36.61],[34.08,35.99],[34.74,35.15],[35.21,34.1],[35.37,33.36],[35.41,32.62],[35.32,31.88],[35.12,31.17],[34.56,30.12],[34.08,29.56],[33.37,28.93],[33.0,28.24],[32.98,27.61],[33.45,26.22],[33.55,25.0],[33.28,23.75],[32.65,22.64],[32.12,22.07],[31.52,21.62],[30.81,21.27],[30.12,21.07],[28.96,20.99],[28.19,21.12],[27.09,21.47],[26.33,21.38],[25.7,20.94],[25.11,20.1],[24.53,19.51],[23.84,19.05],[23.08,18.74],[21.82,18.55],[21.15,18.61],[20.51,18.77],[19.84,19.05],[19.24,19.44],[17.89,20.84],[17.46,21.03],[16.26,21.31],[15.02,22.11],[14.4,22.22],[13.45,22.02],[12.84,22.0],[12.17,22.16],[11.6,22.45],[11.14,22.84],[10.78,23.33],[10.54,23.89],[10.44,24.49],[10.47,25.1],[10.64,25.68]],"terr":[[19.54,25.45],[19.67,25.74],[20.15,28.03],[20.08,28.57],[19.85,28.98],[19.54,29.2],[19.23,29.26],[18.45,29.12],[17.83,29.16],[17.19,29.39],[16.65,29.79],[16.24,30.34],[16.0,30.99],[15.98,31.74],[16.17,32.4],[16.45,32.86],[16.87,33.28],[17.33,33.56],[17.84,33.73],[18.44,33.76],[18.97,33.67],[20.26,32.98],[20.72,33.05],[21.09,33.32],[21.36,33.71],[21.88,36.17],[21.57,37.41],[21.53,38.22],[21.71,39.12],[22.13,39.96],[22.55,40.48],[23.0,40.87],[23.51,41.17],[24.14,41.41],[25.31,41.52],[25.97,41.42],[26.53,41.22],[27.13,40.87],[27.65,40.41],[28.08,39.86],[28.39,39.23],[28.57,38.56],[28.64,37.64],[28.85,37.27],[28.55,35.82],[28.67,35.29],[28.95,35.03],[29.33,34.93],[30.38,35.25],[31.21,35.28],[31.84,35.11],[32.42,34.77],[32.98,34.17],[33.33,33.35],[33.39,32.53],[33.18,31.73],[32.82,31.16],[32.34,30.71],[31.84,30.43],[31.1,30.23],[30.83,30.06],[30.62,29.72],[30.49,29.15],[27.98,29.68],[27.59,29.63],[27.27,29.41],[27.1,29.06],[26.67,27.03],[26.41,26.56],[26.21,25.98],[26.13,25.37],[26.18,24.72],[25.67,22.34],[24.87,21.74],[23.94,20.53],[23.12,19.98],[22.54,19.78],[21.93,19.7],[21.33,19.75],[20.67,19.93],[19.81,20.47],[18.97,21.43],[18.48,21.82],[18.35,22.8],[18.49,23.8],[18.88,24.64]],"green":[[11.44,25.39],[12.36,26.52],[12.61,27.01],[12.76,27.62],[12.76,28.17],[12.48,29.06],[11.62,30.16],[11.21,31.01],[11.01,32.06],[11.11,33.05],[11.44,33.94],[12.01,34.73],[12.75,35.33],[13.99,35.98],[14.4,36.36],[14.67,36.76],[14.9,37.35],[14.97,38.06],[14.88,38.62],[14.56,39.5],[14.57,40.25],[14.73,40.7],[14.97,41.05],[15.32,41.35],[15.74,41.56],[16.44,41.65],[17.14,41.47],[17.65,41.09],[18.23,40.25],[18.71,39.82],[19.36,39.5],[20.08,39.39],[20.8,39.5],[21.32,39.72],[21.72,40.01],[22.74,41.05],[23.25,41.38],[23.85,41.63],[24.55,41.8],[25.19,41.83],[25.83,41.76],[26.54,41.54],[27.2,41.19],[27.78,40.71],[28.2,40.22],[28.94,39.05],[30.36,38.0],[31.42,36.69],[31.92,36.34],[32.83,35.9],[33.47,35.39],[34.0,34.72],[34.36,33.97],[34.51,33.38],[34.56,32.76],[34.49,32.07],[34.32,31.46],[33.73,30.43],[32.56,29.28],[32.32,28.86],[32.14,28.25],[32.18,27.29],[32.56,26.28],[32.69,25.6],[32.68,24.84],[32.53,24.18],[32.19,23.46],[31.71,22.85],[31.09,22.36],[30.39,22.02],[29.73,21.86],[29.06,21.84],[28.4,21.95],[27.23,22.31],[26.29,22.25],[25.77,22.05],[25.26,21.7],[24.3,20.47],[23.44,19.81],[22.92,19.58],[22.29,19.43],[21.72,19.41],[21.09,19.49],[20.43,19.71],[19.78,20.1],[19.36,20.48],[18.76,21.23],[18.31,21.58],[17.74,21.84],[16.61,22.09],[15.36,22.89],[14.42,23.07],[13.33,22.86],[12.92,22.85],[12.46,22.96],[12.04,23.18],[11.5,23.79],[11.28,24.58]],"deck":[[10.57,26.56],[11.35,27.48],[11.41,28.1],[11.25,28.49],[10.34,29.68],[9.87,30.76],[9.66,32.16],[9.84,33.53],[10.32,34.69],[11.02,35.65],[11.92,36.4],[13.2,37.07],[13.48,37.39],[13.59,37.69],[13.61,38.12],[13.28,39.02],[13.17,39.73],[13.21,40.34],[13.35,40.89],[13.66,41.54],[14.16,42.14],[14.76,42.59],[15.43,42.88],[16.0,42.99],[16.55,43.0],[17.13,42.91],[17.65,42.72],[18.55,42.09],[19.4,40.99],[19.78,40.79],[20.11,40.74],[20.72,40.94],[21.54,41.8],[22.3,42.38],[23.59,42.97],[24.42,43.14],[25.37,43.17],[26.25,43.05],[27.08,42.78],[27.95,42.31],[28.71,41.69],[29.3,41.0],[29.92,39.98],[31.3,38.98],[32.31,37.7],[33.56,37.04],[34.43,36.34],[35.22,35.32],[35.7,34.21],[35.87,33.42],[35.91,32.61],[35.82,31.8],[35.6,31.03],[34.96,29.83],[34.44,29.21],[33.74,28.6],[33.49,28.12],[33.49,27.58],[33.81,26.78],[33.99,26.08],[34.04,24.93],[33.94,24.21],[33.74,23.57],[33.43,22.9],[33.05,22.33],[32.52,21.75],[31.82,21.22],[31.09,20.84],[30.32,20.6],[29.61,20.5],[28.92,20.5],[28.06,20.64],[27.14,20.96],[26.51,20.91],[26.07,20.61],[25.49,19.77],[24.82,19.11],[24.07,18.61],[23.19,18.25],[22.49,18.1],[21.81,18.05],[21.07,18.12],[20.35,18.29],[19.61,18.61],[18.95,19.03],[18.41,19.52],[17.62,20.42],[16.07,20.85],[14.84,21.65],[14.42,21.72],[13.42,21.51],[12.69,21.52],[11.9,21.72],[11.24,22.09],[10.71,22.58],[10.31,23.15],[10.04,23.82],[9.93,24.53],[9.99,25.25],[10.2,25.93]],"drum":[29.27,25.27,2.99],"big":[[21.84,22.79],[23.44,30.34],[25.07,37.99],[30.87,32.77],[14.7,32.2]],"small":[[13.09,24.65],[17.35,23.74],[16.08,28.0],[20.52,27.06],[24.88,26.13],[19.08,31.27],[27.87,29.4],[17.7,35.58],[22.13,34.63],[26.49,33.71],[16.33,39.85]],"cols":[[21.84,22.79],[23.44,30.34],[25.07,37.99],[30.87,32.77],[14.7,32.2],[13.09,24.65],[17.35,23.74],[16.08,28.0],[20.52,27.06],[24.88,26.13],[19.08,31.27],[27.87,29.4],[17.7,35.58],[22.13,34.63],[26.49,33.71],[16.33,39.85]],"bench":[[21.84,22.79],[23.44,30.34],[25.07,37.99]],"wash":{"c":[16.4,53.4]},"rot":-12,"c":[23.64,30.98]};

/** Materials and builders for the café, the washrooms and the park furniture. Call once per map. */
export function createArchitecture() {
const ARCH=[];const archMat=(c,o={})=>{const m=new THREE.MeshLambertMaterial({color:c,...o});m.userData.c0=new THREE.Color(c);ARCH.push(m);return m};
const TXA={deck:cvTex(256,64,woodDraw(205,12),1/1.6,1/1.6),fir:cvTex(128,64,woodDraw(215,6),1,1),batten:cvTex(256,32,woodDraw(190,24),1,1),
  meadow:cvTex(256,256,(g,r,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const l=120+r()*135;g.strokeStyle=`rgb(${l*.92|0},${l|0},${l*.78|0})`;g.lineWidth=1+r();const x=r()*w,y=r()*h,a=-1.57+(r()-.5)*1.6,len=3+r()*6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke()}
    for(let i=0;i<260;i++){g.fillStyle=r()<.55?'#fff6c0':r()<.5?'#ffffff':'#f1dc7a';g.beginPath();g.arc(r()*w,r()*h,.8+r()*1.2,0,6.3);g.fill()}},1/3,1/3),
  terra:cvTex(128,128,(g,r,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const l=205+r()*50;g.fillStyle=`rgba(${l|0},${l*.96|0},${l*.92|0},.5)`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*5)}},1,1),
  gravel:cvTex(128,128,(g,r,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){const l=185+r()*70;g.fillStyle=`rgb(${l|0},${l|0},${l*.98|0})`;g.beginPath();g.arc(r()*w,r()*h,.8+r()*1.6,0,6.3);g.fill()}},1/1.2,1/1.2)};
const AM={fir:archMat('#c9a171',{map:TXA.fir}),soffit:archMat('#dcbf94',{map:TXA.deck}),fascia:archMat('#b98f5e'),deck:archMat('#cdb48c',{map:TXA.deck}),ground:archMat('#d2c6b2',{map:TXA.deck}),
  green:archMat('#7f9557',{map:TXA.meadow}),gravel:archMat('#cfcac0',{map:TXA.gravel}),terra:archMat('#b8623a',{map:TXA.terra,side:THREE.DoubleSide}),floor:archMat('#c7a78a'),
  glass:archMat('#cfe2dc',{transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}),guard:archMat('#dfeeea',{transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),
  sky:archMat('#dcebe8',{transparent:true,opacity:.78}),drum:archMat('#d8cfbe',{map:TXA.batten}),cap:archMat('#e6e0d4'),white:archMat('#f3f1ea'),pod:archMat('#b55a31',{map:TXA.terra}),podcap:archMat('#c8754a'),
  wall:archMat('#efe9dc',{side:THREE.DoubleSide}),apron:archMat('#ece3cf'),firD:archMat('#c9a171',{map:TXA.fir,side:THREE.DoubleSide})};
function slab(ring,cx,cz,y0,d,mats,shadow=true){const sh=new THREE.Shape(ring.map(([x,z])=>new THREE.Vector2(x-cx,-(z-cz))));
  const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);g.translate(0,y0,0);const m=new THREE.Mesh(g,mats);m.castShadow=shadow;m.receiveShadow=true;return m}
function ribbon(ring,cx,cz,y0,y1,mat,out=0,us=1){const pos=[],uv=[],n=ring.length;let A=0,u=0;for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  const off=ring.map((p,i)=>{const a=ring[(i-1+n)%n],b=ring[(i+1)%n];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return [p[0]-cx+tz/l*sg*out,p[1]-cz-tx/l*sg*out]});
  for(let i=0;i<n;i++){const a=off[i],b=off[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u1=u+l*us,v=(y1-y0)*us;
    pos.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]);uv.push(u,0,u1,0,u1,v,u,0,u1,v,u,v);u=u1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return new THREE.Mesh(g,mat)}
function alongRing(ring,step){const out=[],n=ring.length;let acc=step/2;for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  while(acc<l){const t=acc/l;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]);acc+=step}acc-=l}return out}
const inst=(geo,mat,list,shadow=true)=>{const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((a,k)=>im.setMatrixAt(k,M(...a)));im.castShadow=shadow;im.receiveShadow=true;return im};
function makeCafe(){const g=new THREE.Group(),[cx,cz]=CAFE.c,F=.18,GL=3.9,RT=4.3,TOP=4.34,TD=4.5;const L=([x,z])=>[x-cx,z-cz];
  // timber ground deck, interior floor
  g.add(slab(CAFE.deck,cx,cz,0,F,AM.ground,false));g.add(slab(CAFE.glass,cx,cz,F,.02,AM.floor,false));
  // glazing: milky glass on a fir mullion grid, terracotta bench band at the base
  const gl=ribbon(CAFE.glass,cx,cz,F,GL,AM.glass);gl.renderOrder=3;g.add(gl);
  const bb=ribbon(CAFE.glass,cx,cz,F,.66,AM.terra,.1);bb.castShadow=true;g.add(bb);
  for(const [a,b] of [[.66,.74],[2.42,2.5],[GL-.12,GL]])g.add(ribbon(CAFE.glass,cx,cz,a,b,AM.firD,.04,.5));
  const mg=new THREE.BoxGeometry(.07,GL-F,.14);mg.translate(0,(GL-F)/2+F,0);g.add(inst(mg,AM.fir,alongRing(CAFE.glass,1.12).map(([x,z,a])=>[x-cx,0,z-cz,1,1,1,a])));
  // hexagonal timber columns on the 4.5 m grid, including the ones under the open canopy
  const cg=new THREE.CylinderGeometry(.17,.19,GL,6);cg.translate(0,GL/2,0);g.add(inst(cg,AM.fir,CAFE.cols.map(p=>{const [x,z]=L(p);return [x,0,z,1,1,1,.3]})));
  const cb=new THREE.CylinderGeometry(.3,.34,.5,12);cb.translate(0,.25+F,0);g.add(inst(cb,AM.pod,CAFE.cols.map(p=>{const [x,z]=L(p);return [x,0,z,1,1,1,0]})));
  // stair and elevator drum, clad in vertical battens, rising above the roof
  {const [dx,dz,dr]=CAFE.drum,[x,z]=L([dx,dz]);const d=new THREE.Mesh(new THREE.CylinderGeometry(dr,dr,7,56,1,true),AM.drum);AM.drum.map.repeat.set(10,1);d.position.set(x,3.5,z);d.castShadow=d.receiveShadow=true;g.add(d);
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(dr+.06,dr+.06,.14,56),AM.cap);cap.position.set(x,7.05,z);cap.castShadow=true;g.add(cap);
   const band=new THREE.Mesh(new THREE.CylinderGeometry(dr+.03,dr+.03,.5,56,1,true),AM.glass);band.position.set(x,6.2,z);g.add(band)}
  // roof: CLT slab with timber soffit and fascia, gravel margin, planted roof, timber terrace
  g.add(slab(CAFE.roof,cx,cz,GL,RT-GL,[AM.soffit,AM.fascia]));g.add(slab(CAFE.roof,cx,cz,RT,TOP-RT,[AM.gravel,AM.fascia],false));
  g.add(slab(CAFE.green,cx,cz,TOP,.14,[AM.green,AM.green],false));g.add(slab(CAFE.terr,cx,cz,TOP,TD-TOP,[AM.deck,AM.fascia],false));
  // terrace guard: glass with a timber rail and posts
  g.add(ribbon(CAFE.terr,cx,cz,TD,TD+1.05,AM.guard));g.add(ribbon(CAFE.terr,cx,cz,TD+1.05,TD+1.11,AM.firD,0,.5));
  const pg=new THREE.BoxGeometry(.05,1.08,.05);pg.translate(0,.54+TD,0);g.add(inst(pg,AM.fir,alongRing(CAFE.terr,1.5).map(([x,z,a])=>[x-cx,0,z-cz,1,1,1,a]),false));
  // skylights: a flared timber bowl with a glazed, 12-spoke top over every column
  const sky=(p,R,y)=>{const [x,z]=L(p),s=new THREE.Group();
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(R,R*.72,.5,36,1,true),AM.firD);bowl.position.y=.25;bowl.castShadow=true;s.add(bowl);
    const gt=new THREE.Mesh(new THREE.CylinderGeometry(R*.97,R*.97,.04,36),AM.sky);gt.position.y=.46;s.add(gt);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.05,6,36).rotateX(Math.PI/2),AM.fascia);rim.position.y=.5;s.add(rim);
    for(let k=0;k<6;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(R*2,.05,.06),AM.fascia);sp.position.y=.5;sp.rotation.y=k/6*Math.PI;s.add(sp)}
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.1,12),AM.fascia);hub.position.y=.52;s.add(hub);s.position.set(x,y,z);return s};
  const inTerr=p=>{const P=CAFE.terr;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c};
  CAFE.big.forEach(p=>g.add(sky(p,1.27,inTerr(p)?TD:TOP+.14)));CAFE.small.forEach(p=>g.add(sky(p,.8,inTerr(p)?TD:TOP+.14)));
  // round benches and stools around the three terrace skylights
  const stools=[];for(const p of CAFE.bench){const [x,z]=L(p);
    const b=new THREE.Mesh(new THREE.CylinderGeometry(1.95,1.95,.42,48,1,true),AM.firD);b.position.set(x,TD+.21,z);g.add(b);
    const t=new THREE.Mesh(new THREE.RingGeometry(1.3,1.98,48).rotateX(-Math.PI/2),AM.deck);t.position.set(x,TD+.42,z);t.castShadow=true;g.add(t);
    for(let k=0;k<10;k++){const a=k/10*6.283+.3;stools.push([x+Math.cos(a)*2.5,TD,z+Math.sin(a)*2.5,1,1,1,0])}}
  const sg=new THREE.CylinderGeometry(.22,.19,.44,14);sg.translate(0,.22,0);g.add(inst(sg,AM.white,stools));
  return g}
function makeWash(){const g=new THREE.Group(),H=2.45,RU=3.0,RR=4.0,N=8;
  const ap=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.2,.06,72),AM.apron);ap.position.y=.03;ap.receiveShadow=true;g.add(ap);
  const fl=new THREE.Mesh(new THREE.CylinderGeometry(3.05,3.05,.05,48),AM.floor);fl.position.y=.085;g.add(fl);
  const wallG=new THREE.BoxGeometry(2.5,H,.09);wallG.translate(1.65,H/2+.1,0);const walls=[],doors=[],panels=[],pods=[],posts=[];
  for(let k=0;k<N;k++){const a=k/N*6.283+.2,am=a+6.283/N/2;walls.push([0,0,0,1,1,1,-a]);
    // outer face of each stall: a door leaf on one side, the terracotta alcove on the other
    const ad=am-.17,ap2=am+.14;doors.push([Math.cos(ad)*2.86,0,Math.sin(ad)*2.86,1,1,1,-ad]);panels.push([Math.cos(am)*2.8,0,Math.sin(am)*2.8,1,1,1,-am]);
    pods.push([Math.cos(ap2)*3.12,0,Math.sin(ap2)*3.12,1,1,1,0]);posts.push([Math.cos(a)*2.95,0,Math.sin(a)*2.95,1,1,1,-a])}
  g.add(inst(wallG,AM.wall,walls));
  const panG=new THREE.BoxGeometry(.08,H,2.28);panG.translate(0,H/2+.1,0);g.add(inst(panG,AM.wall,panels));
  const doorG=new THREE.BoxGeometry(.07,2.1,.92);doorG.translate(0,1.15,0);g.add(inst(doorG,AM.fir,doors));
  const podG=new THREE.CylinderGeometry(.78,.78,H-.1,32);podG.translate(0,(H-.1)/2+.1,0);g.add(inst(podG,AM.pod,pods));
  const pcG=new THREE.CylinderGeometry(.8,.8,.06,32);pcG.translate(0,H+.03,0);g.add(inst(pcG,AM.podcap,pods));
  // clerestory: timber posts and a curved lintel under the roof
  const postG=new THREE.BoxGeometry(.1,RU-.1,.1);postG.translate(0,(RU-.1)/2+.1,0);g.add(inst(postG,AM.fir,posts));
  const lin=new THREE.Mesh(new THREE.CylinderGeometry(2.98,2.98,.16,64,1,true),AM.firD);lin.position.y=H+.3;g.add(lin);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,RU-.1,20),AM.wall);core.position.y=(RU-.1)/2+.1;g.add(core);
  // roof: one thick timber disc with a wide overhang and round rooflights
  const roof=new THREE.Mesh(new THREE.CylinderGeometry(RR-.12,RR,.34,72),[AM.fascia,AM.soffit,AM.soffit]);roof.position.y=RU+.17;roof.castShadow=roof.receiveShadow=true;g.add(roof);
  const top=new THREE.Mesh(new THREE.CircleGeometry(RR-.2,72).rotateX(-Math.PI/2),AM.cap);top.position.y=RU+.345;g.add(top);
  const lights=[[0,0,0,1.9,1,1.9,0]];for(let k=0;k<N;k++){const a=(k+.5)/N*6.283+.2;lights.push([Math.cos(a)*2.05,0,Math.sin(a)*2.05,1,1,1,0])}
  const lg=new THREE.CylinderGeometry(.42,.42,.1,24);lg.translate(0,RU+.38,0);g.add(inst(lg,AM.sky,lights,false));
  const lr2=new THREE.TorusGeometry(.44,.04,6,24).rotateX(Math.PI/2);lr2.translate(0,RU+.42,0);g.add(inst(lr2,AM.fascia,lights,false));
  return g}
  return {ARCH, archMat, TXA, AM, inst, makeCafe, makeWash}
}
