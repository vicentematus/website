// All drawing uses the room's original four-pixel grid.
function glow(c, x, y, radius, color, strength) {
  const light = c.createRadialGradient(x,y,0,x,y,radius);
  light.addColorStop(0,color);
  light.addColorStop(1,'transparent');
  c.globalAlpha = strength;
  c.fillStyle = light;
  c.fillRect(x-radius,y-radius,radius*2,radius*2);
  c.globalAlpha = 1;
}

function glint(c,x,y,size) {
  c.fillStyle='#ffe28a';
  c.fillRect(x-size,y,size*2+4,4);
  c.fillRect(x,y-size,4,size*2+4);
  c.fillStyle='#fffdea';
  c.fillRect(x,y,4,4);
}

export function illuminate(c,time,flame) {
  c.save();
  c.globalCompositeOperation='lighter';
  const pulse=Math.sin(time/470);
  glow(c,450,55,104,'#ffd85a',.22+.07*pulse);
  glow(c,200,43,86,'#ffe779',.28-.08*pulse);
  glint(c,376,68,pulse>.25?8:4);
  glint(c,516,36,pulse<-.35?8:4);
  glint(c,224,48,pulse<0?8:4);
  const frame=Math.floor(time/50)%5;
  glow(c,416,216,130,'#ffad38',.18+.04*Math.sin(time/191));
  glow(c,416,206,51,'#ffed99',.24+.02*frame);
  c.restore();
  c.drawImage(flame,frame*12,0,12,16,398,178,36,48);
}
