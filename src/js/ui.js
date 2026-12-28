export const get = id => document.getElementById(id);
const scene=get('current');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function pause(value){
  scene.classList.toggle('paused',value);
  get('motion').setAttribute('aria-pressed',String(value));
  get('motion').setAttribute('aria-label',value?'Play landscape':'Pause landscape');
  get('motion').querySelector('path').setAttribute('d',value?'M4 1L16 8 4 15Z':'M4 1h3v14H4zm7 0h3v14h-3z');
}
get('motion').onclick=()=>pause(!scene.classList.contains('paused'));
reduce.onchange=e=>pause(e.matches);
pause(reduce.matches);

// Fixed silhouettes ensure the scenery stays still while its light changes.
for(const [selector,count,offset] of [['.farforest',63,0],['.forest',45,1]]){
  const group=document.querySelector(selector);
  for(let i=0;i<count;i++){
    const pine=document.createElementNS('http://www.w3.org/2000/svg','use');
    pine.setAttribute('href','#pine');
    const x=offset?405+i*9:477+i*8.5;
    const h=offset?405-(x-580)*.21:388-(x-580)*.12;
    const k=(.35+.58*Math.abs(Math.sin(i*3.9)))*(offset?1.35:1);
    pine.setAttribute('transform','translate('+x+' '+(h-k*37+8*Math.sin(i*.5))+') scale('+k+')');
    group.append(pine);
  }
}
for(const [sel,n] of [['.stars',62],['.fall',46]]){
  for(let i=1;i<=n;i++){
    const dot=document.createElement('i');
    dot.style.left=(i*67.719%100)+'%';
    dot.style.top=(i*43.1%100)+'%';
    dot.style.animationDelay=-i*.364+'s';
    dot.style.setProperty('--pace',.6+(i*2.1%1)*.45+'s');
    document.querySelector(sel).append(dot);
  }
}
function icon(description){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 44 44');
  svg.setAttribute('aria-hidden','true');
  const paths={
    sun:'M22 3v5m0 28v5M3 22h5m28 0h5M9 9l3 3m20 20 3 3M9 35l3-3m20-20 3-3M32 22A10 10 0 1 1 12 22A10 10 0 1 1 32 22Z',
    cloud:'M12 30a8 8 0 1 1 1-16 11 11 0 0 1 21 5 6 6 0 0 1-1 12Z',
    wet:'M13 35l-2 5m12-5-2 5m12-5-2 5',
    snow:'M14 37v1m8-1v1m8-1v1',
    fog:'M10 35h25M15 40h16'
  };
  const kinds=description==='Clear'?['sun']:['cloud'];
  if(description==='Partly cloudy')kinds.unshift('sun');
  if(/rain|drizzle|showers|thunder/i.test(description))kinds.push('wet');
  if(/snow/i.test(description))kinds.splice(1,1,'snow');
  if(description==='Fog')kinds.push('fog');
  for(const kind of kinds){
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',paths[kind]);
    path.setAttribute('stroke',kind==='sun'?'#ed9227':'#4576a3');
    path.setAttribute('fill',kind==='sun'?'#ffcf62':kind==='cloud'?'#ddedfb':'none');
    if(kind==='sun'&&kinds.length>1)path.setAttribute('transform','translate(15 -3) scale(.65)');
    svg.append(path);
  }
  return svg;
}
export function drawWeather(data,fahrenheit){
  const unit=fahrenheit?'°F':'°C';
  const deg=t=>t==null?'—':Math.round(fahrenheit?t*1.8+32:t)+'°';
  document.querySelector('h1').textContent=[data.city,data.country].filter(Boolean).join(', ');
  const frames=[data,...data.hours];
  const slider=get('hour');
  function choose(i){
    const frame=frames[i]||data;
    scene.classList.toggle('night',!frame.day);
    scene.dataset.sky=/snow/i.test(frame.description)?'snow':
      /rain|drizzle|showers|thunder/i.test(frame.description)?'rain':
      /fog|overcast/i.test(frame.description)?'gray':frame.description==='Clear'?'clear':'cloud';
    const h=+frame.localTime.slice(11,13);
    scene.style.setProperty('--altitude',Math.min(24,Math.abs((frame.day?h-12:Math.min(h,24-h)))*3)+'%');
    const [date,time]=frame.localTime.split('T');
    const weekday=new Date(date+'T12:00:00').toLocaleDateString('en',{weekday:'short'});
    const when=(i?'Forecast · ':'Now · ')+weekday+' '+time;
    get('time').textContent=when;
    get('temp').textContent=deg(frame.temperature)+unit[1];
    get('condition').textContent=frame.description;
    get('feels').textContent=deg(frame.feelsLike);
    get('humidity').textContent=frame.humidity==null?'—':frame.humidity+'%';
    get('wind').textContent=frame.windSpeed==null?'—':Math.round(frame.windSpeed)+' km/h';
    slider.setAttribute('aria-valuetext',when+', '+get('temp').textContent+', '+frame.description);

    get('now').disabled=i===0;
    for(const tick of get('hours').children)tick.classList.toggle('active',+tick.dataset.i===i);
  }
  get('timeline').hidden=frames.length!==25;
  slider.oninput=()=>choose(+slider.value);
  get('now').onclick=()=>{slider.value=0;choose(0)};
  get('hours').replaceChildren();
  if(frames.length===25){
    [0,6,12,18,24].forEach(i=>{
      const tick=document.createElement('button');
      tick.dataset.i=i;
      const value=document.createElement('b');
      value.textContent=deg(frames[i].temperature);
      tick.append(i?frames[i].localTime.slice(11,16):'Now',value);
      tick.onclick=()=>{slider.value=i;choose(i)};
      get('hours').append(tick);
    });
  }
  choose(frames[+slider.value]?+slider.value:0);
  get('days').replaceChildren(...data.days.map((d,i)=>{
    const el=document.createElement('article');
    el.style.setProperty('--i',i);
    const parts={strong:i?d.date.toLocaleDateString('en',{weekday:'short'}):'Today',span:d.icon,p:d.description,
      b:deg(d.high)+' / '+deg(d.low),small:d.rain==null?'':d.rain+'% precipitation'};
    for(const [tag,value] of Object.entries(parts)){
      const item=document.createElement(tag);
      if(tag==='span')item.append(icon(d.description));
      else item.textContent=value;
      el.append(item);
    }
    return el;
  }));
  get('week').hidden=scene.hidden=false;
  document.querySelectorAll('[data-city]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.city===data.city)));
}
