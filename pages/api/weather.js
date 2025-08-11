
export default async function handler(req, res){
  try{
    const lat = String(req.query.lat ?? "");
    const lon = String(req.query.lon ?? "");
    const wantDaily = String(req.query.daily ?? "") === "1";
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=America/New_York&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch`;
    let api = base;
    if (wantDaily) {
      const daily = "temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant";
      api += `&daily=${daily}&forecast_days=16`;
    } else {
      const hourly = "temperature_2m,precipitation,precipitation_probability,wind_speed_10m,wind_direction_10m";
      api += `&hourly=${hourly}&forecast_days=2`;
    }
    const r = await fetch(api, { cache:"no-store" });
    const text = await r.text();
    res.setHeader("Access-Control-Allow-Origin","*");
    res.setHeader("Content-Type","application/json");
    res.setHeader("Cache-Control","no-store");
    res.status(200).send(text);
  }catch(e){
    res.setHeader("Access-Control-Allow-Origin","*");
    res.setHeader("Cache-Control","no-store");
    res.status(200).json({error:"Weather fetch failed", detail:String(e)});
  }
}
