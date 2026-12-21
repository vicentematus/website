// Village coordinates are in the 480 x 320 terrain grid, anchored at the feet.
export const stops = [
  ['home','Home',72,137], ['email','Contact',136,125],
  ['career','Career',178,100], ['github','GitHub',87,225],
  ['photos','Photos',164,205], ['music','Music',244,157],
  ['events','Events',374,131], ['blog','Blog',386,239],
  ['x','X',313,190], ['forest','Bosque',453,157]
];

export function closestStop(x,y) {
  let best=32, id=null;
  for(const [name,,sx,sy] of stops){
    const d=Math.hypot(x-sx,y-sy);
    if(d<best){best=d; id=name}
  }
  return id;
}

const river = y=>244+Math.round(10*Math.sin((y-155)/39));
const width = y=>Math.round(29+5*Math.sin(y/16));
export function walkable(x,y){
  if(x<29 || x>464 || y<65 || y>285) return false;
  if(x>431 && (y<142 || y>175)) return false;
  if(Math.abs(x-river(y))<width(y)+5 && (y<148 || y>167)) return false;
  return ![
    [24,45,151,136],[161,43,195,99],[299,48,440,131],
    [36,233,152,283],[340,207,427,260],[125,101,144,125],
    [27,193,48,226],[291,187,319,203],
    [32,185,70,195],[109,185,197,195],[305,185,361,195],[397,185,434,195]
  ].some(([l,t,r,b])=>x>=l && x<=r && y>=t && y<=b);
}

