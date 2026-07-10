import React, { useState } from "react";
import { useLocation } from "wouter";
import { Mic, Folder, ChevronRight, Users, Music, DollarSign, Calendar } from "lucide-react";

export default function Dashboard(): React.JSX.Element {
  const [, navigate] = useLocation();
  const [activeSummary, setActiveSummary] = useState(0);

  // Data untuk Summary Carousel di bagian bawah
  const summaries = [
    {
      id: 1,
      category: "MY BAND",
      title: "4 Active Members",
      desc: "Manage members and their stage roles.",
      icon: <Users className="w-6 h-6 text-amber-400" />
    },
    {
      id: 2,
      category: "REHEARSAL",
      title: "5 Songs Unlocked",
      desc: "Coordinate and review setlist progress.",
      icon: <Music className="w-6 h-6 text-amber-400" />
    },
    {
      id: 3,
      category: "FINANCE",
      title: "Split Bill Done",
      desc: "Track active gigs budget and payouts.",
      icon: <DollarSign className="w-6 h-6 text-amber-400" />
    },
    {
      id: 4,
      category: "SCHEDULE",
      title: "3 Upcoming Gigs",
      desc: "Check available calendar events.",
      icon: <Calendar className="w-6 h-6 text-amber-400" />
    }
  ];

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const width = e.currentTarget.clientWidth;
    const index = Math.round(scrollLeft / (width * 0.85));
    setActiveSummary(Math.min(index, summaries.length - 1));
  };

  return (
    <div className="flex-1 bg-[#0d0d0f] text-white flex flex-col overflow-hidden select-none">

      {/* ── 1. HEADER AREA ────────────────────────────────────────────────── */}
      <div className="w-full px-5 pt-7 pb-3 flex items-center justify-between border-b border-white/[0.02]">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-gray-400 font-medium">Good Evening</span>
          <span className="text-sm text-white font-semibold flex items-center gap-1">
            <span>🤘</span> Agung
          </span>
        </div>
        <span className="text-[11px] font-medium text-gray-500 font-mono">
          Wednesday, 8 July 2026
        </span>
      </div>

      {/* ── CONTAINER SCROLL UTAMA ────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto overscroll-contain pt-4 pb-24 flex flex-col gap-4">

        {/* ── 2. CARD: TODAY GIGS ──────────────────────────────────────────────────── */}
        <div className="mx-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              TODAY
            </span>
            <span className="text-[9px] font-bold tracking-wider text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/20 px-2.5 py-0.5 rounded-md uppercase">
              CONFIRMED
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-bold text-xl text-white tracking-tight">
              The Grand Ballroom
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
              <span className="flex items-center gap-1">📅 10 Jul</span>
              <span className="flex items-center gap-1">🕒 21:08</span>
              <span className="flex items-center gap-1">📍 Santa Monica</span>
            </div>
          </div>

          <button className="w-full border-t border-white/5 pt-3 mt-1 flex items-center justify-between text-left group">
            <span className="text-xs font-semibold text-amber-400 group-active:text-amber-300">
              Open Gig Workspace
            </span>
            <ChevronRight className="w-4 h-4 text-amber-400 group-active:text-amber-300" />
          </button>
        </div>

        {/* ── 3. CARD: STAGE MODE ──────────────────────────────────────────────────── */}
        <div 
          onClick={() => navigate("/stage")}
          className="mx-5 rounded-2xl bg-gradient-to-r from-amber-500/[0.03] to-transparent border border-amber-500/[0.08] p-4 flex items-center gap-4 active:bg-white/[0.05] transition-all cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Mic className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-bold tracking-widest text-amber-500 uppercase block mb-0.5">
              PERFORMANCE
            </span>
            <h3 className="text-base font-bold text-white leading-tight mb-0.5">
              Stage Mode
            </h3>
            <p className="text-xs text-gray-400 truncate">
              Open your live performance workspace
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
        </div>

        {/* ── 4. CARD: BACKSTAGE MANAGEMENT ────────────────────────────────────────── */}
        <div 
          onClick={() => navigate("/backstage")}
          className="mx-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] p-4 flex items-center gap-4 active:bg-white/[0.05] transition-all cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 shrink-0">
            <Folder className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-bold tracking-widest text-gray-400 uppercase block mb-0.5">
              MANAGEMENT
            </span>
            <h3 className="text-base font-bold text-white leading-tight mb-0.5">
              Backstage
            </h3>
            <p className="text-xs text-gray-400 truncate">
              Manage band, venue and documents
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
        </div>

        {/* ── 5. SUMMARY CAROUSEL ──────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 mt-2">
          <div 
            onScroll={handleScroll}
            className="w-full flex items-center gap-5 overflow-x-auto no-scrollbar px-10 py-2 scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
          >
            {summaries.map((item) => (
              <div 
                key={item.id}
                className="w-[85%] shrink-0 snap-center flex flex-col items-center text-center p-2"
              >
                <div className="mb-2">
                  {item.icon}
                </div>
                <span className="text-[9px] font-bold tracking-[0.15em] text-amber-500 uppercase mb-1">
                  {item.category}
                </span>
                <h4 className="text-base font-bold text-white tracking-tight mb-1">
                  {item.title}
                </h4>
                <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Indicator Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-1">
            {summaries.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeSummary ? 'w-4 bg-amber-400' : 'w-1.5 bg-white/15'}`} 
              />
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
