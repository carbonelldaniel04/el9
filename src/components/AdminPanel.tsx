import React, { useState, useEffect } from "react";
import { Article, LiveProgram, Quote, WeatherData, Inquiry, TeacherConductor } from "../types";
import { Lock, UserCheck, Plus, Trash2, Edit, Save, RefreshCw, BarChart2, MessageSquare, Newspaper, Wrench, Eye, Check, AlertCircle, Info, Calendar, Tv, Users, Palette, Megaphone, MapPin } from "lucide-react";

interface AdminPanelProps {
  articles: Article[];
  programs: LiveProgram[];
  conductors: TeacherConductor[];
  quotes: Quote[];
  weather: WeatherData;
  inquiries: Inquiry[];
  onAddArticle: (art: Partial<Article>) => Promise<boolean>;
  onEditArticle: (id: string, art: Partial<Article>) => Promise<boolean>;
  onDeleteArticle: (id: string) => Promise<boolean>;
  onUpdateQuotes: (updatedQuotes: Quote[]) => Promise<boolean>;
  onUpdateWeather: (updatedWeather: Partial<WeatherData>) => Promise<boolean>;
  onUpdateProgram: (id: string, updatedFields: Partial<LiveProgram>) => Promise<boolean>;
  onUpdateConductor: (id: string, updatedFields: Partial<TeacherConductor>) => Promise<boolean>;
  theme: "tradicional" | "argentina";
  onThemeChange: (theme: "tradicional" | "argentina") => void;
  ad?: any;
  onUpdateAd?: (updatedFields: Partial<any>) => Promise<boolean>;
  contactSettings?: any;
  onUpdateContactSettings?: (updatedFields: Partial<any>) => Promise<boolean>;
}

