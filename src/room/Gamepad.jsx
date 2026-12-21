import {useEffect, useRef} from 'react';

export default function Gamepad({onDirection, onRelease, onAction, label}) {
  const controls=useRef(null);
  useEffect(()=>{
    const area=controls.current;
    const preventSelection=event=>event.preventDefault();
    const preventHold=event=>{
      if(!event.target.closest('.action') && event.cancelable) event.preventDefault();
    };
    area.addEventListener('touchstart',preventHold,{passive:false});
    area.addEventListener('selectstart',preventSelection);
    return ()=>{
      area.removeEventListener('touchstart',preventHold);
      area.removeEventListener('selectstart',preventSelection);
    };
  },[]);

  return (
    <div ref={controls} className="controls" onContextMenu={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()}>
      <div className="pad">{['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].map((key,i)=>
        <button key={key} aria-label={['Up','Left','Down','Right'][i]}
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onDirection(key)}}
          onLostPointerCapture={()=>onRelease?.(key)}><img alt="" draggable="false" src={'/room/art/'+['arrow','arrow-left','arrow','arrow-right'][i]+'.gif'}/></button>)}</div>
      <button className="action" onClick={onAction}>
        <span><img src="/room/art/A.gif" alt="" draggable="false"/></span>{label}
      </button>
    </div>
  );
}
