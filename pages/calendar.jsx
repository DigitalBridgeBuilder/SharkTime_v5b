
import { useEffect, useState } from "react";
import { SPOTS } from "../lib/spots";
import { groupByDateET, dateKeyDashET, todayKeyET, addDaysKeyET } from "../lib/utils";

export default function Calendar(){
  const [spotId,setSpotId]=useState("palm");
  const active = SPOTS.find(s=>s.id===spotId) || SPOTS[0];
  const [rows,setRows]=useState([]);

  const load = async ()=>{
    if(!active.noaaStation){ setRows([]); return; }
    const b = todayKeyET();
    const e = addDaysKeyET(new Date(), 15);
    const [tidesRes, wxRes] = await Promise.all([
      fetch(`/api/noaa?station=${active.noaaStation}&begin=${b}&end=${e}`, { cache:"no-store" }),
      fetch(`/api/weather?lat=${active.lat}&lon=${active.lon}&daily=1`, { cache:"no-store" })
    ]);
    const tides = await tidesRes.json();
    const wx = await wxRes.json();
    const tideBy = groupByDateET((tides.predictions||[]));
    const map = {};

    if(wx?.daily?.time?.length){
      wx.daily.time.forEach((key,idx)=>{
        map[key] = {
          date: new Date(key + "T12:00:00").toLocaleDateString(),
          highs: [], lows: [],
          tmax: Math.round(wx.daily.temperature_2m_max?.[idx] ?? 0),
          tmin: Math.round(wx.daily.temperature_2m_min?.[idx] ?? 0),
          rainMax: Math.round(wx.daily.precipitation_probability_max?.[idx] ?? 0),
          windMax: Math.round(wx.daily.wind_speed_10m_max?.[idx] ?? 0),
          windDir: Math.round(wx.daily.wind_direction_10m_dominant?.[idx] ?? NaN)
        };
      });
    }

    Object.keys(tideBy).forEach(k=>{
      const base = map[k] || {date:new Date(k + "T12:00:00").toLocaleDateString(), highs:[], lows:[]};
      map[k] = {...base, highs: tideBy[k].H, lows: tideBy[k].L};
    });

    const days = [];
    let cur = new Date();
    for(let d=0; d<16; d++){
      const key = dateKeyDashET(cur);
      days.push(key);
      cur = new Date(cur.getTime()+86400000);
    }

    setRows(days.map(k=> map[k] || {date:new Date(k + "T12:00:00").toLocaleDateString(), highs:[], lows:[]}));
  };

  useEffect(()=>{ load(); },[spotId]);

  return <>
    <div className="card">
      <div className="small">Spot</div>
      <select value={spotId} onChange={(e)=>setSpotId(e.target.value)}>
        {SPOTS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </div>
    <div className="card">
      <h3>Tides and 16 day Forecast from today</h3>
      {rows.length===0 ? <div className="small">Loading...</div> :
        <div className="cards">
          {rows.map((d,i)=>{
            const dirDeg = d.windDir;
            const dirTxt = typeof dirDeg === "number" ? (["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round((dirDeg%360)/22.5)%16]) : "—";
            const southish = typeof dirDeg === "number" && (dirDeg>=135 && dirDeg<=225);
            return <div key={i} className="card day">
              <div className="date">{d.date}</div>
              <div className="small">Highs: {d.highs?.join(", ")||"-"}</div>
              <div className="small">Lows: {d.lows?.join(", ")||"-"}</div>
              <div className="meta">
                <span className="tag">Hi/Lo {d.tmax!==undefined?`${d.tmax}°/${d.tmin}°`:"-"}</span>
                <span className="tag">Wind {d.windMax!==undefined?`${d.windMax} mph`:"-"}</span>
                <span className="tag">Dir {dirTxt}</span>
                <span className="tag">Rain {d.rainMax!==undefined?`${d.rainMax}%`:"-"}</span>
                {southish ? <span className="tag" style={{borderColor:'#b3541e',color:'#ffae6b'}}>Southerly. Catfish risk</span> : null}
              </div>
            </div>
          })}
        </div>
      }
    </div>
  </>;
}
