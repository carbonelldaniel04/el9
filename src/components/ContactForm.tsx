import React, { useState } from "react";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  MessageCircle, 
  AlertCircle, 
  Briefcase, 
  FileText, 
  Building, 
  User, 
  Megaphone, 
  CheckCircle,
  HelpCircle
} from "lucide-react";

interface ContactFormProps {
  onSendMessage: (name: string, email: string, message: string, type?: string) => Promise<boolean>;
  contactSettings?: any;
}

export default function ContactForm({ 
  onSendMessage,
  contactSettings = {
    title: "Contacto Regional Paraná",
    subtitle: "Escríbenos tu sugerencia, denuncia o consulta comercial",
    description: "Conecta directo con nuestro equipo de corresponsales en toda la provincia o solicita tarifas de publicidad y patrocinio en Canal 9 Litoral.",
    addressTitle: "Planta Transmisora y Estudios Paraná",
    addressValue: "Calle 25 de Mayo 276, Paraná, Entre Ríos, Argentina",
    phoneTitle: "Central de Noticias y Cronistas",
    phoneValue: "+54 (343) 420-1900 / Correo: redaccion@nuevelitoral.com.ar",
    whatsappTitle: "WhatsApp de Denuncias Canal 9",
    whatsappValue: "+54 (343) 154-209000 (Mensajes las 24 horas)",
    mapTitle: "Canal 9 Litoral",
    mapSubtitle: "C25 de Mayo, Paraná",
    mapImage: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800"
  }
}: ContactFormProps) {
  // Toggle between "periodistico" and "comercial"
  const [activeSegment, setActiveSegment] = useState<"periodistico" | "comercial">("periodistico");

  // Journalistic Form States
  const [newsName, setNewsName] = useState("");
  const [newsEmail, setNewsEmail] = useState("");
  const [newsPhone, setNewsPhone] = useState("");
  const [newsCategory, setNewsCategory] = useState("Denuncia Ciudadana");
  const [newsMessage, setNewsMessage] = useState("");

  // Commercial Form States
  const [comName, setComName] = useState("");
  const [comEmail, setComEmail] = useState("");
  const [comPhone, setComPhone] = useState("");
  const [comCompany, setComCompany] = useState("");
  const [comInterest, setComInterest] = useState("Anuncio publicitario en Pantalla de TV Litoral");
  const [comMessage, setComMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleJournalisticSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsName.trim() || !newsMessage.trim()) {
      setFeedback({ type: "error", text: "Por favor, completa los campos requeridos (Nombre y Mensaje)." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    // Formulate a structured message for backend storage containing metadata
    const combinedMessage = `[Categoría: ${newsCategory}] WhatsApp/Teléfono: ${newsPhone || "No provisto"}\n\n${newsMessage}`;

    try {
      const success = await onSendMessage(newsName, newsEmail || "anonimo@nuevelitoral.com", combinedMessage, "periodistico");
      if (success) {
        setFeedback({ 
          type: "success", 
          text: "¡Tu reporte periodístico ha sido enviado a la sala de Redacción de Canal 9 Litoral con éxito! Estaremos investigando." 
        });
        setNewsName("");
        setNewsEmail("");
        setNewsPhone("");
        setNewsMessage("");
      } else {
        setFeedback({ type: "error", text: "Tuvimos un inconveniente al registrar la denuncia. Vuelve a intentar." });
      }
    } catch (err) {
      setFeedback({ type: "error", text: "Error de red. Verifica tu conexión a internet." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommercialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comName.trim() || !comEmail.trim() || !comMessage.trim()) {
      setFeedback({ type: "error", text: "Por favor, completa todos los campos requeridos (*)." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    // Formulate structured content for commercial inquiries
    const senderName = `${comName} (Empresa: ${comCompany || "Particular"})`;
    const combinedMessage = `[Interés: ${comInterest}] Tel de contacto: ${comPhone || "No provisto"}\n\nDetalles del proyecto/Pauta: ${comMessage}`;

    try {
      const success = await onSendMessage(senderName, comEmail, combinedMessage, "comercial");
      if (success) {
        setFeedback({ 
          type: "success", 
          text: "¡Tu solicitud comercial ha sido enviada al Departamento de Publicidad y Ventas de Canal 9 Litoral! Un asesor corporativo se contactará a la brevedad." 
        });
        setComName("");
        setComEmail("");
        setComPhone("");
        setComCompany("");
        setComMessage("");
      } else {
        setFeedback({ type: "error", text: "Hubo un error al registrar tu propuesta comercial. Vuelve a intentar." });
      }
    } catch (err) {
      setFeedback({ type: "error", text: "Error de red. Verifica tu conexión a internet." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="contact-panel-page" className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="border-b border-white/5 pb-5 flex flex-col md:flex-row justify-between items-start md:items-end gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-pink-400 font-mono font-bold block">Canal 9 Litoral • Deportes, Noticias, Entretenimiento y Pauta Comercial</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">Vías de Contacto con Canal 9</h2>
          <p className="text-xs text-slate-400 mt-1">Nuestra estructura está dividida para atender ágilmente tanto denuncias periodísticas de los vecinos de Entre Ríos, como solicitudes comerciales de pautas.</p>
        </div>
        <span className="text-[9px] bg-slate-900 border border-white/10 text-slate-400 px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase">
          PARANÁ - ENTRE RÍOS
        </span>
      </div>

      {/* Segment Selectors (Commercial/Journalistic Split) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Toggle 1: Periodistico */}
        <button
          type="button"
          onClick={() => {
            setActiveSegment("periodistico");
            setFeedback(null);
          }}
          className={`relative overflow-hidden rounded-3xl p-5 border text-left transition-all duration-300 cursor-pointer flex items-start gap-4 ${
            activeSegment === "periodistico"
              ? "bg-gradient-to-br from-pink-500/10 via-violet-500/5 to-transparent border-pink-500/60 shadow-lg shadow-pink-500/5 text-white"
              : "bg-slate-900/20 border-white/5 text-slate-400 hover:bg-slate-900/30 hover:border-white/10"
          }`}
        >
          {activeSegment === "periodistico" && (
            <div className="absolute top-0 left-0 w-1.5 h-full bg-pink-500" />
          )}
          <div className={`p-3.5 rounded-2xl shrink-0 flex items-center justify-center transition-all ${
            activeSegment === "periodistico" ? "bg-pink-500/20 text-pink-400" : "bg-white/5 text-slate-500"
          }`}>
            <FileText className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-black tracking-widest uppercase text-pink-400 block">Sala de Redacción</span>
            <h3 className="font-extrabold text-white text-base font-sans">1. Contacto Periodístico o Denuncias</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans mt-0.5">
              Envía noticias, sucesos viales, primicias, cronología de eventos o denuncias comunitarias de tu barrio.
            </p>
          </div>
        </button>

        {/* Toggle 2: Comercial */}
        <button
          type="button"
          onClick={() => {
            setActiveSegment("comercial");
            setFeedback(null);
          }}
          className={`relative overflow-hidden rounded-3xl p-5 border text-left transition-all duration-300 cursor-pointer flex items-start gap-4 ${
            activeSegment === "comercial"
              ? "bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent border-cyan-500/60 shadow-lg shadow-cyan-500/5 text-white"
              : "bg-slate-900/20 border-white/5 text-slate-400 hover:bg-slate-900/30 hover:border-white/10"
          }`}
        >
          {activeSegment === "comercial" && (
            <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-400" />
          )}
          <div className={`p-3.5 rounded-2xl shrink-0 flex items-center justify-center transition-all ${
            activeSegment === "comercial" ? "bg-cyan-500/20 text-cyan-400" : "bg-white/5 text-slate-500"
          }`}>
            <Briefcase className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-black tracking-widest uppercase text-cyan-400 block">Gerencia de Ventas</span>
            <h3 className="font-extrabold text-white text-base font-sans">2. Contacto Comercial o Publicitario</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans mt-0.5">
              Anuncia tus productos en la pantalla líder de la provincia o contrata banners dinámicos en nuestro portal digital.
            </p>
          </div>
        </button>

      </div>

      {/* Main Grid: Form Left, Side Panel Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* LEFT COLUMN: ACTIVE SECTION FORM */}
        <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full blur-3xl opacity-10 bg-white" />

          {/* Form Header */}
          <div className="mb-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className={`inline-flex h-2 w-2 rounded-full ${activeSegment === "periodistico" ? "bg-pink-500" : "bg-cyan-400"}`} />
              <h3 className="text-lg font-black text-white font-sans">
                {activeSegment === "periodistico" ? "Formulario de Redacción & Comunidad" : "Solicitud de Presupuesto Comercial"}
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {activeSegment === "periodistico" 
                ? "Este mensaje llega directamente al equipo periodístico del telediario de Paraná. Resguardamos totalmente el secreto de tus fuentes."
                : "Nuestro equipo de analistas de marketing diagramará una pauta publicitaria adaptada al presupuesto y alcance de tu negocio."
              }
            </p>
          </div>

          {/* Conditional Rendering of Forms */}
          {activeSegment === "periodistico" ? (
            
            /* JOURNALISTIC FORM */
            <form onSubmit={handleJournalisticSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold flex items-center gap-1">
                    <User className="h-3 w-3 text-pink-400" /> Nombre Completo ou Seudónimo *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Daniel Vecino"
                    value={newsName}
                    onChange={(e) => setNewsName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    placeholder="Ej: correo@gmail.com"
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                    WhatsApp o Tel de Contacto
                  </label>
                  <input
                    type="tel"
                    placeholder="Ej: +54 343 154-XXXXXX"
                    value={newsPhone}
                    onChange={(e) => setNewsPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500/50"
                  />
                  <span className="text-[9px] text-slate-500 font-mono mt-1 block">Para que el movilero te llame directamente.</span>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                    Categoría de la Sugerencia
                  </label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500/50"
                  >
                    <option value="Denuncia Ciudadana">Denuncia Ciudadana / Barrio</option>
                    <option value="Primicia Policial / Sucesos">Primicia Policial o Sucesos</option>
                    <option value="Reporte Vial / Tránsito">Reporte de Tránsito o Rutas</option>
                    <option value="Saludos o Sugerencias al Aire">Saludos / Eventos Sociales</option>
                    <option value="Servicio de Alerta Meteorológica">Avistamientos del clima / Alertas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                  Cuéntanos los hechos detalladamente *
                </label>
                <textarea
                  placeholder="Describe la noticia o denuncia lo que ocurre en tu barrio. Indica calles, horario y de ser posible si dispones de videos para pasarnos..."
                  rows={4}
                  value={newsMessage}
                  onChange={(e) => setNewsMessage(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500/50 resize-y"
                  required
                ></textarea>
              </div>

              {feedback && (
                <div
                  id="contact-feedback"
                  className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                    feedback.type === "success"
                      ? "bg-pink-500/10 border-pink-500/25 text-pink-300"
                      : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                  }`}
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>{feedback.text}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:opacity-95 disabled:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-pink-500/15 border-none"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Enviando Reporte..." : "Enviar Datos Periodísticos a Redacción"}
              </button>

            </form>
          ) : (
            
            /* COMMERCIAL FORM */
            <form onSubmit={handleCommercialSubmit} className="space-y-4 font-sans text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold flex items-center gap-1">
                    <User className="h-3 w-3 text-cyan-400" /> Representante Comercial *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Ing. Daniel Carbonell"
                    value={comName}
                    onChange={(e) => setComName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold flex items-center gap-1">
                    <Building className="h-3 w-3 text-cyan-400" /> Empresa o Razón Social
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Distribuidora del Litoral S.A."
                    value={comCompany}
                    onChange={(e) => setComCompany(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                    Email Corporativo de Contacto *
                  </label>
                  <input
                    type="email"
                    placeholder="Ej: comercial@empresa.com"
                    value={comEmail}
                    onChange={(e) => setComEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5">
                    Teléfono Corporativo / Móvil
                  </label>
                  <input
                    type="tel"
                    placeholder="Ej: +54 343 4XXXXXXX"
                    value={comPhone}
                    onChange={(e) => setComPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                  Soporte Publicitario de Interés
                </label>
                <select
                  value={comInterest}
                  onChange={(e) => setComInterest(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                >
                  <option value="Anuncio publicitario en Pantalla de TV Litoral">Espacios Comerciales en Vivo (Pantalla Canal 9)</option>
                  <option value="Banner o Pauta en Portal Web Digital">Banner dinámico en Portal Digital C9 Litoral</option>
                  <option value="Patrocinio en transmisiones Deportivas">Patrocinio de eventos o Programas Estelares</option>
                  <option value="Pauta integral Multi-plataforma">Pauta integral Multi-Plataforma (TV + Web + Redes)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">
                  Detalles de la Campaña / Comentarios de Cotización *
                </label>
                <textarea
                  placeholder="Especifica el mes de campaña, producto a publicitar, franja de repetición interesada o bien solicita el tarifario oficial al aire."
                  rows={4}
                  value={comMessage}
                  onChange={(e) => setComMessage(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/50 resize-y"
                  required
                ></textarea>
              </div>

              {feedback && (
                <div
                  id="contact-feedback"
                  className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                    feedback.type === "success"
                      ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-300"
                      : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                  }`}
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>{feedback.text}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:opacity-95 disabled:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/15 border-none"
              >
                <Megaphone className="h-4 w-4" />
                {isSubmitting ? "Enviando Solicitud..." : "Solicitar Cotización de Pauta Publicitaria"}
              </button>
            </form>
          )}

        </div>

        {/* RIGHT COLUMN: DIRECTORIES & MAP INFO */}
        <div className="space-y-6">
          
          {/* Section 1: Contact Details tailored based on Segment */}
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur shadow-2xl space-y-5">
            <h3 className="text-xs font-mono uppercase tracking-widest text-slate-400 font-black block border-b border-white/5 pb-2.5">
              {activeSegment === "periodistico" ? "☎ Directorio de Redacción Litoral" : "💼 Central de Ventas y Pauta"}
            </h3>

            {activeSegment === "periodistico" ? (
              /* Journalistic stats & contacts */
              <div className="space-y-4 text-xs font-sans">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/10 shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Estudios Litoral</h4>
                    <p className="text-slate-400 mt-0.5 leading-relaxed">{contactSettings.addressValue || "Calle 25 de Mayo 276, Paraná, Entre Ríos"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/10 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Mesa de Entradas & Corresponsalía</h4>
                    <p className="text-slate-200 mt-0.5 leading-none font-mono selection:bg-pink-500/30 selection:text-white">
                      redaccion@nuevelitoral.com.ar
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">Recepción internacional de noticias las 24 hs.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 shrink-0">
                    <MessageCircle className="h-4 w-4 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">WhatsApp de Reportes & Primicias (Canal 9)</h4>
                    <p className="text-emerald-400 mt-0.5 leading-none font-black font-mono">
                      +54 (343) 154-209000
                    </p>
                    <p className="text-[10px] text-slate-500 font-sans mt-1">
                      Agreganos, envíanos audios, fotos e información al instante desde cualquier punto del litoral.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 text-[11px] leading-relaxed text-slate-400 flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p>
                    <strong>Compromiso Canal 9:</strong> Protegemos de forma absoluta su anonimato y la confidencialidad de sus fuentes según regulaciones federales del periodismo.
                  </p>
                </div>
              </div>
            ) : (
              /* Commercial stats & contacts */
              <div className="space-y-4 text-xs font-sans">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Email del Dpto. de Ventas</h4>
                    <p className="text-cyan-300 mt-0.5 leading-none font-mono font-bold selection:bg-cyan-500/30 selection:text-white">
                      comercial@nuevelitoral.com.ar
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">Envíenos su proyecto para cotización inmediata por correo.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/10 shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Teléfono Administrativo de Pautas</h4>
                    <p className="text-slate-200 mt-0.5 leading-none font-mono font-bold">
                      +54 (343) 420-1900 (Interno 2)
                    </p>
                    <p className="text-[10px] text-slate-500 font-sans mt-1">Atención comercial de lunes a viernes: de 08:00 a 16:00 hs.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/10 shrink-0">
                    <Building className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Cobertura Satelital Canal 9 Litoral</h4>
                    <p className="text-slate-400 mt-0.5 leading-relaxed">
                      Llegamos a **toda la provincia de Entre Ríos**, provincia de **Santa Fe rural**, y áreas de cobertura de Corrientes por sistema de aire y cable coaxial analógico-digital de altísima definición.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 text-[11px] leading-relaxed text-slate-400 space-y-1.5">
                  <strong className="text-cyan-400 uppercase font-mono tracking-wider font-bold block text-xs">Kit de Media de Canal 9 Litoral:</strong>
                  <p>
                    ⭐ Más de <strong>1.5 millones de espectadores</strong> diarios en Entre Ríos.<br />
                    ⭐ En vivos de gran arraigo como "Mediodía de Noticias", "Noticiero de las 20", y eventos deportivos regionales.<br />
                    ⭐ Espacios publicitarios dinámicos adaptados a microemprendimientos y grandes empresas nacionales.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Interactive visual Map segment of Paraná (Embedded design mockup) */}
          <div id="parana-map-iframe" className="relative group overflow-hidden rounded-3xl border border-white/10 aspect-video bg-slate-950 shadow-2xl">
            <div className="absolute inset-0 bg-blue-950/10 hover:bg-transparent transition-all z-10 pointer-events-none" />
            
            <div className="absolute top-4 left-4 bg-slate-950/90 backdrop-blur-md rounded-xl p-3.5 z-20 border border-white/5 shadow-md">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`h-2 w-2 rounded-full ${activeSegment === "periodistico" ? "bg-pink-500 animate-ping" : "bg-cyan-400 animate-pulse"}`}></span>
                <span className="text-[10px] font-mono font-bold text-white tracking-widest uppercase">{contactSettings.mapTitle || "Canal 9 Litoral"}</span>
              </div>
              <p className="text-[9px] text-slate-400 leading-none font-mono">{contactSettings.mapSubtitle || "Calle 25 de Mayo, Paraná, ER"}</p>
            </div>

            {/* Simulated geographical outline for responsive design using satellite map placeholder */}
            {contactSettings.mapImage ? (
              <img
                src={contactSettings.mapImage}
                alt="Ubicación Canal 9"
                className="w-full h-full object-cover transform scale-100 group-hover:scale-[1.02] transition-transform duration-700 opacity-50"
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

    </div>
  );
}
