// Render styles. The site ships "render" only; "model" and "wc" (watercolour) stay for design work in dev mode.
// Watercolour uses the brand palette (Figma frame 73:746).
export const STY={
 model:{wash:0,bg:'#f1f2ed',fog:[1,1.9],ground:{outlawn:'#e2ecd3',park:'#adc390',meadow:'#9cb47f',forest:'#869f6c',khaki:'#d2c5a0',track:'#d2c5a0',gravel:'#cdd3d0',paving:'#dfe0d8',water:'#97cdd3',base:'#f2f2ee',asph:'#b0b2ac',deck:'#e6dccb'},
  edgeWc:0,edge:['#b7bdb2',.8],shade:['#1f2a17',.38],sun:2.2,hemi:2.0,sky:'#f4f6ee',gnd:'#7c8468',sunC:'#fffaf0',emi:0,trees:['#6b8250','#5f7747','#7a8f56','#71874e','#86995e','#5a7046'],out:['#b9c3a4','#b1bb9b','#c1caad'],bld:'#e2e2de',bldE:['#b9b8b0',1],road:[.95,.8]},
 render:{wash:0,render:1,city:[.45,.6],el:31,az:322,bg:'#ece8e4',fog:[1.05,2.1],ground:{outlawn:'#8e9d76',park:'#84975f',meadow:'#7a8d56',forest:'#6b7f4e',khaki:'#d6c8c4',track:'#d6c8c4',gravel:'#d9cdc8',paving:'#ebe4de',water:'#9dbcc2',base:'#ece8e4',asph:'#bdb9b8',deck:'#dccbb2'},
  edgeWc:0,edge:['#c9c2bb',0],shade:['#828e9a',.95],sun:2.9,hemi:1.9,sky:'#dfe6f2',gnd:'#5b6a66',sunC:'#ffe7c6',emi:.1,emiC:'#4c5f34',trees:['#5f7d4c','#557346','#6b8a54','#4d6b40','#77935c','#5a784a'],out:['#a3b08e','#9aa986','#acb897'],bld:'#e9e3db',bldE:['#bdb8b0',.6],road:[.9,.7]},
 wc:{wash:1,bg:'#fdfcf8',fog:[1,1.9],ground:{outlawn:'#d6deb5',park:'#bdc8a0',meadow:'#a6b58d',forest:'#9dad85',khaki:'#f4efe4',track:'#bd8e84',gravel:'#d1cdc2',paving:'#f4efe4',water:'#88b8be',base:'#fdfcf8',asph:'#e0dcd1',deck:'#aca294'},
  edgeWc:.9,edge:['#ffffff',.95],shade:['#364123',.3],sun:2.0,hemi:2.6,sky:'#fdfcf8',gnd:'#4f6a62',sunC:'#fff6e4',emi:.14,trees:['#8a9d76','#9dad85','#758661','#a6b58d','#687855','#b4c199'],out:['#cbd4ac','#c3cca3','#d6deb5'],bld:'#fdfcf8',bldE:['#e7e3d8',.8],road:[.6,.45]}};