export default function AdminPanel({
  articles,
  programs,
  conductors,
  quotes,
  weather,
  inquiries,
  onAddArticle,
  onEditArticle,
  onDeleteArticle,
  onUpdateQuotes,
  onUpdateWeather,
  onUpdateProgram,
  onUpdateConductor,
  theme,
  onThemeChange,
  ad,
  onUpdateAd,
  contactSettings,
  onUpdateContactSettings
}: AdminPanelProps) {
  
  // Authentication & session state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminRole, setAdminRole] = useState<"admin" | "editor" | "journalist">("editor");
  const [authError, setAuthError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Editor forms state
  const [editorTab, setEditorTab] = useState<"news" | "programs" | "conductors" | "quotes" | "weather" | "inquiries" | "colors">("news");
  
  // News Editor logic
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSubtitle, setNewsSubtitle] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsCategory, setNewsCategory] = useState("Entre Ríos");
  const [newsImage, setNewsImage] = useState("");
  const [newsAuthor, setNewsAuthor] = useState("");
  const [newsReadTime, setNewsReadTime] = useState("3 min");
  const [newsSeoKeywords, setNewsSeoKeywords] = useState("");
  const [newsSeoDescription, setNewsSeoDescription] = useState("");
  const [newsIsHero, setNewsIsHero] = useState(false);
  const [newsIsFeatured, setNewsIsFeatured] = useState(false);
  const [publishScheduleDate, setPublishScheduleDate] = useState("");

  // Live Programs Editor logic
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [programTitle, setProgramTitle] = useState("");
  const [programHost, setProgramHost] = useState("");
  const [programTime, setProgramTime] = useState("");
  const [programDays, setProgramDays] = useState("");
  const [programImage, setProgramImage] = useState("");
  const [programDescription, setProgramDescription] = useState("");
  const [programCurrent, setProgramCurrent] = useState(false);
  const [programDestinationUrl, setProgramDestinationUrl] = useState("");

  // Conductors / Hosts Editor logic
  const [selectedConductorId, setSelectedConductorId] = useState<string | null>(null);
  const [conductorName, setConductorName] = useState("");
  const [conductorRole, setConductorRole] = useState("");
  const [conductorProgram, setConductorProgram] = useState("");
  const [conductorImage, setConductorImage] = useState("");
  const [conductorBio, setConductorBio] = useState("");

  const [editorSuccess, setEditorSuccess] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Quote forms state
  const [editingQuotes, setEditingQuotes] = useState<Quote[]>([]);
  
  // Weather forms state
  const [editingTemp, setEditingTemp] = useState(0);
  const [editingStatus, setEditingStatus] = useState("");
  const [editingWind, setEditingWind] = useState("");

  // Ad forms state
  const [editingAdTitle, setEditingAdTitle] = useState("");
  const [editingAdSubtitle, setEditingAdSubtitle] = useState("");
  const [editingAdButtonText, setEditingAdButtonText] = useState("");
  const [editingAdDestinationUrl, setEditingAdDestinationUrl] = useState("");

  // Contact forms state
  const [editingContactTitle, setEditingContactTitle] = useState("");
  const [editingContactSubtitle, setEditingContactSubtitle] = useState("");
  const [editingContactDescription, setEditingContactDescription] = useState("");
  const [editingContactAddressTitle, setEditingContactAddressTitle] = useState("");
  const [editingContactAddressValue, setEditingContactAddressValue] = useState("");
  const [editingContactPhoneTitle, setEditingContactPhoneTitle] = useState("");
  const [editingContactPhoneValue, setEditingContactPhoneValue] = useState("");
  const [editingContactWhatsappTitle, setEditingContactWhatsappTitle] = useState("");
  const [editingContactWhatsappValue, setEditingContactWhatsappValue] = useState("");
  const [editingContactMapTitle, setEditingContactMapTitle] = useState("");
  const [editingContactMapSubtitle, setEditingContactMapSubtitle] = useState("");
  const [editingContactMapImage, setEditingContactMapImage] = useState("");

  // Set initial editing states on load or quotes change
  useEffect(() => {
    if (quotes.length > 0) {
      setEditingQuotes([...quotes]);
    }
  }, [quotes]);

  useEffect(() => {
    if (weather) {
      setEditingTemp(weather.temp);
      setEditingStatus(weather.status);
      setEditingWind(weather.wind);
    }
  }, [weather]);

  useEffect(() => {
    if (ad) {
      setEditingAdTitle(ad.title || "");
      setEditingAdSubtitle(ad.subtitle || "");
      setEditingAdButtonText(ad.buttonText || "");
      setEditingAdDestinationUrl(ad.destinationUrl || "");
    }
  }, [ad]);

  useEffect(() => {
    if (contactSettings) {
      setEditingContactTitle(contactSettings.title || "");
      setEditingContactSubtitle(contactSettings.subtitle || "");
      setEditingContactDescription(contactSettings.description || "");
      setEditingContactAddressTitle(contactSettings.addressTitle || "");
      setEditingContactAddressValue(contactSettings.addressValue || "");
      setEditingContactPhoneTitle(contactSettings.phoneTitle || "");
      setEditingContactPhoneValue(contactSettings.phoneValue || "");
      setEditingContactWhatsappTitle(contactSettings.whatsappTitle || "");
      setEditingContactWhatsappValue(contactSettings.whatsappValue || "");
      setEditingContactMapTitle(contactSettings.mapTitle || "");
      setEditingContactMapSubtitle(contactSettings.mapSubtitle || "");
      setEditingContactMapImage(contactSettings.mapImage || "");
    }
  }, [contactSettings]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    // Simple role-based password matching to unlock full dashboard
    // Demands no real credentials safety but acts as interactive simulation
    if (password === "admin9") {
      setAdminRole("admin");
      setIsAuthenticated(true);
    } else if (password === "editor9") {
      setAdminRole("editor");
      setIsAuthenticated(true);
    } else if (password === "periodista9" || password === "") {
      setAdminRole("journalist");
      setIsAuthenticated(true);
    } else {
      setAuthError("Clave incorrecta. Pistas: Deja vacío para Cronista, u usa 'editor9' o 'admin9'");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword("");
    setAuthError("");
  };

  // Pre-load article into editor
  const handleEditSelect = (art: Article) => {
    setSelectedArticleId(art.id);
    setNewsTitle(art.title);
    setNewsSubtitle(art.subtitle);
    setNewsContent(art.content);
    setNewsCategory(art.category);
    setNewsImage(art.image);
    setNewsAuthor(art.author);
    setNewsReadTime(art.readTime);
    setNewsSeoKeywords(art.seoKeywords || "");
    setNewsSeoDescription(art.seoDescription || "");
    setNewsIsHero(art.isHero);
    setNewsIsFeatured(art.isFeatured);
    setPublishScheduleDate("");
    setEditorSuccess(null);
    setEditorError(null);
  };

  const handleClearEditor = () => {
    setSelectedArticleId(null);
    setNewsTitle("");
    setNewsSubtitle("");
    setNewsContent("");
    setNewsCategory("Entre Ríos");
    setNewsImage("https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=600");
    setNewsAuthor(username || "Corresponsal Redacción");
    setNewsReadTime("3 min");
    setNewsSeoKeywords("");
    setNewsSeoDescription("");
    setNewsIsHero(false);
    setNewsIsFeatured(false);
    setPublishScheduleDate("");
    setEditorSuccess(null);
    setEditorError(null);
  };

  // Pre-load live program into editor
  const handleProgramSelect = (prog: LiveProgram) => {
    setSelectedProgramId(prog.id);
    setProgramTitle(prog.title);
    setProgramHost(prog.host);
    setProgramTime(prog.time);
    setProgramDays(prog.days);
    setProgramImage(prog.image);
    setProgramDescription(prog.description);
    setProgramCurrent(prog.current);
    setProgramDestinationUrl(prog.destinationUrl || "");
    setEditorSuccess(null);
    setEditorError(null);
  };

  const handleClearProgramEditor = () => {
    setSelectedProgramId(null);
    setProgramTitle("");
    setProgramHost("");
    setProgramTime("");
    setProgramDays("Lunes a Viernes");
    setProgramImage("");
    setProgramDescription("");
    setProgramCurrent(false);
    setProgramDestinationUrl("");
    setEditorSuccess(null);
    setEditorError(null);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorSuccess(null);
    setEditorError(null);

    if (!programTitle.trim() || !programImage.trim()) {
      setEditorError("El título y la imagen del programa son campos obligatorios.");
      return;
    }

    const payload: Partial<LiveProgram> = {
      title: programTitle,
      host: programHost,
      time: programTime,
      days: programDays,
      image: programImage,
      description: programDescription,
      current: programCurrent,
      destinationUrl: programDestinationUrl
    };

    if (selectedProgramId) {
      try {
        const success = await onUpdateProgram(selectedProgramId, payload);
        if (success) {
          setEditorSuccess("¡Programa de televisión actualizado y guardado en Firebase con éxito!");
        } else {
          setEditorError("Error al actualizar el programa.");
        }
      } catch (err) {
        setEditorError("Error de conexión al guardar el programa.");
      }
    } else {
      setEditorError("Seleccione un programa de la grilla de la derecha para poder editarlo y guardarlo.");
    }
  };

  // Pre-load conductor/host details into editor
  const handleConductorSelect = (cond: TeacherConductor) => {
    setSelectedConductorId(cond.id);
    setConductorName(cond.name);
    setConductorRole(cond.role);
    setConductorProgram(cond.program);
    setConductorImage(cond.image);
    setConductorBio(cond.bio);
    setEditorSuccess(null);
    setEditorError(null);
  };

  const handleClearConductorEditor = () => {
    setSelectedConductorId(null);
    setConductorName("");
    setConductorRole("");
    setConductorProgram("");
    setConductorImage("");
    setConductorBio("");
    setEditorSuccess(null);
    setEditorError(null);
  };

  const handleSaveConductor = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorSuccess(null);
    setEditorError(null);

    if (!conductorName.trim() || !conductorImage.trim()) {
      setEditorError("El nombre y la foto del conductor son obligatorios.");
      return;
    }

    const payload: Partial<TeacherConductor> = {
      name: conductorName,
      role: conductorRole,
      program: conductorProgram,
      image: conductorImage,
      bio: conductorBio
    };

    if (selectedConductorId) {
      try {
        const success = await onUpdateConductor(selectedConductorId, payload);
        if (success) {
          setEditorSuccess("¡Datos y foto de conductor actualizados y sincronizados con éxito!");
        } else {
          setEditorError("No se pudieron guardar los cambios en la base de datos.");
        }
      } catch (err) {
        setEditorError("Error de comunicación con el servidor.");
      }
    } else {
      setEditorError("Seleccione un conductor de la grilla de la derecha para poder editarlo y guardarlo.");
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorSuccess(null);
    setEditorError(null);

    if (!newsTitle.trim() || !newsContent.trim()) {
      setEditorError("El título y contenido del artículo son campos mandatorios.");
      return;
    }

    const payload: Partial<Article> = {
      title: newsTitle,
      subtitle: newsSubtitle,
      content: newsContent,
      category: newsCategory,
      image: newsImage || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=600",
      author: newsAuthor || "Periodista de Turno",
      readTime: newsReadTime,
      seoKeywords: newsSeoKeywords,
      seoDescription: newsSeoDescription,
      isHero: newsIsHero,
      isFeatured: newsIsFeatured
    };

    if (publishScheduleDate) {
      // Simulate scheduling logic
      payload.date = new Date(publishScheduleDate).toISOString();
    }

    try {
      if (selectedArticleId) {
        // Edit existing
        const success = await onEditArticle(selectedArticleId, payload);
        if (success) {
          setEditorSuccess("¡Noticia actualizada y publicada con éxito en el portal!");
        } else {
          setEditorError("No se ha podido actualizar la noticia. Verifica los parámetros.");
        }
      } else {
        // Add new
        const success = await onAddArticle(payload);
        if (success) {
          setEditorSuccess("¡Felicidades! Noticia cargada con éxito en la base de datos.");
          handleClearEditor();
        } else {
          setEditorError("Error al subir el artículo al servidor.");
        }
      }
    } catch (err) {
      setEditorError("Fallo de conexión al guardar.");
    }
  };

  const handleDeleteClick = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("¿Seguro que deseas eliminar permanentemente este artículo del portal?")) return;
    
    setEditorSuccess(null);
    setEditorError(null);

    // Only Admin & Editor can remove news
    if (adminRole === "journalist") {
      setEditorError("Acceso denegado: Los periodistas no pueden suprimir noticias.");
      return;
    }

    try {
      const success = await onDeleteArticle(id);
      if (success) {
        setEditorSuccess("Artículo dado de baja satisfactoriamente de la grilla del diario.");
        if (selectedArticleId === id) {
          handleClearEditor();
        }
      } else {
        setEditorError("Incapaz de suprimir artículo.");
      }
    } catch (err) {
      setEditorError("Fallo general al conectar con el borrador.");
    }
  };

  // Save quotes logic
  const handleUpdateQuoteField = (idx: number, key: keyof Quote, val: any) => {
    const updated = [...editingQuotes];
    updated[idx] = { ...updated[idx], [key]: val } as Quote;
    setEditingQuotes(updated);
  };

  const handleSaveQuotes = async () => {
    setEditorSuccess(null);
    setEditorError(null);

    // Only Admin or Editor can change financial quotes
    if (adminRole === "journalist") {
      setEditorError("Rol insuficiente: Solo Editores y Directores pueden reescribir cotizaciones financieras.");
      return;
    }

    try {
      const success = await onUpdateQuotes(editingQuotes);
      if (success) {
        setEditorSuccess("¡Tasas financieras modificadas! El banner general se actualizó.");
      } else {
        setEditorError("Error al sincronizar cotizaciones.");
      }
    } catch (e) {
      setEditorError("Fallo general de red.");
    }
  };

  // Save climate logic
  const handleSaveWeather = async () => {
    setEditorSuccess(null);
    setEditorError(null);

    try {
      const success = await onUpdateWeather({
        temp: Number(editingTemp),
        status: editingStatus,
        wind: editingWind
      });
      if (success) {
        setEditorSuccess("¡Clima de Paraná re-configurado con éxito en los servidores!");
      } else {
        setEditorError("Error al registrar clima.");
      }
    } catch (e) {
      setEditorError("Error de comunicación.");
    }
  };

  // --- RENDERING AUTHORIZATION FORM ---
  if (!isAuthenticated) {
    return (
      <div id="admin-gate-login" className="max-w-md mx-auto px-6 py-16 text-center text-white">
        <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-8 backdrop-blur shadow-2xl relative">
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 p-3 bg-gradient-to-r from-violet-600 to-rose-600 rounded-full border border-white/20 shadow-md">
            <Lock className="h-6 w-6 text-white" />
          </div>

          <h3 className="text-xl font-bold font-sans mt-4">Redacción de Canal 9 Litoral</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Ingresa con tu rol sectorial asignado para redactar notas, editar climas, y coordinar publicidad.</p>

          <form onSubmit={handleLogin} className="space-y-4 mt-8 text-left">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                Nombre de Periodista / Usuario
              </label>
              <input
                id="admin-username-input"
                type="text"
                placeholder="Ej: Sonia F."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                Contraseña Administrativa
              </label>
              <input
                id="admin-password-input"
                type="password"
                placeholder="Presione Entrar o use 'editor9'"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[11px] rounded-xl flex items-start gap-1.5 leading-tight">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{authError}</p>
              </div>
            )}

            <button
              id="admin-login-submit"
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 via-violet-600 to-rose-600 hover:opacity-95 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-violet-500/20 border-none"
            >
              Iniciar Sesión de Trabajo
            </button>
          </form>

          <div className="mt-6 text-[10px] text-slate-500 bg-white/5 p-3 rounded-xl border border-white/5">
            💡 <strong>Pistas para prueba:</strong> Deja vacío para entrar de modo <strong>Periodista</strong>. Contraseña de Editor: <strong>editor9</strong>. Contraseña de Director: <strong>admin9</strong>.
          </div>
        </div>
      </div>
    );
  }

  // --- RENDERING COMPREHENSIVE DASHBOARD WORKSPACE ---
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
      
      {/* Session Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-mono font-bold block flex items-center gap-1.5">
            <UserCheck className="h-4 w-4" />
            Sesión Activa: {username || "Cronista del Litoral"} ({adminRole.toUpperCase()})
          </p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">Estudio de Redacción Central</h2>
        </div>

        <button
          id="admin-logout-btn"
          onClick={handleLogout}
          className="text-xs bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500 hover:text-white rounded-xl px-4 py-2 transition-all cursor-pointer"
        >
          Cerrar Sesión Escritorio
        </button>
      </div>

      {/* Editor Main Content Dashboard Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar Controls */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-4 space-y-1.5 backdrop-blur">
            <p className="text-[10px] uppercase text-slate-400 font-mono tracking-wider font-bold mb-3 pl-2">Módulos Canal 9</p>
            
            <button
              onClick={() => { setEditorTab("news"); handleClearEditor(); }}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "news" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Newspaper className="h-4 w-4" />
              Gestión de Noticias ({articles.length})
            </button>

            <button
              onClick={() => { setEditorTab("programs"); handleClearProgramEditor(); }}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "programs" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Tv className="h-4 w-4" />
              Grilla de Programas ({programs.length})
            </button>

            <button
              onClick={() => { setEditorTab("conductors"); handleClearConductorEditor(); }}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "conductors" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Users className="h-4 w-4" />
              Staff / Conductores ({conductors.length})
            </button>

            <button
              onClick={() => setEditorTab("quotes")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "quotes" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Wrench className="h-4 w-4" />
              Banner de Cotizaciones ({quotes.length})
            </button>

            <button
              onClick={() => setEditorTab("weather")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "weather" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              Indicador de Clima
            </button>

            <button
              onClick={() => setEditorTab("inquiries")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "inquiries" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Contactos Recibidos ({inquiries.length})
            </button>

            <button
              onClick={() => setEditorTab("colors")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "colors" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-355 hover:bg-white/5"
              }`}
            >
              <Palette className="h-4 w-4 text-sky-400" />
              Personalizar Colores 🎨
            </button>

            <button
              onClick={() => setEditorTab("ads")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "ads" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Megaphone className="h-4 w-4 text-pink-400" />
              Espacio Publicitario 📢
            </button>

            <button
              onClick={() => setEditorTab("contact_settings")}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                editorTab === "contact_settings" ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-500/15 border-none" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <MapPin className="h-4 w-4 text-emerald-400" />
              Sección Contacto 📞
            </button>
          </div>

          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 text-[11px] text-slate-400 font-mono leading-relaxed">
            <div className="flex items-center gap-1.5 text-violet-400 font-bold uppercase mb-2">
              <Info className="h-3.5 w-3.5" />
              Guía Sectorial
            </div>
            Los cambios realizados en cotizaciones de dólar o en el clima de Paraná se aplican <strong>al instante</strong> a todas las vistas generales e incluso alimentan el sistema de Inteligencia Artificial Gemini.
          </div>
        </div>

        {/* Dynamic Panel View Stage */}
        <div className="lg:col-span-3">
          
          {/* Feedbacks */}
          {editorSuccess && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-center gap-2 mb-6">
              <Check className="h-4 w-4" />
              <p>{editorSuccess}</p>
            </div>
          )}

          {editorError && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2 mb-6">
              <AlertCircle className="h-4 w-4 animate-shake" />
              <p>{editorError}</p>
            </div>
          )}

          {/* TAB 1: NEWS GESTION */}
          {editorTab === "news" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Form Side */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="font-bold text-white text-sm font-mono uppercase">
                    {selectedArticleId ? "Corregir Artículo" : "Escribir Nueva Nota"}
                  </h3>
                  {selectedArticleId && (
                    <button
                      onClick={handleClearEditor}
                      className="text-[10px] text-pink-400 hover:underline cursor-pointer"
                    >
                      Crear Nuevo
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveArticle} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Título de Noticia</label>
                    <input
                      type="text"
                      placeholder="Ej: Inversión en obras públicas..."
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Copete / Bajada</label>
                    <input
                      type="text"
                      placeholder="Resumen corto introductorio..."
                      value={newsSubtitle}
                      onChange={(e) => setNewsSubtitle(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Categoría</label>
                      <select
                        value={newsCategory}
                        onChange={(e) => setNewsCategory(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                      >
                        <option value="Entre Ríos">Entre Ríos</option>
                        <option value="Paraná">Paraná</option>
                        <option value="Deportes">Deportes</option>
                        <option value="Economía">Economía</option>
                        <option value="Cultura">Cultura</option>
                        <option value="Policiales">Policiales</option>
                        <option value="Turismo">Turismo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Autor Firma</label>
                      <input
                        type="text"
                        placeholder="Nombre periodista"
                        value={newsAuthor}
                        onChange={(e) => setNewsAuthor(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-slate-100 focus:outline-none font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold font-sans">Contenido Principal (Markdown)</label>
                    <textarea
                      placeholder="Redacta la crónica entera de la noticia litoraleña..."
                      rows={6}
                      value={newsContent}
                      onChange={(e) => setNewsContent(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-sans leading-relaxed"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-sans">Imagen de Portada (URL o Preset)</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={newsImage}
                      onChange={(e) => setNewsImage(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-mono"
                    />
                  </div>

                  {/* SEO fields */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="col-span-2">
                      <p className="text-[10px] uppercase font-mono font-bold text-pink-400 mb-1.5">Metadatos & Posicionamiento (SEO)</p>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1">Palabras Clave (SEO Keywords)</label>
                      <input
                        type="text"
                        placeholder="Separadas por coma"
                        value={newsSeoKeywords}
                        onChange={(e) => setNewsSeoKeywords(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2 text-white focus:outline-none focus:border-violet-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1">Descripción corta (SEO Desc)</label>
                      <input
                        type="text"
                        placeholder="Extracto de búsqueda"
                        value={newsSeoDescription}
                        onChange={(e) => setNewsSeoDescription(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2 text-white focus:outline-none focus:border-violet-500/50"
                      />
                    </div>
                    
                    <div className="col-span-2 grid grid-cols-2 gap-2 pt-2">
                       <label className="flex items-center gap-2 text-slate-300 font-sans font-medium text-[10px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newsIsHero}
                          onChange={(e) => setNewsIsHero(e.target.checked)}
                          className="rounded text-violet-500 focus:ring-0"
                        />
                        Noticia Portada Héroe
                      </label>
                      <label className="flex items-center gap-2 text-slate-300 font-sans font-medium text-[10px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newsIsFeatured}
                          onChange={(e) => setNewsIsFeatured(e.target.checked)}
                          className="rounded text-violet-500"
                        />
                        Artículo Destacado slider
                      </label>
                    </div>
                  </div>

                  {/* Publish Schedule Date Selector */}
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-pink-400" />
                      Planificar fecha de publicación (Opcional):
                    </label>
                    <input
                      type="datetime-local"
                      value={publishScheduleDate}
                      onChange={(e) => setPublishScheduleDate(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2 text-slate-200 mt-1"
                    />
                  </div>

                  <button
                    id="admin-save-article-submit"
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-violet-600 via-pink-600 to-red-600 border-none hover:opacity-95 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Save className="h-4 w-4" />
                    {selectedArticleId ? "Guardar cambios crónicos" : "Someter y Publicar"}
                  </button>
                </form>
              </div>

              {/* News list and drag-simulation selector */}
              <div className="space-y-4">
                <h3 className="font-bold text-white text-sm font-mono uppercase border-b border-white/5 pb-2">Noticias Activas Portal</h3>
                
                <div id="admin-articles-scroller" className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {articles.map((art) => (
                    <div
                      key={art.id}
                      id={`row-art-${art.id}`}
                      onClick={() => handleEditSelect(art)}
                      className={`p-3 bg-slate-900 border rounded-xl hover:bg-slate-900/80 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selectedArticleId === art.id ? 'border-violet-500' : 'border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={art.image} alt="" className="h-10 w-10 object-cover rounded-lg bg-slate-950 shrink-0" />
                        <div className="min-w-0">
                          <h4 className="text-[11px] font-bold text-white truncate max-w-[120px] md:max-w-[200px]">{art.title}</h4>
                          <span className="text-[9px] uppercase font-mono text-pink-400 font-bold block">{art.category}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          id={`admin-edit-art-${art.id}`}
                          onClick={(e) => { e.stopPropagation(); handleEditSelect(art); }}
                          className="p-1.5 bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          id={`admin-delete-art-${art.id}`}
                          onClick={(e) => handleDeleteClick(art.id, e)}
                          className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB: PROGRAMS EDITING */}
          {editorTab === "programs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Form Side */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="font-bold text-white text-sm font-mono uppercase">
                    {selectedProgramId ? "Editar Programa de Grilla" : "Seleccionar Programa para Modificar"}
                  </h3>
                  {selectedProgramId && (
                    <button
                      onClick={handleClearProgramEditor}
                      className="text-[10px] text-pink-400 hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Limpiar Selección
                    </button>
                  )}
                </div>

                {!selectedProgramId ? (
                  <div className="p-8 text-center text-slate-400 text-xs bg-slate-950/20 rounded-xl border border-dashed border-white/10">
                    <p className="mb-2">⚠️ Por favor, seleccione un programa de la grilla de la derecha para editar sus datos e imágenes.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSaveProgram} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Título del Programa</label>
                      <input
                        type="text"
                        placeholder="Ej: Buen Día Litoral"
                        value={programTitle}
                        onChange={(e) => setProgramTitle(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Conductor / Presentador</label>
                      <input
                        type="text"
                        placeholder="Ej: Sonia Fernández y equipo"
                        value={programHost}
                        onChange={(e) => setProgramHost(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Horario de Emisión</label>
                        <input
                          type="text"
                          placeholder="Ej: 12:00 - 14:00"
                          value={programTime}
                          onChange={(e) => setProgramTime(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Días de Sembra</label>
                        <input
                          type="text"
                          placeholder="Ej: Lunes a Viernes"
                          value={programDays}
                          onChange={(e) => setProgramDays(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-sans">Sinopsis / Descripción Corta</label>
                      <textarea
                        placeholder="Detalles sobre de qué trata el Magazine o Noticiero..."
                        rows={3}
                        value={programDescription}
                        onChange={(e) => setProgramDescription(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-sans leading-relaxed"
                      ></textarea>
                    </div>

                    {/* Image URL with live preview! */}
                    <div className="space-y-2 p-3 bg-white/5 rounded-xl border border-white/5">
                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Imagen de Grilla (URL)</label>
                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/..."
                          value={programImage}
                          onChange={(e) => setProgramImage(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-mono"
                        />
                      </div>
                      {programImage && (
                        <div className="flex items-center gap-3 mt-1 p-1 bg-slate-950/60 rounded-lg">
                          <img src={programImage} alt="Preview" className="h-16 w-24 object-cover rounded shadow" referrerPolicy="no-referrer" />
                          <div className="text-[10px] text-slate-400 font-mono">
                            <span className="text-emerald-400 block font-bold">✓ Vista Previa de la Pancarta</span>
                            Se reflejará en vivo en la grilla y el sintonizador
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Custom Destination URL */}
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Enlace de Destino (Sitio Externo o Ruta)</label>
                      <input
                        type="url"
                        placeholder="Ej: https://www.canal9litoral.tv/seccion/noticias"
                        value={programDestinationUrl}
                        onChange={(e) => setProgramDestinationUrl(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50 font-mono"
                      />
                      <p className="text-[9px] text-slate-400 mt-1">Al hacer clic en este programa en la grilla, se abrirá esta dirección en una pestaña nueva.</p>
                    </div>

                    <div className="pt-1.5">
                       <label className="flex items-center gap-2 text-slate-300 font-sans font-medium text-[10px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={programCurrent}
                          onChange={(e) => setProgramCurrent(e.target.checked)}
                          className="rounded text-violet-500 focus:ring-0"
                        />
                        ¿Transmitir EN VIVO / Al Aire Actualmente sobre el dial? (Señal Prioritaria)
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-violet-600 via-pink-600 to-red-600 border-none hover:opacity-95 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                    >
                      <Save className="h-4 w-4" />
                      Guardar Cambios del Programa
                    </button>
                  </form>
                )}
              </div>

              {/* Show Program List */}
              <div className="space-y-4">
                <h3 className="font-bold text-white text-sm font-mono uppercase border-b border-white/5 pb-2">Canales & Grilla</h3>
                
                <div id="admin-programs-scroller" className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {programs.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleProgramSelect(p)}
                      className={`p-3.5 bg-slate-900 border rounded-xl hover:bg-slate-900/80 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selectedProgramId === p.id ? 'border-violet-500 bg-slate-900/90' : 'border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={p.image} alt="" className="h-12 w-20 object-cover rounded-lg bg-slate-950 shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <h4 className="text-[12px] font-extrabold text-white truncate">{p.title}</h4>
                          <p className="text-[10px] text-slate-400 truncate">{p.host}</p>
                          <span className="text-[9px] uppercase font-mono text-emerald-400 font-bold block mt-0.5">{p.time} | {p.days}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {p.current && (
                          <span className="bg-red-500 text-white font-bold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider animate-pulse mr-1">
                            EN VIVO
                          </span>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleProgramSelect(p); }}
                          className="p-1.5 bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB: CONDUCTORS EDITING */}
          {editorTab === "conductors" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Form Side */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="font-bold text-white text-sm font-mono uppercase">
                    {selectedConductorId ? "Editar Conductor / Redactor" : "Seleccionar Integrante por Modificar"}
                  </h3>
                  {selectedConductorId && (
                    <button
                      onClick={handleClearConductorEditor}
                      className="text-[10px] text-pink-400 hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Limpiar Selección
                    </button>
                  )}
                </div>

                {!selectedConductorId ? (
                  <div className="p-8 text-center text-slate-400 text-xs bg-slate-950/20 rounded-xl border border-dashed border-white/10">
                    <p className="mb-2">⚠️ Seleccione un conductor o periodista de la lista lateral para editar su perfil e imagen.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSaveConductor} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Nombre Completo</label>
                      <input
                        type="text"
                        placeholder="Ej: Sonia Fernández"
                        value={conductorName}
                        onChange={(e) => setConductorName(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Rol / Especialización</label>
                        <input
                          type="text"
                          placeholder="Ej: Conductora Principal / Editor"
                          value={conductorRole}
                          onChange={(e) => setConductorRole(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-violet-500/50"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Programa a Cargo / Espacio</label>
                        <input
                          type="text"
                          placeholder="Ej: Mediodía de Noticias"
                          value={conductorProgram}
                          onChange={(e) => setConductorProgram(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-sans">Biografía / Perfil Profesional</label>
                      <textarea
                        placeholder="Breve biografía del cronista..."
                        rows={3}
                        value={conductorBio}
                        onChange={(e) => setConductorBio(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-sans leading-relaxed"
                      ></textarea>
                    </div>

                    {/* Image URL with live preview! */}
                    <div className="space-y-2 p-3 bg-white/5 rounded-xl border border-white/5">
                      <div>
                        <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Foto de Perfil (URL)</label>
                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/..."
                          value={conductorImage}
                          onChange={(e) => setConductorImage(e.target.value)}
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-mono"
                        />
                      </div>
                      {conductorImage && (
                        <div className="flex items-center gap-3 mt-1 p-1 bg-slate-950/60 rounded-lg">
                          <img src={conductorImage} alt="Preview" className="h-12 w-12 object-cover rounded-full shadow" referrerPolicy="no-referrer" />
                          <div className="text-[10px] text-slate-400 font-mono">
                            <span className="text-emerald-400 block font-bold">✓ Vista Previa de Foto</span>
                            Será visible en el Staff y Columnas correspondientes
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-violet-600 via-pink-600 to-red-600 border-none hover:opacity-95 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                    >
                      <Save className="h-4 w-4" />
                      Guardar Datos del Conductor
                    </button>
                  </form>
                )}
              </div>

              {/* Show Conductors List */}
              <div className="space-y-4">
                <h3 className="font-bold text-white text-sm font-mono uppercase border-b border-white/5 pb-2">Periodistas & Conductores</h3>
                
                <div id="admin-conductors-scroller" className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {conductors.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleConductorSelect(c)}
                      className={`p-3 bg-slate-900 border rounded-xl hover:bg-slate-900/80 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selectedConductorId === c.id ? 'border-violet-500 bg-slate-900/90' : 'border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img src={c.image} alt="" className="h-11 w-11 object-cover rounded-full bg-slate-950 shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <h4 className="text-[12px] font-extrabold text-white truncate">{c.name}</h4>
                          <p className="text-[10px] text-pink-400 font-bold uppercase font-mono">{c.role}</p>
                          <span className="text-[9px] text-slate-400 font-bold block truncate mt-0.5">{c.program}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleConductorSelect(c); }}
                          className="p-1.5 bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: QUOTES EDITING */}
          {editorTab === "quotes" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Ajustes del Banner de Cotizaciones Financieras</h3>
                <p className="text-xs text-slate-400 mt-1">Modifica los valores del Dólar Blue, MEP u Oficial. Estas se ven reflejadas inmediatamente en el cintillo superior de la navegación.</p>
              </div>

              <div id="editing-quotes-table" className="space-y-4 max-w-xl">
                {editingQuotes.map((q, idx) => (
                  <div key={q.name} className="grid grid-cols-12 gap-3 items-center bg-slate-950/60 p-3 rounded-xl border border-white/5">
                    <div className="col-span-3 text-xs font-bold text-white">{q.name}</div>
                    
                    <div className="col-span-4">
                      <input
                        type="text"
                        value={q.value}
                        onChange={(e) => handleUpdateQuoteField(idx, "value", e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-1.5 text-xs text-white"
                        placeholder="Ej: $ 1.250,00"
                      />
                    </div>

                    <div className="col-span-3">
                      <input
                        type="text"
                        value={q.changePercent}
                        onChange={(e) => handleUpdateQuoteField(idx, "changePercent", e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-1.5 text-xs text-slate-300"
                        placeholder="Ej: +1.2%"
                      />
                    </div>

                    <div className="col-span-2">
                      <select
                        value={q.up ? "up" : "down"}
                        onChange={(e) => handleUpdateQuoteField(idx, "up", e.target.value === "up")}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-1.5 text-[10px] text-slate-200"
                      >
                        <option value="up" className="text-emerald-400 bg-slate-950">Suba ↑</option>
                        <option value="down" className="text-rose-400 bg-slate-950">Baja ↓</option>
                      </select>
                    </div>
                  </div>
                ))}

                <button
                  id="admin-save-quotes-submit"
                  onClick={handleSaveQuotes}
                  className="w-full py-2.5 bg-gradient-to-r from-violet-600 via-pink-600 to-red-600 border-none hover:opacity-95 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  Sincronizar Panel de Cotizaciones
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: WEATHER EDITING */}
          {editorTab === "weather" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6 max-w-md">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Control de Datos Climáticos</h3>
                <p className="text-xs text-slate-400 mt-1">Configura la temperatura oficial y el estado del viento para alertar de temporales o sudestadas en directa.</p>
                <div className="mt-2.5 p-2 bg-pink-500/10 border border-pink-500/20 rounded-lg text-[10px] text-pink-300 font-mono leading-relaxed">
                  💡 NOTA: Los días del pronóstico extendido se calcularán y adaptarán críticamente en relación a la temperatura central configurada.
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Temperatura Oficial Paraná (°C)</label>
                  <input
                    id="admin-weather-temp"
                    type="number"
                    step="0.1"
                    value={editingTemp}
                    onChange={(e) => setEditingTemp(Number(e.target.value))}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 font-bold">Estado del Cielo</label>
                  <input
                    id="admin-weather-status"
                    type="text"
                    value={editingStatus}
                    onChange={(e) => setEditingStatus(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white"
                    placeholder="Ej: Parcialmente Nublado o Alerta Tormenta"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Racha de Viento</label>
                  <input
                    id="admin-weather-wind"
                    type="text"
                    value={editingWind}
                    onChange={(e) => setEditingWind(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-2.5 text-white"
                    placeholder="Ej: 14 km/h Sudoeste"
                  />
                </div>

                <button
                  id="admin-save-weather-submit"
                  onClick={handleSaveWeather}
                  className="w-full py-2.5 bg-gradient-to-r from-violet-600 via-pink-600 to-red-600 border-none hover:opacity-95 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  Actualizar Clima General
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: CONTACT INQUIRIES LISTS */}
          {editorTab === "inquiries" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Bandeja de Contactos y Corresponsales</h3>
                <p className="text-xs text-slate-400 mt-1">Mensajes directos de Whatsapp simulados, denuncias espontáneas de los vecinos, y correos de pautas comerciales.</p>
              </div>

              <div id="admin-inquiries-list" className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {inquiries.length === 0 ? (
                  <p className="text-slate-400 text-xs py-8 text-center">No registramos consultas o denuncias recientes.</p>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-4 bg-slate-950/40 border border-white/5 rounded-xl text-xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-1.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <strong className="text-white text-sm">{inq.name}</strong>
                            {inq.type === "comercial" ? (
                              <span className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider shrink-0">
                                Comercial
                              </span>
                            ) : (
                              <span className="text-[9px] bg-pink-500/10 text-pink-400 border border-pink-500/10 px-2.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider shrink-0">
                                Periodístico
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block font-mono font-bold">{inq.email}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {new Date(inq.timestamp).toLocaleString("es-AR")}
                        </span>
                      </div>
                      
                      <p className="text-slate-300 italic font-sans leading-relaxed text-justify">
                        &ldquo;{inq.message}&rdquo;
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: PAGE COLORS & CUSTOM TEMPLATE THEMES */}
          {editorTab === "colors" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Paleta de Colores y Estilo Visual</h3>
                <p className="text-xs text-slate-400 mt-1">Modifica el esquema cromático corporativo del portal. Elige entre el diseño tradicional de telediario o apoya a la selección de fútbol con el esquema festivo nacional.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                
                {/* Theme 1: Tradicional */}
                <div 
                  onClick={() => {
                    onThemeChange("tradicional");
                    setEditorSuccess("Configuración de estilo corporativo 'Tradicional' restablecido con éxito.");
                  }}
                  className={`group relative p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    theme === "tradicional" 
                      ? "bg-slate-950 border-pink-500/80 shadow-lg shadow-pink-500/10" 
                      : "bg-slate-955/40 border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-pink-400 uppercase tracking-widest">TRADICIONAL CANAL 9</span>
                      {theme === "tradicional" && (
                        <span className="bg-pink-500 text-white text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">Activo</span>
                      )}
                    </div>
                    
                    <h4 className="text-white font-extrabold text-sm font-sans">Cosmic Slate & Neo-Fucsia</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">El diseño nocturno de Canal 9 Litoral con contrastes profundos, grises de alta fidelidad, gradientes de vídeo y detalles fluorescentes en rosa y violeta.</p>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <span className="h-4 w-12 rounded bg-[#0F172A] border border-white/10" title="Fondo Primario"></span>
                    <span className="h-4 w-6 rounded bg-[#EC4899]" title="Fucsia Accent"></span>
                    <span className="h-4 w-6 rounded bg-[#8B5CF6]" title="Violeta Accent"></span>
                    <span className="h-4 w-6 rounded bg-[#020617]" title="Header"></span>
                  </div>
                </div>

                {/* Theme 2: Argentina */}
                <div 
                  onClick={() => {
                    onThemeChange("argentina");
                    setEditorSuccess("¡Esquema festivo de la Selección Argentina para el Mundial activado con éxito! Celeste, Blanco y Sol de Mayo pintan todo el portal.");
                  }}
                  className={`group relative p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    theme === "argentina" 
                      ? "bg-sky-955/70 border-sky-400 shadow-lg shadow-sky-405/20" 
                      : "bg-slate-955/40 border-white/10 hover:border-sky-500/25"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-sky-400 uppercase tracking-widest">SELECCIÓN ARGENTINA 🇦🇷</span>
                      {theme === "argentina" && (
                        <span className="bg-sky-500 text-white text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">Activo</span>
                      )}
                    </div>
                    
                    <h4 className="text-white font-extrabold text-sm font-sans flex items-center gap-1.5">
                      Celeste, Blanco y Sol de Oro ⭐⭐⭐
                    </h4>
                    <p className="text-xs text-slate-40s leading-relaxed">Viste la grilla comercial y las alertas con la bandera argentina. Fondo azul naval místico con luces celestes, tarjetas blancas radiantes y detalles del Sol de Mayo en oro vibrante.</p>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <span className="h-4 w-12 rounded bg-[#0B1528] border border-white/10" title="Azul Bandera"></span>
                    <span className="h-4 w-6 rounded bg-[#38BDF8]" title="Celeste Selección"></span>
                    <span className="h-4 w-6 rounded bg-white" title="Blanco Pureza"></span>
                    <span className="h-4 w-6 rounded bg-[#F59E0B]" title="Sol de Oro"></span>
                  </div>
                </div>

              </div>

              <div className="rounded-xl bg-white/5 border border-white/5 p-4 text-[11px] text-slate-400 font-sans leading-relaxed">
                👉 <strong>Impacto del cambio:</strong> Los colores cambian en tiempo real. Durante la copa, se recomienda vestir la señal del reproductor de video y los banners informativos con el celeste y blanco nacional para motivar la audiencia y acompañar las transmisiones deportivas.
              </div>
            </div>
          )}

          {/* TAB 6: CUSTOM ADVERTISEMENT SETTINGS */}
          {editorTab === "ads" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Gestión del Espacio Publicitario Lateral</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Modifica los anunciantes vigentes y su correspondiente llamado a la acción. Este espacio publicitario se muestra con alta visibilidad en el margen lateral derecho del lector de artículos individuales de noticias.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5">
                    Anunciante / Título de la Campaña (Ej: "TERMAS DE COLÓN")
                  </label>
                  <input
                    type="text"
                    value={editingAdTitle}
                    onChange={(e) => setEditingAdTitle(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    placeholder="Ingrese el título del anunciante"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5">
                    Eslogan o Descripción de la Propuesta
                  </label>
                  <textarea
                    rows={2}
                    value={editingAdSubtitle}
                    onChange={(e) => setEditingAdSubtitle(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                    placeholder="Naturaleza, relax y costa entrerriana todo el año..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5">
                      Texto del Botón Acción
                    </label>
                    <input
                      type="text"
                      value={editingAdButtonText}
                      onChange={(e) => setEditingAdButtonText(e.target.value)}
                      className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                      placeholder="Conocer Más"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5">
                      Llamado Enlace Destino (URL)
                    </label>
                    <input
                      type="text"
                      value={editingAdDestinationUrl}
                      onChange={(e) => setEditingAdDestinationUrl(e.target.value)}
                      className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
                      placeholder="https://colonturismo.tur.ar"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={async () => {
                      if (!editingAdTitle.trim()) {
                        setEditorError("El anunciante/título es requerido.");
                        return;
                      }
                      if (onUpdateAd) {
                        const success = await onUpdateAd({
                          title: editingAdTitle.trim(),
                          subtitle: editingAdSubtitle.trim(),
                          buttonText: editingAdButtonText.trim() || "Conocer Más",
                          destinationUrl: editingAdDestinationUrl.trim()
                        });
                        if (success) {
                          setEditorSuccess("¡Pauta publicitaria modificada y actualizada en tiempo real!");
                        } else {
                          setEditorError("Error al guardar la pauta en la base de datos.");
                        }
                      } else {
                        setEditorSuccess("¡Pauta publicitaria modificada localmente!");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl px-5 py-2.5 shadow-lg shadow-teal-500/15 cursor-pointer hover:from-emerald-400 hover:to-teal-400 transition-all border-none"
                  >
                    <Save className="h-4 w-4" />
                    Guardar Cambios de Publicidad
                  </button>
                </div>
              </div>

              {/* Preview Box */}
              <div className="mt-8 border border-white/5 bg-slate-950/50 rounded-2xl p-6">
                <span className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-wider block mb-3">Vista Previa de Anuncio en Noticias</span>
                <div className="max-w-xs mx-auto bg-white/5 border border-dashed border-white/15 rounded-2xl p-6 text-center text-xs text-slate-500 font-mono tracking-wider">
                  <p className="text-[10px] uppercase text-slate-600 font-bold mb-4">Espacio Publicitario Comercial</p>
                  <div className="h-44 rounded-xl bg-slate-900 flex flex-col items-center justify-center p-4">
                    <span className="text-xs text-slate-200 font-bold uppercase mb-1 tracking-wider">{editingAdTitle || "SIN CONFIGURACIÓN"}</span>
                    <span className="text-[10px] text-slate-400 font-sans leading-relaxed px-2 block">{editingAdSubtitle || "Sin descripción de campaña"}</span>
                    <span className="mt-4 px-4 py-1.5 bg-rose-500/20 text-rose-400 rounded-lg text-[10px] uppercase font-bold select-none">
                      {editingAdButtonText || "CONOCER MÁS"}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 7: CONTACT SECTION DETAILED CONFIGURATION */}
          {editorTab === "contact_settings" && (
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-white text-base font-sans">Gestión de la Sección de Contacto</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Modifica los textos principales, información de sucursales, números de redacción periodística y enlaces de mapas o imágenes en tiempo real.
                </p>
              </div>

              <div className="space-y-4">
                {/* Titles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                      Título Principal del Encabezado
                    </label>
                    <input
                      type="text"
                      value={editingContactTitle}
                      onChange={(e) => setEditingContactTitle(e.target.value)}
                      className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                      placeholder="Contacto Comercial & Periodístico"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                      Subtítulo del Formulario (Llamado a la acción)
                    </label>
                    <input
                      type="text"
                      value={editingContactSubtitle}
                      onChange={(e) => setEditingContactSubtitle(e.target.value)}
                      className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                      placeholder="Escríbenos tu sugerencia o denuncia"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                    Descripción / Bajada del Formulario
                  </label>
                  <textarea
                    rows={2}
                    value={editingContactDescription}
                    onChange={(e) => setEditingContactDescription(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                    placeholder="Conecta directo con nuestro equipo de corresponsales en toda la provincia o solicita tarifas de publicidad..."
                  />
                </div>

                {/* Directory Items */}
                <div className="border-t border-white/5 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-violet-400 font-mono mb-4">Directorio de Sucursales & Alertas</h4>
                  
                  {/* Address */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Etiqueta Dirección Física
                      </label>
                      <input
                        type="text"
                        value={editingContactAddressTitle}
                        onChange={(e) => setEditingContactAddressTitle(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="Planta Transmisora y Estudios Paraná"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Valor de la Dirección Física
                      </label>
                      <input
                        type="text"
                        value={editingContactAddressValue}
                        onChange={(e) => setEditingContactAddressValue(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="Calle 25 de Mayo 276, Paraná, Entre Ríos, Argentina"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Etiqueta Teléfono / Redacción
                      </label>
                      <input
                        type="text"
                        value={editingContactPhoneTitle}
                        onChange={(e) => setEditingContactPhoneTitle(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="Central de Noticias y Cronistas"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Valor del Correo y Teléfono
                      </label>
                      <input
                        type="text"
                        value={editingContactPhoneValue}
                        onChange={(e) => setEditingContactPhoneValue(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="+54 (343) 420-1900 / redaccion@nuevelitoral.com.ar"
                      />
                    </div>
                  </div>

                  {/* Whatsapp */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Etiqueta WhatsApp Alerta
                      </label>
                      <input
                        type="text"
                        value={editingContactWhatsappTitle}
                        onChange={(e) => setEditingContactWhatsappTitle(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="WhatsApp de Denuncias Canal 9"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Valor del Teléfono WhatsApp
                      </label>
                      <input
                        type="text"
                        value={editingContactWhatsappValue}
                        onChange={(e) => setEditingContactWhatsappValue(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-sans"
                        placeholder="+54 (343) 154-209000 (Mensajes las 24 horas)"
                      />
                    </div>
                  </div>
                </div>

                {/* Map settings */}
                <div className="border-t border-white/5 pt-4 font-mono">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-pink-400 font-mono mb-4">Ubicación de Satélite / Mapa</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Nombre de la Marca en Mapa
                      </label>
                      <input
                        type="text"
                        value={editingContactMapTitle}
                        onChange={(e) => setEditingContactMapTitle(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                        placeholder="Canal 9 Litoral"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                        Descripción Secundaria en Mapa
                      </label>
                      <input
                        type="text"
                        value={editingContactMapSubtitle}
                        onChange={(e) => setEditingContactMapSubtitle(e.target.value)}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                        placeholder="Paraná, Entre Ríos"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1.5 font-bold">
                      Enlace a la Imagen de Mapa Satelital (URL)
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
                      value={editingContactMapImage}
                      onChange={(e) => setEditingContactMapImage(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Ingrese una dirección HTTP/HTTPS válida de imagen o use placeholders sugeridos de comunidades cartográficas.
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={async () => {
                      if (!editingContactTitle.trim()) {
                        setEditorError("El encabezado de contacto es requerido.");
                        return;
                      }
                      if (onUpdateContactSettings) {
                        const success = await onUpdateContactSettings({
                          title: editingContactTitle.trim(),
                          subtitle: editingContactSubtitle.trim(),
                          description: editingContactDescription.trim(),
                          addressTitle: editingContactAddressTitle.trim(),
                          addressValue: editingContactAddressValue.trim(),
                          phoneTitle: editingContactPhoneTitle.trim(),
                          phoneValue: editingContactPhoneValue.trim(),
                          whatsappTitle: editingContactWhatsappTitle.trim(),
                          whatsappValue: editingContactWhatsappValue.trim(),
                          mapTitle: editingContactMapTitle.trim(),
                          mapSubtitle: editingContactMapSubtitle.trim(),
                          mapImage: editingContactMapImage.trim()
                        });
                        if (success) {
                          setEditorSuccess("¡Sección de Contacto e Imagen de Mapa actualizadas con éxito!");
                        } else {
                          setEditorError("Error al guardar la información de contacto.");
                        }
                      } else {
                        setEditorSuccess("¡Sección de Contacto modificada localmente!");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl px-5 py-2.5 shadow-lg shadow-teal-500/15 cursor-pointer hover:from-emerald-400 hover:to-teal-400 transition-all border-none"
                  >
                    <Save className="h-4 w-4" />
                    Guardar Cambios de Contacto
                  </button>
                </div>
              </div>

              {/* Preview Box */}
              <div className="mt-8 border border-white/5 bg-slate-950/50 rounded-2xl p-6 space-y-4">
                <span className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-wider block">Vista Previa Dinámica del Mapa</span>
                <div className="max-w-md mx-auto relative group overflow-hidden rounded-2xl border border-white/10 aspect-video bg-slate-950 shadow-xl">
                  <div className="absolute inset-0 bg-blue-950/10 z-10 pointer-events-none" />
                  
                  <div className="absolute top-4 left-4 bg-slate-950/90 backdrop-blur-md rounded-lg p-3 z-20 border border-white/5 shadow-md">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="h-2 w-2 rounded-full bg-pink-500"></span>
                      <span className="text-[10px] font-mono font-bold text-white tracking-widest uppercase">{editingContactMapTitle || "Canal 9 Litoral"}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-none">{editingContactMapSubtitle || "C25 de Mayo, Paraná"}</p>
                  </div>

                  {editingContactMapImage ? (
                    <img
                      src={editingContactMapImage}
                      alt="Mapa Ubicación"
                      className="w-full h-full object-cover opacity-60"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center text-xs text-slate-500 font-mono">
                      No hay imagen del mapa configurada
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
