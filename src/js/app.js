import {citySearch,forecast,locate} from './weather.js?v=horizon';
import {get,drawWeather} from './ui.js?v=horizon';

let controller,current,fahrenheit=false;
const status=get('status');
async function load(pick){
  controller?.abort();
  controller=new AbortController();
  const {signal}=controller;
  const timer=setTimeout(()=>controller.signal===signal&&controller.abort('timeout'),20000);
  status.textContent='Looking up the forecast…';
  get('cities').replaceChildren();
  try{
    const places=await pick(signal);
    if(signal.aborted)throw Error();
    if(!places.length)throw Error('No city found. Check the spelling and try again.');
    if(places.length>1){
      status.textContent='Choose a matching place.';
      for(const place of places){
        const btn=document.createElement('button');
        btn.type='button';
        btn.textContent=[...new Set([place.city,place.region,place.country].filter(Boolean))].join(', ');
        btn.onclick=()=>load(()=>[place]);get('cities').append(btn);
      }
      get('cities').firstChild.focus();
      return;
    }
    const data=await forecast(places[0],signal);
    if(signal.aborted)throw Error();
    current=data;get('hour').value=0;drawWeather(current,fahrenheit);status.textContent='';
  }catch(e){
    if(!signal.aborted||signal.reason==='timeout'){
      status.textContent=(signal.aborted?'Request timed out.':e instanceof TypeError?'Cannot reach the weather service. Try again shortly.':e.message)
        +(current?' Showing the last successful forecast.':'');
    }
  }finally{clearTimeout(timer)}
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();load(s=>citySearch(get('city').value,s))};
get('city').oninput=()=>{controller?.abort();get('cities').replaceChildren();status.textContent=''};
get('unit').onclick=()=>{fahrenheit=!fahrenheit;get('unit').textContent=fahrenheit?'Show °C':'Show °F';if(current)drawWeather(current,fahrenheit)};
get('unit').textContent='Show °F';
get('here').onclick=()=>load(async()=>[await locate()]);
const coords={Riyadh:[24.71,46.68,'Saudi Arabia'],Tokyo:[35.68,139.69,'Japan'],London:[51.51,-0.13,'United Kingdom']};
function local(city){
  const [latitude,longitude,country]=coords[city];
  get('city').value='';load(()=>[{city,country,latitude,longitude}]);
}
document.querySelectorAll('[data-city]').forEach(b=>b.onclick=()=>local(b.dataset.city));
local('Riyadh');
