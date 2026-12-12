const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');
const API = API_BASE.endsWith('/api/v1') ? API_BASE : `${API_BASE}/api/v1`;
async function request(path, options={}) { const res = await fetch(`${API}${path}`, { headers:{'Content-Type':'application/json'}, ...options }); if(!res.ok) throw new Error((await res.json()).detail || `API error ${res.status}`); return res.json(); }
export const api = {
 health:()=>request('/health'), summary:()=>request('/summary'), list:(filters={})=>request('/handoffs?'+new URLSearchParams(Object.entries(filters).filter(([,v])=>v))),
 seed:()=>request('/seed-demo',{method:'POST'}), create:(data)=>request('/handoffs',{method:'POST',body:JSON.stringify(data)}),
 patch:(id,data)=>request(`/handoffs/${id}`,{method:'PATCH',body:JSON.stringify(data)}), analyze:(id)=>request(`/handoffs/${id}/analyze`,{method:'POST'})
};
