import React, { useState, useEffect, useRef } from "react";
import { LiveProgram, ChatMessage } from "../types";
import { Tv, MessageSquare, Send, Users, Wifi, Volume2, Maximize, Play, Pause, ListCollapse } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LivePlayerProps {
  programs: LiveProgram[];
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  viewerCount?: number;
}

export default function LivePlayer({ programs, chatMessages, onSendMessage, viewerCount = 1420 }: LivePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [chatUser, setChatUser] = useState("");
  const [typedMessage, setTypedMessage] = useState("");
  const [isGuideOpen, setIsGuideOpen] = useState(true);

  const activeProgram = programs.find(p => p.current) || programs[0];
  const nextPrograms = programs.filter(p => !p.current);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll chat to bottom on updates
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    
    // Choose username automatically if left blank
    const sender = chatUser.trim() || `Lector_${Math.floor(Math.random() * 900) + 100}`;
    if (!chatUser.trim()) {
      setChatUser(sender);
    }

    onSendMessage(`${sender}: ${typedMessage}`);
    setTypedMessage("");
  };

  return (
    <div id="live-streaming-station" className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-4 md:px-8 py-8">
      
      {/* 2/3 Column: Player Stage */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        
        {/* TV Header with live status */}
        <div className="flex items-center justify-between bg-slate-900/60 border border-white/5 rounded-2xl px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute -top-0.5 -left-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 animate-ping"></span>
              <span className="relative inline-block h-2.5 w-2.5 rounded-full bg-rose-600"></span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest block font-bold">Canal 9 Litoral HD</span>
              <h2 className="text-base text-white font-bold leading-tight font-sans tracking-tight">
                Estás sintonizando: {activeProgram?.title || "Señal de Prueba"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-300 bg-white/5 border border-white/5 rounded-xl px-3 py-1.5 font-mono">
            <span className="flex items-center gap-1.5 text-red-500">
              <Wifi className="h-3.5 w-3.5" />
              EN VIVO
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-pink-400" />
              {viewerCount.toLocaleString()} espectadores
            </span>
          </div>
        </div>

        {/* Video Player Display Container */}
        <div id="video-stream-stage" className="relative aspect-video w-full rounded-2xl border border-white/10 bg-black overflow-hidden shadow-2xl group">
          
          {isPlaying ? (
            <div className="absolute inset-0 z-0">
              {/* Overlay visual waves or animation resembling high-tech television noise or signal */}
              <div className="absolute inset-0 bg-blue-900/5 mix-blend-overlay z-10 animate-pulse pointer-events-none" />
              <div className="absolute inset-x-0 top-0 h-[1px] bg-white/20 animate-scanline z-10 pointer-events-none" />
              
              {/* Sample generic majestic video background of Parana river / TV studio for immersive experience */}
              <img
                src="https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=900"
                alt="Feed en directo"
                className="w-full h-full object-cover opacity-75"
              />
              
              {/* Streaming Overlay Info */}
              <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md rounded-lg px-2.5 py-1 text-[10px] font-mono font-bold text-white tracking-widest z-20 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600"></span>
                LIVE FEED PARANÁ
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-center p-6 z-10">
              <span className="p-4 rounded-full bg-white/5 border border-white/10 mb-3 text-blue-500">
                <Tv className="h-10 w-10" />
              </span>
              <h3 className="text-lg font-bold text-white">Transmisión en Pausa</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">Haz clic en reproducir para sintonizar los estudios centrales del 9 y las flotas móviles.</p>
            </div>
          )}

          {/* Active Overlay containing Host data during play */}
          {isPlaying && (
            <div className="absolute bottom-12 left-4 right-4 z-20 bg-slate-950/80 backdrop-blur-md border border-white/5 rounded-xl p-3 flex items-center gap-3 animate-fade-in pointer-events-none">
              <img
                src={activeProgram?.image}
                alt={activeProgram?.title}
                className="h-10 w-10 rounded-lg object-cover"
              />
              <div>
                <p className="text-[9px] uppercase tracking-wider text-pink-400 font-mono">Presentando ahora</p>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white">{activeProgram?.title}</h4>
                  <span className="text-[9px] bg-violet-600/20 text-violet-300 border border-violet-500/35 rounded px-1.5 py-0.2 font-mono">{activeProgram?.time}</span>
                </div>
                <p className="text-[10px] text-slate-300 font-mono truncate max-w-xs md:max-w-md">Conducción: {activeProgram?.host}</p>
              </div>
            </div>
          )}

          {/* Player Controls Bar */}
          <div className="absolute bottom-0 inset-x-0 h-10 bg-slate-950/90 border-t border-white/5 px-4 flex items-center justify-between z-20 backdrop-blur">
            <div className="flex items-center gap-4">
              <button
                id="btn-play-pause-stream"
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-white hover:text-pink-400 transition-colors focus:outline-none cursor-pointer"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 text-red-500 fill-red-500" />}
              </button>
              
              <button
                id="btn-mute-stream"
                onClick={() => setIsMuted(!isMuted)}
                className="text-white hover:text-pink-400 transition-colors focus:outline-none cursor-pointer flex items-center gap-1.5"
              >
                <Volume2 className={`h-4 w-4 ${isMuted ? 'text-slate-500 line-through' : 'text-white'}`} />
                <span className="text-[10px] font-mono text-slate-400">{isMuted ? 'MUTE' : '100%'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[9px] text-slate-400 font-mono uppercase bg-white/5 rounded px-2 py-0.5 border border-white/5">
                HD 1080p
              </span>
              <button className="text-white hover:text-pink-400 transition-colors focus:outline-none cursor-pointer">
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Current Program Details */}
        <div id="active-program-meta" className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md">
          <h3 className="text-xs font-mono uppercase tracking-wider text-rose-500 font-bold">Acerca del programa</h3>
          <h2 className="text-lg font-bold text-white font-sans mt-1">{activeProgram?.title}</h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {activeProgram?.description}
          </p>
          <div className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-white/5 text-xs text-slate-400 font-mono">
            <span><strong>Conducción:</strong> {activeProgram?.host}</span>
            <span><strong>Horario:</strong> {activeProgram?.time}</span>
            <span><strong>Días:</strong> {activeProgram?.days}</span>
          </div>
        </div>

      </div>

      {/* 1/3 Column: Live Chat Station */}
      <div className="flex flex-col gap-4">
        
        {/* Toggleable TV lineup or Chat tab headers */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden flex flex-col h-[540px] md:h-[580px] backdrop-blur-md shadow-xl">
          
          {/* Header tabs */}
          <div className="flex border-b border-white/5 bg-slate-950/40 p-1.5">
            <button
              id="live-chat-tab-btn"
              onClick={() => setIsGuideOpen(true)}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                isGuideOpen ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-violet-500/10" : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Chat de la señal
            </button>
            
            <button
              id="live-guide-tab-btn"
              onClick={() => setIsGuideOpen(false)}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                !isGuideOpen ? "bg-gradient-to-r from-violet-600 to-rose-600 text-white shadow-lg shadow-rose-500/10" : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <ListCollapse className="h-3.5 w-3.5" />
              Siguiente programación
            </button>
          </div>

          {/* Tab Content Panels */}
          {isGuideOpen ? (
            /* Live chat layout */
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              
              {/* Scrolling comments */}
              <div id="live-chat-messages" ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
                {chatMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center text-slate-500 px-4 text-xs">
                    No hay comentarios recientes en este bloque de emisión. ¡Sé el primero en aportar!
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div key={msg.id} className="text-xs bg-white/5 border border-white/5 rounded-xl px-3.5 py-2.5 max-w-full">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-violet-400 font-mono">{msg.user}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{msg.timestamp}</span>
                      </div>
                      <p className="text-slate-200 font-normal leading-relaxed break-words">{msg.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input panel */}
              <form onSubmit={handleSubmitChat} className="p-3 border-t border-white/5 bg-slate-950/60">
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <input
                    id="live-chat-username"
                    type="text"
                    placeholder="Apodo/Nombre"
                    value={chatUser}
                    onChange={(e) => setChatUser(e.target.value)}
                    maxLength={15}
                    className="col-span-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
                  />
                  <p className="col-span-2 text-[10px] text-slate-500 flex items-center justify-end font-mono">
                    Participá en directo con Paraná
                  </p>
                </div>
                
                <div className="relative">
                  <input
                    id="live-chat-input-text"
                    type="text"
                    placeholder="Escribe tu mensaje aquí..."
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    maxLength={100}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-3 pr-10 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50"
                  />
                  <button
                    id="live-chat-send-submit"
                    type="submit"
                    className="absolute right-1 top-1 p-1 bg-gradient-to-r from-violet-600 to-pink-500 hover:opacity-90 text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Next Programming Lineup */
            <div id="live-lineup-guide" className="flex-1 overflow-y-auto p-4 space-y-4">
              <h4 className="text-xs uppercase tracking-wider text-slate-400 font-mono mb-2">Guía de transmisión del día</h4>
              {nextPrograms.map((p) => (
                <div
                  key={p.id}
                  id={`program-guide-card-${p.id}`}
                  className="flex items-start gap-3 bg-white/5 border border-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <img
                    src={p.image}
                    alt={p.title}
                    className="h-12 w-12 rounded-lg object-cover bg-slate-800"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-white truncate">{p.title}</h4>
                      <span className="text-[10px] font-mono text-slate-400 bg-white/5 border border-white/5 rounded px-1.5">{p.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed">{p.description}</p>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">Presenta: {p.host}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
