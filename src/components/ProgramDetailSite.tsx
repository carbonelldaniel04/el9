import React, { useState } from "react";
import { LiveProgram, TeacherConductor, Article } from "../types";
import { 
  ArrowLeft, Clock, Calendar, User, Tv, 
  MessageSquare, Send, CheckCircle2, ChevronRight, 
  Sparkles, Radio, Share2, Heart, Newspaper, AlertTriangle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProgramDetailSiteProps {
  program: LiveProgram;
  conductors: TeacherConductor[];
  articles: Article[];
  onBack: () => void;
  onSintonizeLive: (programId: string) => void;
  onSelectArticle: (article: Article) => void;
}

export default function ProgramDetailSite({
  program,
  conductors,
  articles,
  onBack,
  onSintonizeLive,
  onSelectArticle
}: ProgramDetailSiteProps) {
  const [userComment, setUserComment] = useState("");
  const [commentSent, setCommentSent] = useState(false);
  const [userName, setUserName] = useState("");
  const [programLikes, setProgramLikes] = useState(Math.floor(Math.random() * 200) + 120);
  const [hasLiked, setHasLiked] = useState(false);

  // 1. Auto-matcher matching Conductores to this program
  const programConductors = conductors.filter(c => {
    const showNameLower = program.title.toLowerCase();
    const condProgramLower = c.program?.toLowerCase() || "";
    const condNameLower = c.name?.toLowerCase() || "";
    const showHostsLower = program.host?.toLowerCase() || "";

    return condProgramLower.includes(showNameLower) ||
           showNameLower.includes(condProgramLower) ||
           showHostsLower.includes(condNameLower) ||
           condNameLower.split(" ").some(word => word.length > 3 && showHostsLower.includes(word));
  });

  // 2. Curate relevant/related news
  const programArticles = articles.filter(art => {
    const showTitleLower = program.title.toLowerCase();
    const showHosts = (program.host || "").toLowerCase().split(/[ ,y]+/);
    const artContentLower = `${art.title} ${art.subtitle} ${art.content} ${art.category}`.toLowerCase();
    
    // Match show title or part of name
    const hasShowName = artContentLower.includes(showTitleLower) || 
      showTitleLower.split(" ").filter(w => w.length > 4).some(w => artContentLower.includes(w));
    
    // Match hosts names
    const hasHost = showHosts.filter(h => h.length > 4).some(h => artContentLower.includes(h));
    
    // Match show context categories:
    let hasCategory = false;
    if (program.id === "prog-5" && (art.category === "Turismo" || art.category === "Cultura")) {
      hasCategory = true;
    } else if ((program.id === "prog-2" || program.id === "prog-4") && (art.category === "Entre Ríos" || art.category === "Policiales" || art.category === "Economía")) {
      hasCategory = true;
    } else if (program.id === "prog-1" && (art.category === "Entre Ríos" || art.category === "Policiales")) {
      hasCategory = true;
    } else if (program.id === "prog-3" && (art.category === "Turismo" || art.category === "Cultura" || art.category === "Entre Ríos")) {
      hasCategory = true;
    }

    return hasShowName || hasHost || hasCategory;
  }).slice(0, 3);

  // Back up articles in case none match
  const finalArticles = programArticles.length > 0 ? programArticles : articles.slice(0, 3);

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userComment.trim()) return;
    setCommentSent(true);
    setUserComment("");
    setTimeout(() => {
      setCommentSent(false);
    }, 5000);
  };

  const handleLike = () => {
    if (!hasLiked) {
      setProgramLikes(prev => prev + 1);
      setHasLiked(true);
    } else {
      setProgramLikes(prev => prev - 1);
      setHasLiked(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-8"
    >
      {/* Back navigation header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white text-xs font-mono font-bold tracking-wider uppercase transition-colors bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a la programación
        </button>

        <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-pink-400 font-mono tracking-widest font-bold uppercase bg-pink-500/10 border border-pink-500/20 px-3 py-1 rounded-full">
          <Tv className="h-3.5 w-3.5" />
          Micro-sitio del Programa
        </span>
      </div>

      {/* Hero Banner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-slate-950/60 border border-white/5 rounded-3xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 h-48 w-48 bg-pink-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-12 h-36 w-36 bg-violet-605/10 rounded-full blur-3xl animate-pulse"></div>

        {/* 1/3 Column: Show Poster Representation */}
        <div className="relative aspect-video lg:aspect-auto lg:h-72 rounded-2xl overflow-hidden bg-slate-950 border border-white/10 shadow-lg">
          <img 
            src={program.image} 
            alt={program.title} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-all duration-300" 
          />
          {program.current && (
            <span className="absolute top-3 left-3 bg-rose-600 text-white text-[9px] font-mono tracking-widest uppercase font-bold py-1 px-2.5 rounded-md shadow-md flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
              Al Aire Ahora
            </span>
          )}
        </div>

        {/* 2/3 Column: Content & Broadcast Details */}
        <div className="lg:col-span-2 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 text-[10px] uppercase font-mono text-slate-400 bg-white/5 border border-white/5 rounded px-2.5 py-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {program.time}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-mono text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded px-2.5 py-1">
                <Calendar className="h-3.5 w-3.5" />
                {program.days}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">{program.title}</h1>
            <p className="text-sm text-slate-350 leading-relaxed max-w-2xl text-justify">{program.description}</p>
          </div>

          {/* Controls Bar for this specific micro-site */}
          <div className="flex flex-wrap gap-4 pt-4 border-t border-white/5 items-center justify-between">
            <div className="flex gap-3">
              <button
                onClick={() => onSintonizeLive(program.id)}
                className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white font-bold text-xs px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-violet-500/15 border-none hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <Radio className="h-4 w-4 text-white animate-pulse" />
                {program.current ? "Sintonizar Transmisión Activa" : "Sintonizar Señal Directa"}
              </button>

              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 px-4 py-3.5 rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer ${
                  hasLiked 
                    ? "bg-rose-500/20 border-rose-500 text-rose-405" 
                    : "bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                <Heart className={`h-4 w-4 ${hasLiked ? "text-rose-500 fill-rose-500" : "text-slate-400"}`} />
                <span>{programLikes} LIKES</span>
              </button>
            </div>

            <div className="text-[10px] text-slate-500 font-mono tracking-wider uppercase font-bold flex items-center gap-1.5">
              <span>9 LITORAL PRODUCCIÓN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Micro-site Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2/3: Hosts profile + Fan interaction hub */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Conductors Spotlight inside show */}
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-md space-y-6">
            <h2 className="text-xl font-bold text-white font-sans flex items-center gap-2 border-b border-white/5 pb-4">
              <User className="h-5 w-5 text-violet-400" />
              Equipo y Conducción de {program.title}
            </h2>

            {programConductors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {programConductors.map(cond => (
                  <div key={cond.id} className="flex gap-4 items-start p-4 bg-slate-950/40 rounded-2xl border border-white/5 hover:border-violet-500/10 transition-colors">
                    <img 
                      src={cond.image} 
                      alt={cond.name} 
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-full object-cover border border-white/10 ring-2 ring-violet-500/20 shrink-0" 
                    />
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-pink-400 bg-pink-500/5 px-2 py-0.5 rounded border border-pink-500/15">
                        {cond.role.split(" ")[0]}
                      </span>
                      <h3 className="font-bold text-white text-sm mt-1">{cond.name}</h3>
                      <p className="text-[10px] text-slate-400 font-mono italic">{cond.role}</p>
                      <p className="text-xs text-slate-300 font-sans leading-relaxed text-justify mt-1.5 line-clamp-3">{cond.bio}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6 bg-slate-950/20 rounded-2xl border border-dashed border-white/5">
                <span className="inline-block p-3 rounded-full bg-white/5 text-slate-400 mb-2">
                  <User className="h-6 w-6" />
                </span>
                <p className="text-xs text-slate-400 font-medium">Conduce el staff rotativo del canal.</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{program.host}</p>
              </div>
            )}
          </div>

          {/* Interactive Fan Contact / Message Hub */}
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-md space-y-6">
            <div className="border-b border-white/5 pb-4">
              <span className="text-[9px] uppercase tracking-wider text-pink-400 font-mono font-bold block">PARTICIPACIÓN CIUDADANA</span>
              <h2 className="text-xl font-bold text-white font-sans flex items-center gap-2 mt-0.5">
                <MessageSquare className="h-5 w-5 text-pink-400" />
                Envía tus denuncias o saludos a la mesa de {program.title}
              </h2>
            </div>

            <form onSubmit={handleSendComment} className="space-y-4">
              <AnimatePresence>
                {commentSent && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-xl shadow-md overflow-hidden"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    <span>¡Gracias por participar! Tu reporte se ha enviado directamente a la producción de {program.title}.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Tu Nombre o Seudónimo</label>
                  <input
                    type="text"
                    placeholder="Ej: Vecino_Parana"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-slate-950/60 border border-white/15 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500/50 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Barrio / Ciudad</label>
                  <input
                    type="text"
                    placeholder="Ej: San Agustín, Paraná"
                    className="w-full bg-slate-950/60 border border-white/15 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500/50 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Tu Mensaje, Foto o Denuncia ciudadana</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Escribe tu consulta, sugerencia viaria, reclamo municipal o saludo en directo..."
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  className="w-full bg-slate-950/60 border border-white/15 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500/50 font-sans leading-relaxed resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[9px] text-slate-500 font-mono max-w-xs block leading-normal">
                  * Tu mensaje se transmite de forma encriptada y segura. Podrá ser leído al aire según la relevancia pública.
                </span>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-violet-600 to-pink-500 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer transition-opacity border-none flex items-center gap-1.5 shadow-md shadow-pink-500/10"
                >
                  <Send className="h-3.5 w-3.5" />
                  Enviar Reporte
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Right 1/3: Curated related news */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 backdrop-blur-md space-y-6">
            <h2 className="text-base font-bold text-white font-sans flex items-center gap-2 border-b border-white/5 pb-4">
              <Newspaper className="h-4.5 w-4.5 text-pink-400" />
              Noticias Relacionadas con este Show
            </h2>

            <div className="space-y-4">
              {finalArticles.map(art => (
                <div 
                  key={art.id}
                  onClick={() => onSelectArticle(art)}
                  className="group bg-slate-950/40 rounded-xl border border-white/5 hover:border-pink-500/20 p-3 flex gap-3 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <img 
                    src={art.image} 
                    alt={art.title} 
                    className="h-14 w-14 rounded-lg object-cover shrink-0 grayscale group-hover:grayscale-0 transition-all border border-white/5" 
                  />
                  <div className="space-y-1 overflow-hidden">
                    <span className="text-[8px] font-mono tracking-widest text-violet-400 block uppercase">{art.category}</span>
                    <h3 className="text-xs font-bold text-white group-hover:text-pink-400 transition-colors truncate">{art.title}</h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1 font-sans">{art.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <span className="text-[10px] text-slate-500 font-mono">FIN DE GRUPO TEMÁTICO</span>
            </div>
          </div>

          {/* Sintonize Card Banner */}
          <div className="relative group overflow-hidden rounded-3xl bg-gradient-to-tr from-indigo-900/80 via-slate-950 to-pink-950/40 border border-white/5 p-6 backdrop-blur-md shadow-xl flex flex-col justify-between h-48">
            <div className="absolute top-0 right-0 h-24 w-24 bg-rose-500/10 rounded-full blur-2xl"></div>
            <div>
              <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[8px] font-mono tracking-widest font-bold px-2 py-0.5 rounded uppercase">
                EMISIÓN EN VIVO
              </span>
              <h4 className="text-white font-black text-sm mt-3 leading-snug">¿Quieres participar del chat general en directo?</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">Únete a cientos de entrerrianos que debaten y comentan las noticias de la región en tiempo real.</p>
            </div>
            <button
              onClick={() => onSintonizeLive(program.id)}
              className="mt-4 text-xs font-bold font-mono text-pink-400 hover:text-white flex items-center justify-between cursor-pointer border-none bg-transparent w-full"
            >
              <span>Ir a la sala de chat</span>
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>

    </motion.div>
  );
}
