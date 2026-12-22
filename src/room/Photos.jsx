import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import {menuSound} from './menuSound';
import photos from './photos.json';

export default function Photos({audio, close}){
  const panel=useRef(null);
  const [index,setIndex]=useState(0);
  const [info,setInfo]=useState(()=>window.matchMedia('(orientation: portrait), (max-height: 600px)').matches);
  const photo=photos[index];
  const nearby=[0,1,-1,2,-2].map(offset=>photos[(index+offset+photos.length)%photos.length]);

  useEffect(()=>{
    const dialog=panel.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);

  function move(delta){
    setIndex(i=>(i+delta+photos.length)%photos.length);
    menuSound(audio,'move');
  }

  function toggleInfo(){
    setInfo(!info);
    menuSound(audio,info?'no':'yes');
  }

  function navigate(event){
    event.stopPropagation();
    if(event.altKey || event.ctrlKey || event.metaKey) return;
    const key=event.key.toLowerCase();
    if(key==='arrowleft' || key==='a') move(-1);
    else if(key==='arrowright' || key==='d') move(1);
    else if(key==='i' || key==='e') toggleInfo();
    else return;
    event.preventDefault();
  }

  return <dialog className="photos" ref={panel} aria-label="Photos" onKeyDown={navigate} onCancel={close}>
    <div className="photo-view">
      <div className="photo-frame">
        {nearby.map(item=>
          <Image key={item.id} src={'/room/photos/'+item.id+'.webp'} width={item.width} height={item.height}
            alt={item.title} lang="es" hidden={item!==photo} loading="eager" fetchPriority={item===photo?'high':'low'}/>
        )}
        <button className="photo-close" aria-label="Close photos" onClick={close}>
          <img alt="" src="/room/art/close.gif"/>
        </button>
      </div>
    </div>
    {info && <section className="photo-info" key={photo.id} lang="es" aria-live="polite">
      <h2>{photo.title}</h2>
      <p>{photo.description}</p>
    </section>}
    <nav className="photo-menu" aria-label="Photo controls">
      <button aria-label="Previous photo" onClick={()=>move(-1)}><img alt="" src="/room/art/arrow-left.gif"/></button>
      <button aria-label="Photo information" aria-expanded={info} onClick={toggleInfo}><img alt="" src="/room/art/questionmark.gif"/></button>
      <button aria-label="Next photo" onClick={()=>move(1)}><img alt="" src="/room/art/arrow-right.gif"/></button>
    </nav>
  </dialog>;
}
