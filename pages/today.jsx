
import { useEffect, useState } from "react";
import { SPOTS } from "../lib/spots";
import { speciesForMonth } from "../lib/species";
import { fmtTimeET, degToCompass, todayKeyET, addDaysKeyET, parseNoaa, dateKeyDashET } from "../lib/utils";

const MIN_AIR = 55;
const MAX_WIND = 20;

export default function Today(){
  const [spotId,setSpotId]=useState("palm");
  const [wx,setWx]=useState(null);
  const [prime,setPrime]=useState("Loading tides...");
  const [todayTides,setTodayTides]=useState({dateLabel:"", highs:[], lows:[]});
  const [go,setGo]=useState("");
  const [rainGate,setRainGate]=useState(true);
  const [loading,setLoading]=useState(false);
  const active = SPOTS.find(s=>s.id===spotId) || SPOTS[0];

  const loadTides = async () => {
    if(!active.noaaStation) return;
    const b = todayKeyET();
    const e = addDaysKeyET(new Date(), 2);
    const r = await fetch(`/api/noaa?station=${active.noaaStation}&begin=${b}&end=${e}`, { cache:"no-store" });
    const data = await r.json();
    const now = new Date();
    const key = dateKeyDashET(now);
    const dayHighs = (data.predictions||[]).filter(p=>p.type==="H" && dateKeyDashET(parseNoaa(p.t))===key).map(p=>fmtTimeET(parseNoaa(p.t)));
    const dayLows = (data.predictions||[]).filter(p=>p.type==="L" && dateKeyDashET(parseNoaa(p.t))===key).map(p=>fmtTimeET(parseNoaa(p.t)));
    setTodayTides({dateLabel: new Date(key+"T12:00:00").toLocaleDateString(), highs: dayHighs, lows: dayLows});
    const highs = (data.predictions||[]).filter(p=>p.type==="H").map(p=>parseNoaa(p.t)).filter(d=> d >= now).sort((a,b)=>a-b);
    if(highs.length){
      const nextHigh = highs[0];
      const st = new Date(nextHigh.getTime()-3*3600*1000);
      const en = new Date(nextHigh.getTime()+1*3600*1000);
      setPrime(`High ${fmtTimeET(nextHigh)}. Best ${fmtTimeET(st)} to ${fmtTimeET(en)}.`);
    } else { setPrime("No upcoming high tide in range"); }
  };

  const loadWx = async () => {
    if(!active.lat) return;
    const r = await fetch(`/api/weather?lat=${active.lat}&lon=${active.lon}`, { cache:"no-store" });
    const data = await r.json();
    const times = data?.hourly?.time || [];
    if(times.length){
      const now = Date.now();
      let bestI = 0, bestDiff = Infinity;
      times.forEach((t,idx)=>{
        const diff = Math.abs(new Date(t).getTime() - now);
        if(diff < bestDiff){ bestDiff = diff; bestI = idx; }
      });
      const wind = Math.round(data.hourly.wind_speed_10m?.[bestI] ?? 0);
      const windDir = Math.round(data.hourly.wind_direction_10m?.[bestI] ?? 0);
      const temp = Math.round(data.hourly.temperature_2m?.[bestI] ?? 0);
      const precip = Number(data.hourly.precipitation?.[bestI] ?? 0);
      const precipProb = Number(data.hourly.precipitation_probability?.[bestI] ?? 0);
      setWx({wind,windDir,temp,precip,precipProb});
      const rainBlock = rainGate && (precip>0.05 || precipProb>=40);
      const ok = (!rainBlock) && wind<=MAX_WIND && temp>=MIN_AIR;
      setGo(ok ? "Go" : "No-Go");
    } else { setWx(null); setGo(""); }
  };

  const refresh = async ()=>{ setLoading(true); try{ await Promise.all([loadTides(), loadWx()]); } finally{ setLoading(false); } };

  useEffect(()=>{ refresh(); },[spotId, rainGate]);

  const species = speciesForMonth(new Date().getMonth()+1);

  return <>
    <div className="card">
      <div className="row">
        <div className="col">
          <div className="small">Spot</div>
          <select value={spotId} onChange={(e)=>setSpotId(e.target.value)}>
            {SPOTS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="col">
          <label className="small">Rain gate</label><br/>
          <input className="toggle" type="checkbox" checked={rainGate} onChange={(e)=>setRainGate(e.target.checked)} />
        </div>
        <div className="col"><button className="btn refresh" disabled={loading} onClick={refresh}>{loading? "Refreshing..." : "Refresh"}</button></div>
      </div>
    </div>

    
    <div className="card day">
      <div className="date">{todayTides.dateLabel || "Today"}</div>
      <div className="small">Highs: {todayTides.highs.length? todayTides.highs.join(", ") : "-"}</div>
      <div className="small">Lows: {todayTides.lows.length? todayTides.lows.join(", ") : "-"}</div>
      <div className="meta">
        <span className="tag">{wx?`Wind ${wx.wind} mph`:"Wind —"}</span>
        <span className="tag">{wx?`Dir ${degToCompass(wx.windDir)}`:"Dir —"}</span>
        <span className="tag">{wx?`Rain ${wx.precipProb}%`:"Rain —"}</span>
        <span className="tag">{wx?`Now ${wx.temp}°F`:"Now —"}</span>
        {wx && (wx.windDir>=135 && wx.windDir<=225) ? <span className="tag" style={{borderColor:'#b3541e',color:'#ffae6b'}}>Southerly. Catfish risk</span> : null}
      </div>
      <div className="small" style={{marginTop:8}}>{prime}</div>
      <div className="small" style={{marginTop:8}}>{go ? (go==="Go" ? <span className="badge go">Go</span> : <span className="badge nogo">No-Go</span>) : null}</div>
    </div>

    <div className="card">
      <h3>Active This Month</h3>
      <div className="small">{species.map(s=>`${s.name} · ${s.tip}`).join(" | ")}</div>
    </div>
  </>;
}
