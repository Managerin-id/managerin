import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { X, Plus, Trash2, ChevronUp, ChevronDown, PlayCircle, ListMusic, Search } from "lucide-react";

// Sama persis dengan tipe data di Library / StageMode / SongEditor
interface SongBlock { type: "chord" | "lyric" | "section"; content: string; }
interface Song { id: string; title: string; artist: string; key: string; bpm: number; notes: string; lyricsBlocks: SongBlock[]; }
interface Setlist { id: string; name: string; songIds: string[]; createdAt: string; }

const LIBRARY_KEY = "band_songs_library";
const SETLISTS_KEY = "band_setlists";
const ACTIVE_SETLIST_KEY = "active_setlist_id";

export default function Backstage() {
  const [, navigate] = useLocation();

  const [library, setLibrary] = useState<Song[]>([]);
  const [setlists, setSetlists] = useState<Setlist[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");

  useEffect(() => {
    const rawLib = localStorage.getItem(LIBRARY_KEY) || "[]";
    setLibrary(JSON.parse(rawLib));
    const rawSetlists = localStorage.getItem(SETLISTS_KEY) || "[]";
    setSetlists(JSON.parse(rawSetlists));
  }, []);

  const persistSetlists = (updated: Setlist[]) => {
    setSetlists(updated);
    localStorage.setItem(SETLISTS_KEY, JSON.stringify(updated));
  };

  const createSetlist = () => {
    if (!newName.trim()) return;
    const setlist: Setlist = {
      id: crypto.randomUUID(),
      name: newName.trim(),
      songIds: [],
      createdAt: new Date().toISOString(),
    };
    persistSetlists([...setlists, setlist]);
    setNewName("");
    setIsCreateOpen(false);
    setSelectedId(setlist.id);
  };

  const deleteSetlist = (id: string) => {
    if (!confirm("Hapus setlist ini?")) return;
    persistSetlists(setlists.filter(s => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const addSongToSetlist = (setlistId: string, songId: string) => {
    persistSetlists(setlists.map(s =>
      s.id === setlistId && !s.songIds.includes(songId)
        ? { ...s, songIds: [...s.songIds, songId] }
        : s
    ));
  };

  const removeSongFromSetlist = (setlistId: string, songId: string) => {
    persistSetlists(setlists.map(s =>
      s.id === setlistId ? { ...s, songIds: s.songIds.filter(id => id !== songId) } : s
    ));
  };

  const moveSong = (setlistId: string, index: number, direction: -1 | 1) => {
    persistSetlists(setlists.map(s => {
      if (s.id !== setlistId) return s;
      const target = index + direction;
      if (target < 0 || target >= s.songIds.length) return s;
      const ids = [...s.songIds];
      [ids[index], ids[target]] = [ids[target], ids[index]];
      return { ...s, songIds: ids };
    }));
  };

  const startPerformance = (setlistId: string) => {
    localStorage.setItem(ACTIVE_SETLIST_KEY, setlistId);
    navigate(`/stage?setlistId=${setlistId}`);
  };

  const selected = setlists.find(s => s.id === selectedId) || null;
  const selectedSongs = selected
    ? selected.songIds.map(id => library.find(s => s.id === id)).filter((s): s is Song => Boolean(s))
    : [];

  const pickableLibrary = library.filter(s =>
    !(selected?.songIds.includes(s.id)) &&
    (s.title.toLowerCase().includes(pickerSearch.toLowerCase()) || s.artist.toLowerCase().includes(pickerSearch.toLowerCase()))
  );

  // ── DETAIL VIEW: susun lagu di dalam 1 setlist ──────────────────────────
  if (selected) {
    return (
      <div className="fixed inset-0 bg-[#0d0d0f] text-white flex flex-col">
        <div className="px-5 pt-7 pb-4 border-b border-white/10 flex items-center gap-3">
          <button onClick={() => setSelectedId(null)} className="bg-white/10 p-2 rounded-lg"><X size={18}/></button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-lg truncate">{selected.name}</h1>
            <p className="text-xs text-gray-400">{selectedSongs.length} lagu</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-28">
          {selectedSongs.length === 0 && (
            <div className="text-center text-gray-500 text-sm mt-10">
              Belum ada lagu. Tap "Tambah Lagu" untuk ambil dari Library.
            </div>
          )}
          {selectedSongs.map((song, i) => (
            <div key={song.id} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 flex items-center gap-3">
              <span className="text-xs text-gray-500 w-5 shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{song.title}</p>
                <p className="text-xs text-gray-400 truncate">{song.artist} • Key: {song.key}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => moveSong(selected.id, i, -1)} disabled={i === 0} className="p-1 disabled:opacity-20"><ChevronUp size={16}/></button>
                <button onClick={() => moveSong(selected.id, i, 1)} disabled={i === selectedSongs.length - 1} className="p-1 disabled:opacity-20"><ChevronDown size={16}/></button>
                <button onClick={() => removeSongFromSetlist(selected.id, song.id)} className="p-1 text-red-400"><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>

        <div className="shrink-0 p-4 border-t border-white/10 bg-[#0d0d0f] flex gap-3">
          <button
            onClick={() => setIsPickerOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 bg-white/10 rounded-xl py-3 text-sm font-semibold"
          >
            <Plus size={16}/> Tambah Lagu
          </button>
          <button
            onClick={() => startPerformance(selected.id)}
            disabled={selectedSongs.length === 0}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-500 text-black rounded-xl py-3 text-sm font-bold disabled:opacity-30"
          >
            <PlayCircle size={16}/> Mulai Manggung
          </button>
        </div>

        {isPickerOpen && (
          <div className="fixed inset-0 bg-black/95 p-6 z-50" onClick={() => setIsPickerOpen(false)}>
            <div className="bg-[#1a1a1c] p-4 rounded-2xl max-h-[70vh] overflow-y-auto flex flex-col gap-2" onClick={e => e.stopPropagation()}>
              <h3 className="font-bold mb-1">Pilih dari Library</h3>
              <div className="relative mb-2">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"/>
                <input
                  value={pickerSearch}
                  onChange={e => setPickerSearch(e.target.value)}
                  placeholder="Cari judul atau artis..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm"
                />
              </div>
              {pickableLibrary.map(song => (
                <div
                  key={song.id}
                  className="p-3 border-b border-white/5 flex items-center justify-between"
                  onClick={() => addSongToSetlist(selected.id, song.id)}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{song.title}</p>
                    <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                  </div>
                  <Plus size={16} className="text-amber-500 shrink-0"/>
                </div>
              ))}
              {pickableLibrary.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-6">
                  {library.length === 0 ? "Library masih kosong. Tambah lagu dulu di menu Library." : "Semua lagu di Library sudah masuk setlist ini."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── LIST VIEW: semua setlist yang pernah dibuat ─────────────────────────
  return (
    <div className="fixed inset-0 bg-[#0d0d0f] text-white flex flex-col">
      <div className="px-5 pt-7 pb-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="bg-white/10 p-2 rounded-lg"><X size={18}/></button>
        <div>
          <h1 className="font-bold text-lg">Backstage</h1>
          <p className="text-xs text-gray-400">Susun setlist sebelum manggung</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-28">
        {setlists.length === 0 && (
          <div className="text-center text-gray-500 text-sm mt-10">
            Belum ada setlist. Buat satu untuk mulai menyusun lagu dari Library.
          </div>
        )}
        {setlists.map(s => (
          <div
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 flex items-center gap-4 active:bg-white/[0.05] cursor-pointer"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <ListMusic size={18}/>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm truncate">{s.name}</h3>
              <p className="text-xs text-gray-400">{s.songIds.length} lagu</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); deleteSetlist(s.id); }} className="text-red-400 shrink-0 p-1">
              <Trash2 size={16}/>
            </button>
          </div>
        ))}
      </div>

      <div className="shrink-0 p-4 border-t border-white/10 bg-[#0d0d0f]">
        <button
          onClick={() => setIsCreateOpen(true)}
          className="w-full flex items-center justify-center gap-2 bg-amber-500 text-black rounded-xl py-3 text-sm font-bold"
        >
          <Plus size={16}/> Buat Setlist Baru
        </button>
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/95 p-6 z-50 flex items-end" onClick={() => setIsCreateOpen(false)}>
          <div className="bg-[#1a1a1c] p-5 rounded-2xl w-full" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold mb-3">Nama Setlist</h3>
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Contoh: Wedding Sabtu Malam"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm mb-4"
              onKeyDown={e => e.key === "Enter" && createSetlist()}
            />
            <button onClick={createSetlist} className="w-full bg-amber-500 text-black rounded-xl py-3 text-sm font-bold">
              Buat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Catatan untuk Fase Realtime nanti:
// Ganti localStorage di file ini dengan panggilan ke api-server + WebSocket
// begitu tabel `live_sessions` & `chat_messages` sudah tersedia, supaya semua
// personil band melihat setlist yang sama secara live, bukan cuma di device sendiri.
