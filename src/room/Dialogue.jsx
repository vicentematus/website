import React, {useEffect, useRef, useState} from 'react';

// Short, pitched syllables. The same context also plays the room's footsteps.
function chirp(ctx, index) {
  if (ctx?.state !== 'running') return;
  const t=ctx.currentTime;
  const tone=ctx.createOscillator(), gain=ctx.createGain();
  const pitch=[735,790,720,760,705][index%5];
  tone.type='triangle';
  tone.frequency.setValueAtTime(pitch,t);
  tone.frequency.exponentialRampToValueAtTime(pitch*.72,t+.045);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.095,t+.004);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.052);
  tone.connect(gain).connect(ctx.destination);
  tone.start(t);
  tone.stop(t+.055);
}

export default function Dialogue({line,input,close,onGreeting,advanceRef}) {
  const [page,setPage]=useState(0);
  const [message,label,href]=line;
  const pages=message===null || Array.isArray(message) ? line : [href ? [message,' ',{text:label,href}] : [message]];
  const last=page===pages.length-1;
  return <Speech advanceRef={advanceRef} key={page} parts={pages[page]} onGreeting={page===1 ? onGreeting : undefined} input={input} close={close}
    next={last ? null : ()=>setPage(page+1)} />;
}

function Controls(){
  return <div className="instructions">
    Move with <span className="directions" role="img" aria-label="the arrow keys">
      {['arrow','arrow','arrow-left','arrow-right'].map((icon,i)=>
        <img key={i} alt="" src={'/casa/art/'+icon+'.gif'}/>)}
    </span><span className="keyboard"> or <kbd>WASD</kbd></span>.<br/>
    <span className="keyboard">Press <kbd>Space</kbd></span>
    <span className="touch">Tap <img alt="A" src="/casa/art/A.gif"/></span> to interact with items or dialogue.
    <span className="keyboard"><br/>Press <kbd>Esc</kbd> to start the introduction.</span>
    <span className="touch"><br/>Tap here to continue.</span>
  </div>;
}

function Speech({parts,input,close,next,onGreeting,advanceRef}) {
  const controls=parts===null;
  if(controls) parts=[];
  const labels=parts.map(part=>part.iconOnly ? '\uFFFC' : part.text ?? part);
  const text=labels.join('');
  const [count,setCount]=useState(0);
  const [replay,setReplay]=useState(0);
  const timer=useRef();
  useEffect(()=>{
    if(controls) return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let n=0;
    function type(){
      if(document.querySelector(".link-prompt[open]")){
        timer.current=setTimeout(type,100);
        return;
      }
      const letter=text[n++];
      if(!reduced) setCount(n);
      if(/[\p{L}\d]/u.test(letter)) chirp(input.current?.audio(),n);
      if(n<text.length) timer.current=setTimeout(type,/[,.!?]/.test(letter)?155:54);
    }
    setCount(reduced ? text.length : 0);
    timer.current=setTimeout(type,80);
    return ()=>clearTimeout(timer.current);
  },[text,replay,input,controls]);
  // Start the delay when the name has finished typing, including fast-forward.
  const firstLineVisible=count>=text.split('\n')[0].length;
  useEffect(()=>{
    if(firstLineVisible) onGreeting?.(true);
  },[firstLineVisible,onGreeting]);
  const complete=count>=text.length;
  function advance(){
    clearTimeout(timer.current);
    input.current.unlock();
    if(complete) (next ?? close)();
    else setCount(text.length);
  }
  useEffect(()=>{
    function key(event){
      if(document.querySelector('.scene').getBoundingClientRect().bottom<=0) return;
      if(event.key==='Escape'){
        event.preventDefault();
        if(!event.repeat){
          if(controls) advance();
          else close();
        }
        return;
      }
      if(event.key==='Enter' && !event.target.closest('a,button')){
        event.preventDefault();
        if(!event.repeat) advance();
      }
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });

  if(controls) return <aside className="speech tutorial" aria-label="Controls">
    <Controls/>
    <button ref={advanceRef} className="advance" aria-label="Continue" onClick={advance}/>
  </aside>;

  return <aside className="speech" aria-label="Vicente Matus">
    <button className="speaker" aria-label="Replay with sound" title="Replay with sound"
      onClick={()=>{input.current.unlock();setReplay(v=>v+1)}}>
      <img alt="" src="/casa/art/speaker.gif"/>
    </button>
    <div className="words">
      {parts.map((part,i)=>{
        const offset=labels.slice(0,i).join('').length;
        const visible=Math.max(0,count-offset);
        const label=labels[i];
        const content=<>{label.slice(0,visible)}<span aria-hidden="true" style={{visibility:'hidden'}}>{label.slice(visible)}</span></>;
        if(!part.href) return <React.Fragment key={i}>{content}</React.Fragment>;
        return <a key={i} href={part.href} target="_blank" rel="noopener noreferrer"
          style={{visibility:visible?'visible':'hidden'}} className={part.icon?'brand':undefined}>
          {part.icon && <img src={'/casa/art/logos/'+part.icon} alt={part.iconOnly?part.text:''}/>}
          {!part.iconOnly && content}
        </a>;
      })}
    </div>
    <button ref={advanceRef} className="advance" aria-label={!complete?'Show full text':next?'Next':'Close'} onClick={advance}/>
  </aside>;
}
