const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport:{width:1440,height:928}});
  p.on('pageerror', e => console.log('err:', e.message));
  await p.goto('file:///tmp/gt/index.html');
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const s=document.getElementById('trees'); scrollTo(0, s.offsetTop + 5); });
  for (let v=0; v<7; v++) { await p.evaluate(v => window.__qpn.set(+v), v); await p.waitForTimeout(200);
    await p.screenshot({path:`/tmp/gt/k-${v}.png`, clip:{x:420,y:560,width:600,height:200}}); }
  await b.close();
})();
