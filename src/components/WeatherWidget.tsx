import React, { useState } from "react";
import { WeatherData } from "../types";
import { CloudSun, CloudRain, Sun, Cloud, Thermometer, Wind, Droplets, Calendar, Sparkles, X } from "lucide-react";

interface WeatherWidgetProps {
  weather: WeatherData;
  onClick?: () => void;
  theme?: "tradicional" | "argentina";
}

// Math progression helper to simulate a realistic outdoor meteorological cycle
const getHourlyTimeline = (forecast: any) => {
  const min = typeof forecast.tempMin === "number" ? forecast.tempMin : 15;
  const max = typeof forecast.tempMax === "number" ? forecast.tempMax : 25;
  const pop = forecast.pop || "0%";

  const items = [];
  for (let h = 0; h < 24; h += 2) {
    const hourStr = h < 10 ? `0${h}:00` : `${h}:00`;
    const progress = Math.sin((h - 9) * Math.PI / 12); // -1 at 3am, 1 at 3pm
    const mean = (min + max) / 2;
    const amp = (max - min) / 2;
    const temp = Math.round(mean + amp * progress);
    const humidityVal = Math.round(75 - progress * 15);
    const windVal = Math.round(10 + Math.abs(progress * 10));

    let rainPop = 0;
    if (pop !== "0%" && pop !== "") {
      const basePop = parseInt(pop);
      rainPop = Math.min(100, Math.round(basePop + (10 - Math.abs(h - 15)) * 1.5));
      if (rainPop < 0) rainPop = 0;
    }

    items.push({
      hour: hourStr,
      temp,
      humidity: humidityVal,
      wind: windVal,
      pop: rainPop,
    });
  }
  return items;
};

const getSmallIcon = (iconName: string, h: number) => {
  const isNight = h >= 19 || h <= 5;
  switch (iconName.toLowerCase()) {
    case "sun":
      if (isNight) {
        return <span className="text-indigo-300 font-sans text-xs">🌙</span>;
      }
      return <Sun className="h-5 w-5 text-amber-400 animate-pulse" />;
    case "cloud-rain":
      return <CloudRain className="h-5 w-5 text-sky-400 animate-bounce" />;
    case "cloud":
      return <Cloud className="h-5 w-5 text-slate-300" />;
    case "cloud-sun":
    default:
      if (isNight) {
        return <span className="text-indigo-400 font-sans text-xs">🌙</span>;
      }
      return <CloudSun className="h-5 w-5 text-pink-400" />;
  }
};

