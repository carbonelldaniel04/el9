import React from "react";
import { Quote } from "../types";
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

interface CurrencyWidgetProps {
  quotes: Quote[];
  onRefresh?: () => void;
}

export default function CurrencyWidget({ quotes, onRefresh }: CurrencyWidgetProps) {
  return (
    <div id="currency-bar" className="w-full bg-slate-950/80 backdrop-blur-md border-b border-white/10 text-xs py-2 px-4 shadow-sm z-30 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Market Label */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex h-2 w-2 rounded-full bg-violet-500 animate-pulse"></span>
          <span className="font-semibold tracking-wider text-slate-400 font-mono uppercase text-[10px]">Mercados Litoral</span>
        </div>

        {/* Scrolling list */}
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap py-1 flex-1 px-2 text-slate-100">
          {quotes.map((q) => (
            <div
              key={q.name}
              id={`quote-${q.name.toLowerCase().replace(" ", "-")}`}
              className="inline-flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-3 py-1 hover:bg-white/10 transition-colors cursor-pointer"
              title={`Variación: ${q.change}`}
            >
              <span className="text-slate-300 font-medium">{q.name}:</span>
              <span className="font-mono font-bold text-white text-xs">{q.value}</span>
              <span className={`inline-flex items-center text-[10px] font-semibold ${q.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {q.up ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                {q.changePercent}
              </span>
            </div>
          ))}
        </div>

        {/* Refresh callback */}
        {onRefresh && (
          <button
            id="btn-refresh-quotes"
            onClick={onRefresh}
            className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-full transition-all shrink-0 cursor-pointer"
            title="Actualizar cotizaciones"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
