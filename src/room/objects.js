// Anchors are the bottom centres of sprites in the 960 × 640 room.
export const flickr='https://www.flickr.com/photos/vicentematus/?ref=vicentematus.cl';
export const spotify='https://open.spotify.com/user/matusvicente';

export const objects = [
  {id:'flickr', sprite:'logos/flickr.png', label:'Flickr', x:204, y:126, href:flickr},
  {id:'spotify', sprite:'logos/spotify.png', label:'Spotify', x:322, y:408, href:spotify},
  {id:'x', sprite:'x.png', label:'X', x:696, y:184, href:'https://x.com/vicentematuss'},
  {id:'linkedin', sprite:'linkedin.png', label:'LinkedIn', x:580, y:292, href:'https://linkedin.com/in/vicentematus?ref=vicentematus.cl'},
  {id:'github', sprite:'github.png', label:'GitHub', x:256, y:228, href:'https://github.com/vicentematus?ref=vicentematus.cl'},
  {id:'blog', sprite:'blog.gif', label:'Blog', x:104, y:444, href:'https://notas.vicentematus.cl/?ref=vicentematus.cl'},
  {id:'email', sprite:'email.gif', label:'Let’s talk', x:700, y:424, href:'mailto:vicentematusortiz@gmail.com'},
];

export function nearbyObject(x,y) {
  let nearest=null, distance=112;
  for(const item of objects){
    const d=Math.hypot(x-item.x,y-item.y);
    if(d<distance){
      nearest=item;
      distance=d;
    }
  }
  return nearest;
}
