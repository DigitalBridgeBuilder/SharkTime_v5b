
export default function Status(){
  const d = new Date();
  const begin = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const endD = new Date(); endD.setDate(endD.getDate()+1);
  const end = `${endD.getFullYear()}${String(endD.getMonth()+1).padStart(2,'0')}${String(endD.getDate()).padStart(2,'0')}`;
  return <div className="card">
    <h3>Diagnostics</h3>
    <p><a className="btn" href={`/api/noaa?station=8721147&begin=${begin}&end=${end}`} target="_blank" rel="noreferrer">Test NOAA</a></p>
    <p><a className="btn" href={`/api/weather?lat=29.584&lon=-81.207`} target="_blank" rel="noreferrer">Test Weather</a></p>
  </div>
}
