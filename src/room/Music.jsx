import {useEffect, useRef, useState} from 'react';
import {menuSound} from './menuSound';

const albums = [
  {title:'Madvillainy', artist:'Madvillain', cover:'madvillainy', id:'01FCoGEQ3NFWF4fHJzdiax'},
  {title:'The Low End Theory', artist:'A Tribe Called Quest', cover:'low-end-theory', id:'1p12OAWwudgMqfMzjMvl2a'},
  {title:'Modal Soul', artist:'Nujabes', cover:'modal-soul', id:'6b08FpNaFFTjc1dJ9DSWfn'},
  {title:'Center of Attention', artist:'Pete Rock & InI', cover:'center-of-attention', id:'3r4RwwnQNkdwLfOcO7WReI'},
  {title:'Donuts', artist:'J Dilla', cover:'donuts', id:'5fMlysqhFE0itGn4KezMBW'},
  {title:'Piñata', artist:'Freddie Gibbs & Madlib', cover:'pinata', id:'43uErencdmuTRFZPG3zXL1'},
  {title:'The Unseen', artist:'Quasimoto', cover:'the-unseen', id:'03K0iYeTVKHyTf0kEBoloy'},
  {title:'Things Fall Apart', artist:'The Roots', cover:'things-fall-apart', id:'3PMnaGT4rTYr3hiljf6F3l'},
  {title:'Aquemini', artist:'Outkast', cover:'aquemini', id:'5ceB3rxgXqIRpsOvVzTG28'},
  {title:'None Shall Pass', artist:'Aesop Rock', cover:'none-shall-pass', id:'0u5NLD5OgDGDlpCIia1Igx'},
  {title:'2001', artist:'Dr. Dre', cover:'2001', id:'7q2B4M5EiBkqrlsNW8lB7N'},
  {title:'Gorillaz', artist:'Gorillaz', cover:'gorillaz', id:'4tUxQkrduOE8sfgwJ5BI2F'},
  {title:'Music Has the Right to Children', artist:'Boards of Canada', cover:'music-has-the-right', id:'1vWnB0hYmluskQuzxwo25a'},
  {title:'In Rainbows', artist:'Radiohead', cover:'in-rainbows', id:'7eyQXxuf2nGj9d2367Gi5f'},
  {title:'Ghost City', artist:'Delta Sleep', cover:'ghost-city', id:'63PgGSb6ZkwPVfMZVOhObO'},
  {title:'Animals', artist:'TTNG', cover:'animals', id:'6gl4ylXxmNMpOxBImNe9n3'},
  {title:'Bitches Brew', artist:'Miles Davis', cover:'bitches-brew', id:'3Q0zkOZEOC855ErOOJ1AdO'},
  {title:'Scenery', artist:'Ryo Fukui', cover:'scenery', id:'5Uny0mkKiVGDat7H6SNDyS'},
  {title:'Blue Train', artist:'John Coltrane', cover:'blue-train', id:'2Z11cXWEa2qqYQBGkJrCga'},
  {title:'The Awakening', artist:'Ahmad Jamal Trio', cover:'the-awakening', id:'2lM0Tamy6fq04pPCcPOZ8B'},
  {title:'The Dealer', artist:'Chico Hamilton', cover:'the-dealer', id:'0XQ9pOZFgwcd3PxCs4orpX'},
  {title:'Ascension', artist:'John Coltrane', cover:'ascension', id:'2TtadFmrnrFZecasfj0p4t'},
  {title:'Peace on Earth', artist:'Sun Ra', cover:'peace-on-earth', id:'7wmy9QWIIPtS3yI7egS0q5'},
  {title:'Toward the Stars', artist:'Sun Ra', cover:'toward-the-stars', id:'5r8Q7vY8H94pW4wpHUEOqn'},
  {title:'The Shape of Jazz to Come', artist:'Ornette Coleman', cover:'the-shape-of-jazz-to-come', id:'2Lflh9bJHEJaXeTqohNban'},
  {title:'Chappaqua Suite', artist:'Ornette Coleman', cover:'chappaqua-suite', id:'2AJGp8a0QMmJtStnZF4OPf'},
  {title:'Kind of Blue', artist:'Miles Davis', cover:'kind-of-blue', id:'4sb0eMpDn3upAFfyi4q2rw'},
  {title:'Quiet Kenny', artist:'Kenny Dorham', cover:'quiet-kenny', id:'4B0pF1WLB3pCaZ4eTx5U8S'},
  {title:'Speak No Evil', artist:'Wayne Shorter', cover:'speak-no-evil', id:'27Rl7A8jXEQOkIfUKOa6ZU'},
  {title:'Saxophone Colossus', artist:'Sonny Rollins', cover:'saxophone-colossus', id:'0yodD8uAkAT5UmrlF2xy97'},
  {title:'Song For My Father', artist:'Horace Silver', cover:'song-for-my-father', id:'4LEnATSqKeANOJ0mLUAuCE'},
  {title:'My Favorite Things', artist:'John Coltrane', cover:'my-favorite-things', id:'3nLStxdTkSzihxm7FTLzCP'},
  {title:'Illmatic', artist:'Nas', cover:'illmatic', id:'3kEtdS2pH6hKcMU9Wioob1'},
  {title:'Mos Def & Talib Kweli Are Black Star', artist:'Black Star', cover:'mos-def-talib-kweli-are-black-star', id:'6GRzmk9UGL7odxprOPop1Q'},
  {title:'The Infamous', artist:'Mobb Deep', cover:'the-infamous', id:'1cCAb1vN8uUsdfEylVmTLs'},
  {title:'Deltron 3030', artist:'Deltron 3030', cover:'deltron-3030', id:'04uhhcjGVCHodMgZjXOlye'},
  {title:'Uptown Saturday Night', artist:'Camp Lo', cover:'uptown-saturday-night', id:'21EglTSwzUorpiXpMBNW2E'},
  {title:'Lifestylez Ov Da Poor & Dangerous', artist:'Big L', cover:'lifestylez-ov-da-poor-dangerous', id:'7xvBUHu5jJ7X0wdRHudLFD'},
  {title:'Supreme Clientele', artist:'Ghostface Killah', cover:'supreme-clientele', id:'7eaQqVyq6xzAVgsxSzSP83'},
  {title:"93 'til Infinity", artist:'Souls Of Mischief', cover:'93-til-infinity', id:'7aSjaEi3OQ2aZemcJDhMb1'},
  {title:'1999', artist:'Joey Bada$$', cover:'1999', id:'5ra51AaWF3iVebyhlZ1aqq'},
  {title:'Doe Or Die', artist:'AZ', cover:'doe-or-die', id:'4wPNy4oz3tDjY3OEeHiOVq'},
  {title:'Bandana', artist:'Freddie Gibbs & Madlib', cover:'bandana', id:'31KbO7WnDp2AjPdmRTJzdf'},
  {title:'God Loves Ugly', artist:'Atmosphere', cover:'god-loves-ugly', id:'1oGevJobCSzdcHttxMXpPk'},
  {title:'Masters of the Universe', artist:'Binary Star', cover:'masters-of-the-universe', id:'0NI1bcuDH8xnfwTwjiiA4Y'},
  {title:'4,5,6', artist:'Kool G Rap', cover:'4-5-6', id:'3RaK95jcB6YrjBiBEp32Dd'},
  {title:'Nocturnal', artist:'Heltah Skeltah', cover:'nocturnal', id:'2y2mVMtsGw109N65M3NiWO'},
  {title:'3rd Eye Vision', artist:'Hieroglyphics', cover:'3rd-eye-vision', id:'0NzbSqyQ70uJyPRep1Yg6L'},
];