export default function WeatherWidget({ weather, onClick, theme = "tradicional" }: WeatherWidgetProps) {
  const [selectedForecast, setSelectedForecast] = useState<any | null>(null);

  // Graceful fallback for forecast data if absent
  const forecastDays = weather.forecast || [
    { day: "Hoy", tempMin: 14, tempMax: 22, status: "Soleado", icon: "sun", pop: "5%" },
    { day: "Vie", tempMin: 15, tempMax: 24, status: "Despejado", icon: "sun", pop: "0%" },
    { day: "Sáb", tempMin: 16, tempMax: 25, status: "Parcialmente Nublado", icon: "cloud-sun", pop: "15%" },
    { day: "Dom", tempMin: 12, tempMax: 19, status: "Chaparrones", icon: "cloud-rain", pop: "80%" },
    { day: "Lun", tempMin: 10, tempMax: 17, status: "Nublado", icon: "cloud", pop: "20%" },
    { day: "Mar", tempMin: 11, tempMax: 20, status: "Parcialmente Nublado", icon: "cloud-sun", pop: "10%" }
  ];

  // Colorful icon and layout helpers based on climate tags
  const getWeatherDetails = (iconName: string, sizeClass = "h-8 w-8") => {
    switch (iconName.toLowerCase()) {
      case "sun":
        return {
          icon: <Sun className={`${sizeClass} text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] animate-pulse`} />,
          bg: "from-amber-500/10 to-orange-500/10 border-amber-500/20 hover:border-amber-500/40",
          text: "text-amber-400",
          glow: "bg-amber-500/10"
        };
      case "cloud-rain":
        return {
          icon: <CloudRain className={`${sizeClass} text-sky-400 animate-bounce drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]`} />,
          bg: "from-sky-500/10 to-blue-600/10 border-sky-500/20 hover:border-sky-500/40",
          text: "text-sky-400",
          glow: "bg-sky-500/10"
        };
      case "cloud":
        return {
          icon: <Cloud className={`${sizeClass} text-emerald-300 drop-shadow-[0_0_8px_rgba(110,231,183,0.3)]`} />,
          bg: "from-indigo-500/10 to-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40",
          text: "text-slate-300",
          glow: "bg-slate-500/10"
        };
      case "cloud-sun":
      default:
        return {
          icon: <CloudSun className={`${sizeClass} text-pink-400 drop-shadow-[0_0_8px_rgba(244,114,182,0.4)]`} />,
          bg: "from-pink-500/15 to-violet-500/15 border-pink-500/20 hover:border-pink-500/40",
          text: "text-pink-400",
          glow: "bg-pink-505/10"
        };
    }
  };

  const currentDetails = getWeatherDetails(weather.icon, "h-11 w-11");

  return (
    <div 
      id="weather-card" 
      onClick={onClick}
      className={`relative group overflow-hidden rounded-3xl p-6 md:p-8 backdrop-blur-xl transition-all duration-500 shadow-2xl lg:col-span-2 cursor-pointer ${
        theme === "argentina"
          ? "bg-[#09182d]/50 border border-sky-400/20 hover:border-sky-400/50"
          : "bg-slate-900/50 border border-white/10 hover:border-pink-500/35"
      }`}
    >
      {/* Visual background atmospheric glowing accents */}
      <div className={`absolute top-0 right-0 h-48 w-48 rounded-full blur-3xl group-hover:scale-110 transition-all duration-700 ${
        theme === "argentina"
          ? "bg-gradient-to-tr from-sky-400/20 to-amber-500/10"
          : "bg-gradient-to-tr from-pink-500/15 to-violet-600/15"
      }`}></div>
      <div className="absolute bottom-0 left-0 h-32 w-32 bg-sky-500/5 rounded-full blur-2xl"></div>

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* PANEL A: CURRENT CONTEXT CLINIC (lg:col-span-5) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4 pr-0 lg:pr-6 lg:border-r border-white/5 pb-6 lg:pb-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme === "argentina" ? "bg-sky-400" : "bg-pink-400"}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${theme === "argentina" ? "bg-sky-400" : "bg-pink-500"}`}></span>
              </span>
              <p className={`text-[10px] uppercase tracking-widest font-mono font-bold ${theme === "argentina" ? "text-sky-400" : "text-pink-400"}`}>
                Clima en Paraná Vivo
              </p>
            </div>
            
            <h4 className="text-xl md:text-2xl font-black text-white font-sans mt-2 tracking-tight flex items-center gap-2">
              {weather.city.split(",")[0]}
              <span className="text-[9px] bg-white/5 border border-white/5 px-2.5 py-0.5 rounded-full text-slate-400 font-mono tracking-widest uppercase">
                HD
              </span>
            </h4>
            
            <p className="text-xs text-slate-300 font-medium capitalize mt-1 flex items-center gap-1.5 font-sans">
              <Sparkles className="h-3 w-3 text-pink-400 animate-pulse" />
              {weather.status}
            </p>
          </div>

          {/* Glowing Temp Display Module */}
          <div className="flex items-center gap-4 my-2">
            <div className="relative p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-all">
              {currentDetails.icon}
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tighter flex items-start">
                {weather.temp}
                <span className="text-xl md:text-2xl font-black text-pink-400 mt-0.5 ml-0.5">°C</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider block mt-0.5">
                Sensación térmica real
              </span>
            </div>
          </div>

          {/* Quick Info Grid Metrics */}
          <div className="grid grid-cols-2 gap-2 text-left pt-2">
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all flex items-center gap-2">
              <Droplets className="h-4 w-4 text-sky-400 shrink-0" />
              <div>
                <span className="text-[8px] text-slate-500 uppercase font-mono block">Humedad</span>
                <span className="text-xs font-bold text-white font-mono block">{weather.humidity}</span>
              </div>
            </div>
            
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all flex items-center gap-2">
              <Wind className="h-4 w-4 text-violet-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[8px] text-slate-500 uppercase font-mono block">Viento</span>
                <span className="text-xs font-bold text-white font-mono block truncate">{weather.wind.split(" ")[0]} km/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL B: 6-DAY EXTENDED BROADCAST (lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4 pl-0 lg:pl-2">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h5 className="text-[11px] font-bold text-slate-200 tracking-wider font-mono uppercase flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-pink-400" />
              Pronóstico Extendido de 6 Días
            </h5>
            <span className="text-[9px] bg-pink-500/10 text-pink-400 border border-pink-500/20 px-2 py-0.5 rounded-full font-mono font-bold tracking-widest uppercase">
              SEGUIMIENTO
            </span>
          </div>

          {/* Staggered day list */}
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
            {forecastDays.map((day, idx) => {
              const dayDetails = getWeatherDetails(day.icon, "h-5 w-5");
              const min = typeof day.tempMin === "number" ? day.tempMin : 15;
              const max = typeof day.tempMax === "number" ? day.tempMax : 25;
              
              // Scale range bounds: min 5°C, max 30°C. 
              const barLeft = Math.max(0, Math.min(100, ((min - 5) / 25) * 100));
              const barWidth = Math.max(12, Math.min(100, ((max - min) / 25) * 100));

              return (
                <div 
                  key={idx} 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedForecast({
                      day: day.day,
                      tempMin: min,
                      tempMax: max,
                      status: day.status,
                      icon: day.icon,
                      pop: day.pop || "0%"
                    });
                  }}
                  className="flex items-center justify-between p-2 rounded-xl text-xs bg-white/5 hover:bg-slate-900/40 hover:border-pink-500/30 border border-white/5 transition-all gap-3 cursor-pointer group/row active:scale-[0.99] duration-205"
                  title={`Ver reporte detallado por hora para el día ${day.day}`}
                >
                  {/* Day Label */}
                  <span className="text-xs font-bold text-slate-200 w-10 shrink-0 text-left">
                    {day.day}
                  </span>

                  {/* Icon & Status Pill */}
                  <div className="flex items-center gap-2 w-28 shrink-0">
                    <div className="p-1 rounded-lg bg-slate-950/40 border border-white/5">
                      {dayDetails.icon}
                    </div>
                    <span className="text-[10px] text-slate-300 font-medium truncate">
                      {day.status}
                    </span>
                  </div>

                  {/* Rain metric symbol */}
                  <div className="w-10 shrink-0 text-right">
                    {day.pop && day.pop !== "0%" && day.pop !== "" ? (
                      <span className="text-[9px] text-sky-400 font-bold font-mono">
                        💧{day.pop}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-600 font-mono">-</span>
                    )}
                  </div>

                  {/* Range thermometer sliders */}
                  <div className="flex items-center gap-2 flex-1 justify-end sm:justify-start">
                    <span className="text-[10px] font-mono text-slate-400 w-5 text-right font-bold">
                      {min}°
                    </span>
                    
                    {/* Visual bar container */}
                    <div className="hidden sm:block w-16 h-1.5 bg-slate-950/60 rounded-full relative overflow-hidden shrink-0">
                      <div 
                        className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-pink-400 to-amber-400 shadow-[0_0_4px_rgba(244,114,182,0.4)]"
                        style={{
                          left: `${barLeft}%`,
                          width: `${barWidth}%`
                        }}
                      ></div>
                    </div>

                    <span className="text-[10px] font-mono text-white w-5 text-left font-bold">
                      {max}°
                    </span>
                  </div>

                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
            <span>Servicio de meteorología Paraná</span>
            <span className="capitalize">Estación fluvial Paraná HD</span>
          </div>
        </div>

      </div>

      {/* Inline Hourly Weather Detail Modal Overlay (Fully integrated in same screen) */}
      {selectedForecast && (() => {
        const details = getWeatherDetails(selectedForecast.icon, "h-14 w-14");
        const timeline = getHourlyTimeline(selectedForecast);

        return (
          <div 
            id="weather-detail-overlay"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedForecast(null);
            }}
            className="fixed inset-0 z-[200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div 
              id="weather-detail-modal"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-slate-900/95 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 my-auto overflow-hidden text-left"
            >
              {/* Glowing decorative background bubbles */}
              <div className={`absolute top-0 right-0 h-80 w-80 rounded-full blur-3xl opacity-20 bg-gradient-to-tr ${details.bg}`} />
              <div className="absolute bottom-0 left-0 h-40 w-40 bg-indigo-500/5 rounded-full blur-2xl" />

              {/* Close Button */}
              <button 
                id="close-weather-modal"
                onClick={() => setSelectedForecast(null)}
                className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-300 hover:text-white transition-all cursor-pointer z-50"
                title="Cerrar Reporte"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Hero weather details header */}
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/5">
                <div className="space-y-3 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-pink-400"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
                    </span>
                    <span className="text-[10px] uppercase font-mono font-bold text-pink-400 tracking-widest block">
                      Canal 9 Litoral - Reporte Horario
                    </span>
                  </div>
                  
                  <h3 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">
                    Pronóstico del {selectedForecast.day}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-sans">
                    Informe meteorológico continuo del día para Paraná y alrededores. Oscilación de confort calculada al instante.
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[10px] bg-pink-500/10 text-pink-400 border border-pink-500/20 px-3 py-0.5 rounded-full font-mono font-bold tracking-widest uppercase">
                      {selectedForecast.day}
                    </span>
                    <span className="text-[10px] bg-slate-800 border border-white/10 text-white px-3 py-0.5 rounded-full font-sans font-medium">
                      {selectedForecast.status}
                    </span>
                    {selectedForecast.pop && selectedForecast.pop !== "0%" && (
                      <span className="text-[10px] bg-sky-400/10 border border-sky-400/20 text-sky-400 px-3 py-0.5 rounded-full font-mono font-bold">
                        💧 LLUVIA {selectedForecast.pop}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Hero Temp Display Widget */}
                <div className="flex items-center gap-4 bg-slate-950/50 p-4 md:p-5 rounded-2xl border border-white/5 shadow-inner w-full md:w-auto shrink-0">
                  <div className="p-3 bg-slate-900 rounded-xl border border-white/10 shrink-0 flex items-center justify-center">
                    {details.icon}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider block">
                      Rango Térmico Est.
                    </span>
                    <div className="text-2xl font-black text-white font-mono tracking-tighter">
                      {selectedForecast.tempMin}°C / {selectedForecast.tempMax}°C
                    </div>
                    <p className="text-[10px] text-slate-400 font-sans">
                      Humedad promedio: <strong className="text-emerald-400">70%</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Title breakdown section */}
              <div className="relative z-10">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 font-sans">
                  Oscilación Meteorológica por Hora (Cada 2 Horas)
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Evolución estimada de la temperatura, viento y humedad durante la jornada.
                </p>
              </div>

              {/* Grid Hourly Blocks */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                {timeline.map((item: any, i: number) => {
                  const hourInt = parseInt(item.hour);
                  return (
                    <div 
                      key={i}
                      className="bg-slate-950/60 border border-white/5 rounded-2xl p-4 hover:border-pink-500/20 transition-all text-center flex flex-col justify-between items-center group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      
                      <span className="text-xs font-mono font-bold text-slate-400 block pb-1 border-b border-white/5 w-full">
                        {item.hour}
                      </span>
                      
                      <div className="my-2.5 bg-slate-900/40 p-1.5 rounded-full border border-white/5 shadow-inner scale-100 group-hover:scale-105 transition-transform">
                        {getSmallIcon(selectedForecast.icon, hourInt)}
                      </div>
                      
                      <div className="mb-2">
                        <div className="text-xl font-bold font-mono text-white tracking-widest">
                          {item.temp}<span className="text-pink-400 text-xs ml-0.5">°C</span>
                        </div>
                      </div>
                      
                      <div className="w-full border-t border-white/5 pt-2 space-y-1 text-[10px] font-mono text-left">
                        <div className="flex justify-between items-center text-slate-400">
                          <span className="text-[9px] text-slate-500">Hum:</span>
                          <span className="text-slate-200 font-semibold">{item.humidity}%</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-400">
                          <span className="text-[9px] text-slate-500">Vto:</span>
                          <span className="text-slate-200 font-semibold">{item.wind} km/h</span>
                        </div>
                        {item.pop > 0 && (
                          <div className="flex justify-between items-center text-sky-400">
                            <span className="text-[9px] text-sky-500">Luv:</span>
                            <span className="font-bold">{item.pop}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Advice */}
              <div className="relative z-10 p-4 bg-slate-950/60 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs text-slate-400 leading-relaxed justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>Datos actualizados constantemente vía satélite Canal 9 Litoral.</span>
                </div>
                <button 
                  onClick={() => setSelectedForecast(null)}
                  className="px-4 py-1.5 bg-pink-500 hover:bg-pink-400 text-white font-bold rounded-xl text-[10px] tracking-wider uppercase border-none transition-all cursor-pointer shadow-lg shadow-pink-500/15"
                >
                  Cerrar Reporte
                </button>
              </div>

            </div>
          </div>
        );
      })()}
    </div>
  );
}
