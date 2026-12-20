export const builderNames=['BU-01-look.png','BU-02-carry.webp','BU-03-place.webp','BU-04-celebrate.webp','BU-02-hand-overlay.webp','BU-Block-01-triangle.webp','BU-Block-02-long.webp','BU-Block-03-medium.webp','BU-Block-04-square.webp','BU-Block-05-short.webp','BU-Block-06-wing.webp','BU-Form-01-heart.webp','BU-Form-02-house.webp','BU-Form-03-rocket.webp'];
export const builderAssets=builderNames.map(n=>'/mercury-works-preview/web-assets/characters/MercuryPic/Builder/'+n);
// Coordinates are in the ORIGINAL 1254 × 1254 mother art. Adjacent polygons
// share every edge. Assembly never substitutes differently proportioned blocks.
const piece=(id,points,anchor,kind)=>({id,points,anchor,kind});
export const builderForms={
  heart:{asset:11,label:{zh:'愛心',en:'Heart'},copy:{zh:'每一個創造，都始於一個想法。',en:'Every creation begins with an idea.'},pieces:[
    piece('tip','0,881 1254,881 1254,1254 0,1254',[596,1004],0),
    piece('lower-left','0,712 604,712 604,881 0,881',[414,798],4),
    piece('lower-right','604,712 1254,712 1254,881 604,881',[798,798],4),
    piece('middle-left','0,543 411,543 411,712 0,712',[276,628],4),
    piece('middle','411,543 800,543 800,712 411,712',[604,628],2),
    piece('middle-right','800,543 1254,543 1254,712 800,712',[945,628],4),
    piece('upper-left','0,381 508,381 565,350 605,381 605,543 0,543',[375,463],1),
    piece('upper-right','605,381 976,381 1033,350 1254,381 1254,543 605,543',[842,463],1),
    piece('crown-left','0,0 605,0 605,381 565,350 508,381 0,381',[369,270],0),
    piece('crown-right','605,0 1254,0 1254,381 1033,350 976,381 605,381',[840,270],0)
  ]},
  house:{asset:12,label:{zh:'房子',en:'House'},copy:{zh:'為每一個想法建立結構。',en:'Give every idea a structure.'},pieces:[
    piece('pillar-left','0,784 350,808 350,1254 0,1254',[245,950],3),
    piece('pillar-right','748,835 963,850 1254,775 1254,1254 748,1254',[916,980],3),
    piece('door','350,808 748,835 748,1254 350,1254',[551,973],2),
    piece('beam','0,588 908,637 1254,570 1254,775 963,850 748,835 350,808 0,784',[617,725],1),
    piece('roof','0,0 1254,0 1254,570 908,637 0,588',[613,399],0)
  ]},
  rocket:{asset:13,label:{zh:'火箭',en:'Rocket'},copy:{zh:'建構、啟動，讓構想真正運行。',en:'Build it. Launch it. Make it work.'},pieces:[
    piece('base','410,812 790,812 790,1254 410,1254',[598,917],2),
    piece('wing-left','0,422 410,431 410,1254 0,1254',[281,922],5),
    piece('wing-right','850,402 1254,402 1254,1254 790,1254 790,772 850,710',[929,932],5),
    piece('body','410,431 790,441 850,402 850,710 790,772 790,812 410,812',[623,618],1),
    piece('nose','0,0 1254,0 1254,402 850,402 790,441 410,431 0,422',[627,290],0)
  ]}
};
export const formOrder=Object.keys(builderForms);

export const builderMeanings={
  heart:{zh:'概念、初衷與想法。',en:'Concepts, intentions and ideas.'},
  house:{zh:'架構、組件與系統。',en:'Structure, components and systems.'},
  rocket:{zh:'流程、運行與推進。',en:'Processes, operation and momentum.'}
};
