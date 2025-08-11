
export default async function handler(req, res){
  try{
    const station = String(req.query.station ?? "8721147");
    const begin = String(req.query.begin ?? "");
    const end = String(req.query.end ?? "");
    const params = new URLSearchParams({
      station, product:"predictions", datum:"MLLW", interval:"hilo",
      time_zone:"lst_ldt", units:"english", format:"json",
      begin_date: begin, end_date: end
    });
    const api = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?"+params.toString();
    const r = await fetch(api, { cache:"no-store" });
    const text = await r.text();
    res.setHeader("Access-Control-Allow-Origin","*");
    res.setHeader("Content-Type","application/json");
    res.setHeader("Cache-Control","no-store");
    res.status(200).send(text);
  }catch(e){
    res.setHeader("Access-Control-Allow-Origin","*");
    res.setHeader("Cache-Control","no-store");
    res.status(200).json({error:"NOAA fetch failed", detail:String(e)});
  }
}
