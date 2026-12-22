'use client';
import React, {useEffect, useRef, useState} from 'react';

import {villageScene, stops, closestStop, walkable} from './village';
import {followCamera} from './camera';
import {menuSound} from './menuSound';
import {illuminate} from './effects';
import LinkLoading from './LinkLoading';
import Gamepad from './Gamepad';
import LinkPrompt from './LinkPrompt';
import Curriculum from './Curriculum';
import Music from './Music';
import Photos from './Photos';
import Dialogue from './Dialogue';
import {objects,nearbyObject} from './objects';
import {intro as start, career, events} from './intro';

// Keep the controls page separate from the biography and village dialogue.
const exitLocked=true;
const opening = [null, ...start];

// Coordinates use the feet of the player in the original 960 × 640 room.
const walls = [
  [0,0,960,105], [0,0,150,209], [0,0,84,640], [0,414,151,640],
  [758,166,960,460], [420,468,960,640], [350,552,420,640],
  [620,413,745,466], [485,427,538,461], [301,242,532,321],
  [551,298,608,339], [103,239,157,278], [163,273,221,306],
  // Leave a walkable approach from the rug below GitHub.
  [230,237,283,306], [291,90,347,118]
];
function clear(x,y) {
  return x<944 && y<630 && !walls.some(([l,t,r,b]) =>
    x+14>l && x-14<r && y+6>t && y-6<b);
}
const places = [
  [419,272,'Table','The fire keeps the house warm.'],
  [775,320,'Beds',"Don't go to sleep yet. Vicente is waiting for you to open the links."],
];
const directions = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]};
const aliases = {w:'ArrowUp', a:'ArrowLeft', s:'ArrowDown', d:'ArrowRight'};

function footstep(ctx) {
  if (!ctx || ctx.state!=='running') return;
  const t=ctx.currentTime;
  const tone=ctx.createOscillator(), gain=ctx.createGain();
  tone.type='triangle';
  tone.frequency.setValueAtTime(220+Math.random()*45,t);
  tone.frequency.exponentialRampToValueAtTime(75,t+.075);
  gain.gain.setValueAtTime(.16,t);
  gain.gain.exponentialRampToValueAtTime(.001,t+.095);
  tone.connect(gain).connect(ctx.destination);
  tone.start(t);
  tone.stop(t+.1);
}

// Cover the three fixed figures with adjacent floor before drawing the player.
function scene(image,isaac,flame) {
  const floor=document.createElement('canvas');
  floor.width=960; floor.height=640;
  const bg=floor.getContext('2d');
  bg.drawImage(image,0,0);
  const pose=new Path2D('M480 100H496V96H508V88H516V100H532V120H528V128H524V144H520V156H516V176H528V192H516V196H492V192H480V176H484V144H488V128H484V120H480Z');
  bg.imageSmoothingEnabled=false;
  bg.save();
  bg.clip(pose);
  bg.drawImage(image,532,88,36,108,480,88,52,108);
  bg.restore();
  // Sample the same rows of planks, staying clear of the rugs.
  bg.drawImage(floor,500,116,64,92,564,116,64,92);
  bg.drawImage(image,628,208,64,24,564,208,64,24);
  bg.drawImage(image,168,436,68,124,236,436,68,124);
  return (c,x,y,row,mirror,column,time)=>{
    c.drawImage(floor,0,0);
    illuminate(c,time,flame);
    c.save();
    c.translate(Math.round(x/4)*4,Math.round(y/4)*4);
    c.scale(mirror,1);
    c.fillStyle='rgba(20,10,15,.85)';
    c.fillRect(-24,-12,48,12);
    c.fillRect(-12,0,24,4);
    // Each row starts with the resting pose followed by six walking frames.
    c.drawImage(isaac,column*32,row*32,32,32,-60,-116,128,128);
    c.translate(-504,-192);
    if(y<168){ c.restore(); return; }
    c.fillStyle='#291832';
    c.fill(new Path2D('M488 62H520L504 84Z'));
    c.fillStyle='#ffdb79';
    c.fill(new Path2D('M492 65H516L504 79Z'));
    c.restore();
  };
}