export async function villageScene(isaac){
  const names='barrels bridge bush crystal fence flowers forge hollow home inn lily lime oak pad pine rock shrub willow email x';
  const art={};
  await Promise.all(names.split(' ').map(async name=>{
    const img=new Image();
    img.src='/room/'+(['email','x'].includes(name)?'art':'village')+'/'+name+'.gif';
    await img.decode();
    art[name]=img;
  }));
  const ground=document.createElement('canvas');
  ground.width=480; ground.height=320;
  const g=ground.getContext('2d');
  g.imageSmoothingEnabled=false;
  let seed=42;
  const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
  function rect(c,color,x,y,w,h){
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function sprite(name,x,y,w=art[name].width){
    g.drawImage(art[name],x,y,w,Math.round(w*art[name].height/art[name].width));
  }
  function shadow(x,y,w,h){
    g.fillStyle='#17432555';
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  }
  // Irregular grass patches and a sunlit road with worn, broken edges.
  for(let y=0;y<320;y++){
    for(let x=0;x<480;x++){
      const bend=157+5*Math.sin(x/25);
      const road=Math.min(Math.abs(y-bend)-11,Math.hypot(x-105,y-164)-26,
        Math.hypot(x-377,y-158)-23,Math.abs(x-83+8*Math.sin(y/21))+Math.max(0,125-y,y-235)-9,
        Math.abs(x-379+6*Math.sin(y/18))+Math.max(0,120-y,y-245)-9,
        Math.abs(x-175)+Math.max(0,100-y,y-160)-6);
      const patch=Math.sin(x/14+y/10)+Math.cos(y/8)+Math.sin(x/8-y/19)+rand(6)/5;
      const d=road+rand(5)-2;
      const color=d<0 ? (rand(14)?'#eac477':'#d9a65e') : d<2?'#bd914e':
        d<4?'#aabd43':patch<0?'#63ac39':patch<1?'#79bd39':patch<2?'#8bc83b':'#9ed444';
      rect(g,color,x,y,1,1);
    }
    const middle=river(y), radius=width(y);
    for(const [extra,color] of [[5,'#4d962f'],[3,'#95603b'],[1,'#603e39'],[0,'#b0f3c1'],[-2,'#4bcabd'],[-6,'#289cc0'],[-11,'#2086b4']]){
      const r=radius+extra+rand(2);
      rect(g,color,middle-r,y,2*r,1);
    }
  }
  for(let i=0;i<1350;i++){
    const x=rand(480),y=rand(320);
    if(Math.abs(x-river(y))<width(y)+4 || Math.abs(y-157)<14) continue;
    rect(g,'#397b323d',x,y,4,1);
    rect(g,'#ddf96988',x+1,y-1,2,1);
  }
  function tree(x,y){
    const name=['oak','oak','lime','willow','pine'][rand(5)];
    const w=art[name].width;
    shadow(x,y-4,w*.48,9);
    sprite(name,x-Math.floor(w/2),y-art[name].height);
  }
  for(let y=15;y<91;y+=24)
    for(let x=0;x<500;x+=24+rand(12))
      if(Math.abs(x-236)>34) tree(x,y+rand(14));
  for(let y=10;y<310;y+=24){
    tree(rand(18),y);
    if(y<140 || y>232) tree(462+rand(20),y);
  }
  for(let i=0;i<28;i++) sprite('rock',193+rand(87),rand(54));
  for(const [x,y] of [[15,177],[148,115],[154,204],[185,251],[296,99],[313,217],[423,132],[426,274],[57,266]]){
    for(let i=0;i<8;i++) sprite('flowers',x+rand(25)-12,y+rand(21)-10);
  }
  for(const [name,x,y] of [
    ['home',34,28],['inn',299,23],['forge',37,196],['hollow',311,164]
  ]){
    shadow(x+art[name].width/2,y+art[name].height-8,art[name].width*.51,12);
    sprite(name,x,y);
  }
  sprite('crystal',158,44,38);
  sprite('barrels',19,202,27);
  for(const x of [36,52,113,129,145,161,177,310,326,342,401,417]) sprite('fence',x,181);
  for(const [x,y] of [[4,114],[14,245],[276,81],[416,88],[429,180],[159,246],[294,253]]) sprite('bush',x,y);
  for(let i=0;i<24;i++){
    const y=77+rand(236);
    if(Math.abs(y-155)>35) sprite('shrub',river(y)+(rand(2)?width(y)+3:-width(y)-19),y);
  }
  sprite('lily',256,201);sprite('pad',251,221);sprite('lily',218,101,17);
  sprite('bridge',198,133,92);
  rect(g,'#5d3827',134,113,4,13);
  sprite('email',126,102,20);

  for(let x=-5;x<508;x+=24+rand(10)) if(Math.abs(x-237)>42) tree(x,339+rand(17));
  // Keep the moving water and floating pollen independent of the terrain cache.
  return (c,x,y,row,mirror,column,time)=>{
    c.save(); c.scale(2,2);
    c.drawImage(ground,0,0);
    for(let i=0;i<100;i++){
      const v=(i*47+time*.022)%320;
      if(v<64 || (v>130 && v<182)) continue;
      const u=river(v)+Math.sin(i*7)*(width(v)-8);
      rect(c,i%4?'#88f5f488':'#fffeda',u,v,2+i%6,1);
    }
    c.drawImage(art.x,303,174+Math.round(Math.sin(time*.004)*2),20,20);
    for(let i=0;i<40;i++){
      const u=214+i;
      rect(c,['#57b6db','#98edf9','#cefaff','#6ad5ed'][i%4],u,0,1,61);
      rect(c,'#ffffffbf',u,(time*.09+i*31)%53,1,7);
      rect(c,'#efffff',u,55+Math.sin(time*.006+i)*3,2,8);
      rect(c,'#99f1ff',u,63+Math.cos(i+time*.004)*3,2,3);
    }
    for(let i=0;i<36;i++){
      const phase=(time*.0015+i*.317)%1;
      const u=234+Math.sin(i*41)*(17+phase*8);
      rect(c,'#cdffff',u,60+phase*11-Math.sin(phase*Math.PI)*7,3,2);
    }
    c.save();
    c.translate(Math.round(x/2),Math.round(y/2));c.scale(mirror,1);
    rect(c,'#21312788',-10,-4,20,5);
    c.drawImage(isaac,column*32,row*32,32,32,-21,-40,44,44);
    c.restore();
    for(let i=0;i<26;i++){
      const u=(i*137+time*.009)%480,v=i*83%320+Math.sin(time*.002+i)*5;
      rect(c,'#fffba4cc',u,v,2,2);
    }
    c.restore();
  };
}