export default function Music({audio, close}) {
  const panel=useRef(null), grid=useRef(null), listen=useRef(null);
  const [selected,select]=useState(0);
  const album=albums[selected];

  useEffect(()=>{
    const dialog=panel.current;
    dialog.showModal();
    grid.current.children[0].focus({preventScroll:true});
    return ()=>dialog.close();
  },[]);

  function choose(i){
    if(i!==selected) menuSound(audio,'move');
    select(i);
  }

  function navigate(event){
    event.stopPropagation();
    if(event.altKey || event.ctrlKey || event.metaKey) return;
    const key=event.key.toLowerCase();
    const columns=Number(getComputedStyle(grid.current).getPropertyValue('--columns'));
    const step={arrowleft:-1,arrowright:1,arrowup:-columns,arrowdown:columns,
      a:-1,d:1,w:-columns,s:columns}[key];
    if(step || key==='home' || key==='end'){
      event.preventDefault();
      const next=key==='home' ? 0 : key==='end' ? albums.length-1 : (selected+step+albums.length)%albums.length;
      const button=grid.current.children[next];
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'nearest'});
    } else if(grid.current.contains(event.target) && ['enter',' ','e'].includes(key)){
      event.preventDefault();
      if(!event.repeat) listen.current.click();
    }
  }

  return <dialog className="music" ref={panel} aria-labelledby="music-title"
    onCancel={close} onKeyDown={navigate}>
    <header>
      <h2 id="music-title">Music</h2>
      <button onClick={close}>Close</button>
    </header>
    <div className="records" ref={grid}>
      {albums.map(({id,cover,artist,title},i)=>
        <button key={id} aria-label={title+' by '+artist} aria-pressed={selected===i}
          tabIndex={selected===i ? 0 : -1} onFocus={()=>choose(i)}
          onClick={()=>choose(i)}>
          <img src={'/room/albums/'+cover+'.jpg'} alt="" width="300" height="300"/>
        </button>)}
    </div>
    <footer>
      <div aria-live="polite" aria-atomic="true">
        <strong>{album.title}</strong>
        <span>{album.artist}</span>
      </div>
      <a ref={listen} href={'https://open.spotify.com/album/'+album.id}
        target="_blank" rel="noopener noreferrer" onClick={()=>menuSound(audio,'yes')}>
        <img src="/room/art/logos/spotify.png" alt=""/>Open album in Spotify ↗
      </a>
    </footer>
  </dialog>;
}
