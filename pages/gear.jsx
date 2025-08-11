
import { useState } from "react";
export default function Gear(){
  const [items,setItems]=useState(["Heavy rod","Leader and crimps","Cut bait","Dehooker","Bolt cutters","Headlamp","First aid","Measuring tape"]);
  const [txt,setTxt]=useState("");
  return <div className="card">
    <h3>Gear checklist</h3>
    <ul>{items.map((g,i)=><li key={i}><input type="checkbox" /> {g}</li>)}</ul>
    <div style={{marginTop:8}}>
      <input value={txt} onChange={(e)=>setTxt(e.target.value)} placeholder="Add item"/>
      <a className="btn" href="#" onClick={(e)=>{e.preventDefault(); if(txt.trim()){ setItems([...items, txt.trim()]); setTxt(""); }}}>Add</a>
    </div>
  </div>
}
