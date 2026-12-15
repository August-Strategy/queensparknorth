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
const rocks=[];hs=99;B.forEach(([u,v,d])=>{const m=hm(d)*(.95+hr()*.2);rocks.push([hx(u),hz(v),m*.55,m*(.5+hr()*.25),m*(.42+hr()*.12),hr()*6.28])});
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
place(peb,RG.slice(0,3),rockMat,false);
// shallow water sheet + mist from the fog jets
const wx=hx(515),wz=hz(720);
const water=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#bcd3d8',roughness:.08,metalness:.1,transparent:true,opacity:.55,depthWrite:false}));
water.scale.set(hm(95),1,hm(80));water.position.set(wx,.06,wz);water.receiveShadow=true;scene.add(water);
const mc=document.createElement('canvas');mc.width=mc.height=128;const mg=mc.getContext('2d'),grd=mg.createRadialGradient(64,64,0,64,64,64);
grd.addColorStop(0,'rgba(255,255,255,.9)');grd.addColorStop(.5,'rgba(255,255,255,.35)');grd.addColorStop(1,'rgba(255,255,255,0)');mg.fillStyle=grd;mg.fillRect(0,0,128,128);
const mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;hs=41;
for(let i=0;i<14;i++){const a=hr()*6.28,d=Math.sqrt(hr())*hm(75);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,opacity:.22+hr()*.18,depthWrite:false}));
  const s=2.5+hr()*3.5;sp.scale.set(s,s*.7,1);sp.position.set(wx+Math.cos(a)*d,.6+hr()*1.4,wz+Math.sin(a)*d*.85);scene.add(sp)}
// fine jets
const jg=new THREE.CylinderGeometry(.03,.05,1,5,1,true);jg.translate(0,.5,0);hs=77;
const jets=new THREE.InstancedMesh(jg,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false}),12);
for(let i=0;i<12;i++){const a=hr()*6.28,d=Math.sqrt(hr())*hm(60);jets.setMatrixAt(i,M(wx+Math.cos(a)*d,0,wz+Math.sin(a)*d*.85,1,.8+hr()*1.4,1))}
scene.add(jets);
}
