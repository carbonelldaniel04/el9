import React, { useState, useEffect, useCallback } from "react";
import { Article, LiveProgram, TeacherConductor, Quote, WeatherData, ChatMessage, Inquiry } from "./types";
import { mockArticles, mockPrograms, mockConductors, mockQuotes, mockWeatherData } from "./data/mockNews";

// Import custom sub-components
import CurrencyWidget from "./components/CurrencyWidget";
import WeatherWidget from "./components/WeatherWidget";
import HeroSlider from "./components/HeroSlider";
import LivePlayer from "./components/LivePlayer";
import NewsList from "./components/NewsList";
import ScheduleGrid from "./components/ScheduleGrid";
import ContactForm from "./components/ContactForm";
import AdminPanel from "./components/AdminPanel";
import ChatBotWidget from "./components/ChatBotWidget";
import ProgramDetailSite from "./components/ProgramDetailSite";

// Import Icons
import { Tv, Mail, Bell, Shield, Radio, Flame, Sparkles, Megaphone, CheckCircle2, ChevronRight, Github } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab ] = useState<"inicio" | "noticias" | "envivo" | "programacion" | "contacto" | "admin">("inicio");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<LiveProgram | null>(null);

  // Styling & Virtual Categories targeting
  const [theme, setTheme] = useState<"tradicional" | "argentina">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("canal9_theme");
      if (saved === "argentina" || saved === "tradicional") {
        return saved;
      }
    }
    return "tradicional";
  });
  const [newsCategoryFilter, setNewsCategoryFilter] = useState("");

  const handleThemeChange = (newTheme: "tradicional" | "argentina") => {
    setTheme(newTheme);
    localStorage.setItem("canal9_theme", newTheme);
  };

  // Core full-stack state variables
  const [articles, setArticles] = useState<Article[]>(mockArticles);
  const [programs, setPrograms] = useState<LiveProgram[]>(mockPrograms);
  const [conductors, setConductors] = useState<TeacherConductor[]>(mockConductors);
  const [quotes, setQuotes] = useState<Quote[]>(mockQuotes);
  const [weather, setWeather] = useState<WeatherData>(mockWeatherData);
  const [ad, setAd] = useState<any>({
    id: "ad-sidebar-1",
    title: "TERMAS DE COLÓN",
    subtitle: "Naturaleza, relax y costa entrerriana todo el año",
    buttonText: "Conocer Más",
    destinationUrl: "https://colonturismo.tur.ar"
  });
  const [contactSettings, setContactSettings] = useState<any>({
    title: "Contacto Comercial & Periodístico",
    subtitle: "Escríbenos tu sugerencia o denuncia",
    description: "Conecta directo con nuestro equipo de corresponsales en toda la provincia o solicita tarifas de publicidad.",
    addressTitle: "Planta Transmisora y Estudios Paraná",
    addressValue: "Calle 25 de Mayo 276, Paraná, Entre Ríos, Argentina",
    phoneTitle: "Central de Noticias y Cronistas",
    phoneValue: "+54 (343) 420-1900 / Correo: redaccion@nuevelitoral.com.ar",
    whatsappTitle: "WhatsApp de Denuncias Canal 9",
    whatsappValue: "+54 (343) 154-209000 (Mensajes las 24 horas)",
    mapTitle: "Canal 9 Litoral",
    mapSubtitle: "C25 de Mayo, Paraná",
    mapImage: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800"
  });
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  
  // Newsletter & Push state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // --- API INTEGRATION LOADERS ---

  const loadAllDataFromBackend = useCallback(async () => {
    try {
      // Load news
      const newsRes = await fetch("/api/news");
      if (newsRes.ok) {
        const newsData = await newsRes.json();
        if (Array.isArray(newsData) && newsData.length > 0) {
          setArticles(newsData);
        }
      }

      // Load programs
      const progRes = await fetch("/api/programs");
      if (progRes.ok) {
        const progData = await progRes.json();
        if (Array.isArray(progData)) setPrograms(progData);
      }

      // Load conductors
      const condRes = await fetch("/api/conductors");
      if (condRes.ok) {
        const condData = await condRes.json();
        if (Array.isArray(condData)) setConductors(condData);
      }

      // Load quotes
      const quotesRes = await fetch("/api/quotes");
      if (quotesRes.ok) {
        const quotesData = await quotesRes.json();
        if (Array.isArray(quotesData)) setQuotes(quotesData);
      }

      // Load weather
      const weatherRes = await fetch("/api/weather");
      if (weatherRes.ok) {
        const weatherData = await weatherRes.json();
        if (weatherData && weatherData.temp) setWeather(weatherData);
      }

      // Load advertisement
      const adRes = await fetch("/api/ad");
      if (adRes.ok) {
        const adData = await adRes.json();
        if (adData && adData.title) setAd(adData);
      }

      // Load contact settings
      const contactSettingsRes = await fetch("/api/contact-settings");
      if (contactSettingsRes.ok) {
        const contactSettingsData = await contactSettingsRes.json();
        if (contactSettingsData && contactSettingsData.title) setContactSettings(contactSettingsData);
      }

      // Load contact inquiries
      const inqRes = await fetch("/api/inquiries");
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        if (Array.isArray(inqData)) setInquiries(inqData);
      }

      // Load chat logs
      const chatRes = await fetch("/api/chat");
      if (chatRes.ok) {
        const chatData = await chatRes.json();
        if (Array.isArray(chatData)) setChatMessages(chatData);
      }
    } catch (err) {
      console.log("No full-stack backend running yet. Defaulting to local pre-populated Paraná data.");
    }
  }, []);

  useEffect(() => {
    loadAllDataFromBackend();
    
    // Poll fast-changing data like quotes and chat messages
    const interval = setInterval(() => {
      loadAllDataFromBackend();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadAllDataFromBackend]);

  useEffect(() => {
    if (activeTab !== "programacion") {
      setSelectedProgram(null);
    }
  }, [activeTab]);

  // --- CONTROLLERS ---

  // Write Article
  const handleAddArticle = async (newArt: Partial<Article>) => {
    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newArt),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    // Fallback in-memory
    const artObj: Article = {
      id: `art-${Date.now()}`,
      title: newArt.title || "Untitled",
      slug: (newArt.title || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      subtitle: newArt.subtitle || "",
      category: newArt.category || "Entre Ríos",
      image: newArt.image || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=600",
      content: newArt.content || "",
      date: new Date().toISOString(),
      views: 0,
      isFeatured: newArt.isFeatured || false,
      isHero: newArt.isHero || false,
      author: newArt.author || "Redactor",
      readTime: newArt.readTime || "3 min",
    };
    setArticles((prev) => [artObj, ...prev]);
    return true;
  };

  // Edit Article
  const handleEditArticle = async (id: string, updatedFields: Partial<Article>) => {
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    // Fallback in-memory
    setArticles((prev) =>
      prev.map((art) => (art.id === id ? { ...art, ...updatedFields } : art))
    );
    return true;
  };

  // Delete Article
  const handleDeleteArticle = async (id: string) => {
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    // Fallback in-memory
    setArticles((prev) => prev.filter((art) => art.id !== id));
    return true;
  };

  // Save quotes
  const handleUpdateQuotes = async (updatedQuotes: Quote[]) => {
    try {
      const res = await fetch("/api/quotes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedQuotes),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setQuotes(updatedQuotes);
    return true;
  };

  // Save weather
  const handleUpdateWeather = async (updatedFields: Partial<WeatherData>) => {
    try {
      const res = await fetch("/api/weather", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setWeather((prev) => ({ ...prev, ...updatedFields }));
    return true;
  };

  // Save advertisement
  const handleUpdateAd = async (updatedFields: Partial<any>) => {
    try {
      const res = await fetch("/api/ad", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        const adData = await res.json();
        setAd(adData);
        return true;
      }
    } catch (err) {
      console.error("Error saving ad updates:", err);
    }
    setAd((prev: any) => ({ ...prev, ...updatedFields }));
    return true;
  };

  // Save contact settings
  const handleUpdateContactSettings = async (updatedFields: Partial<any>) => {
    try {
      const res = await fetch("/api/contact-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        const csData = await res.json();
        setContactSettings(csData);
        return true;
      }
    } catch (err) {
      console.error("Error saving contact settings updates:", err);
    }
    setContactSettings((prev: any) => ({ ...prev, ...updatedFields }));
    return true;
  };

  const handleUpdateProgram = async (id: string, updatedFields: Partial<LiveProgram>) => {
    try {
      const res = await fetch(`/api/programs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setPrograms((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    );
    return true;
  };

  const handleUpdateConductor = async (id: string, updatedFields: Partial<TeacherConductor>) => {
    try {
      const res = await fetch(`/api/conductors/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    setConductors((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updatedFields } : c))
    );
    return true;
  };

  // Submit contact inquiry
  const handleSendContact = async (name: string, email: string, message: string, type: string = "periodistico") => {
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, type }),
      });
      if (res.ok) {
        await loadAllDataFromBackend();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    // Fallback
    const inqObj: Inquiry = {
      id: `inq-${Date.now()}`,
      name,
      email,
      message,
      timestamp: new Date().toISOString(),
      type,
    };
    setInquiries((prev) => [inqObj, ...prev]);
    return true;
  };

  // Submit streaming chat message
  const handleSendLiveChatMessage = async (compositeText: string) => {
    const splitIndex = compositeText.indexOf(":");
    const user = compositeText.substring(0, splitIndex).trim();
    const text = compositeText.substring(splitIndex + 1).trim();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, text }),
      });
      if (res.ok) {
        const result = await res.json();
        setChatMessages((prev) => [...prev, result]);
      }
    } catch (err) {
      // Fallback
      const msgObj: ChatMessage = {
        id: `msg-${Date.now()}`,
        user,
        text,
        timestamp: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, msgObj]);
    }
  };

  // Chatbot send proxy
  const handleSendChatMessage = async (msg: string, history: Array<{ user: string; text: string }>) => {
    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, messageHistory: history }),
      });
      if (res.ok) {
        const val = await res.json();
        return val.reply;
      }
    } catch (e) {
      console.error("Failed to query Gemini chatbot endpoint:", e);
    }
    return "Disculpa, ¿podrías reformular tu pregunta sobre Canal 9?";
  };

  // Article recommended list fetcher (feeds sidebar)
  const handleGetAIRecommendations = async (id: string, category: string) => {
    try {
      const res = await fetch("/api/gemini/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: [id], interest: category }),
      });
      if (res.ok) {
        const val = await res.json();
        return {
          recommended: val.recommended,
          explanation: val.explanation,
        };
      }
    } catch (e) {
      console.error("Failed to connect with recommend endpoint:", e);
    }
    // Fallback recommendation
    const suggestions = articles.filter((a) => a.id !== id).slice(0, 3);
    return {
      recommended: suggestions,
      explanation: "Lecturas sugeridas por la mesa de prensa de Canal 9.",
    };
  };

  // Helper selectors
  const handleSelectArticle = (art: Article) => {
    setSelectedArticle(art);
    setActiveTab("noticias");
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const handleSintonizeProgram = (programId: string) => {
    const selected = programs.find((p) => p.id === programId);
    if (selected && selected.destinationUrl) {
      window.open(selected.destinationUrl, "_blank", "noopener,noreferrer");
      setNotificationToast(`Abriendo sección externa de: ${selected.title}`);
      setTimeout(() => setNotificationToast(null), 4000);
      return;
    }

    setPrograms((prev) =>
      prev.map((p) => ({
        ...p,
        current: p.id === programId,
      }))
    );
    setActiveTab("envivo");
    window.scrollTo({ top: 120, behavior: "smooth" });
    
    if (selected) {
      setNotificationToast(`Sintonizando señal: ${selected.title}`);
      setTimeout(() => setNotificationToast(null), 4000);
    }
  };

  const handleBackToGrid = () => {
    setSelectedArticle(null);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  // Subscribe Newsletter
  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
      setTimeout(() => setNewsletterSubscribed(false), 6000);
    }
  };

  // Trigger Notifications simulation
  const handleToggleNotifications = () => {
    if (!notificationsEnabled) {
      setNotificationsEnabled(true);
      setNotificationToast("🔔 ¡Notificaciones activadas! Te avisaremos al instante sobre noticias de Paraná y alertas del Túnel Subfluvial.");
    } else {
      setNotificationsEnabled(false);
      setNotificationToast("🔕 Notificaciones desactivadas.");
    }
    setTimeout(() => setNotificationToast(null), 5000);
  };

  return (
    <div className={`min-h-screen font-sans antialiased overflow-hidden selection:bg-pink-505 selection:text-white pb-10 transition-all duration-500 ${
      theme === "argentina" 
        ? "bg-[#091526] bg-gradient-to-b from-[#0c2446] via-[#091526] to-[#0d2c52] text-slate-105" 
        : "bg-[#0F172A] text-slate-100"
    }`}>
      
      {/* 1. RUNNING TICKER INDEX */}
      <CurrencyWidget quotes={quotes} onRefresh={loadAllDataFromBackend} />

      {/* 2. MAIN HEADER & FIXED NAVBAR */}
      <header className={`sticky top-0 z-40 backdrop-blur-md select-none transition-all border-b ${
        theme === "argentina"
          ? "bg-[#081324]/90 border-sky-400/25 shadow-md shadow-sky-500/5"
          : "bg-slate-950/80 border-white/5"
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-18 flex items-center justify-between">
          
          {/* Logo with the prominent official '9' sign */}
          <div
            id="brand-header-logo"
            onClick={() => { setActiveTab("inicio"); setSelectedArticle(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Visual representation of Canal 9 badge */}
            <div className={`relative h-11 w-11 rounded-full p-0.5 shadow-lg flex items-center justify-center font-bold transition-all ${
              theme === "argentina"
                ? "bg-gradient-to-tr from-sky-400 via-white to-sky-400 shadow-sky-400/30 border border-yellow-405"
                : "bg-gradient-to-tr from-blue-600 via-violet-600 to-rose-500 shadow-pink-500/25"
            }`}>
              <span className={`text-2xl font-sans font-black select-none tracking-tighter drop-shadow-md ${
                theme === "argentina" ? "text-sky-950" : "text-white"
              }`}>9</span>
              <span className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 transition-all ${
                theme === "argentina" ? "bg-amber-400 border-sky-950 animate-bounce" : "bg-emerald-500 border-slate-950 animate-pulse"
              }`}></span>
            </div>

            <div>
              <h1 className="text-sm font-extrabold text-white tracking-widest font-sans uppercase leading-none transition-colors">
                CANAL <span className={theme === "argentina" ? "text-sky-400" : "text-pink-500"}>NUEVE</span>
              </h1>
              <span className="text-[9px] text-slate-400 font-mono block tracking-wider mt-0.5">LITORAL · Portal Digital</span>
            </div>
          </div>

          {/* Navigation Bar Desktop link sets */}
          <nav className="hidden md:flex items-center gap-1 font-sans text-xs font-semibold">
            <button
              id="nav-btn-inicio"
              onClick={() => { setActiveTab("inicio"); setSelectedArticle(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "inicio" ? "bg-white/10 text-white font-bold" : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              Inicio
            </button>
            
            <button
              id="nav-btn-noticias"
              onClick={() => { setActiveTab("noticias"); setSelectedArticle(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "noticias" ? "bg-white/10 text-white font-bold" : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              Noticias
            </button>

            <button
              id="nav-btn-envivo"
              onClick={() => { setActiveTab("envivo"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "envivo" 
                  ? "bg-white/10 text-white font-bold animate-pulse" 
                  : theme === "argentina"
                    ? "text-sky-400 font-bold hover:text-white hover:bg-[#38bdf8]/10"
                    : "text-pink-400 font-bold hover:text-white hover:bg-white/5"
              }`}
            >
              En Vivo 🔴
            </button>

            <button
              id="nav-btn-programacion"
              onClick={() => { setActiveTab("programacion"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "programacion" ? "bg-white/10 text-white font-bold" : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              Programación
            </button>

            <button
              id="nav-btn-contacto"
              onClick={() => { setActiveTab("contacto"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "contacto" ? "bg-white/10 text-white font-bold" : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              Contacto
            </button>
          </nav>

          {/* Side quick action toggles */}
          <div className="flex items-center gap-2">
            
            <button
              id="btn-alert-notifications"
              onClick={handleToggleNotifications}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                notificationsEnabled
                  ? theme === "argentina"
                    ? "bg-sky-600/20 border-sky-400 text-sky-400"
                    : "bg-pink-600/20 border-pink-500 text-pink-400"
                  : "bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10"
              }`}
              title="Activar alertas rápidas de noticias"
            >
              <Bell className="h-4.5 w-4.5" />
            </button>

            <button
              id="btn-nav-admin"
              onClick={() => { setActiveTab("admin"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`p-2 rounded-xl border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === "admin"
                  ? "bg-emerald-600/20 border-emerald-500 text-emerald-400"
                  : "bg-white/5 border-white/5 text-slate-300 hover:text-white"
              }`}
              title="Redacción de reporteros"
            >
              <Shield className="h-4.5 w-4.5" />
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider hidden lg:inline">Redacción</span>
            </button>

          </div>
        </div>
      </header>

      {/* Floating toast notification banner if triggered */}
      <AnimatePresence>
        {notificationToast && (
          <motion.div
            id="toast-notification-banner"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-12 right-12 md:left-auto md:right-8 z-50 max-w-sm bg-slate-900 border border-white/10 rounded-2xl p-4 shadow-2xl backdrop-blur-md flex items-start gap-3"
          >
            <div className="p-2 bg-pink-600/10 text-pink-400 rounded-xl">
              <Megaphone className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-slate-200 font-sans leading-relaxed">
                {notificationToast}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. MULTI-VIEW PAGES CAROUSEL FRAME */}
      <main className="w-full">
        
        {/* VIEW 1: INICIO (HOME PORTAL) */}
        {activeTab === "inicio" && (
          <div className="space-y-12 pb-16">
            
            {/* Full News Carousel Hero */}
            <HeroSlider
              articles={articles}
              onSelectArticle={handleSelectArticle}
              onGoToLive={() => setActiveTab("envivo")}
            />

            {/* Weather + Live alert quick indices bar */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Box 1: Weather in Paraná (Spans 2 columns on desktop) */}
              <WeatherWidget 
                weather={weather} 
                theme={theme}
                onClick={() => {
                  setNewsCategoryFilter("Paraná");
                  setActiveTab("noticias");
                  setSelectedArticle(null);
                  window.scrollTo({ top: 320, behavior: "smooth" });
                }}
              />

              {/* Box 2: Live Stream banner preview */}
              <div
                id="live-on-behalf-card"
                onClick={() => setActiveTab("envivo")}
                className={`relative group rounded-2xl p-5 backdrop-blur-md transition-all cursor-pointer overflow-hidden shadow-xl flex flex-col justify-between ${
                  theme === "argentina"
                    ? "bg-sky-950/20 border border-sky-400/20 hover:border-sky-400/50"
                    : "bg-slate-900/40 border border-white/10 hover:border-pink-500/30"
                }`}
              >
                <div className={`absolute top-0 right-0 h-24 w-24 rounded-full blur-2xl ${
                  theme === "argentina" ? "bg-sky-500/10" : "bg-rose-500/10"
                }`}></div>
                <div>
                  <span className={`inline-flex items-center gap-1 text-white text-[9px] font-mono tracking-widest font-bold px-2 py-0.5 rounded uppercase ${
                    theme === "argentina" ? "bg-sky-605" : "bg-rose-600"
                  }`}>
                    SEÑAL VIVO
                  </span>
                  <h4 className="text-white font-bold text-base mt-2 leading-snug">Sintoniza Canal 9 Litoral Online</h4>
                  <p className="text-xs text-slate-400 mt-1">Conducción en directo, resúmenes futbolísticos, móviles, y chat con televidentes.</p>
                </div>
                <div className={`mt-4 flex items-center justify-between text-xs font-semibold font-mono ${
                  theme === "argentina" ? "text-sky-305" : "text-pink-404"
                }`}>
                  <span>Sintonizar transmisión hd</span>
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>

              {/* Box 3: Trending news count metrics */}
              <div 
                id="btn-trending-metrics-box"
                onClick={() => {
                  setNewsCategoryFilter("Tendencias 🔥");
                  setActiveTab("noticias");
                  setSelectedArticle(null);
                  window.scrollTo({ top: 320, behavior: "smooth" });
                }}
                className={`relative group rounded-2xl p-5 backdrop-blur-md transition-all cursor-pointer overflow-hidden shadow-xl flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] duration-300 ${
                  theme === "argentina"
                    ? "bg-slate-950/20 border border-sky-400/20 hover:border-sky-400/50"
                    : "bg-slate-900/40 border border-white/10 hover:border-pink-500/30"
                }`}
                title="Ver tendencias y lo más leído del mes"
              >
                <div className={`absolute top-0 right-0 h-24 w-24 rounded-full blur-2xl ${
                  theme === "argentina" ? "bg-sky-500/10" : "bg-emerald-500/5"
                }`}></div>
                <div>
                  <span className={`inline-flex items-center gap-1.5 uppercase font-mono text-[9px] font-bold ${
                    theme === "argentina" ? "text-sky-305" : "text-pink-400"
                  }`}>
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                    Tendencias
                  </span>
                  <h4 className="text-white font-bold text-base mt-3">Lo más leído del mes</h4>
                  <p className="text-xs text-slate-400 mt-1">Obras públicas acueducto y récord termal Federación superan los picos de lectores.</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>98.1k Visitas Totales</span>
                </div>
              </div>

            </div>

            {/* Core News Feed List Grid */}
            <NewsList
              articles={articles}
              onSelectArticle={handleSelectArticle}
              activeArticle={selectedArticle}
              onBackToGrid={handleBackToGrid}
              onGetAIRecommendations={handleGetAIRecommendations}
              externalCategory={newsCategoryFilter}
              onExternalCategoryReset={() => setNewsCategoryFilter("")}
              theme={theme}
              ad={ad}
            />

            {/* Programming highlighting shortcut block */}
            <div id="grid-tv-highlight-shortcut" className="max-w-7xl mx-auto px-4 md:px-8 py-4">
              <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
                <div className="absolute top-0 right-0 h-44 w-44 bg-violet-605/10 rounded-full blur-3xl"></div>
                
                <div className="space-y-2 max-w-xl text-left">
                  <span className="text-[10px] font-mono tracking-widest text-pink-400 uppercase font-bold flex items-center gap-1">
                    <Tv className="h-4 w-4 text-pink-400" />
                    Grilla Interactiva
                  </span>
                  <h3 className="text-2xl font-bold text-white font-sans tracking-tight">¿Quieres revisar los horarios de Telediario Litoral?</h3>
                  <p className="text-xs text-slate-400">Consulta los cronogramas completos, entérate quiénes conducen cada emisión o repasa los segmentos gourmet.</p>
                </div>

                <button
                  id="btn-shortcut-lineup"
                  onClick={() => {
                    setActiveTab("programacion");
                    setSelectedArticle(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer transition-colors shrink-0 shadow-lg shadow-violet-500/15 border-none"
                >
                  Ver Grilla Completa
                </button>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: NOTICIAS FEED DIRECTORY */}
        {activeTab === "noticias" && (
          <div className="pb-16">
            <NewsList
              articles={articles}
              onSelectArticle={handleSelectArticle}
              activeArticle={selectedArticle}
              onBackToGrid={handleBackToGrid}
              onGetAIRecommendations={handleGetAIRecommendations}
              externalCategory={newsCategoryFilter}
              onExternalCategoryReset={() => setNewsCategoryFilter("")}
              theme={theme}
              ad={ad}
            />
          </div>
        )}

        {/* VIEW 3: EN VIVO TV STATION */}
        {activeTab === "envivo" && (
          <div className="pb-16">
            <LivePlayer
              programs={programs}
              chatMessages={chatMessages}
              onSendMessage={handleSendLiveChatMessage}
            />
          </div>
        )}

        {/* VIEW 4: PROGRAMACION LINEUPS */}
        {activeTab === "programacion" && (
          <div className="pb-16">
            {selectedProgram ? (
              <ProgramDetailSite
                program={selectedProgram}
                conductors={conductors}
                articles={articles}
                onBack={() => {
                  setSelectedProgram(null);
                  window.scrollTo({ top: 320, behavior: "smooth" });
                }}
                onSintonizeLive={(programId) => {
                  setSelectedProgram(null);
                  handleSintonizeProgram(programId);
                }}
                onSelectArticle={(art) => {
                  handleSelectArticle(art);
                }}
              />
            ) : (
              <ScheduleGrid 
                programs={programs} 
                conductors={conductors} 
                onSintonize={(programId) => {
                  const prog = programs.find((p) => p.id === programId);
                  if (prog) {
                    setSelectedProgram(prog);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }} 
              />
            )}
          </div>
        )}

        {/* VIEW 5: CONTACTS */}
        {activeTab === "contacto" && (
          <div className="pb-16">
            <ContactForm contactSettings={contactSettings} onSendMessage={handleSendContact} />
          </div>
        )}

        {/* VIEW 6: REPORTER CO-WORKING DESK (ADMIN PANEL) */}
        {activeTab === "admin" && (
          <div className="pb-16">
            <AdminPanel
              articles={articles}
              programs={programs}
              conductors={conductors}
              quotes={quotes}
              weather={weather}
              inquiries={inquiries}
              theme={theme}
              onThemeChange={handleThemeChange}
              ad={ad}
              onUpdateAd={handleUpdateAd}
              contactSettings={contactSettings}
              onUpdateContactSettings={handleUpdateContactSettings}
              onAddArticle={handleAddAddArt => handleAddArticle(handleAddAddArt)}
              onEditArticle={(id, f) => handleEditArticle(id, f)}
              onDeleteArticle={(id) => handleDeleteArticle(id)}
              onUpdateQuotes={(q) => handleUpdateQuotes(q)}
              onUpdateWeather={(w) => handleUpdateWeather(w)}
              onUpdateProgram={handleUpdateProgram}
              onUpdateConductor={handleUpdateConductor}
            />
          </div>
        )}

      </main>

      {/* 4. NEWSLETTER GLASSMORPHISM BAR CONTAINER */}
      {activeTab === "inicio" && (
        <section id="footer-newsletter-banner" className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 h-28 w-28 bg-emerald-500/10 rounded-full blur-2xl"></div>
            
            <div className="space-y-1 max-w-md text-left">
              <h3 className="text-xl font-bold text-white font-sans tracking-tight">Manténte al tanto de Entre Ríos</h3>
              <p className="text-xs text-slate-400">Suscríbete a nuestro boletín matutino. Recibe reportes viales, sucesos locales y el clima de Paraná directo en tu mail.</p>
            </div>

            <form onSubmit={handleSubscribeNewsletter} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
              {newsletterSubscribed ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-5 py-3 rounded-xl">
                  <CheckCircle2 className="h-4 shadow w-4" />
                  <span>¡Te has registrado con éxito! Gracias por acompañar a Canal 9.</span>
                </div>
              ) : (
                <>
                  <input
                    id="newsletter-email-input"
                    type="email"
                    placeholder="Tu correo electrónico"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 w-full sm:w-64"
                  />
                  <button
                    id="btn-submit-newsletter"
                    type="submit"
                    className="bg-gradient-to-r from-violet-600 to-pink-500 hover:opacity-90 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer transition-all shrink-0 border-none"
                  >
                    Registrarme
                  </button>
                </>
              )}
            </form>
          </div>
        </section>
      )}

      {/* 5. FLOATING AI CHATBOT BUBBLE */}
      <ChatBotWidget onSendChatMessage={handleSendChatMessage} />

      {/* 6. MODEST CRAFT-DRIVEN FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 md:px-8 mt-16 pt-8 border-t border-white/5 text-xs text-slate-500 font-sans">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-white font-extrabold text-sm">
              9
            </div>
            <div>
              <p className="text-slate-300 font-bold font-sans">Canal 9 Litoral</p>
              <p className="text-[10px] text-slate-500 mt-0.5">© 2026 Televisión Digital del Litoral S.A. Paraná, Entre Ríos.</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 font-mono text-[10px] tracking-wider uppercase">
            <button onClick={() => { setActiveTab("inicio"); setSelectedArticle(null); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-pink-400 transition-colors cursor-pointer">Inicio</button>
            <span>·</span>
            <button onClick={() => { setActiveTab("noticias"); setSelectedArticle(null); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-pink-400 transition-colors cursor-pointer">Noticias</button>
            <span>·</span>
            <button onClick={() => { setActiveTab("envivo"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-pink-400 transition-colors cursor-pointer">Señal En Vivo</button>
            <span>·</span>
            <button onClick={() => { setActiveTab("programacion"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-pink-400 transition-colors cursor-pointer">Televisión</button>
            <span>·</span>
            <button onClick={() => { setActiveTab("admin"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-emerald-400 transition-colors cursor-pointer font-bold border-b border-dashed border-emerald-500/35 pb-0.5">Escritorio</button>
          </div>

        </div>
      </footer>

    </div>
  );
}
