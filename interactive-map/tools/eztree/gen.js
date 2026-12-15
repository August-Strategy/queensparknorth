const {chromium}=require('playwright');const fs=require('fs');
const RED={'leaves.billboard':'single','branch.segments.0':7,'branch.segments.1':4,'branch.segments.2':3,'branch.segments.3':3,'branch.sections.0':8,'branch.sections.1':6,'branch.sections.2':4,'branch.sections.3':2};
const S0=[
 {name:'Red oak',base:'Oak Large',seed:101,hi:true,o:{'leaves.billboard':'double','branch.gnarliness.0':-.02,'branch.gnarliness.1':.08,'branch.gnarliness.2':-.03,'branch.gnarliness.3':.05,'branch.segments.0':10,'branch.segments.1':5,'branch.segments.2':4,'branch.sections.0':14,'branch.sections.1':9,'branch.sections.2':6,'branch.sections.3':3,'branch.children.2':4}},
 {name:'White oak',base:'Oak Large',seed:202,o:{'branch.angle.1':66,'branch.gnarliness.1':.24,'branch.gnarliness.2':.12,'branch.length.0':40,'branch.children.0':10}},
 {name:'Norway maple',base:'Oak Medium',seed:303,o:{'leaves.type':'aspen','leaves.count':22,'branch.angle.1':48,'branch.gnarliness.1':.06}},
 {name:'London planetree',base:'Ash Large',seed:404,o:{'branch.length.0':55,'branch.angle.1':36,'leaves.type':'aspen','leaves.size':5.2}},
 {name:'Honey locust',base:'Ash Medium',seed:505,o:{'leaves.size':1.7,'leaves.count':12,'branch.angle.1':58}},
 {name:'Elm',base:'Ash Large',seed:606,o:{'branch.angle.1':28,'branch.angle.2':48,'branch.force.strength':.015,'branch.length.1':34}},
 {name:'Sugar maple',base:'Oak Medium',seed:707,o:{'leaves.type':'aspen','branch.angle.1':42,'leaves.count':20}},
 {name:'Tulip tree',base:'Aspen Large',seed:808,o:{'leaves.size':4}},
 {name:'Hackberry',base:'Ash Medium',seed:909,o:{'branch.gnarliness.1':.3,'branch.gnarliness.2':.4,'leaves.size':2.2}},
 {name:'Yellowwood',base:'Oak Medium',seed:1001,o:{'leaves.type':'ash','branch.length.0':26,'branch.angle.1':62,'branch.children.0':8,'leaves.count':20}},
];
const S=S0.map(s=>({...s,o:s.hi?{...(s.o||{})}:{...RED,...(s.o||{})}}));
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/gen.html');await p.waitForFunction(()=>window.ready,null,{timeout:60000});
const out=[];for(const s of S){const r=await p.evaluate(s=>{return make(s)},s);console.log(r.name,r.counts,r.asp.toFixed(2),r.leaf);out.push(r)}
fs.writeFileSync('/tmp/ez/ez.json',JSON.stringify(out));console.log(fs.statSync('/tmp/ez/ez.json').size);await b.close()})();
