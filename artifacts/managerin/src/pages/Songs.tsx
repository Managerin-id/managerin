import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetSongs, getGetSongsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Music, Clock, Hash } from "lucide-react";

export default function Songs() {
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();

  // Using a simplistic debouncing by just passing query directly for now, 
  // real app might want a proper useDebounce hook
  const { data: songs, isLoading } = useGetSongs(
    { query },
    { query: { queryKey: getGetSongsQueryKey({ query }) } }
  );

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500 pb-24 h-full flex flex-col">
      <header className="space-y-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Song Library</h1>
          <p className="text-sm text-muted-foreground mt-1">Your repertoire and chord charts.</p>
        </div>
        
        <div className="relative relative max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            type="text"
            placeholder="Search by title, artist, or lyric..." 
            className="pl-10 h-12 bg-card border-border/50 focus-visible:ring-primary text-base rounded-xl"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : songs?.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3 p-8">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
              <Music className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-lg">No songs found.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {songs?.map(song => (
            <Link key={song.id} href={`/songs/${song.id}`}>
              <Card className="border-border/50 hover:border-primary/50 hover:bg-card/80 transition-colors cursor-pointer group">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="space-y-1 overflow-hidden pr-4">
                    <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors truncate">
                      {song.title}
                    </h3>
                    {song.artist && (
                      <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground font-medium">
                      {song.key && (
                        <span className="flex items-center gap-1 bg-secondary/10 text-secondary px-2 py-0.5 rounded border border-secondary/20">
                          Key: {song.key}
                        </span>
                      )}
                      {song.tempo && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {song.tempo} bpm
                        </span>
                      )}
                      {song.timeSignature && (
                        <span className="flex items-center gap-1">
                          <Hash className="w-3 h-3" /> {song.timeSignature}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                    <Music className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}