import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Boxes, ChevronRight, ExternalLink, Radio } from 'lucide-react';
import { api } from './services/api';
import SpatialCanvas3D from './components/SpatialCanvas3D';
import TopNav from './components/TopNav';
import KpiRow from './components/KpiRow';
import HandoffFeed from './components/HandoffFeed';
import HandoffInspector from './components/HandoffInspector';
import BlockerMatrix from './components/BlockerMatrix';
import AnalyticsView from './components/AnalyticsView';
import NewHandoffModal from './components/NewHandoffModal';

export default function App() {
  const [items,setItems]=useState([]);
  const [summary,setSummary]=useState(null);
  const [health,setHealth]=useState(null);
  const [view,setView]=useState('dashboard');
  const [selectedId,setSelectedId]=useState(null);
  const [filters,setFilters]=useState({search:'',department:'',status:'',urgency:''});
  const [modal,setModal]=useState(false);
  const [busy,setBusy]=useState(false);
  const [initialLoading,setInitialLoading]=useState(true);
  const initialFetch=useRef(true);
  const [error,setError]=useState('');
  const [toast,setToast]=useState('');
  const [embedUrl,setEmbedUrl]=useState('');
  const [embedOpen,setEmbedOpen]=useState(false);
  const [theme,setTheme]=useState(()=>{try{return localStorage.getItem('pulsebridge-theme')==='dark'?'dark':'light'}catch{return 'light'}});

  useEffect(()=>{try{localStorage.setItem('pulsebridge-theme',theme)}catch{}},[theme]);
  const selected=items.find(item=>item.id===selectedId)||items[0];
  const refresh=useCallback(async()=>{
    const first=initialFetch.current;
    if(first)setInitialLoading(true);
    try{
      const [nextHealth,nextSummary,nextItems]=await Promise.all([api.health(),api.summary(),api.list(filters)]);
      setHealth(nextHealth);setSummary(nextSummary);setItems(nextItems);
      setSelectedId(current=>nextItems.some(item=>item.id===current)?current:(nextItems[0]?.id??null));
      setError('');
    }catch(e){setError(`${e.message}. Start the FastAPI server on port 8000.`)}
    finally{if(first){initialFetch.current=false;setInitialLoading(false)}}
  },[filters]);
  useEffect(()=>{const timer=setTimeout(refresh,filters.search?220:0);return()=>clearTimeout(timer)},[refresh,filters.search]);

  const toastMessage=message=>{setToast(message);setTimeout(()=>setToast(''),2800)};
  const patch=async(id,data)=>{await api.patch(id,data);await refresh()};
  const reanalyze=async id=>{await api.analyze(id);await refresh()};
  const loadDemo=async()=>{setBusy(true);try{await api.seed();await refresh();toastMessage('Demo handoffs loaded')}catch(e){setError(e.message)}finally{setBusy(false)}};
  const create=async data=>{try{const row=await api.create(data);await refresh();setSelectedId(row.id);setView('dashboard');toastMessage('Handoff routed successfully');return true}catch(e){setError(e.message);return false}};
  const selectForMatrix=async(id,escalate=false)=>{if(escalate)await patch(id,{escalated:true,status:'BLOCKED'});setSelectedId(id);setView('dashboard')};

  return <div className="app-shell editorial-app" data-theme={theme}>
    <SpatialCanvas3D theme={theme}/>
    <main className="viewport">
      <TopNav view={view} setView={setView} onSeed={loadDemo} onNew={()=>setModal(true)} loading={busy} theme={theme} onToggleTheme={()=>setTheme(current=>current==='dark'?'light':'dark')}/>
      {error&&<motion.div className="error-banner" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}><AlertCircle size={16}/><span>{error}</span><button onClick={refresh}>Retry</button></motion.div>}
      <header className="page-title">
        <div className="title-copy">
          <div className="eyebrow"><span className="title-index">01</span> COMMAND CENTER <ChevronRight size={13}/> CROSS-DEPARTMENT ROUTING</div>
          <h1>Handoffs.<br/><em>In motion.</em></h1>
          <p>Surface blockers. Route ownership. Keep every team moving.</p>
        </div>
        <div className="system-status"><span className="system-orb"><Radio size={16}/></span><span><b>{health?.ready?'SYSTEM OPERATIONAL':'CONNECTING TO CORE'}</b><small>{health?.analyzer||'API STATUS UNKNOWN'}</small></span><span className="system-live">LIVE</span></div>
      </header>
      <AnimatePresence mode="wait">
        <motion.div className="view-shell" key={view} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2,ease:[.22,1,.36,1]}}>
          {view==='dashboard'&&<>
            <KpiRow summary={summary}/>
            <section className="glass spatial-stage">
              <div className="stage-copy"><span className="eyebrow"><span className="section-index">02</span> SPATIAL TOPOLOGY</span><h2>One network.<br/><em>Clear ownership.</em></h2><p>Department corridors pulse with active work and friction.</p><div className="stage-stats"><span><i className="legend-low"/>LOW FRICTION</span><span><i className="legend-high"/>ACTIVE BLOCKERS</span></div></div>
              <div className="route-display"><div className="route-orbit" onPointerMove={e=>{if(e.pointerType==='touch')return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--tilt-x',`${(((e.clientY-r.top)/r.height)-.5)*-7}deg`);e.currentTarget.style.setProperty('--tilt-y',`${(((e.clientX-r.left)/r.width)-.5)*7}deg`)}} onPointerLeave={e=>{e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg')}}><span className="orbit-ring ring-a"/><span className="orbit-ring ring-b"/><span className="orbit-node node-sales">SLS</span><span className="orbit-node node-eng">ENG</span><span className="orbit-node node-ops">OPS</span><span className="orbit-node node-fin">FIN</span><span className="orbit-node node-hr">HR</span><span className="orbit-center"><Boxes size={19}/></span><svg viewBox="0 0 500 150" preserveAspectRatio="none"><path d="M65 82 Q155 5 250 76 T430 62"/><path d="M65 82 Q165 145 250 76 T430 62"/><path d="M250 76 Q320 30 430 62"/></svg></div><div className="route-readout"><span>ACTIVE ROUTE</span><b>{selected?`${selected.source_department.toUpperCase()} → ${selected.target_department.toUpperCase()}`:'AWAITING ROUTING'}</b></div><button className="router-inspect" onClick={()=>setView('matrix')}>INSPECT NETWORK <ExternalLink size={13}/></button></div>
              <div className="stage-footer"><span>LIVE ROUTE MAP</span><button onClick={()=>{if(embedUrl){setEmbedOpen(!embedOpen);return}const url=window.prompt('Paste a Sketchfab model embed URL');if(url){setEmbedUrl(url);setEmbedOpen(true)}}}>{embedOpen?'Hide 3D embed':embedUrl?'Show 3D embed':'Sketchfab embed'} <ExternalLink size={13}/></button></div>
              {embedOpen&&embedUrl&&<iframe className="sketchfab-frame" title="Sketchfab spatial model" src={embedUrl} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen/>}
            </section>
            <div className="workspace-grid"><HandoffFeed items={items} selected={selected} onSelect={setSelectedId} filters={filters} setFilters={setFilters}/><HandoffInspector item={selected} onPatch={patch} onAnalyze={reanalyze} onToast={toastMessage}/></div>
          </>}
          {view==='feed'&&<div className="workspace-grid feed-view"><HandoffFeed items={items} selected={selected} onSelect={setSelectedId} filters={filters} setFilters={setFilters}/><HandoffInspector item={selected} onPatch={patch} onAnalyze={reanalyze} onToast={toastMessage}/></div>}
          {view==='matrix'&&<BlockerMatrix summary={summary} items={items} onToast={toastMessage} onSelectHandoff={selectForMatrix}/>}
          {view==='analytics'&&<AnalyticsView summary={summary} items={items}/>}
        </motion.div>
      </AnimatePresence>
      <footer><span><span className="brand-mini"><Boxes size={12}/></span> PULSEBRIDGE AI</span><span>SPATIAL ROUTING CONSOLE · <b>{items.length} HANDOFFS</b></span><span className="footer-status"><i/> SQLITE PERSISTENCE ACTIVE</span></footer>
    </main>
    <NewHandoffModal open={modal} onClose={()=>setModal(false)} onCreate={create}/>
    <AnimatePresence>{toast&&<motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className="toast"><span className="pulse-dot"/>{toast}</motion.div>}</AnimatePresence>
    <AnimatePresence>{(busy||initialLoading)&&<motion.div className="loading-cover" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} aria-live="polite"><div className="loading-panel"><span className="loading-orbit"/><div><strong>{busy?'Refreshing route intelligence':'Establishing live connection'}</strong><small>{busy?'Syncing persisted workspace':'Loading handoffs and analytics'}</small></div><div className="loading-progress"><i/></div><div className="loading-skeletons"><i/><i/><i/></div></div></motion.div>}</AnimatePresence>
  </div>
}
