
export const TZ = "America/New_York";
export const fmtTimeET = (d) => new Intl.DateTimeFormat("en-US",{timeZone:TZ,hour:"numeric",minute:"2-digit"}).format(d);
export const dateKeyDashET = (d) => {
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(d).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
export const todayKeyET = () => {
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(new Date()).map(x=>[x.type,x.value]));
  return `${p.year}${p.month}${p.day}`;
};
export const addDaysKeyET = (d, days) => {
  const n = new Date(d.getTime()+days*86400000);
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(n).map(x=>[x.type,x.value]));
  return `${p.year}${p.month}${p.day}`;
};
export const degToCompass = (deg) => {
  const dirs=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  const i = Math.round((deg%360)/22.5)%16;
  return dirs[i];
};
export const parseNoaa = (s) => new Date(s.replace(" ", "T"));
export const groupByDateET = (preds) => {
  const by = {};
  preds.forEach(p=>{
    const d = parseNoaa(p.t);
    const key = dateKeyDashET(d);
    by[key] = by[key] || {H:[], L:[]};
    const t = fmtTimeET(d);
    if(p.type==="H") by[key].H.push(t); else by[key].L.push(t);
  });
  return by;
};
