// Render styles. "render" is the map's look (the site ships it alone); "wc" (watercolour) stays for design work in dev mode.
// "study" is the plain massing preset (mountParkMap option study: true) for showing the map as work in progress:
// ground in flat clay tones, every built thing in one clay, simple round trees (new trees in sage), no street markings.
// Watercolour uses the brand palette (Figma frame 73:746).
// render.clear: the WebGL clear/fog colour. The Render canvas has a CSS contrast(1.07) grade, so #f5f4f0 comes out as the page paper #fdfcf8.
export const STY={
 render:{wash:0,render:1,city:[.45,.6],el:31,az:322,bg:'#fdfcf8',clear:'#f5f4f0',fog:[1.2,2.3],ground:{outlawn:'#8e9d76',park:'#90a16c',meadow:'#869864',forest:'#76885b',khaki:'#d6c8c4',track:'#d6c8c4',gravel:'#d9cdc8',paving:'#ebe4de',water:'#9dbcc2',base:'#ece8e4',asph:'#bdb9b8',deck:'#dccbb2'},
  edgeWc:0,edge:['#c9c2bb',0],shade:['#828e9a',.95],sun:2.9,hemi:1.9,sky:'#dfe6f2',gnd:'#5b6a66',sunC:'#ffe7c6',emi:.1,emiC:'#4c5f34',trees:['#5f7d4c','#557346','#6b8a54','#4d6b40','#77935c','#5a784a'],out:['#a3b08e','#9aa986','#acb897'],bld:'#e9e3db',bldE:['#bdb8b0',.6],road:[.9,.7]},
 wc:{wash:1,bg:'#fdfcf8',fog:[1.2,2.3],ground:{outlawn:'#d6deb5',park:'#bdc8a0',meadow:'#a6b58d',forest:'#9dad85',khaki:'#f4efe4',track:'#bd8e84',gravel:'#d1cdc2',paving:'#f4efe4',water:'#88b8be',base:'#fdfcf8',asph:'#e0dcd1',deck:'#aca294'},
  edgeWc:.9,edge:['#ffffff',.95],shade:['#364123',.3],sun:2.0,hemi:2.6,sky:'#fdfcf8',gnd:'#4f6a62',sunC:'#fff6e4',emi:.14,trees:['#8a9d76','#9dad85','#758661','#a6b58d','#687855','#b4c199'],out:['#cbd4ac','#c3cca3','#d6deb5'],bld:'#fdfcf8',bldE:['#e7e3d8',.8],road:[.6,.45]},
 study:{wash:0,render:0,city:[.3,1],el:31,az:322,bg:'#fdfcf8',fog:[1.2,2.3],ground:{outlawn:'#ebeae2',park:'#e3e5d7',meadow:'#dfe2d2',forest:'#dadecb',khaki:'#eeeae2',track:'#e8e2d9',gravel:'#edeae3',paving:'#f6f3ee',water:'#d9e2e1',base:'#f2f0eb',asph:'#e6e3de',deck:'#efe9df'},
  edgeWc:0,edge:['#cdc7be',.7],shade:['#58554c',.24],sun:2.4,hemi:2.1,sky:'#fdfcf8',gnd:'#8d897d',sunC:'#fff8ee',emi:0,emiC:'#000000',trees:['#eeebe4'],treeNew:'#b3be9e',clay:'#f1eee8',out:['#e3e2d8'],bld:'#f1eee8',bldE:['#c6c0b6',.75],road:[0,0]}};
