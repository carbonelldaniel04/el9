import React, { useState, useEffect } from "react";
import { Article } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Play, Calendar, Eye, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";

interface HeroSliderProps {
  articles: Article[];
  onSelectArticle: (article: Article) => void;
  onGoToLive: () => void;
}

export default function HeroSlider({ articles, onSelectArticle, onGoToLive }: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // We take the top featured / hero articles for the slider.
  const sliderItems = articles.filter(art => art.isFeatured || art.isHero).slice(0, 4);

  useEffect(() => {
    if (sliderItems.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sliderItems.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [sliderItems.length]);

  if (sliderItems.length === 0) return null;

  const currentItem = sliderItems[currentIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + sliderItems.length) % sliderItems.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % sliderItems.length);
  };

  return (
    <div id="hero-slider-carousel" className="relative w-full h-[520px] md:h-[600px] overflow-hidden bg-slate-950 border-b border-white/5">
      
      {/* Background Slides with AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentItem.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Black Vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-slate-950/50 z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-transparent to-transparent z-10" />
          
          <img
            src={currentItem.image}
            alt={currentItem.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-85"
          />
        </motion.div>
      </AnimatePresence>

      {/* Floating Badges & Content Container */}
      <div className="absolute inset-0 z-20 flex items-end">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-8 pb-12 md:pb-16 text-left">
          <div className="max-w-3xl">
            
            {/* Header Badge Row */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {currentItem.isHero && (
                <span className="inline-flex items-center gap-1.5 bg-rose-600 text-white font-mono uppercase tracking-wider font-bold text-[10px] px-2.5 py-1 rounded-full shadow-lg shadow-rose-900/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                  Lo Último
                </span>
              )}
              <span className="bg-gradient-to-r from-violet-600 to-pink-600 backdrop-blur-md text-white font-mono uppercase tracking-wider font-semibold text-[10px] px-2.5 py-1 rounded-full shadow-sm">
                {currentItem.category}
              </span>
              <span className="flex items-center gap-1 text-slate-300 text-xs font-medium">
                <Calendar className="h-3 w-3 text-slate-400" />
                {new Date(currentItem.date).toLocaleDateString("es-AR", { day: "numeric", month: "short" })}
              </span>
            </div>

            {/* Title with staggered text animation */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
              >
                <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight md:leading-tight font-sans drop-shadow-md">
                  {currentItem.title}
                </h1>
                
                <p className="mt-3 text-slate-300 text-base md:text-lg font-normal tracking-normal line-clamp-2 md:line-clamp-3 leading-relaxed drop-shadow">
                  {currentItem.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Click Action buttons with motion effects */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <motion.button
                id={`hero-btn-read-${currentItem.id}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectArticle(currentItem)}
                className="bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 hover:opacity-95 text-white font-semibold text-xs px-6 py-3.5 rounded-xl inline-flex items-center gap-2 shadow-lg shadow-violet-500/25 cursor-pointer transition-all"
              >
                Leer Noticia
                <ChevronRight className="h-4 w-4" />
              </motion.button>

              <motion.button
                id="hero-btn-live-stream"
                whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.15)" }}
                whileTap={{ scale: 0.98 }}
                onClick={onGoToLive}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-xs px-6 py-3.5 rounded-xl inline-flex items-center gap-2 backdrop-blur-sm cursor-pointer transition-all"
              >
                <Play className="h-4 w-4 text-red-500 fill-red-500" />
                Sintonizar En Vivo
              </motion.button>
            </div>

          </div>
        </div>
      </div>

      {/* Manual Slider Navigation Arrows */}
      {sliderItems.length > 1 && (
        <>
          <button
            id="hero-slider-prev"
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full border border-white/10 bg-slate-950/40 hover:bg-slate-950/70 text-white backdrop-blur-sm transition-all focus:outline-none cursor-pointer hidden md:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            id="hero-slider-next"
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full border border-white/10 bg-slate-950/40 hover:bg-slate-950/70 text-white backdrop-blur-sm transition-all focus:outline-none cursor-pointer hidden md:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Animated Timeline indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {sliderItems.map((item, idx) => (
          <button
            key={item.id}
            id={`hero-dot-${idx}`}
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex(idx);
            }}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === currentIndex ? "w-8 bg-pink-500" : "w-2 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>

    </div>
  );
}
