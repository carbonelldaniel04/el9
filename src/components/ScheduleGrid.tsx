import React, { useState } from "react";
import { LiveProgram, TeacherConductor } from "../types";
import { Calendar, User, Clock, Award, Tv, ArrowRight, Heart } from "lucide-react";
import { motion } from "motion/react";

interface ScheduleGridProps {
  programs: LiveProgram[];
  conductors: TeacherConductor[];
  onSintonize?: (programId: string) => void;
}

export default function ScheduleGrid({ programs, conductors, onSintonize }: ScheduleGridProps) {
  const [selectedDayTab, setSelectedDayTab] = useState("Lunes a Viernes");
  
  // Filter programs based on days
  const filteredPrograms = programs.filter(p => p.days === selectedDayTab || (selectedDayTab === "Sábados" && p.days.includes("Sábados")));

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-12">
      
      {/* 1. SECTION: WEEKLY GRILL TV */}
      <div id="tv-schedule-grid" className="space-y-6">
        <div className="border-b border-white/5 pb-4">
          <p className="text-[10px] uppercase tracking-wider text-pink-400 font-mono font-bold block">Canal 9 Litoral HD</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">Grilla de Programación</h2>
        </div>

        {/* Tab Selector Day */}
        <div className="flex border border-white/10 rounded-xl p-1 bg-white/5 max-w-sm backdrop-blur">
          <button
            id="schedule-tab-weekly"
            onClick={() => setSelectedDayTab("Lunes a Viernes")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              selectedDayTab === "Lunes a Viernes" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-500/10" : "text-slate-400 hover:text-white"
            }`}
          >
            Lunes a Viernes
          </button>
          
          <button
            id="schedule-tab-weekend"
            onClick={() => setSelectedDayTab("Sábados")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              selectedDayTab === "Sábados" ? "bg-gradient-to-r from-violet-600 to-rose-600 text-white shadow-md shadow-violet-500/10" : "text-slate-400 hover:text-white"
            }`}
          >
            Sábados y Domingos
          </button>
        </div>

        {/* Linear program timeline display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrograms.map((prog) => (
            <div
              key={prog.id}
              id={`prod-card-${prog.id}`}
              onClick={() => onSintonize?.(prog.id)}
              className={`relative overflow-hidden rounded-2xl bg-slate-900/40 border p-5 backdrop-blur-md hover:scale-[1.02] active:scale-[0.99] cursor-pointer transition-all duration-300 flex flex-col justify-between group ${
                prog.current 
                  ? 'border-rose-500 shadow-lg shadow-rose-950/35 hover:shadow-rose-500/10' 
                  : 'border-white/5 hover:border-pink-500/30'
              }`}
            >
              <div>
                
                {/* Image Cover representation */}
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 mb-4 ring-1 ring-white/10 group-hover:ring-pink-500/20 transition-all">
                  <img src={prog.image} alt={prog.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                  
                  {prog.current && (
                    <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[9px] font-mono tracking-widest uppercase font-bold py-1 px-2 rounded-md shadow flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                      EN EL AIRE
                    </span>
                  )}
                                    {!prog.current && (
                    <span className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-sm text-slate-300 text-[8px] font-mono tracking-wider uppercase font-bold py-1 px-2 rounded-md border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                      Ver Sección
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <div className="inline-flex items-center gap-1 text-[10px] uppercase font-mono text-slate-400 bg-white/5 border border-white/5 rounded px-2 py-0.5">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {prog.time}
                  </div>
                  <span className="text-[10px] uppercase font-mono text-slate-500">{prog.days}</span>
                </div>

                <h3 className="text-lg font-bold text-white font-sans tracking-tight group-hover:text-pink-400 transition-colors">{prog.title}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">{prog.description}</p>
              </div>

              {/* Conductor badge footer */}
              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-violet-400" />
                  {prog.host.split(" y ")[0]}
                </span>
                
                <span className={`text-[10px] font-bold tracking-widest font-mono flex items-center gap-1.5 transition-colors duration-300 ${
                  prog.current ? 'text-rose-400 group-hover:text-rose-300' : 'text-slate-400 group-hover:text-pink-400'
                }`}>
                  {prog.current ? 'VER EN VIVO' : 'VER SECCIÓN'}
                  <ArrowRight className="h-3 w-3 transform group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. SECTION: CORE HOST CONDUCTORS Spotlights */}
      <div id="host-profiles-spotlight" className="space-y-6 pt-6 border-t border-white/5">
        <div className="border-b border-white/5 pb-4">
          <p className="text-[10px] uppercase tracking-wider text-pink-400 font-mono font-bold block">Rostros del canal</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">Nuestros Conductores</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {conductors.map((c) => (
            <div
              key={c.id}
              id={`conductor-card-${c.id}`}
              className="group relative overflow-hidden rounded-2xl bg-slate-900/40 border border-white/5 hover:border-violet-500/20 p-5 backdrop-blur-md hover:bg-slate-900/60 transition-all flex flex-col items-center text-center text-white"
            >
              
              {/* Circular Avatar */}
              <div className="relative h-28 w-28 rounded-full border border-white/10 p-1 bg-gradient-to-tr from-blue-600 via-violet-600 to-rose-500 mb-4 overflow-hidden">
                <img
                  src={c.image}
                  alt={c.name}
                  referrerPolicy="no-referrer"
                  className="rounded-full h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300 transform group-hover:scale-105"
                />
              </div>

              <span className="bg-pink-600/10 text-pink-400 border border-pink-500/20 text-[9px] font-mono tracking-wider font-bold px-2.5 py-0.5 rounded-full uppercase mb-2">
                {c.role}
              </span>
              
              <h3 className="font-bold text-white text-base leading-tight font-sans mb-1">{c.name}</h3>
              <p className="text-[10px] text-slate-400 font-mono mb-3">{c.program}</p>
              
              <p className="text-xs text-slate-300 font-normal leading-relaxed text-justify px-2 line-clamp-3">
                {c.bio}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
