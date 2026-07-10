import React, { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { X, Save } from "lucide-react";

interface SongBlock { type: "chord" | "lyric" | "section"; content: string; }
interface Song { id: string; title: string; artist: string; key: string; bpm: number; notes: string; lyricsBlocks: SongBlock[]; }

const LIBRARY_KEY = "band_songs_library";

// ── Parser otomatis: pisahkan baris section / chord / lirik ───────────────
const CHORD_TOKEN = /^[A-G](#|b)?(maj7|maj9|maj|m7b5|m7|m9|m6|min7|min|dim7|dim|aug|sus2|sus4|sus|add9|add2|m|6|7|9|11|13)?(\/[A-G](#|b)?)?$/i;

function isChordLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  const tokens = trimmed.split(/\s+/);
  return tokens.every(t => CHORD_TOKEN.test(t));
}

function parseLyrics(raw: string): SongBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: SongBlock[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\[.+\]$/.test(trimmed)) {
      blocks.push({ type: "section", content: trimmed.slice(1, -1) });
    } else if (isChordLine(line)) {
      blocks.push({ type: "chord", content: trimmed.replace(/\s+/g, "  ") });
    } else {
      blocks.push({ type: "lyric", content: line });
    }
  }
  return blocks;
}

// Kebalikan dari parseLyrics, supaya lagu lama bisa dibuka & diedit lagi sebagai teks mentah
function blocksToRaw(blocks: SongBlock[]): string {
  return blocks
    .map(b => (b.type === "section" ? `[${b.content}]` : b.content))
    .join("\n");
}

export default function SongEditor() {
  const [, navigate] = useLocation();
  const params = useParams();
  const editingId = params.id;
  const isEditMode = Boolean(editingId);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [key, setKey] = useState("C");
  const [bpm, setBpm] = useState(120);
  const [notes, setNotes] = useState("");
  const [rawLyrics, setRawLyrics] = useState("");

  useEffect(() => {
    if (!isEditMode) return;
    const raw = localStorage.getItem(LIBRARY_KEY) || "[]";
    const library: Song[] = JSON.parse(raw);
    const song = library.find(s => s.id === editingId);
    if (!song) return;
    setTitle(song.title);
    setArtist(song.artist);
    setKey(song.key);
    setBpm(song.bpm);
    setNotes(song.notes);
    setRawLyrics(blocksToRaw(song.lyricsBlocks));
  }, [editingId, isEditMode]);

  const handleSave = () => {
    if (!title.trim()) {
      alert("Judul lagu wajib diisi.");
      return;
    }
    const raw = localStorage.getItem(LIBRARY_KEY) || "[]";
    const library: Song[] = JSON.parse(raw);
    const lyricsBlocks = parseLyrics(rawLyrics);

    if (isEditMode) {
      const updated = library.map(s =>
        s.id === editingId
          ? { ...s, title: title.trim(), artist: artist.trim(), key, bpm, notes, lyricsBlocks }
          : s
      );
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
    } else {
      const newSong: Song = {
        id: crypto.randomUUID(),
        title: title.trim(),
        artist: artist.trim(),
        key,
        bpm,
        notes,
        lyricsBlocks,
      };
      localStorage.setItem(LIBRARY_KEY, JSON.stringify([...library, newSong]));
    }
    navigate("/library");
  };

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] text-white flex flex-col">
      <div className="px-5 pt-7 pb-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/library")} className="bg-white/10 p-2 rounded-lg"><X size={18}/></button>
          <h1 className="font-bold text-lg">{isEditMode ? "Edit Lagu" : "Tambah Lagu"}</h1>
        </div>
        <button onClick={handleSave} className="bg-amber-500 text-black rounded-lg px-4 py-2 text-sm font-bold flex items-center gap-1.5">
          <Save size={15}/> Simpan
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 pb-10">
        <div>
          <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Judul Lagu</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Judul lagu"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 mt-1 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Artis</label>
            <input
              value={artist}
              onChange={e => setArtist(e.target.value)}
              placeholder="Nama artis"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 mt-1 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Key</label>
              <input
                value={key}
                onChange={e => setKey(e.target.value)}
                placeholder="C"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 mt-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">BPM</label>
              <input
                type="number"
                value={bpm}
                onChange={e => setBpm(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 mt-1 text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Catatan (opsional)</label>
          <input
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Misal: capo 2, intro gitar dulu"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 mt-1 text-sm"
          />
        </div>

        <div>
          <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Lirik & Chord</label>
          <p className="text-[11px] text-gray-500 mb-2 leading-relaxed">
            Tempel lirik lengkap dengan chord-nya. Baris berisi chord saja (contoh: <span className="font-mono text-amber-500">C  G  Am  F</span>) otomatis dikenali sebagai chord.
            Tulis <span className="font-mono text-amber-500">[Verse]</span> atau <span className="font-mono text-amber-500">[Chorus]</span> untuk penanda bagian lagu.
          </p>
          <textarea
            value={rawLyrics}
            onChange={e => setRawLyrics(e.target.value)}
            placeholder={"[Verse 1]\nC          G\nContoh baris lirik di sini\nAm         F\nBaris lirik berikutnya"}
            rows={14}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
