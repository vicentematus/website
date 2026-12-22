import {person, paragraphs, url} from '../profile';
import {objects} from '../../room/objects';

export const dynamic = 'force-static';
export function GET(){
  const link=href=>href.startsWith('#') ? url+href : href;
  const lines = [
    '# '+person.name,
    ...paragraphs.map(parts=>parts.map(p=>typeof p==='string'?p:'['+p.text+']('+link(p.href)+')').join('').trim()),
    '## Contact',
    ...objects.map(o=>'- ['+o.label+']('+link(o.href)+')')
  ];
  return new Response(lines.join('\n\n')+'\n');
}
