
import { useState } from "react";
import { SPOTS } from "../lib/spots";
export default function Spots(){
  const [spotId,setSpotId]=useState("palm");
  return <div className="card">
    <h3>Saved spots</h3>
    <p className="small">Select a spot. Today and Calendar will use it.</p>
    <ul>
      {SPOTS.slice(1).map(s=>
        <li key={s.id} className={spotId===s.id?"activeSpot":""} style={{margin:"8px 0"}}>
          <a className="btn" href="#" onClick={(e)=>{e.preventDefault(); setSpotId(s.id);}}>{s.name}</a>
          <span className="small"> NOAA {s.noaaStation}</span>
        </li>
      )}
    </ul>
  </div>
}
