import { useEffect, useRef } from 'react';
import airplaneCursor from '../assets/controls/airplane-cursor-48.png';

/** The native pixel cursor stays sharp; only its short paper-flight trail animates. */
export function AirplaneTrail() {
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const element=canvas.current, ink=element?.getContext('2d');
    if(!element||!ink||!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    let frame=0;
    const points:{x:number;y:number;time:number}[]=[];
    const paint=()=>{
      frame=0;const now=performance.now();while(points.length&&now-points[0].time>180)points.shift();
      ink.clearRect(0,0,element.width,element.height);
      if(points.length>2){ink.beginPath();points.slice(0,-1).forEach((p,i)=>i?ink.lineTo(p.x+20,p.y+22):ink.moveTo(p.x+20,p.y+22));ink.strokeStyle='#5e513a88';ink.lineWidth=1.5;ink.setLineDash([4,5]);ink.stroke();}
      if(points.length)frame=requestAnimationFrame(paint);
    };
    const resize=()=>{element.width=innerWidth;element.height=innerHeight;};resize();
    const move=(event:PointerEvent)=>{if(event.pointerType!=='mouse')return;const cursor=event.target instanceof Element?getComputedStyle(event.target).cursor:'';if(!cursor.includes(airplaneCursor)){points.length=0;return;}points.push({x:event.clientX,y:event.clientY,time:performance.now()});if(points.length>10)points.shift();if(!frame)frame=requestAnimationFrame(paint);};
    window.addEventListener('pointermove',move,{passive:true});window.addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);window.removeEventListener('resize',resize);};
  },[]);
  return <canvas ref={canvas} className="airplane-trail" aria-hidden="true"/>;
}
