import React, { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { X, Play, Pause, ListMusic, Plus, ChevronUp, ChevronDown, SkipForward, SkipBack } from "lucide-react";

// Struktur data lagu lengkap (harus sama persis dengan yang dipakai Library & SongEditor)
interface SongBlock { type: "chord" | "lyric" | "section"; content: string; }
interface Song { id: string; title: string; artist: string; key: string; bpm: number; notes: string; lyricsBlocks: SongBlock[]; }
interface Setlist { id: string; name: string; songIds: string[]; createdAt: string; }

export default function StageMode() {
  const [, navigate] = useLocation();
  const search = useSearch();

  // Library = sumber kebenaran tunggal untuk semua lirik & chord
  const [library, setLibrary] = useState<Song[]>([]);

  // Antrian lagu yang sedang dibawakan malam ini:
  // gabungan dari setlist yang disusun di Backstage + tambahan mendadak (sessionExtras)
  const [setlistSongs, setSetlistSongs] = useState<Song[]>([]);
  const [sessionExtras, setSessionExtras] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [transpose, setTranspose] = useState(0);
  const [isSetlistOpen, setIsSetlistOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [librarySearch, setLibrarySearch] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef(0);

  const queue = [...setlistSongs, ...sessionExtras];
  const activeSong: Song | undefined = queue[currentIndex];

  // Inisialisasi Data: selalu baca ulang Library (biar edit terbaru ikut kepakai)
  // dan tentukan antrian lagu dari setlist yang dipilih di Backstage, atau
  // dari 1 lagu tunggal jika dibuka langsung dari Library (?id=...)
  useEffect(() => {
    const rawLibrary = localStorage.getItem("band_songs_library") || "[]";
    const lib: Song[] = JSON.parse(rawLibrary);
    setLibrary(lib);

    const params = new URLSearchParams(search);
    const directId = params.get("id");
    const setlistIdParam = params.get("setlistId");
    const activeSetlistId = setlistIdParam || localStorage.getItem("active_setlist_id");

    let resolvedQueue: Song[] = [];

    if (activeSetlistId) {
      const rawSetlists = localStorage.getItem("band_setlists") || "[]";
      const allSetlists: Setlist[] = JSON.parse(rawSetlists);
      const found = allSetlists.find(s => s.id === activeSetlistId);
      if (found) {
        resolvedQueue = found.songIds
          .map(id => lib.find(s => s.id === id))
          .filter((s): s is Song => Boolean(s));
      }
    }

    setSetlistSongs(resolvedQueue);
    setSessionExtras([]);

    if (directId) {
      // Dibuka langsung dari Library (preview 1 lagu di luar konteks setlist)
      const directSong = lib.find(s => s.id === directId);
      if (directSong) {
        const idx = resolvedQueue.findIndex(s => s.id === directId);
        if (idx !== -1) {
          setCurrentIndex(idx);
        } else {
          // Selipkan sebagai extra di depan supaya tetap bisa tampil
          setSessionExtras([directSong]);
          setCurrentIndex(resolvedQueue.length);
        }
        return;
      }
    }

    setCurrentIndex(0);
  }, [search]);

  // Logic Transpose Slash Chords (tidak diubah)
  const transposeChord = (chord: string, semitones: number) => {
    const scale = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    return chord.replace(/([A-G])(#|b)?(\/[A-G](#|b)?)?/g, (match, root, acc, slash) => {
      const getNote = (n: string) => {
        const idx = scale.indexOf(n);
        return idx !== -1 ? scale[(idx + semitones + 12) % 12] : n;
      };
      return getNote(root + (acc || '')) + (slash ? '/' + getNote(slash.substring(1)) : '');
    });
  };

  // Auto-scroll (tidak diubah)
  useEffect(() => {
    let frameId: number;
    const scroll = () => {
      if (isPlaying && scrollRef.current) {
        scrollRef.current.scrollTop += (speed * 0.2);
        frameId = requestAnimationFrame(scroll);
      }
    };
    if (isPlaying) frameId = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, speed]);

  // Pindah lagu: reset transpose & posisi scroll, hentikan auto-scroll sementara
  const goToIndex = (idx: number) => {
    if (idx < 0 || idx >= queue.length) return;
    setCurrentIndex(idx);
    setTranspose(0);
    setIsPlaying(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  const nextSong = () => goToIndex(currentIndex + 1);
  const prevSong = () => goToIndex(currentIndex - 1);

  // Swipe logic untuk pindah lagu (kiri = next, kanan = prev)
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStart.current - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 100) {
      if (diff > 0) nextSong(); else prevSong();
    }
  };

  // Tambah lagu mendadak dari Library (di luar setlist Backstage), hanya untuk sesi ini
  const addSessionExtra = (song: Song) => {
    setSessionExtras(prev => [...prev, song]);
    setIsLibraryOpen(false);
  };

  const filteredLibrary = library.filter(s =>
    s.title.toLowerCase().includes(librarySearch.toLowerCase()) ||
    s.artist.toLowerCase().includes(librarySearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] text-white flex flex-col pt-5"
         onTouchStart={e => touchStart.current = e.touches[0].screenX}
         onTouchEnd={handleTouchEnd}>

      {/* Header */}
      <div className="px-5 pb-4 border-b border-white/10">
        <div className="flex justify-between items-center mb-3">
            <button onClick={() => navigate("/")} className="bg-white/10 p-2 rounded-lg"><X size={20}/></button>
            <div className="text-center">
              <h1 className="font-bold text-lg truncate w-40">{activeSong?.title || "Tidak ada lagu"}</h1>
              {queue.length > 0 && (
                <p className="text-[10px] text-gray-400">{currentIndex + 1} / {queue.length}</p>
              )}
            </div>
            <button onClick={() => setIsPlaying(!isPlaying)} className="bg-amber-500 p-2 rounded-lg text-black">{isPlaying ? <Pause/> : <Play/>}</button>
        </div>

        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-xl">
             <button onClick={() => setTranspose(t => t - 1)}><ChevronDown/></button>
             <span className="font-bold text-amber-500 w-8 text-center">{transposeChord(activeSong?.key || "C", transpose)}</span>
             <button onClick={() => setTranspose(t => t + 1)}><ChevronUp/></button>
             <input type="range" min="1" max="10" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full" />
        </div>
      </div>

      {/* Area Lirik */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap pb-40">
        {!activeSong && (
          <div className="text-center text-gray-500 mt-10">
            Belum ada setlist aktif. Susun setlist dulu di Backstage, atau buka lagu langsung dari Library.
          </div>
        )}
        {activeSong?.lyricsBlocks?.map((b, i) => {
          if (b.type === 'chord') {
            return <div key={i} className="text-amber-400 font-bold mt-2">{transposeChord(b.content, transpose)}</div>;
          }
          if (b.type === 'section') {
            return <div key={i} className="text-[11px] uppercase tracking-widest text-gray-400 font-bold mt-4 mb-1">{b.content}</div>;
          }
          return <div key={i} className="mb-1">{b.content}</div>;
        })}
      </div>

      {/* Footer Nav */}
      <div className="flex justify-around items-center py-4 border-t border-white/10 bg-[#0d0d0f]">
        <button onClick={prevSong} disabled={currentIndex <= 0} className="flex flex-col items-center disabled:opacity-30"><SkipBack size={20}/> <span className="text-[10px]">Prev</span></button>
        <button onClick={() => setIsSetlistOpen(true)} className="flex flex-col items-center"><ListMusic size={20}/> <span className="text-[10px]">Setlist</span></button>
        <button onClick={() => setIsLibraryOpen(true)} className="flex flex-col items-center text-amber-500"><Plus size={20}/> <span className="text-[10px]">Add Lagu</span></button>
        <button onClick={nextSong} disabled={currentIndex >= queue.length - 1} className="flex flex-col items-center disabled:opacity-30"><SkipForward size={20}/> <span className="text-[10px]">Next</span></button>
      </div>

      {/* Modal Setlist */}
      {isSetlistOpen && (
        <div className="fixed inset-0 bg-black/95 p-6 z-50" onClick={() => setIsSetlistOpen(false)}>
            <div className="bg-[#1a1a1c] p-4 rounded-2xl max-h-[70vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <h3 className="font-bold mb-4">Setlist Malam Ini</h3>
                {queue.length === 0 && <p className="text-sm text-gray-500">Belum ada lagu di antrian.</p>}
                {queue.map((s, i) => (
                    <div
                      key={`${s.id}-${i}`}
                      className={`p-4 border-b border-white/5 flex items-center justify-between ${i === currentIndex ? 'text-amber-400 font-bold' : ''}`}
                      onClick={() => { goToIndex(i); setIsSetlistOpen(false); }}
                    >
                        <span>{s.title}</span>
                        {i >= setlistSongs.length && (
                          <span className="text-[9px] uppercase tracking-wider text-amber-500 border border-amber-500/30 rounded px-1.5 py-0.5">Extra</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* Modal Add Lagu (mendadak, di luar setlist) */}
      {isLibraryOpen && (
        <div className="fixed inset-0 bg-black/95 p-6 z-50" onClick={() => setIsLibraryOpen(false)}>
            <div className="bg-[#1a1a1c] p-4 rounded-2xl max-h-[70vh] overflow-y-auto flex flex-col gap-2" onClick={e => e.stopPropagation()}>
                <h3 className="font-bold mb-2">Tambah Lagu Mendadak</h3>
                <input
                  value={librarySearch}
                  onChange={e => setLibrarySearch(e.target.value)}
                  placeholder="Cari di Library..."
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm mb-2"
                />
                {filteredLibrary.map((s) => (
                    <div key={s.id} className="p-4 border-b border-white/5 flex justify-between items-center" onClick={() => addSessionExtra(s)}>
                        <span>{s.title} <span className="text-gray-500 text-xs">({s.artist})</span></span>
                        <Plus size={16} className="text-amber-500"/>
                    </div>
                ))}
                {filteredLibrary.length === 0 && <p className="text-sm text-gray-500">Tidak ada lagu ditemukan.</p>}
            </div>
        </div>
      )}
    </div>
  );
}
