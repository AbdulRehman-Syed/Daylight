// Browser-only, keyless Open-Meteo client. Location is requested only on a user action.
export function condition(code,day=true) {
  const [description, icon] = code === 0 ? ['Clear', day ? '☀' : '☾']
    : code < 3 ? ['Partly cloudy','⛅'] : code === 3 ? ['Overcast','☁']
    : code <= 48 ? ['Fog','≋'] : code < 60 ? ['Drizzle','☂']
    : code < 70 ? ['Rain','☂'] : code < 80 ? ['Snow','❄']
    : code < 85 ? ['Showers','☂'] : code < 95 ? ['Snow showers','❄'] : ['Thunderstorms','ϟ'];
  return {description,icon};
}

async function read(host, params, signal) {
  const response=await fetch(host+'?'+new URLSearchParams(params),{signal});
  if(!response.ok) throw new Error('Weather service unavailable. Please try again.');
  return response.json();
}

export async function citySearch(name,signal) {
  const {results=[]}=await read('https://geocoding-api.open-meteo.com/v1/search',
    {name:name.trim(),count:5,language:'en',format:'json'},signal);
  return results.map(({name,admin1,country,latitude,longitude})=>({
    city:name,country:country||'',region:admin1||'',latitude,longitude
  }));
}

export async function forecast(place,signal) {
  const {latitude,longitude}=place;
  const {current:c,daily:d,hourly:h,timezone}=await read('https://api.open-meteo.com/v1/forecast',{
    latitude,longitude,timezone:'auto',forecast_days:5,
    hourly:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  },signal);
  if(!Number.isFinite(c?.temperature_2m)||d?.time?.length!==5)throw new Error('Missing forecast data.');
  const hours=[];
  if(h?.time) {
    for(let i=0;i<h.time.length&&hours.length<24;i++){
      if(h.time[i]<=c.time||!Number.isFinite(h.temperature_2m[i]))continue;
      hours.push({localTime:h.time[i],temperature:h.temperature_2m[i],feelsLike:h.apparent_temperature[i],
        humidity:h.relative_humidity_2m[i],windSpeed:h.wind_speed_10m[i],day:Boolean(h.is_day[i]),
        ...condition(h.weather_code[i],h.is_day[i])});
    }
  }
  return {...place,timezone,hours,localTime:c.time,temperature:c.temperature_2m,feelsLike:c.apparent_temperature,
    humidity:c.relative_humidity_2m,windSpeed:c.wind_speed_10m,day:Boolean(c.is_day),
    ...condition(c.weather_code,c.is_day),
    days:d.time.map((date,i)=>({date:new Date(date+'T12:00:00'),high:d.temperature_2m_max[i],
      low:d.temperature_2m_min[i],rain:d.precipitation_probability_max[i],...condition(d.weather_code[i])}))
  };
}

export function locate(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation)return reject(new Error('Location unavailable. Search for a city.'));
    navigator.geolocation.getCurrentPosition(({coords})=>resolve({city:'Current location',
      latitude:+coords.latitude.toFixed(2),longitude:+coords.longitude.toFixed(2),country:''}),
      ()=>reject(new Error('Location unavailable. Search for a city.')),{timeout:10000,maximumAge:300000});
  });
}
