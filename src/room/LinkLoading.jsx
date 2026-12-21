import React, {useEffect, useRef, useState} from 'react';

export default function LinkLoading({link, clear}){
  const panel=useRef(null);
  const [blocked,setBlocked]=useState(false);
  const email=link.protocol==='mailto:';
  const name=email ? 'email' : link.getAttribute('aria-label') || link.hostname;

  useEffect(()=>{
    const dialog=panel.current;
    dialog.showModal();
    const timer=setTimeout(()=>{
      if(email) window.location.assign(link.href);
      else {
        // Some browsers require a fresh click after the delay.
        const tab=window.open(link.href,'_blank');
        if(!tab) return setBlocked(true);
        tab.opener=null;
      }
      clear(null);
    },850);
    return ()=>{clearTimeout(timer);dialog.close()};
  },[link,email,clear]);

  return <dialog className="link-loading" ref={panel} aria-label="External link"
    onCancel={()=>clear(null)} onKeyDown={event=>event.stopPropagation()}>
    {blocked ? <>
      <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={()=>clear(null)}>Open {name} ↗</a>
      <button onClick={()=>clear(null)}>Cancel</button>
    </> : <span role="status">
      <img src="/casa/art/psynergy-stone.gif" alt=""/>
      Opening {name}{email?'…':' in a new tab…'}
    </span>}
  </dialog>;
}
