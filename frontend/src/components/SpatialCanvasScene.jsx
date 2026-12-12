import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const palettes={
  light:{background:0xf7f8fa,ground:0xe4e7ec,grid:0x9ba3b1,ink:0x262a33,signal:0xe11d2a,glow:0xd90429,fogNear:8,fogFar:20,hemi:0xf7f8fa,keyLight:0xffffff,groundOpacity:.24},
  dark:{background:0x090a0d,ground:0x12141a,grid:0x39404d,ink:0xb8c0ce,signal:0xff2a3b,glow:0xe11d2a,fogNear:8,fogFar:20,hemi:0xb8c0ce,keyLight:0xf5f7fa,groundOpacity:.3},
};

function buildRig(materials){
  const character=new THREE.Group();
  character.name='procedural-spatial-operator';
  const bones=[];
  const bone=(name,parent,position)=>{const item=new THREE.Bone();item.name=name;item.position.set(...position);parent.add(item);bones.push(item);return item};
  const root=bone('root',character,[0,0,0]);
  const hip=bone('hip',root,[0,.88,0]);
  const spine=bone('spine',hip,[0,.4,0]);
  const chest=bone('chest',spine,[0,.4,0]);
  const neck=bone('neck',chest,[0,.28,0]);
  const head=bone('head',neck,[0,.22,0]);
  const leftUpperArm=bone('leftUpperArm',chest,[-.31,.16,0]);
  const leftForearm=bone('leftForearm',leftUpperArm,[-.35,-.35,0]);
  const leftHand=bone('leftHand',leftForearm,[-.27,-.3,0]);
  const rightUpperArm=bone('rightUpperArm',chest,[.31,.16,0]);
  const rightForearm=bone('rightForearm',rightUpperArm,[.35,-.35,0]);
  const rightHand=bone('rightHand',rightForearm,[.27,-.3,0]);
  const leftThigh=bone('leftThigh',hip,[-.17,-.08,0]);
  const leftShin=bone('leftShin',leftThigh,[0,-.48,0]);
  const leftFoot=bone('leftFoot',leftShin,[0,-.44,.02]);
  const rightThigh=bone('rightThigh',hip,[.17,-.08,0]);
  const rightShin=bone('rightShin',rightThigh,[0,-.48,0]);
  const rightFoot=bone('rightFoot',rightShin,[0,-.44,.02]);

  const joint=(parent,radius,material=materials.joint)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,12,10),material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};
  const rod=(parent,offset,radius,material=materials.limb)=>{const end=new THREE.Vector3(...offset),length=end.length();const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.74,radius,length,9,1),material);mesh.position.copy(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.normalize());mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};

  [hip,spine,chest,neck,head,leftUpperArm,leftForearm,leftHand,rightUpperArm,rightForearm,rightHand,leftThigh,leftShin,leftFoot,rightThigh,rightShin,rightFoot].forEach((item,i)=>joint(item,i===4?.17:i===0?.115:.078,i===4?materials.signal:materials.joint));
  rod(chest,[-.31,.16,0],.105);rod(leftUpperArm,[-.35,-.35,0],.075);rod(leftForearm,[-.27,-.3,0],.062);
  rod(chest,[.31,.16,0],.105);rod(rightUpperArm,[.35,-.35,0],.075);rod(rightForearm,[.27,-.3,0],.062);
  rod(hip,[-.17,-.08,0],.135);rod(leftThigh,[0,-.48,0],.088);rod(leftShin,[0,-.44,.02],.07);
  rod(hip,[.17,-.08,0],.135);rod(rightThigh,[0,-.48,0],.088);rod(rightShin,[0,-.44,.02],.07);
  rod(spine,[0,.4,0],.14,materials.limb);rod(chest,[0,.28,0],.1,materials.limb);rod(neck,[0,.22,0],.065,materials.signal);
  const torsoGeometry=new THREE.CapsuleGeometry(.245,.72,6,12);
  const positions=torsoGeometry.attributes.position;
  const skinIndex=[],skinWeight=[];
  const heights=[.88,1.28,1.68,1.96,2.18];
  const deformBones=[hip,spine,chest,neck,head];
  for(let i=0;i<positions.count;i++){
    const worldY=1.5+positions.getY(i);
    let segment=0;while(segment<heights.length-2&&worldY>heights[segment+1])segment++;
    const mix=THREE.MathUtils.clamp((worldY-heights[segment])/(heights[segment+1]-heights[segment]),0,1);
    skinIndex.push(bones.indexOf(deformBones[segment]),bones.indexOf(deformBones[segment+1]),0,0);
    skinWeight.push(1-mix,mix,0,0);
  }
  torsoGeometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));
  torsoGeometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeight,4));
  const torso=new THREE.SkinnedMesh(torsoGeometry,materials.shell);
  torso.name='procedural-skinned-shell';torso.position.y=1.5;torso.castShadow=true;torso.receiveShadow=true;torso.frustumCulled=false;
  character.add(torso);
  const skeleton=new THREE.Skeleton(bones);
  character.updateMatrixWorld(true);torso.bind(skeleton);
  const walkTimes=[0,.5,1,1.5,2];
  const tracks=[
    new THREE.NumberKeyframeTrack('leftUpperArm.rotation[z]',walkTimes,[.16,-.16,.16,-.16,.16]),
    new THREE.NumberKeyframeTrack('rightUpperArm.rotation[z]',walkTimes,[-.16,.16,-.16,.16,-.16]),
    new THREE.NumberKeyframeTrack('leftThigh.rotation[z]',walkTimes,[-.2,.2,-.2,.2,-.2]),
    new THREE.NumberKeyframeTrack('rightThigh.rotation[z]',walkTimes,[.2,-.2,.2,-.2,.2]),
    new THREE.NumberKeyframeTrack('hip.rotation[y]',walkTimes,[0,.045,0,-.045,0]),
    new THREE.NumberKeyframeTrack('chest.rotation[z]',walkTimes,[.025,-.025,.025,-.025,.025]),
  ];
  character.animClip=new THREE.AnimationClip('spatial-idle-walk',2,tracks);
  return character;
}

