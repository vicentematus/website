import {intro, employer, career, events, interests} from '../room/intro.js';
import {objects} from '../room/objects.js';

export const url = 'https://vicentematus.cl/';
export const person = {
  '@context':'https://schema.org', '@type':'Person',
  name:intro[0][1].text, url, jobTitle:'Founding Engineer',
  worksFor:{'@type':'Organization', name:employer.text, url:employer.href},
  sameAs:objects.filter(item=>['github','linkedin','x'].includes(item.id)).map(item=>item.href),
  email:objects.find(item=>item.id==='email').href.slice(7)
};

// Rejoin sentences split across dialogue pages.
export const paragraphs = [
  events[0], career[0], [...career[1],' ',...career[2]], events[1], interests
];
