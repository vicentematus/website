import React, {useEffect, useRef} from 'react';
import {paragraphs, person} from '../app/profile';

export default function Curriculum({close}){
  const panel=useRef(null);
  useEffect(()=>{
    const dialog=panel.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);

  return <dialog ref={panel} className="curriculum" aria-labelledby="curriculum-name"
    onCancel={close} onKeyDown={event=>event.stopPropagation()}>
    <header>
      <img src="/room/art/speaker.gif" alt=""/>
      <h2 id="curriculum-name">{person.name}</h2>
      <button onClick={close}>Close</button>
    </header>
    <div className="bio" tabIndex={0}>
      {paragraphs.map((parts,i)=><p key={i}>
        {parts.map((part,j)=>typeof part==='string' ? part :
          <a key={j} href={part.href} target="_blank" rel="noopener noreferrer">
            {part.icon && <img src={'/room/art/logos/'+part.icon} alt=""/>}{part.text}
          </a>)}
      </p>)}
    </div>
  </dialog>;
}
