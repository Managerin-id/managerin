import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetSong, getGetSongQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Settings2, Play, Minus, Plus } from "lucide-react";
import { ChordLyricLine } from "@/components/ui/chord-lyric-line";
import { cn } from "@/lib/utils";

export default function SongViewer() {
  const params = useParams();
  const songId = parseInt(params.songId || "0", 10);
  const [textSize, setTextSize] = useState(1); // multiplier

  const { data: song, isLoading } = useGetSong(songId, {
    query: { enabled: !!songId, queryKey: getGetSongQueryKey(songId) }
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <header className="space-y-4">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-12 w-64" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-6 w-16" />
          </div>
        </header>
        <div className="space-y-4 mt-12">
          <Skeleton className="h-12 w-full max-w-2xl" />
          <Skeleton className="h-12 w-full max-w-xl" />
          <Skeleton className="h-12 w-full max-w-lg" />
        </div>
      </div>
    );
  }

  if (!song) return <div className="p-8 text-center">Song not found</div>;

  const contentLines = song.content.split('\n');

  return (
    <div className="min-h-screen bg-background flex flex-col pb-24 animate-in fade-in duration-300">
      {/* Sticky Stage Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-xl border-b border-border/50 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/songs">
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>
          <div className="overflow-hidden">
            <h1 className="font-display font-bold text-lg md:text-xl truncate text-foreground">{song.title}</h1>
            <p className="text-xs text-muted-foreground truncate">{song.artist || 'Unknown Artist'}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1 border border-border/50">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => setTextSize(s => Math.max(0.8, s - 0.2))}>
            <Minus className="w-4 h-4" />
          </Button>
          <span className="text-xs font-medium w-8 text-center">{Math.round(textSize * 100)}%</span>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => setTextSize(s => Math.min(2, s + 0.2))}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Metadata Bar */}
      <div className="bg-muted/20 border-b border-border/50 px-4 md:px-8 py-3 flex flex-wrap gap-4 text-sm font-medium text-muted-foreground">
        {song.key && (
          <div className="flex items-center gap-1.5">
            <span className="uppercase text-[10px] tracking-wider font-bold">Key</span>
            <span className="text-primary bg-primary/10 px-2 py-0.5 rounded font-mono">{song.key}</span>
          </div>
        )}
        {song.tempo && (
          <div className="flex items-center gap-1.5">
            <span className="uppercase text-[10px] tracking-wider font-bold">BPM</span>
            <span className="text-foreground bg-muted px-2 py-0.5 rounded">{song.tempo}</span>
          </div>
        )}
        {song.timeSignature && (
          <div className="flex items-center gap-1.5">
            <span className="uppercase text-[10px] tracking-wider font-bold">Sig</span>
            <span className="text-foreground bg-muted px-2 py-0.5 rounded">{song.timeSignature}</span>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 md:p-8 md:px-12 max-w-4xl mx-auto w-full">
        <div 
          className="transition-all duration-200 origin-top-left"
          style={{ transform: `scale(${textSize})`, width: `${100/textSize}%` }}
        >
          {contentLines.map((line, idx) => {
            // Handle section headers like [Chorus] or [Verse 1] that are purely structural
            if (line.trim().startsWith('[') && line.trim().endsWith(']') && !line.includes(' ')) {
              return (
                <div key={idx} className="mt-8 mb-4">
                  <span className="text-xs uppercase tracking-widest font-bold text-secondary bg-secondary/10 px-3 py-1 rounded-md border border-secondary/20">
                    {line.trim().replace(/\[|\]/g, '')}
                  </span>
                </div>
              );
            }
            
            // Empty lines
            if (line.trim() === '') {
              return <div key={idx} className="h-4 sm:h-6" />;
            }
            
            // Normal chord+lyric line
            return <ChordLyricLine key={idx} line={line} />;
          })}
        </div>
      </div>
      
      {/* Floating Action Button for Stage Mode */}
      <div className="fixed bottom-20 right-6 z-50 md:hidden">
        <Button size="icon" className="h-14 w-14 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)]">
          <Play className="w-6 h-6 ml-1" />
        </Button>
      </div>
    </div>
  );
}