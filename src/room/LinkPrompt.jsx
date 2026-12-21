import React, {useEffect, useRef, useState} from 'react';

import Gamepad from './Gamepad';
import {menuSound} from './menuSound';

const destinations = {
  'item-linkedin':'Vicente’s LinkedIn profile',
  'item-github':'Vicente’s GitHub profile',
  'item-x':'Vicente’s X profile',
  'item-flickr':'Vicente’s Flickr photos',
  'item-spotify':'Vicente’s Spotify profile',
  'item-blog':'Vicente’s blog',
};

export default function LinkPrompt({link, audio, close, confirm}) {
  const panel=useRef(null);
  const buttons=useRef([]);
  const [selected,select]=useState(0);
  const email=link.protocol==='mailto:';
  const destination=destinations[link.id] ?? link.hostname.replace(/^www\./,'');
  useEffect(()=>{
    const dialog=panel.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);

  function choose(yes){
    menuSound(audio,yes?'yes':'no');
    if(yes) confirm();
    close();
  }

  function point(key){
    buttons.current[key==='ArrowLeft' || key==='ArrowUp' ? 0 : 1].focus({preventScroll:true});
  }

  function navigate(event){
    event.stopPropagation();
    const key=event.key.toLowerCase();
    const first=['arrowleft','arrowup','a','w'].includes(key);
    const second=['arrowright','arrowdown','d','s'].includes(key);
    if(first || second){
      event.preventDefault();
      buttons.current[first ? 0 : 1].focus();
    } else if(['e','enter',' '].includes(key)){
      event.preventDefault();
      if(!event.repeat) choose(selected===0);
    }
  }

  return <dialog ref={panel} className="link-prompt" aria-labelledby="question" lang="en"
    onMouseDown={event=>{if(!event.target.closest("button")) event.preventDefault()}}
    onCancel={()=>choose(false)} onKeyDown={navigate}>
    <div className="prompt-scene">
      <div className="speech">
        <div className="words" id="question">
          {email ? <>Open your email app to write to Vicente?<br/><strong>{link.pathname}</strong></>
            : <>Open <strong>{destination}</strong><br/>in a new tab?</>}
        </div>
      </div>
      <div className="choices">
        {['Yes','No'].map((label,i)=>
          <button key={label} aria-label={label} aria-pressed={selected===i} data-selected={selected===i} ref={node=>{buttons.current[i]=node}}
            onPointerMove={event=>{
              if(event.pointerType==='mouse') event.currentTarget.focus();
            }}
            onFocus={()=>{
              if(selected!==i) menuSound(audio,'move');
              select(i);
            }}
            onClick={()=>choose(i===0)}>
            <img src={'/room/art/'+label.toLowerCase()+'.gif'} draggable="false" alt=""/>
            <span className="answer">{label}</span>
          </button>)}
      </div>
    </div>
    <Gamepad label="Confirm" onDirection={point} onAction={()=>choose(selected===0)}/>
  </dialog>;
}
