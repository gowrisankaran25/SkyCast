const API={geo:"https://geocoding-api.open-meteo.com/v1/search",forecast:"https://api.open-meteo.com/v1/forecast"};
const $=s=>document.querySelector(s),form=$("#search-form"),input=$("#city-input"),button=$("#search-button"),status=$("#status"),panel=$("#weather-panel");
function message(text,error=false){status.textContent=text;status.classList.toggle("error",error)}
async function fetchJSON(url){
 const response=await fetch(url,{headers:{Accept:"application/json"}});
 if(!response.ok)throw new Error(`Weather service returned ${response.status} (${response.statusText}).`);
 const data=await response.json();if(data?.error)throw new Error(data.reason||"The API could not process this request.");return data;
}
async function findCity(city){
 const url=new URL(API.geo);url.search=new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
 const data=await fetchJSON(url);if(!data.results?.length)throw new Error(`No matching city found for “${city}”. Check the spelling and try again.`);return data.results[0];
}
async function fetchWeather(place){
 const url=new URL(API.forecast);url.search=new URLSearchParams({
 latitude:place.latitude,longitude:place.longitude,
 current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
 hourly:"temperature_2m,precipitation_probability,weather_code",daily:"sunrise,sunset,uv_index_max",timezone:"auto",forecast_days:"2",wind_speed_unit:"kmh"
 });return fetchJSON(url);
}
const codes={0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Fog","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],56:["Freezing drizzle","🌧️"],57:["Heavy freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],77:["Snow grains","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Violent rain showers","⛈️"],85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Severe thunderstorm","⛈️"]};
const describe=code=>codes[code]||["Weather conditions","🌡️"];
const time=value=>value?new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(new Date(value)):"—";
const hour=value=>new Intl.DateTimeFormat(undefined,{hour:"numeric"}).format(new Date(value));
function direction(deg){return Number.isFinite(deg)?["N","NE","E","SE","S","SW","W","NW"][Math.round(deg/45)%8]+" direction":"Direction unavailable"}
function uvLabel(v){return v<=2?"Low":v<=5?"Moderate":v<=7?"High":v<=10?"Very high":"Extreme"}
function renderHourly(hourly,currentTime){
 const container=$("#hourly-forecast");container.replaceChildren();const found=hourly.time.findIndex(t=>t>=currentTime),start=Math.max(0,found);
 for(let i=start;i<Math.min(start+6,hourly.time.length);i++){
  const [desc,emoji]=describe(hourly.weather_code[i]),item=document.createElement("article");item.className="hour-item";
  const t=document.createElement("div");t.className="hour-time";t.textContent=i===start?"Now":hour(hourly.time[i]);
  const icon=document.createElement("div");icon.className="hour-icon";icon.textContent=emoji;icon.setAttribute("aria-label",desc);
  const temp=document.createElement("div");temp.className="hour-temp";temp.textContent=`${Math.round(hourly.temperature_2m[i])}°`;
  const rain=document.createElement("div");rain.className="hour-rain";rain.textContent=`${hourly.precipitation_probability[i]??0}% rain`;
  item.append(t,icon,temp,rain);container.append(item);
 }
}
function render(place,data){
 const c=data.current,d=data.daily,[desc,emoji]=describe(c.weather_code),uv=d.uv_index_max?.[0];
 $("#location-name").textContent=[place.name,place.admin1,place.country].filter(Boolean).join(", ");
 $("#local-time").textContent=`Local time · ${time(c.time)}`;$("#weather-icon").textContent=emoji;
 $("#temperature").textContent=Math.round(c.temperature_2m);$("#condition").textContent=desc;
 $("#feels-like").textContent=Math.round(c.apparent_temperature);$("#humidity").textContent=Math.round(c.relative_humidity_2m);
 $("#wind").textContent=Math.round(c.wind_speed_10m);$("#wind-direction").textContent=direction(c.wind_direction_10m);
 $("#precipitation").textContent=Number(c.precipitation).toFixed(1);$("#uv-index").textContent=Number.isFinite(uv)?uv.toFixed(1):"—";
 $("#uv-level").textContent=Number.isFinite(uv)?uvLabel(uv):"Unavailable";$("#sunrise").textContent=time(d.sunrise?.[0]);$("#sunset").textContent=time(d.sunset?.[0]);
 renderHourly(data.hourly,c.time);$("#updated-at").textContent=`Weather model timestamp: ${new Date(c.time).toLocaleString()}`;panel.hidden=false;
}
async function searchWeather(city){
 city=city.trim();if(!city){message("Please enter a city name.",true);input.focus();return}
 button.disabled=true;button.querySelector("span").textContent="Loading";message(`Finding weather for ${city}…`);panel.hidden=true;
 try{const place=await findCity(city);message(`Fetching current conditions for ${place.name}…`);const weather=await fetchWeather(place);render(place,weather);message(`Weather loaded for ${place.name}, ${place.country}.`)}
 catch(error){console.error("Weather dashboard error:",error);message(error instanceof TypeError?"Network error. Check your internet connection and try again.":error.message||"Something went wrong. Please try again.",true)}
 finally{button.disabled=false;button.querySelector("span").textContent="Search"}
}
form.addEventListener("submit",event=>{event.preventDefault();searchWeather(input.value)});
document.querySelectorAll(".city-chip").forEach(chip=>chip.addEventListener("click",()=>{input.value=chip.dataset.city;searchWeather(chip.dataset.city)}));
searchWeather("Chennai");
