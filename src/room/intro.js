import {flickr,spotify} from './objects';

const link = (text, href, icon) => ({text, href, icon});
const company = (name, domain, icon) => link(name, `https://${domain}/?ref=vicentematus.cl`, icon);
const platanus = company('Platanus', 'platan.us', 'platanus.png');

export const employer = company('Puente OS', 'www.getpuente.com', 'puente.svg');
export const career = [
  ['Currently, I’m a founding engineer at ', employer, ' (backed by ', platanus, ').'],
  ['Previously, I built ', company('Skip', 'getskip.ai', 'skip.png'), ' from zero to one, worked at ',
    company('MACH', 'www.machbank.cl', 'mach.png'), ', Chile’s first neobank,'],
  ['and started my career as a trainee at ', platanus, '.'],
];
export const events = [
  ['I hosted ', link('Chile’s largest hackathon', 'https://hackinfrafuturo.cl/recap?ref=vicentematus.cl'),
    ' with ', company('Velum Labs', 'www.velum-labs.com', 'velum.svg'), ' (backed by ',
    {text:'Y Combinator', icon:'yc.png', iconOnly:true, href:'https://www.ycombinator.com/companies/velum-labs/?ref=vicentematus.cl'}, ') and ',
    company('Indies.la', 'indies.la', 'indies.svg'), '.'],
  ['I’ve also hosted a few other events, like ', link('this one', 'https://2026.hack.indies.la/?ref=vicentematus.cl'),
    ' and ', link('this', 'https://www.linkedin.com/feed/update/urn:li:activity:7416902475401641984/?ref=vicentematus.cl'), '.'],
];
export const interests = ['I also like to ', link('take photos', flickr, 'flickr.png'),
    ' and love ', link('hip hop culture', spotify, 'spotify.png'), '.'];

export const intro = [
  ['Hi, I’m ', link('Vicente Matus', 'https://vicentematus.cl/'), '.\n', ...events[0]],
  ...career,
  events[1],
  interests,
  ['Thanks for reading!\nYou can explore around here.'],
];
