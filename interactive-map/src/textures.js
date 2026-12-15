// Canvas textures drawn at start-up: grass, sward, flowers, aggregates, leaves, facades, timber.
// All are seeded, so every visit draws the same pattern.
import * as THREE from 'three'

export function grassTex(){const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
  g.fillStyle='#808080';g.fillRect(0,0,N,N);let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<60;i++){const x=r()*N,y=r()*N,R=20+r()*60,l=100+r()*56;for(const ox of [-N,0,N])for(const oy of [-N,0,N]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,R);gr.addColorStop(0,`rgba(${l},${l},${l},.35)`);gr.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=gr;g.fillRect(x+ox-R,y+oy-R,2*R,2*R)}}
  g.lineCap='round';
  for(let i=0;i<16000;i++){const x=r()*N,y=r()*N,a=-1.57+(r()-.5)*1.4,L=2+r()*6,l=Math.round(60+r()*150);g.strokeStyle=`rgba(${l},${l},${l},${.35+r()*.4})`;g.lineWidth=.6+r()*1.1;
    for(const ox of [-N,0,N])for(const oy of [-N,0,N]){if(x+ox<-10||x+ox>N+10||y+oy<-10||y+oy>N+10)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*L,y+oy+Math.sin(a)*L);g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export function swardTex(){const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=4242;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  g.fillStyle='rgb(52,52,52)';g.fillRect(0,0,N,N);g.lineCap='round';
  for(let i=0;i<30000;i++){const x=r()*N,y=r()*N,l=4+r()*8,a=-Math.PI/2+(r()-.5)*1.5,v=Math.round(70+Math.pow(r(),1.6)*185);g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=.8+r()*1.1;
    for(const ox of [0,N,-N])for(const oy of [0,N,-N]){if(x+ox<-14||x+ox>N+14||y+oy<-14||y+oy>N+14)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export function flowerTex(){const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=977;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  g.fillStyle='#000';g.fillRect(0,0,N,N);g.fillStyle='#fff';
  for(let k=0;k<70;k++){const cx=r()*N,cy=r()*N,R=10+r()*34,n=4+Math.floor(r()*16);for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*R,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,rad=.9+r()*1.3;
    for(const ox of [0,N,-N])for(const oy of [0,N,-N]){g.beginPath();g.arc(x+ox,y+oy,rad,0,6.28);g.fill()}}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export function aggTex(seed,n,r0,r1,l0,l1,base,ring){const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
  g.fillStyle=`rgb(${base},${base},${base})`;g.fillRect(0,0,N,N);let sd=seed;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<40;i++){const x=r()*N,y=r()*N,R=30+r()*90,l=base+(r()-.5)*24;for(const ox of [-N,0,N])for(const oy of [-N,0,N]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,R);gr.addColorStop(0,`rgba(${l|0},${l|0},${l|0},.5)`);gr.addColorStop(1,`rgba(${l|0},${l|0},${l|0},0)`);g.fillStyle=gr;g.fillRect(x+ox-R,y+oy-R,2*R,2*R)}}
  for(let i=0;i<n;i++){const x=r()*N,y=r()*N,rx=r0+r()*(r1-r0),ry=rx*(.6+r()*.4),a=r()*3.14,l=Math.round(l0+r()*(l1-l0));
    for(const ox of [-N,0,N])for(const oy of [-N,0,N]){const X=x+ox,Y=y+oy;if(X<-20||X>N+20||Y<-20||Y>N+20)continue;g.beginPath();g.ellipse(X,Y,rx,ry,a,0,6.283);g.fillStyle=`rgb(${l},${l},${l})`;g.fill();
      if(ring){g.lineWidth=.8;g.strokeStyle=`rgba(60,60,60,${ring})`;g.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export function leafTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647;
  for(let i=0;i<300;i++){const ang=r()*6.283,dist=Math.pow(r(),.55)*104,x=128+Math.cos(ang)*dist,y=128+Math.sin(ang)*dist;
    const l=Math.round(185+r()*70);g.fillStyle=`rgb(${l},${l},${l})`;g.save();g.translate(x,y);g.rotate(r()*6.283);g.beginPath();g.ellipse(0,0,6+r()*7,3+r()*3,0,0,6.283);g.fill();g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export function facadeTex(kind,pale){const c=document.createElement('canvas');c.width=64;c.height=72;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,64,72);const w=pale?'rgba(150,158,165,.35)':'rgba(58,66,74,.78)',fr=pale?'rgba(0,0,0,0)':'rgba(255,255,255,.5)';
  if(kind==='glass'){g.fillStyle=pale?'rgba(170,185,195,.35)':'rgba(70,92,110,.7)';g.fillRect(0,6,64,62);g.fillStyle=pale?'rgba(255,255,255,.6)':'rgba(235,240,242,.8)';g.fillRect(0,0,64,6);g.fillRect(31,6,2,62)}
  else if(kind==='concrete'){g.fillStyle=w;g.fillRect(0,22,64,32);g.fillStyle=fr;for(let x=0;x<64;x+=16)g.fillRect(x,22,1.5,32)}
  else{const tall=kind==='stone';g.fillStyle=w;g.fillRect(20,tall?14:20,24,tall?44:32);g.fillStyle=fr;g.fillRect(31,tall?14:20,2,tall?44:32);g.fillStyle=pale?'rgba(0,0,0,.04)':'rgba(0,0,0,.08)';g.fillRect(0,66,64,6)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/3.2,1/3.6);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export function cvTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');let sd=31;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;draw(g,r,w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(rx,ry);return t}
export const woodDraw=(base,n)=>(g,r,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let k=0;k<n;k++){const l=Math.round(base+r()*(255-base));g.fillStyle=`rgb(${l},${l-6},${l-16})`;g.fillRect(k*w/n,0,w/n+1,h);
  for(let j=0;j<5;j++){g.strokeStyle=`rgba(90,60,30,${.05+r()*.08})`;g.beginPath();const x=k*w/n+r()*w/n;g.moveTo(x,0);g.lineTo(x+(r()-.5)*3,h);g.stroke()}g.fillStyle='rgba(60,40,25,.45)';g.fillRect(k*w/n,0,1.5,h)}};
