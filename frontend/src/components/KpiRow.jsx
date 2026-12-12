import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Clock3, Waypoints } from 'lucide-react';

const cards=[
  ['Open Handoffs','open_handoffs',Waypoints,'cyan','IN MOTION'],
  ['Active Blockers','active_blockers',AlertTriangle,'amber','NEEDS ATTENTION'],
  ['Critical Escalations','critical_escalations',ArrowUpRight,'coral','PRIORITY ROUTES'],
  ['Estimated Hours Saved','estimated_hours_saved',Clock3,'lime','AUTOMATION IMPACT'],
];

export default function KpiRow({summary}) {
  return <motion.section className="kpi-grid" initial="hidden" animate="show" variants={{hidden:{opacity:0},show:{opacity:1,transition:{staggerChildren:.08}}}} aria-label="Operational metrics">
    {cards.map(([label,key,Icon,color,caption],i)=>{
      const value=key==='estimated_hours_saved'?Number(summary?.[key]||0).toFixed(1):(summary?.[key]??'—');
      return <motion.article className={`glass kpi-card kpi-${color} tilt-card`} key={key} variants={{hidden:{opacity:0,y:20,scale:.97},show:{opacity:1,y:0,scale:1,transition:{type:'spring',stiffness:190,damping:20}}}} whileHover={{y:-5,rotateX:2,rotateY:i%2?1:-1,transition:{type:'spring',stiffness:280,damping:18}}}>
        <div className="kpi-top"><span className="kpi-index">0{i+1}</span><span className="kpi-caption">{label}</span><motion.span className="kpi-icon" whileHover={{rotate:12,scale:1.12}}><Icon size={16}/></motion.span></div>
        <div className="kpi-content"><div className="kpi-copy"><span className="kpi-value-label">{caption}</span><span className="kpi-rail">OPERATIONAL<br/>TELEMETRY</span></div><motion.div className="kpi-circle" key={value} initial={{scale:.88,opacity:.45}} animate={{scale:1,opacity:1}} transition={{type:'spring',stiffness:240,damping:22}} aria-label={`${label}: ${value}`}><strong>{value}{key==='estimated_hours_saved'&&<small>h</small>}</strong></motion.div></div>
      </motion.article>
    })}
  </motion.section>
}
