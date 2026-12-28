export const get = id => document.getElementById(id);
export function drawWeather(data,fahrenheit){
  const unit=fahrenheit?'°F':'°C';
  const deg=t=>t==null?'—':Math.round(fahrenheit?t*1.8+32:t)+'°';
  document.querySelector('h1').textContent=[data.city,data.country].filter(Boolean).join(', ');
  get('current').classList.toggle('night',!data.day);
  get('time').textContent=data.localTime.replace('T',' · ')+' local time';
  get('temp').textContent=deg(data.temperature)+unit[1];
  get('condition').textContent=data.description;
  get('feels').textContent=deg(data.feelsLike);
  get('humidity').textContent=data.humidity==null?'—':data.humidity+'%';
  get('wind').textContent=data.windSpeed==null?'—':Math.round(data.windSpeed)+' km/h';
  get('days').replaceChildren(...data.days.map((d,i)=>{
    const el=document.createElement('article');
    const parts={strong:i?d.date.toLocaleDateString('en',{weekday:'short'}):'Today',span:d.icon,p:d.description,
      b:deg(d.high)+' / '+deg(d.low),small:d.rain==null?'':d.rain+'% precipitation'};
    for(const [tag,value] of Object.entries(parts)){
      const item=document.createElement(tag);item.textContent=value;el.append(item);
    }
    return el;
  }));
  get('week').hidden=get('current').hidden=false;
}