export default function SpatialCanvas3D({theme='dark'}){
  const canvasRef=useRef(null),sceneHandle=useRef(null),themeRef=useRef(theme);
  const [fallback,setFallback]=useState(false),[auraVisible,setAuraVisible]=useState(false),[interactive,setInteractive]=useState(false);
  const pointerX=useMotionValue(-600),pointerY=useMotionValue(-600);
  const x=useSpring(pointerX,{stiffness:115,damping:24,mass:.35}),y=useSpring(pointerY,{stiffness:115,damping:24,mass:.35});
  useEffect(()=>{themeRef.current=theme;sceneHandle.current?.setTheme(theme)},[theme]);

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return undefined;
    let renderer,raf,disposed=false;
    let scene,camera,world,mixer,clock,operator,ground,grid,keyLight,glowLight,hemisphereLight;
    const materials={};
    const color=key=>new THREE.Color(key);
    const createMaterial=(name,opts)=>{const material=new THREE.MeshStandardMaterial(opts);material.name=name;materials[name]=material;return material};
    try{
      renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(window.innerWidth,window.innerHeight,false);
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x000000,0);

      scene=new THREE.Scene();
      scene.background=null;
      scene.fog=new THREE.Fog(palettes[themeRef.current].background,palettes[themeRef.current].fogNear,palettes[themeRef.current].fogFar);
      camera=new THREE.PerspectiveCamera(34,window.innerWidth/window.innerHeight,.1,60);
      camera.position.set(0,3.15,9.2);camera.lookAt(0,1.1,0);
      hemisphereLight=new THREE.HemisphereLight(0xf1f3f8,0x282a33,2.1);scene.add(hemisphereLight);
      keyLight=new THREE.DirectionalLight(0xffffff,3.1);keyLight.position.set(-3.5,7,5);keyLight.castShadow=true;keyLight.shadow.mapSize.set(768,768);keyLight.shadow.camera.near=.5;keyLight.shadow.camera.far=18;keyLight.shadow.bias=-.0004;scene.add(keyLight);
      glowLight=new THREE.PointLight(0xff2a3b,8,8,2);glowLight.position.set(2.5,2.8,.5);scene.add(glowLight);

      materials.shell=createMaterial('shell',{color:0xb8c0ce,metalness:.34,roughness:.48,emissive:0x171a20,emissiveIntensity:.28});
      materials.limb=createMaterial('limb',{color:0x404653,metalness:.42,roughness:.4,emissive:0x101217,emissiveIntensity:.25});
      materials.joint=createMaterial('joint',{color:0xd4d8e0,metalness:.26,roughness:.34,emissive:0x191c22,emissiveIntensity:.2});
      materials.signal=createMaterial('signal',{color:0xff2a3b,metalness:.24,roughness:.3,emissive:0xe11d2a,emissiveIntensity:.6});
      materials.node=createMaterial('node',{color:0xf5f7fa,metalness:.25,roughness:.35,emissive:0x454b56,emissiveIntensity:.22});
      materials.floor=createMaterial('floor',{color:0x12141a,metalness:.08,roughness:.9,transparent:true,opacity:.48});
      world=new THREE.Group();world.name='pulsebridge-spatial-scene';scene.add(world);
      ground=new THREE.Mesh(new THREE.PlaneGeometry(22,14),materials.floor);ground.rotation.x=-Math.PI/2;ground.position.y=-.025;ground.receiveShadow=true;world.add(ground);
      grid=new THREE.GridHelper(18,36,0x59606d,0x353a45);grid.position.y=-.012;grid.material.transparent=true;grid.material.opacity=.14;world.add(grid);

      const sourceRig=buildRig(materials);
      operator=cloneSkeleton(sourceRig);operator.position.set(2.25,0,-.6);operator.scale.setScalar(1.12);operator.rotation.y=-.08;world.add(operator);
      mixer=new THREE.AnimationMixer(operator);mixer.clipAction(sourceRig.animClip).setLoop(THREE.LoopRepeat,Infinity).play();

      const network=new THREE.Group();network.name='department-node-network';network.position.set(2.25,.04,-.55);world.add(network);
      const nodePositions=[[-1.65,1.25,0],[-.8,2.7,-.12],[.6,2.45,-.2],[1.75,1.55,-.25],[.8,.55,.15],[-.95,.6,.1]];
      const sphereGeometry=new THREE.SphereGeometry(.075,12,10);
      nodePositions.forEach((point,index)=>{const node=new THREE.Mesh(sphereGeometry,index===2||index===3?materials.signal:materials.node);node.position.set(...point);node.castShadow=true;network.add(node);node.userData.phase=index*.68;const halo=new THREE.Mesh(new THREE.TorusGeometry(.13,.006,5,28),index===2||index===3?materials.signal:materials.node);halo.position.copy(node.position);halo.rotation.x=Math.PI/2;network.add(halo)});
      const linkMaterial=new THREE.LineBasicMaterial({color:0xff2a3b,transparent:true,opacity:.3});
      [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,5],[2,4]].forEach(([a,b])=>{const points=[new THREE.Vector3(...nodePositions[a]),new THREE.Vector3(...nodePositions[b])];const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),linkMaterial);network.add(line)});
      const orbit=new THREE.Mesh(new THREE.TorusGeometry(2.35,.009,6,100),materials.signal);orbit.rotation.x=Math.PI/2;orbit.position.y=.08;network.add(orbit);
      const orbit2=new THREE.Mesh(new THREE.TorusGeometry(1.9,.004,4,100),materials.node);orbit2.rotation.x=Math.PI/2;orbit2.rotation.z=.45;orbit2.position.y=.11;network.add(orbit2);
      const seedGeometry=new THREE.BufferGeometry(),seedPositions=[];
      for(let i=0;i<90;i++){const a=(i/90)*Math.PI*2,r=2.5+(i%5)*.13;seedPositions.push(Math.cos(a)*r,.12+(i%7)*.055,Math.sin(a)*r)}
      seedGeometry.setAttribute('position',new THREE.Float32BufferAttribute(seedPositions,3));
      const stars=new THREE.Points(seedGeometry,new THREE.PointsMaterial({color:0xb8c0ce,size:.025,transparent:true,opacity:.42,sizeAttenuation:true}));network.add(stars);

      clock=new THREE.Clock();
      const target={x:0,y:0,scroll:0},smooth={x:0,y:0,scroll:0},pointerTarget={x:0,y:0};
      const paletteData={target,smooth,pointerTarget,materials,scene,ground,grid,glowLight,keyLight,hemisphereLight,operator,network,world,renderer};
      sceneHandle.current={setTheme:(next)=>applyTheme(paletteData,next)};
      applyTheme(paletteData,themeRef.current);
      const resize=()=>{if(disposed)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(window.innerWidth,window.innerHeight,false);camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix()};
      const onPointer=e=>{if(e.pointerType==='touch')return;pointerTarget.x=(e.clientX/window.innerWidth-.5)*2;pointerTarget.y=(e.clientY/window.innerHeight-.5)*2;pointerX.set(e.clientX);pointerY.set(e.clientY);setAuraVisible(true);const targetEl=document.elementFromPoint(e.clientX,e.clientY)?.closest('.glass,.handoff-card,.dept-card,.matrix-cell,.button');setInteractive(Boolean(targetEl));const app=document.querySelector('.editorial-app');app?.style.setProperty('--pointer-depth-x',`${pointerTarget.x*3}px`);app?.style.setProperty('--pointer-depth-y',`${pointerTarget.y*2}px`)};
      const onScroll=()=>{target.scroll=window.scrollY;document.querySelector('.editorial-app')?.style.setProperty('--scroll-depth',`${-Math.min(target.scroll*.012,15)}px`)};
      const onLeave=()=>{setAuraVisible(false);setInteractive(false)};
      const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);mixer.update(dt);smooth.x+=(pointerTarget.x-smooth.x)*.035;smooth.y+=(pointerTarget.y-smooth.y)*.035;smooth.scroll+=(target.scroll-smooth.scroll)*.025;network.rotation.y+=dt*.035;network.rotation.z=Math.sin(clock.elapsedTime*.18)*.018;operator.position.x=2.25+smooth.x*.09;operator.rotation.y=-.08+smooth.x*.045;operator.position.y=Math.sin(clock.elapsedTime*1.8)*.025;camera.position.x=smooth.x*.12;camera.position.y=3.15-smooth.y*.06-smooth.scroll*.0008;camera.lookAt(smooth.x*.12,1.1,0);materials.signal.emissiveIntensity=.42+Math.sin(clock.elapsedTime*2.2)*.18;renderer.render(scene,camera)};
      addEventListener('resize',resize);addEventListener('pointermove',onPointer,{passive:true});addEventListener('pointerleave',onLeave);addEventListener('scroll',onScroll,{passive:true});onScroll();animate();
      return()=>{disposed=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('pointermove',onPointer);removeEventListener('pointerleave',onLeave);removeEventListener('scroll',onScroll);mixer.stopAllAction();scene.traverse(object=>{if(object.geometry)object.geometry.dispose();if(object.material){const list=Array.isArray(object.material)?object.material:[object.material];list.forEach(material=>material.dispose())}});renderer.dispose();renderer.forceContextLoss();sceneHandle.current=null};
    }catch(error){console.warn('Three.js background unavailable; using CSS fallback.',error);setFallback(true);return()=>{disposed=true;if(renderer){renderer.dispose();renderer.forceContextLoss()}}}
  },[]);

  useEffect(()=>{if(!fallback)return;const element=canvasRef.current;return()=>{if(element)element.width=1}},[fallback]);
  return <><canvas ref={canvasRef} className={`spatial-webgl${fallback?' spatial-webgl-hidden':''}`} aria-hidden="true"/><div className={`spatial-fallback${fallback?' is-visible':''}`} aria-hidden="true"/><motion.div className={`cursor-aura ${auraVisible?'visible':''}`} style={{x,y}} aria-hidden="true"/><motion.div className="cursor-ring" animate={{width:interactive?42:22,height:interactive?42:22,opacity:auraVisible?.55:0,borderColor:interactive?'var(--signal-red)':'var(--ink-secondary)'}} transition={{type:'spring',stiffness:220,damping:24}} style={{x,y}} aria-hidden="true"/></>
}

function applyTheme(handle,theme){
  const p=palettes[theme==='light'?'light':'dark'];
  handle.scene.fog.color.setHex(p.background);handle.ground.material.color.setHex(p.ground);handle.ground.material.opacity=p.groundOpacity;
  const gridMaterials=Array.isArray(handle.grid.material)?handle.grid.material:[handle.grid.material];gridMaterials.forEach(material=>{material.color.setHex(p.grid);material.opacity=theme==='light'?.12:.16});
  handle.materials.shell.color.setHex(p.ink);handle.materials.shell.emissive.setHex(p.ground);handle.materials.limb.color.setHex(theme==='light'?0x535a66:0x353a45);handle.materials.joint.color.setHex(theme==='light'?0x262a33:0xb8c0ce);
  handle.materials.signal.color.setHex(p.signal);handle.materials.signal.emissive.setHex(p.glow);handle.materials.node.color.setHex(theme==='light'?0x525a6b:0xf5f7fa);
  handle.glowLight.color.setHex(p.signal);handle.keyLight.color.setHex(p.keyLight);handle.keyLight.intensity=theme==='light'?2.2:3.1;handle.hemisphereLight.color.setHex(p.hemi);handle.hemisphereLight.groundColor.setHex(p.ground);
}
