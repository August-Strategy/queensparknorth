const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});
  for (const dpr of [1,2]) {
  const ctx = await b.newContext({viewport:{width:1440,height:900}, deviceScaleFactor:dpr});
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto('file:///tmp/gt/index.html', {waitUntil:'load'});
  const loadMs = Date.now()-t0;
  await p.waitForFunction(() => performance.getEntriesByName('upload-end').length);
  const marks = await p.evaluate(() => Object.fromEntries(['decode-start','upload-start','upload-end'].map(n => [n, Math.round(performance.getEntriesByName(n)[0].startTime)])));
  // frame timing: hold vs transition, with gl.finish to include GPU (CPU raster here)
  const res = await p.evaluate(async () => {
    const s = document.getElementById('trees'); scrollTo(0, s.offsetTop + innerHeight*1.3);
    const c = document.querySelector('canvas'); const gl = c.getContext('webgl');
    const sample = async (v) => { window.__qpn.set(v); await new Promise(r=>setTimeout(r,300));
      const ts=[]; for (let k=0;k<30;k++){ await new Promise(r=>requestAnimationFrame(r)); const a=performance.now(); gl.finish(); ts.push(performance.now()-a);} 
      const f=[]; let last=performance.now(); for (let k=0;k<60;k++){ await new Promise(r=>requestAnimationFrame(r)); const n=performance.now(); f.push(n-last); last=n;}
      f.sort((a,b)=>a-b); return {fps: Math.round(1000/(f.reduce((a,b)=>a+b)/f.length)), p95: Math.round(f[Math.floor(f.length*.95)])}; };
    return {canvas: [c.width, c.height], hold: await sample(2), transition: await sample(2.5), heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize/1e6) : null};
  });
  console.log(JSON.stringify({dpr, loadMs, marks, ...res}));
  await ctx.close();
  }
  await b.close();
})();
