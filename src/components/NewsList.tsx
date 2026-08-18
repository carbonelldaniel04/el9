import React, { useState, useEffect } from "react";
import { Article } from "../types";
import { Search, Filter, Calendar, Eye, Share2, Sparkles, BookOpen, Clock, ArrowLeft, ArrowRight, Bookmark } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NewsListProps {
  articles: Article[];
  onSelectArticle: (article: Article) => void;
  activeArticle: Article | null;
  onBackToGrid: () => void;
  onGetAIRecommendations: (activeSlug: string, category: string) => Promise<{ recommended: Article[]; explanation: string }>;
  externalCategory?: string;
  onExternalCategoryReset?: () => void;
  theme?: "tradicional" | "argentina";
  ad?: any;
}

export default function NewsList({ 
  articles, 
  onSelectArticle, 
  activeArticle, 
  onBackToGrid, 
  onGetAIRecommendations,
  externalCategory,
  onExternalCategoryReset,
  theme = "tradicional",
  ad = {
    title: "TERMAS DE COLÓN",
    subtitle: "Naturaleza, relax y costa entrerriana todo el año",
    buttonText: "Conocer Más",
    destinationUrl: "https://colonturismo.tur.ar"
  }
}: NewsListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [readingProgress, setReadingProgress] = useState(0);
  
  // AI recommendations state
  const [aiRecs, setAiRecs] = useState<Article[]>([]);
  const [aiExplanation, setAiExplanation] = useState("");
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);

  const categories = ["Todas", "Tendencias 🔥", "Lo más leído 📈", "Entre Ríos", "Paraná", "Deportes", "Economía", "Cultura", "Policiales", "Turismo"];

  // Handle external category overriding (e.g. from Home portal quick links)
  useEffect(() => {
    if (externalCategory) {
      setSelectedCategory(externalCategory);
      // Automatically reset in parent so it doesn't block future user clicks
      if (onExternalCategoryReset) {
        onExternalCategoryReset();
      }
    }
  }, [externalCategory, onExternalCategoryReset]);

  // Filter actions
  const getFilteredArticles = () => {
    let base = [...articles];

    // Sort by ranking index if trending or most read is checked
    if (selectedCategory === "Tendencias 🔥" || selectedCategory === "Lo más leído 📈") {
      base.sort((a, b) => b.views - a.views);
    }

    return base.filter((art) => {
      const matchesSearch =
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (art.seoKeywords && art.seoKeywords.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory =
        selectedCategory === "Todas" ||
        selectedCategory === "Tendencias 🔥" ||
        selectedCategory === "Lo más leído 📈" ||
        art.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  };

  const filteredArticles = getFilteredArticles();

  // Track scroll position for progress bar
  useEffect(() => {
    if (!activeArticle) return;

    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const scrolled = (window.scrollY / scrollHeight) * 100;
        setReadingProgress(Math.min(scrolled, 100));
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Reset progress
    setReadingProgress(0);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeArticle]);

  // Fetch AI recommended news when reader opens an article
  useEffect(() => {
    if (!activeArticle) {
      setAiRecs([]);
      setAiExplanation("");
      return;
    }

    const fetchRecs = async () => {
      setIsLoadingRecs(true);
      try {
        const res = await onGetAIRecommendations(activeArticle.id, activeArticle.category);
        setAiRecs(res.recommended.filter((r) => r.id !== activeArticle.id));
        setAiExplanation(res.explanation);
      } catch (err) {
        console.error("Failed to load Gemini recommendations:", err);
      } finally {
        setIsLoadingRecs(false);
      }
    };

    fetchRecs();
  }, [activeArticle, onGetAIRecommendations]);

  const handleShare = (art: Article) => {
    // Standard web share or alert fallback inside the iframe sandbox
    if (navigator.share) {
      navigator.share({
        title: art.title,
        text: art.subtitle,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert(`¡Enlace copiado para compartir: "${art.title}"!`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      
      {/* 1. ARTICLE DETAIL VIEW */}
      {activeArticle ? (
        <div id="selected-article-view" className="relative">
          
          {/* Sticky Reading Progress Bar (Requested Feature) */}
          <div className="fixed top-0 left-0 w-full h-1.5 bg-slate-905 z-50">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500 transition-all duration-75"
              style={{ width: `${readingProgress}%` }}
            ></div>
          </div>

          {/* Breadcrumbs Navigation */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-6 uppercase">
            <button onClick={onBackToGrid} className="hover:text-white transition-colors cursor-pointer">
              Inicio
            </button>
            <span>/</span>
            <button onClick={() => { setSelectedCategory(activeArticle.category); onBackToGrid(); }} className="hover:text-white transition-colors cursor-pointer">
              {activeArticle.category}
            </button>
            <span>/</span>
            <span className="text-slate-200 truncate max-w-xs">{activeArticle.title}</span>
          </div>

          {/* Header Action Button */}
          <div className="mb-6">
            <button
              id="back-to-news-grid"
              onClick={onBackToGrid}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-white/5 border border-white/5 hover:border-white/20 rounded-xl px-4 py-2 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-pink-400" />
              Volver al listado de noticias
            </button>
          </div>

          {/* Main Article Body Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* 2/3 Content Column */}
            <div className="lg:col-span-2">
              <span className="bg-gradient-to-r from-violet-600 to-pink-500 text-white text-[10px] font-mono tracking-widest uppercase font-bold px-3 py-1 rounded-full mb-3 inline-block shadow-sm">
                {activeArticle.category}
              </span>
              
              <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight font-sans">
                {activeArticle.title}
              </h1>
              
              <p className="mt-4 text-lg text-slate-300 font-normal leading-relaxed italic border-l-2 border-violet-500 pl-4 py-1">
                {activeArticle.subtitle}
              </p>

              {/* Author, Date and Reading info */}
              <div className="flex items-center justify-between gap-4 mt-6 py-4 border-y border-white/5 text-xs text-slate-400 font-mono">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-300">Por: {activeArticle.author}</span>
                  <span>•</span>
                  <span>{new Date(activeArticle.date).toLocaleString("es-AR", { dateStyle: "long" })}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {activeArticle.readTime}
                  </span>
                  <span>•</span>
                  <button
                    onClick={() => handleShare(activeArticle)}
                    className="flex items-center gap-1 text-pink-400 hover:text-pink-300 cursor-pointer"
                    title="Compartir en redes"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Compartir
                  </button>
                </div>
              </div>

              {/* Cover Image */}
              <div className="mt-6 rounded-2xl overflow-hidden border border-white/10 aspect-video bg-slate-900 shadow-xl">
                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Editorial Content */}
              <div className="mt-8 text-slate-200 text-base md:text-lg leading-relaxed font-sans space-y-6 whitespace-pre-line">
                {activeArticle.content}
              </div>

              {/* Live Video Embed if exists */}
              {activeArticle.videoUrl && (
                <div className="mt-8">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-slate-400 mb-3">Cobertura en video</h3>
                  <div className="aspect-video w-full rounded-2xl border border-white/10 overflow-hidden bg-black shadow-xl">
                    <iframe
                      src={activeArticle.videoUrl}
                      title="Video Cobertura"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              )}
            </div>

            {/* 1/3 AI Personalization Sidebar (Gemini powered) */}
            <div className="lg:col-span-1 space-y-6">
              
              <div id="ai-recommendations-panel" className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-2xl">
                
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 h-24 w-24 bg-pink-500/10 rounded-full blur-2xl"></div>
                
                <h3 className="text-xs font-mono uppercase tracking-widest text-pink-400 font-bold flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 animate-pulse text-indigo-405" />
                  Gemini Recomienda
                </h3>
                
                <p className="text-xs text-slate-400 mt-2 font-sans">
                  Sugerencias personalizadas analizadas en tiempo real de lo que está pasando en Entre Ríos.
                </p>

                {isLoadingRecs ? (
                  <div className="mt-8 py-10 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-3">
                    <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    Buscando lecturas de afinidad...
                  </div>
                ) : (
                  <>
                    {aiExplanation && (
                      <p className="mt-4 text-xs font-medium text-slate-200 bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 leading-relaxed font-mono">
                        💡 {aiExplanation}
                      </p>
                    )}

                    <div className="mt-6 space-y-4">
                      {aiRecs.slice(0, 3).map((rec) => (
                        <div
                          key={rec.id}
                          onClick={() => onSelectArticle(rec)}
                          className="group/rec cursor-pointer flex items-start gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0"
                        >
                          <img
                            src={rec.image}
                            alt={rec.title}
                            className="h-14 w-14 rounded-lg object-cover bg-slate-800 border border-white/5 group-hover/rec:border-pink-400 transition-all shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-[9px] uppercase font-mono tracking-wider text-rose-400 block font-bold mb-0.5">
                              {rec.category}
                            </span>
                            <h4 className="text-xs font-bold text-white group-hover/rec:text-pink-400 transition-colors line-clamp-2 leading-snug">
                              {rec.title}
                            </h4>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Static Ad space mockup (elegantly integrated) */}
              <div id="ad-space-sidebar" className="bg-white/5 border border-dashed border-white/15 rounded-2xl p-6 text-center text-xs text-slate-500 font-mono tracking-wider">
                <p className="text-[10px] uppercase text-slate-600 font-bold mb-4">Espacio Publicitario Comercial</p>
                <div className="h-44 rounded-xl bg-slate-900 flex flex-col items-center justify-center p-4">
                  <span className="text-xs text-slate-200 font-bold uppercase mb-1 tracking-wider">{ad.title}</span>
                  <span className="text-[10px] text-slate-400 font-sans leading-relaxed px-2 block">{ad.subtitle}</span>
                  <a 
                    href={ad.destinationUrl || "#"} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-4 px-4 py-1.5 bg-rose-500/15 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition-all text-[10px] uppercase font-bold cursor-pointer inline-block"
                  >
                    {ad.buttonText || "Conocer Más"}
                  </a>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        
        /* 2. MAIN NEWS GRID INICIO */
        <div id="news-grid-inicio">
          
          {/* Section banner and title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-4 mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-pink-400 font-mono font-bold block">Canal 9 Litoral Portal</p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">Últimas Noticias</h2>
            </div>

            {/* Filter and Search Layout tools */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Search text input */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  id="news-search-input"
                  type="text"
                  placeholder="Buscar noticias..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/55 w-full md:w-56"
                />
              </div>

            </div>
          </div>

          {/* Scrolling category filters bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap mb-6 pb-2 border-b border-white/5">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  id={`filter-btn-${cat.toLowerCase().replace(" ", "-").replace("📈", "").replace("🔥", "").trim()}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    isSelected
                      ? theme === "argentina"
                        ? "bg-gradient-to-r from-sky-400 via-white to-sky-400 text-slate-950 shadow-lg shadow-sky-400/25 border-none font-extrabold"
                        : "bg-gradient-to-r from-blue-600 via-violet-600 to-rose-600 text-white shadow-lg shadow-violet-500/20 border-none"
                      : theme === "argentina"
                        ? "bg-sky-950/20 text-sky-100 hover:bg-sky-900/30 border border-sky-400/10"
                        : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grid Layout Cards */}
          {filteredArticles.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              No hemos encontrado noticias coincidentes con los criterios de búsqueda o categoría.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((art) => (
                <div
                  key={art.id}
                  id={`article-card-${art.id}`}
                  onClick={() => onSelectArticle(art)}
                  className="group flex flex-col bg-slate-900/40 border border-white/5 hover:border-violet-500/20 hover:bg-slate-950/70 rounded-2xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1 shadow-md cursor-pointer justify-between"
                >
                  <div>
                    {/* Media representation of cards */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      
                      {/* Image tag with lazy load standard styling */}
                      <img
                        src={art.image}
                        alt={art.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                        loading="lazy"
                      />

                      {/* Tag category label */}
                      <span className="absolute top-3 left-3 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-[9px] font-mono tracking-wider font-bold px-2 py-0.5 rounded-full uppercase shadow">
                        {art.category}
                      </span>
                    </div>

                    {/* Metadata summary */}
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mb-2.5">
                        <Calendar className="h-3 w-3 text-slate-500" />
                        <span>{new Date(art.date).toLocaleDateString("es-AR")}</span>
                        <span>•</span>
                        <span>{art.readTime} de lectura</span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-50 font-sans tracking-tight leading-snug group-hover:text-pink-400 transition-colors">
                        {art.title}
                      </h3>

                      <p className="text-xs text-slate-400 font-normal leading-relaxed mt-2 line-clamp-3">
                        {art.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Foot section with actions */}
                  <div className="px-5 py-3.5 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span className="font-bold text-slate-300">Por: {art.author}</span>
                    <span className="inline-flex items-center gap-1 text-pink-400 group-hover:translate-x-1 transition-transform font-bold">
                      Leer más
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
