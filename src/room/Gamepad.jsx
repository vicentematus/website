export default function Gamepad({onDirection, onRelease, onAction, label}) {
  return (
    <div className="controls" onContextMenu={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()}>
      <div className="pad">{['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].map((key,i)=>
        <button key={key} aria-label={['Up','Left','Down','Right'][i]}
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onDirection(key)}}
          onLostPointerCapture={()=>onRelease?.(key)}><img alt="" draggable="false" src={'/casa/art/'+['arrow','arrow-left','arrow','arrow-right'][i]+'.gif'}/></button>)}</div>
      <button className="action" onClick={onAction}>
        <span><img src="/casa/art/A.gif" alt="" draggable="false"/></span>{label}
      </button>
    </div>
  );
}
