import {person, paragraphs} from '../profile';
import {objects} from '../../room/objects';

export const dynamic = 'force-static';
export function GET(){
  const lines = [
    '# '+person.name,
    ...paragraphs.map(parts=>parts.map(p=>typeof p==='string'?p:'['+p.text+']('+p.href+')').join('').trim()),
    '## Contact',
    ...objects.map(o=>'- ['+o.label+']('+o.href+')')
  ];
  return new Response(lines.join('\n\n')+'\n');
}
