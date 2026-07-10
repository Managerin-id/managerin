import React from "react";
import { useLocation } from "wouter";
import Dashboard from "./Dashboard";
import Library from "./Library";

// Komponen placeholder dummy untuk tab sisanya agar rapi
const DummyTab = ({ title, emoji }: { title: string; emoji: string }) => (
  <div className="flex-1 flex flex-col items-center justify-center p-5 text-center bg-[#0d0d0f] text-white">
    <span className="text-4xl mb-2">{emoji}</span>
    <h2 className="text-lg font-bold text-gray-300">{title}</h2>
    <p className="text-xs text-gray-500 mt-1">Halaman {title} sedang dalam pengembangan backstage.</p>
  </div>
);

export default function MainLayout(): React.JSX.Element {
  const [location, setLocation] = useLocation();

  // Pengatur render halaman aktif sesuai URL rute
  const renderContent = () => {
    switch (location) {
      case "/":
        return <Dashboard />;
      case "/jobs":
        return <DummyTab title="Jobs Workspace" emoji="💼" />;
      case "/library":
        return <Library />;
      case "/activity":
        return <DummyTab title="Activity Insights" emoji="📈" />;
      case "/profile":
        return <DummyTab title="Band Profile" emoji="👤" />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] text-white flex flex-col overflow-hidden">

      {/* AREA KONTEN MENYESUAIKAN TAB */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {renderContent()}
      </div>

      {/* ── BOTTOM NAVIGATION UTAMA (DIANGKAT DARI DESIGN DASHBOARD ASLI) ── */}
      <div className="shrink-0 bg-[#0d0d0f]/90 border-t border-white/[0.04] backdrop-blur-md pb-safe z-40">
        <div className="h-16 w-full flex items-center justify-around px-2">

          {/* Tombol Home */}
          <button 
            onClick={() => setLocation("/")}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${location === "/" ? "text-amber-400" : "text-gray-400 active:text-white"}`}
          >
            <div className="grid grid-cols-2 gap-0.5 w-4 h-4">
              <div className="bg-current rounded-[2px]" />
              <div className="bg-current rounded-[2px]" />
              <div className="bg-current rounded-[2px]" />
              <div className="bg-current rounded-[2px]" />
            </div>
            <span className="text-[10px] font-bold tracking-wider">Home</span>
          </button>

          {/* Tombol Jobs */}
          <button 
            onClick={() => setLocation("/jobs")}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${location === "/jobs" ? "text-amber-400" : "text-gray-400 active:text-white"}`}
          >
            <span className="text-lg leading-none">💼</span>
            <span className="text-[10px] font-medium tracking-wider">Jobs</span>
          </button>

          {/* Tombol Library (INI YANG SUDAH AKTIF BISA DIKLIK) */}
          <button 
            onClick={() => setLocation("/library")}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${location === "/library" ? "text-amber-400" : "text-gray-400 active:text-white"}`}
          >
            <span className="text-lg leading-none">📖</span>
            <span className="text-[10px] font-medium tracking-wider">Library</span>
          </button>

          {/* Tombol Activity */}
          <button 
            onClick={() => setLocation("/activity")}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${location === "/activity" ? "text-amber-400" : "text-gray-400 active:text-white"}`}
          >
            <span className="text-lg leading-none">📈</span>
            <span className="text-[10px] font-medium tracking-wider">Activity</span>
          </button>

          {/* Tombol Profile */}
          <button 
            onClick={() => setLocation("/profile")}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${location === "/profile" ? "text-amber-400" : "text-gray-400 active:text-white"}`}
          >
            <span className="text-lg leading-none">👤</span>
            <span className="text-[10px] font-medium tracking-wider">Profile</span>
          </button>

        </div>
      </div>

    </div>
  );
}
