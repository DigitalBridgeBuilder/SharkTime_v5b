
import { useEffect, useState } from "react";
const spot = { lat:29.584, lon:-81.207, noaaStation:"8721147" };
export default function Debug(){
  const [wx, setWx] = useState(null);
  const [daily, setDaily] = useState(null);
  useEffect(()=>{
    const load = async ()=>{
      const w = await fetch(`/api/weather?lat=${spot.lat}&lon=${spot.lon}`, { cache:"no-store" }).then(r=>r.json());
      const d = await fetch(`/api/weather?lat=${spot.lat}&lon=${spot.lon}&daily=1`, { cache:"no-store" }).then(r=>r.json());
      setWx(w); setDaily(d);
    };
    load();
  },[]);
  return <div className="card">
    <h3>Debug</h3>
    <pre style={{whiteSpace:'pre-wrap',fontSize:12}}>{JSON.stringify({hourly_len: wx?.hourly?.time?.length, daily_len: daily?.daily?.time?.length, sample_hourly: wx?.hourly?.time?.slice(0,3), sample_daily: daily?.daily?.time?.slice(0,3)}, null, 2)}</pre>
  </div>
}
