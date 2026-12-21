import {intro} from '../room/intro.js';
import {objects} from '../room/objects.js';

export const url = 'https://vicentematus.cl/';
export const person = {
  '@context':'https://schema.org', '@type':'Person',
  name:intro[0][1].text, url, jobTitle:'Founding Engineer',
  worksFor:{'@type':'Organization', name:intro[0][3].text, url:intro[0][3].href},
  sameAs:objects.filter(item=>['github','linkedin','x'].includes(item.id)).map(item=>item.href),
  email:objects.find(item=>item.id==='email').href.slice(7)
};

// Rejoin sentences split across dialogue pages.
export const paragraphs = [
  intro[0].slice(2), [...intro[1],' ',...intro[2]],
  [...intro[3],' ',...intro[4]], intro[5]
];
