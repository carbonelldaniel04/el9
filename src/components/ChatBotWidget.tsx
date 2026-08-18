import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatBotWidgetProps {
  onSendChatMessage: (message: string, history: Array<{ user: string; text: string }>) => Promise<string>;
}

export default function ChatBotWidget({ onSendChatMessage }: ChatBotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ id: string; user: string; text: string; isAI: boolean }>>([
    {
      id: "welcome",
      user: "Asistente del 9",
      text: "Hola 👋 ¿En qué podemos ayudarte hoy? Puedo informarte sobre la programación en directo, noticias destacadas de Entre Ríos o cotizaciones del Dólar.",
      isAI: true
    }
  ]);
  const [typedMsg, setTypedMsg] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const endOfChatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && endOfChatRef.current) {
      endOfChatRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMsg.trim() || isTyping) return;

    const userText = typedMsg.trim();
    setTypedMsg("");

    const newMsg = {
      id: `usr-${Date.now()}`,
      user: "Tú",
      text: userText,
      isAI: false
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);

    try {
      // Gather active history for Context mapping
      const historyPayload = messages.map((m) => ({
        user: m.isAI ? "Asistente" : "Usuario",
        text: m.text
      }));

      // Call Express proxy endpoint
      const responseText = await onSendChatMessage(userText, historyPayload);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          user: "Asistente del 9",
          text: responseText,
          isAI: true
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          user: "Asistente del 9",
          text: "Lo lamento, he tenido un inconveniente de comunicación. Por favor, vuelve a intentar más tarde.",
          isAI: true
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="floating-chatbot-widget" className="fixed bottom-6 right-6 z-50">
      
      {/* Floating Toggle Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            id="chatbot-toggle-open"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setIsOpen(true)}
            className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl transition-all cursor-pointer border border-white/20 select-none bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 hover:scale-105 active:scale-95 focus:outline-none"
            title="Asistente Virtual"
          >
            <MessageSquare className="h-6 w-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expanded Chat Dialog (Glassmorphism layout) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-dialog-window"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="relative w-[340px] md:w-[380px] h-[480px] rounded-2xl bg-slate-900/90 border border-white/10 shadow-2xl overflow-hidden backdrop-blur-md flex flex-col justify-between"
          >
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-3.5 flex items-center justify-between border-b border-white/5 shadow-md">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-white/15 rounded-lg border border-white/5">
                  <Sparkles className="h-4 w-4 text-emerald-300 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xs font-sans tracking-tight leading-none">Asistente Digital 9</h3>
                  <span className="text-[9px] text-blue-100 font-mono mt-1 block">Con tecnología AI Gemini</span>
                </div>
              </div>

              <button
                id="chatbot-toggle-close"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/10 p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[85%] ${
                    m.isAI ? "self-start items-start" : "ml-auto items-end"
                  }`}
                >
                  <span className="text-[9px] text-slate-500 font-mono mb-0.5 px-1">{m.user}</span>
                  
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs font-normal leading-relaxed text-justify ${
                      m.isAI
                        ? "bg-white/5 border border-white/5 text-slate-100 rounded-tl-none"
                        : "bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-tr-none shadow"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex flex-col self-start items-start max-w-[80%]">
                  <span className="text-[9px] text-slate-500 font-mono mb-0.5">Asistente del 9</span>
                  <div className="rounded-2xl rounded-tl-none px-4 py-3 bg-white/5 border border-white/5 text-xs text-slate-400 flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full bg-slate-500 animate-bounce duration-300" style={{ animationDelay: "0ms" }}></span>
                    <span className="inline-block h-2 w-2 rounded-full bg-slate-500 animate-bounce duration-300" style={{ animationDelay: "150ms" }}></span>
                    <span className="inline-block h-2 w-2 rounded-full bg-slate-500 animate-bounce duration-300" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </div>
              )}

              <div ref={endOfChatRef} />
            </div>

            {/* Input Action form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-slate-950/40 flex gap-2">
              <input
                id="chatbot-text-input"
                type="text"
                placeholder="Pregúntame sobre noticias, clima..."
                value={typedMsg}
                onChange={(e) => setTypedMsg(e.target.value)}
                maxLength={200}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50"
              />
              <button
                id="chatbot-send-btn"
                type="submit"
                disabled={!typedMsg.trim() || isTyping}
                className="p-2 bg-gradient-to-r from-violet-600 to-pink-500 hover:opacity-90 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shrink-0 border-none"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
