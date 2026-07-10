import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search, Trash2, Music, Edit3 } from "lucide-react";

export default function Library() {
  const [, navigate] = useLocation();
  const [songs, setSongs] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  // Mengambil data lagu dari localStorage
  useEffect(() => {
    const saved = localStorage.getItem("band_songs_library");
    if (saved) {
      try {
        setSongs(JSON.parse(saved));
      } catch (e) {
        console.error("Gagal memuat lagu", e);
      }
    }
  }, []);

  // Fungsi hapus dengan konfirmasi
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Apakah Anda yakin ingin menghapus lagu ini dari library?")) {
      const updated = songs.filter(s => s.id !== id);
      setSongs(updated);
      localStorage.setItem("band_songs_library", JSON.stringify(updated));
    }
  };

  // Fungsi navigasi ke Editor
  const handleEdit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/edit-song/${id}`);
  };

  return (
    <div className="p-4 space-y-4 pb-24 h-full flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold">Library</h1>
            <p className="text-sm text-muted-foreground">Repertoar & Chord Charts</p>
        </div>
        <Button size="sm" onClick={() => navigate("/add-song")}>
          <Plus className="mr-2" size={16} /> Tambah Lagu
        </Button>
      </header>

      {/* Pencarian */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-muted-foreground" size={18} />
        <Input 
          placeholder="Cari berdasarkan judul atau artis..." 
          className="pl-10" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      {/* List Lagu */}
      <div className="grid gap-2">
        {songs
          .filter(s => s.title.toLowerCase().includes(search.toLowerCase()) || s.artist.toLowerCase().includes(search.toLowerCase()))
          .map((song) => (
            <Card 
              key={song.id} 
              className="cursor-pointer hover:bg-accent transition-colors border border-border/50" 
              onClick={() => navigate(`/stage?id=${song.id}`)}
            >
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Music size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{song.title}</h3>
                    <p className="text-[11px] text-muted-foreground">{song.artist} • Key: {song.key}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={(e) => handleEdit(song.id, e)}>
                    <Edit3 size={16} className="text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={(e) => handleDelete(song.id, e)}>
                    <Trash2 size={16} className="text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
        ))}

        {songs.length === 0 && (
          <div className="text-center py-10 text-muted-foreground italic">
            Belum ada lagu. Klik tombol "Tambah Lagu" untuk mulai.
          </div>
        )}
      </div>
    </div>
  );
}
