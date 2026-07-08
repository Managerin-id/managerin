import { useRef, useState, useMemo } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import {
  CalendarIcon, Clock, MapPin, Mic2, FolderOpen,
  ChevronRight, Users, MessageSquare, ClipboardList,
  Wallet, BookOpen,
} from "lucide-react";
import { useGetDashboard, getGetDashboardQueryKey, useGetBands, getGetBandsQueryKey } from "@workspace/api-client-react";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning 🌅";
  if (h < 17) return "Good Afternoon ☀️";
  return "Good Evening 🤘";
}

const SLIDES = [
  {
    Icon: Users,
    category: "MY BAND",
    stat: "4 Active Members",
    description: "Manage members and their stage roles.",
    href: "/backstage/1",
  },
  {
    Icon: MessageSquare,
    category: "DISCUSSION",
    stat: "5 Unread Messages",
    description: "Coordinate everything before the show.",
    href: "/activity",
  },
  {
    Icon: ClipboardList,
    category: "CHECKLIST",
    stat: "4 of 6 Completed",
    description: "Prepare everything before stage.",
    href: "/activity",
  },
  {
    Icon: Wallet,
    category: "INCOME",
    stat: "Rp2.500.000",
    description: "Performance income this month.",
    href: "/activity",
  },
  {
    Icon: BookOpen,
    category: "LIBRARY",
    stat: "148 Songs Available",
    description: "Manage all songs used by your band.",
    href: "/songs",
  },
];

export default function Dashboard() {
  const { data: dashboard } = useGetDashboard({
    query: { queryKey: getGetDashboardQueryKey() },
  });
  const { data: bands } = useGetBands({
    query: { queryKey: getGetBandsQueryKey() },
  });

  const greeting = useMemo(() => getGreeting(), []);
  const dateLabel = useMemo(() => format(new Date(), "EEEE, d MMMM yyyy"), []);
  const nextGig = dashboard?.nextGig ?? null;
  const firstBandId = bands?.[0]?.id ?? 1;

  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const itemW = el.scrollWidth / SLIDES.length;
    const idx = Math.round(el.scrollLeft / itemW);
    setActiveSlide(Math.max(0, Math.min(idx, SLIDES.length - 1)));
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] overflow-hidden px-4 pt-5 pb-3 gap-3">

      {/* ── HEADER ─────────────────────────────────────────── */}
      <header className="flex-none">
        <p className="text-xs font-medium text-muted-foreground">{greeting}</p>
        <h1 className="text-[2rem] font-display font-bold text-foreground leading-tight tracking-tight">Agung</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{dateLabel}</p>
      </header>

      {/* ── CARD 1: TODAY'S GIG ─────────────────────────────── */}
      <div className="flex-none bg-card border border-border/60 rounded-2xl px-4 pt-3 pb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold tracking-[0.15em] text-muted-foreground/70">TODAY</span>
          <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
            CONFIRMED
          </span>
        </div>
        <h2 className="text-xl font-display font-bold text-foreground leading-snug mb-2.5">
          {nextGig?.venue ?? "Arcilla Coffee"}
        </h2>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-primary" />
            {nextGig ? format(new Date(nextGig.startAt), "d MMM") : "—"}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            {nextGig ? format(new Date(nextGig.startAt), "HH:mm") : "19:30"}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            {nextGig?.city?.split(",")[0] ?? "Soreang"}
          </span>
        </div>
        <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between">
          <Link href="/gigs">
            <span className="text-xs font-semibold text-primary cursor-pointer">Open Gig Workspace</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-primary" />
        </div>
      </div>

      {/* ── CARD 2: STAGE MODE ──────────────────────────────── */}
      <Link href="/gigs">
        <div className="flex-none bg-[#241a09] border border-amber-900/40 rounded-2xl px-4 py-3 flex items-center gap-3.5 cursor-pointer active:opacity-80 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-amber-950/80 border border-amber-800/40 flex items-center justify-center shrink-0">
            <Mic2 className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-[0.15em] text-amber-700/90 mb-0.5">PERFORMANCE</p>
            <p className="text-sm font-display font-bold text-foreground">Stage Mode</p>
            <p className="text-xs text-muted-foreground">Open your live performance workspace</p>
          </div>
          <ChevronRight className="w-4 h-4 text-amber-700/60 shrink-0" />
        </div>
      </Link>

      {/* ── CARD 3: BACKSTAGE ───────────────────────────────── */}
      <Link href={`/backstage/${firstBandId}`}>
        <div className="flex-none bg-card border border-border/60 rounded-2xl px-4 py-3 flex items-center gap-3.5 cursor-pointer active:opacity-80 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-muted/60 border border-border/40 flex items-center justify-center shrink-0">
            <FolderOpen className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-[0.15em] text-muted-foreground/60 mb-0.5">MANAGEMENT</p>
            <p className="text-sm font-display font-bold text-foreground">Backstage</p>
            <p className="text-xs text-muted-foreground">Manage band, venue and documents</p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/40 shrink-0" />
        </div>
      </Link>

      {/* ── CAROUSEL ────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 flex flex-col gap-2">
        {/* Scrollable track */}
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="carousel-track flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory gap-3 px-[11%]"
        >
          {SLIDES.map((slide, i) => {
            const { Icon, category, stat, description, href } = slide;
            return (
              <Link key={i} href={href} className="snap-center flex-none w-[78%] h-full">
                <div className="h-full bg-card border border-border/60 rounded-2xl flex flex-col items-center justify-center gap-1.5 px-5 py-4 cursor-pointer active:opacity-80 transition-opacity">
                  <div className="w-11 h-11 rounded-full bg-amber-950/80 border border-amber-800/30 flex items-center justify-center mb-1">
                    <Icon className="w-5 h-5 text-amber-400" />
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.15em] text-amber-500">{category}</p>
                  <p className="text-lg font-display font-bold text-foreground text-center leading-tight">{stat}</p>
                  <p className="text-xs text-muted-foreground text-center leading-relaxed">{description}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Dot indicators */}
        <div className="flex-none flex items-center justify-center gap-1.5 h-4">
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className={`rounded-full transition-all duration-300 ${
                i === activeSlide
                  ? "w-4 h-1.5 bg-amber-400"
                  : "w-1.5 h-1.5 bg-muted-foreground/25"
              }`}
            />
          ))}
        </div>
      </div>

    </div>
  );
}
