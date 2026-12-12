import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function SpatialCanvas3D(){
  const ref=useRef(null);
  const [auraVisible,setAuraVisible]=useState(false);
  const [interactive,setInteractive]=useState(false);
  const pointerX=useMotionValue(-600),pointerY=useMotionValue(-600);
  const x=useSpring(pointerX,{stiffness:115,damping:24,mass:.35});
  const y=useSpring(pointerY,{stiffness:115,damping:24,mass:.35});
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext('2d');
    let w=0,h=0,targetX=0,targetY=0,px=0,py=0,scroll=0,t=0,raf;
    const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2);w=canvas.width=innerWidth*dpr;h=canvas.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
    const move=e=>{
      if(e.pointerType==='touch')return;
      targetX=(e.clientX/innerWidth-.5)*2;targetY=(e.clientY/innerHeight-.5)*2;
      pointerX.set(e.clientX);pointerY.set(e.clientY);setAuraVisible(true);
      document.querySelector('.editorial-app')?.style.setProperty('--pointer-depth-x',`${targetX*3}px`);
      document.querySelector('.editorial-app')?.style.setProperty('--pointer-depth-y',`${targetY*2}px`);
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.glass,.handoff-card,.dept-card,.matrix-cell,.button');
      setInteractive(Boolean(target));
      if(target){const r=target.getBoundingClientRect();target.style.setProperty('--spot-x',`${((e.clientX-r.left)/r.width)*100}%`);target.style.setProperty('--spot-y',`${((e.clientY-r.top)/r.height)*100}%`)}
    };
    const onScroll=()=>{scroll=window.scrollY;document.querySelector('.editorial-app')?.style.setProperty('--scroll-depth',`${-Math.min(scroll*.012,15)}px`)};
    const draw=()=>{
      px+=(targetX-px)*.075;py+=(targetY-py)*.075;t+=.008;
      ctx.clearRect(0,0,innerWidth,innerHeight);
      const parallaxX=px*8,parallaxY=py*8+(scroll%64)*.035;
      ctx.strokeStyle=document.querySelector('.app-shell')?.dataset.theme==='light'?'rgba(82,90,107,.07)':'rgba(138,147,166,.075)';ctx.lineWidth=1;
      for(let gx=(parallaxX*-1)%64;gx<innerWidth;gx+=64){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,innerHeight);ctx.stroke()}
      for(let gy=(parallaxY*-1)%64;gy<innerHeight;gy+=64){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(innerWidth,gy);ctx.stroke()}
      for(let i=0;i<22;i++){const xx=(i*193+t*5+px*18+innerWidth)%innerWidth,yy=(i*97+t*2+py*14-scroll*.025+innerHeight)%innerHeight;ctx.fillStyle=i%4===0?'rgba(230,57,70,.35)':'rgba(138,147,166,.24)';ctx.beginPath();ctx.arc(xx,yy,i%5===0?1.8:1,0,Math.PI*2);ctx.fill()}
      raf=requestAnimationFrame(draw)
    };
    const leave=()=>{setAuraVisible(false);setInteractive(false)};
    resize();raf=requestAnimationFrame(draw);addEventListener('resize',resize);addEventListener('pointermove',move,{passive:true});addEventListener('pointerleave',leave);addEventListener('scroll',onScroll,{passive:true});
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('pointermove',move);removeEventListener('pointerleave',leave);removeEventListener('scroll',onScroll)}
  },[pointerX,pointerY]);
  return <><canvas ref={ref} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true"/><motion.div className={`cursor-aura ${auraVisible?'visible':''}`} style={{x,y}} aria-hidden="true"/><motion.div className="cursor-ring" animate={{width:interactive?42:22,height:interactive?42:22,opacity:auraVisible?.9:0,borderColor:interactive?'var(--signal-red)':'var(--ink-secondary)'}} transition={{type:'spring',stiffness:220,damping:24}} style={{x,y}} aria-hidden="true"/></>
}