const linkPreference='openWebLinks';
let allowedInMemory=false;

function webLinksAllowed(){
  try { return allowedInMemory || localStorage.getItem(linkPreference)==='yes'; }
  catch { return allowedInMemory; }
}

function rememberWebLinks(){
  try { localStorage.setItem(linkPreference,'yes'); }
  catch { allowedInMemory=true; }
}

function ActionKey(){
  return <><kbd className="keyboard action-key">Space</kbd><kbd className="touch action-key">A</kbd></>;
}

export default function Room(){
  const [outside,setOutside]=useState(false);
  const [collection,setCollection]=useState('');
  function closeCollection(){
    window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
    setCollection('');
  }
  const advance=useRef(null);
  const [nearby,setNearby]=useState(null);
  const canvas=useRef(null), input=useRef(null);
  const [dialog,setDialog]=useState(opening);
  const [pendingLink,setPendingLink]=useState(null);
  const [loadingLink,setLoadingLink]=useState(null);
  const [greeted,setGreeted]=useState(false);
  const [movedOnce,setMovedOnce]=useState(false);
  const [revealed,setRevealed]=useState(false);
  const hideItems=dialog===opening && !revealed;
  const revealDelay=movedOnce ? 1000 : greeted ? 3000 : null;
  useEffect(()=>{
    if(!hideItems || revealDelay===null) return;
    const timer=setTimeout(()=>setRevealed(true),revealDelay);
    return ()=>clearTimeout(timer);
  },[revealDelay,hideItems]);
  function beginLink(link,viaSpace){
    input.current.reset();
    input.current.unlock();
    if(link.hash==='#music' || link.hash==='#photos'){
      window.location.hash=link.hash;
      return true;
    }
    if(link.protocol!=='mailto:' && webLinksAllowed()){
      if(viaSpace) setLoadingLink(link);
      return viaSpace;
    }
    setPendingLink({link,viaSpace});
    return true;
  }
  function requestLink(event){
    if(event.type==='auxclick' && event.button!==1) return;
    const link=event.target.closest('a[href]');
    if(!link || !['https:','http:','mailto:'].includes(link.protocol)) return;
    if(beginLink(link,false)) event.preventDefault();
  }
  useEffect(()=>{
    function syncCollection(){
      keys.clear();
      setCollection(window.location.hash);
    }
    if(new URLSearchParams(window.location.search).get('from')==='forest') setDialog(null);
    const c=canvas.current.getContext('2d');
    const camera=followCamera(canvas.current.parentElement);
    c.imageSmoothingEnabled=false;
    const image=new Image(), isaac=new Image(), flame=new Image();
    let draw, frame, audio, x=504, y=192, row=2, mirror=1, last=0, distance=0, steps=0;
    let outdoors=false, landscape, loading=false, hasMoved=false;
    const keys=new Set();
    syncCollection();
    window.addEventListener('hashchange',syncCollection);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    function target(){
      if(outdoors) return closestStop(x/2,y/2);
      if(x>=365 && x<=536 && y<=196) return 'shelf';
      if(!exitLocked && x>=155 && x<=268 && y<=192) return 'stairs';
      return nearbyObject(x,y)?.id ?? places.find(([px,py])=>Math.hypot(px-x,py-y)<125)?.[2] ?? null;
    }
    function unlock(){
      if(!window.AudioContext) return;
      audio ??= new AudioContext();
      if(audio.state==='suspended') audio.resume();
    }
    function changeScene(enterVillage){
      keys.clear();
      outdoors=enterVillage;
      x=outdoors?144:215;
      y=outdoors?314:192;
      row=0; mirror=1; distance=0;
      setOutside(outdoors);
      setNearby(target());
      setDialog(null);
      menuSound(audio,'yes');
    }
    async function leaveHouse(){
      loading=true;
      keys.clear();
      setDialog(null);
      try {
        landscape ??= await villageScene(isaac);
        if(!disposed) changeScene(true);
      } catch {
        if(!disposed) setDialog(['Could not load the village. Try the stairs again.']);
      } finally { loading=false; }
    }
    function explore(id){
      keys.clear();
      if(id==='home') return changeScene(false);
      if(id==='forest') return window.location.assign('/hero.html?from=home');
      if(id==='events') return setDialog(events);
      if(id==='career') return setDialog(career);
      if(id==='music' || id==='photos'){
        window.location.hash=id;
        return;
      }
      if(id) return document.getElementById('item-'+id).click();
    }
    function press(key,object,viaSpace=false){
      if(loading || document.querySelector(".link-prompt[open], .link-loading[open]")) return;
      unlock();
      if(key==='e' && !object && advance.current) return advance.current.click();
      if(key!=='e'){
        // The first step acknowledges the controls without skipping the greeting.
        if(advance.current?.closest('.tutorial')) advance.current.click();
        keys.add(key);
        return;
      }
      if(outdoors) return explore(object || target());
      // Clicking Curriculum selects it directly. Space uses the nearest object.
      const id=object==='shelf' ? object : target();
      if(!id || (object && object!==id)) return;
      if(id==='stairs') return leaveHouse();
      if(id==='shelf'){
        keys.clear();
        return setDialog(start);
      }
      const place=places.find(([, ,name])=>name===id);
      if(place) return setDialog([place[3]]);
      keys.clear();
      const link=document.getElementById('item-'+id);
      if(viaSpace) beginLink(link,true);
      else link.click();
    }
    setNearby(target());
    input.current={reset,unlock,audio:()=>audio,press,release:key=>keys.delete(key)};
    function keyOf(e){
      if(e.key===' ' || e.key==='E') return 'e';
      return aliases[e.key.toLowerCase()] || e.key;
    }
    function down(e){
      if(canvas.current.getBoundingClientRect().bottom<=0) return;
      if(e.key===' ' && !advance.current && e.target.closest('button:focus-visible')) return;
      if(e.key===' ' && !advance.current && e.target.closest('.room-items a:focus-visible')){
        e.preventDefault();
        if(!e.repeat) beginLink(e.target.closest('a'),true);
        return;
      }
      const key=keyOf(e);
      if(e.metaKey || e.ctrlKey || e.altKey || (!directions[key] && key!=='e')) return;
      e.preventDefault();
      if(!e.repeat) press(key,undefined,e.key===' ');
    }
    const up=e=>keys.delete(keyOf(e));
    function reset(){keys.clear()}
    function tick(now){
      const dt=Math.min(.04,(now-last)/1000);
      last=now;
      let dx=0,dy=0;
      for(const key of keys){dx+=directions[key][0];dy+=directions[key][1]}
      const speed=275*dt/(Math.hypot(dx,dy)||1);
      const ox=x,oy=y;
      // Rows are south, southeast, east, northeast and north. Mirror for west.
      if(dx || dy){
        row=dx ? 2-dy : dy>0 ? 0 : 4;
        mirror=dx<0 ? -1 : 1;
      }
      const canMove=outdoors ? (u,v)=>walkable(u/2,v/2) : clear;
      if(canMove(x+dx*speed,y)) x+=dx*speed;
      if(canMove(x,y+dy*speed)) y+=dy*speed;
      const moved=Math.hypot(x-ox,y-oy);
      if(moved){
        if(!hasMoved){hasMoved=true;setMovedOnce(true)}
        setNearby(target());
      }
      distance+=moved;
      if(distance>=38){footstep(audio);distance-=38;steps++}
      const column=moved ? 1+(steps%2)*3+Math.floor(distance*3/38) : 0;
      camera.update(x,y,dt,reduced.matches);
      (outdoors?landscape:draw)(c,x,y,row,mirror,column,reduced.matches ? 0 : now);
      frame=requestAnimationFrame(tick);
    }
    let disposed=false;
    image.src='/room/interior.png';
    isaac.src='/room/art/isaac-black-hair.png';
    flame.src='/room/art/flame.png';
    Promise.all([image.decode(),isaac.decode(),flame.decode()]).then(()=>{
      if(disposed) return;
      draw=scene(image,isaac,flame);
      frame=requestAnimationFrame(tick);
    }).catch(()=>{
      if(!disposed) setDialog(['Couldn’t load the room. Reload the page to try again.']);
    });
    window.addEventListener('keydown',down);
    window.addEventListener('keyup',up);
    window.addEventListener('blur',reset);
    return ()=>{
      disposed=true;
      camera.disconnect();
      window.removeEventListener('hashchange',syncCollection);
      cancelAnimationFrame(frame);
      audio?.close();
      window.removeEventListener('keydown',down);
      window.removeEventListener('keyup',up);
      window.removeEventListener('blur',reset);
    };
  },[]);
  const itemsLocked=Boolean(dialog || pendingLink || loadingLink || collection==='#music' || collection==='#photos');
  const active=itemsLocked ? null : nearby;
  return <>
    <div className="signature" hidden={Boolean(outside || dialog || pendingLink)}>
      <img src="/room/art/mars.gif" alt=""/>
      {start[0][1].text}
    </div>
    <div className="scene" onClick={requestLink} onAuxClick={requestLink}>
    <div className="world">
    <canvas ref={canvas} width="960" height="640" aria-label={(outside?"Village":"Room")+". Use arrow keys or WASD to move and Space to interact."}/>
    {outside ? <div inert={itemsLocked} className="village" aria-label="Village">
      {stops.map(([id,label,x,y])=>
        <button key={id} data-stop={id} aria-label={label} data-near={nearby===id}
          style={{left:x/480*100+'%',top:(y-(id==='music'?26:38))/320*100+'%'}}
          onClick={()=>input.current.press('e',id)}>
          <span>{active===id && <ActionKey/>}{label}</span>
        </button>)}
    </div> : <div inert={itemsLocked} className="markers" hidden={hideItems}>
      {(exitLocked ? ['shelf'] : ['stairs','shelf']).map(id=>
        <button key={id} className={id==='stairs'?'exit-stairs':'open-shelf'}
          data-near={nearby===id} onClick={()=>input.current.press('e',id)}>
          {active===id && <ActionKey/>}
          {id==='stairs'?'Exit':'Curriculum'}
        </button>)}
      {places.map(([x,y,name])=>active===name &&
        <button key={name} className="place" aria-label={name} style={{left:x/960*100+'%',top:(y-65)/640*100+'%'}}
          onClick={()=>input.current.press('e',name)}><ActionKey/>{name}</button>)}
    </div>}
    <nav inert={itemsLocked} hidden={outside || hideItems} className="room-items" aria-label="Contact and social links">
      {objects.map(({id,sprite,label,x,y,href})=>
        <a key={id} id={'item-'+id} href={href} target={href.startsWith('https:')?'_blank':undefined}
          rel="noopener noreferrer" aria-label={label} data-near={nearby===id}
          style={{left:x/960*100+'%',top:y/640*100+'%'}}>
          <img src={'/room/art/'+sprite} alt=""/>
          <span>{active===id && <ActionKey/>}{label}</span>
        </a>)}
    </nav>
    </div>
    {dialog===start ? <Curriculum close={()=>setDialog(null)}/> :
      dialog && <Dialogue advanceRef={advance} key={dialog===opening?"opening":JSON.stringify(dialog)} line={dialog} input={input}
      onGreeting={dialog===opening ? setGreeted : undefined} close={()=>setDialog(null)}/>}
    </div>
    {collection==='#music' && <Music audio={input.current.audio()} close={closeCollection}/>}
    {collection==='#photos' && <Photos audio={input.current.audio()} close={closeCollection}/>}
    {pendingLink && <LinkPrompt link={pendingLink.link} audio={input.current.audio()}
      close={()=>setPendingLink(null)} confirm={()=>{
        const {link,viaSpace}=pendingLink;
        if(link.protocol!=='mailto:') rememberWebLinks();
        if(viaSpace) setLoadingLink(link);
        else if(link.protocol==='mailto:') window.location.assign(link.href);
        else window.open(link.href,'_blank','noopener,noreferrer');
      }}/>}
    {loadingLink && <LinkLoading link={loadingLink} clear={setLoadingLink}/>}
    <Gamepad label="Explore" onDirection={key=>input.current.press(key)}
      onRelease={key=>input.current.release(key)} onAction={()=>input.current.press('e')}/>
  </>;
}
