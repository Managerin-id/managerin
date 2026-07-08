export function parseChordLyricLine(line: string) {
  // Parses inline chords like "Aku [Am] jatuh cinta [F] padamu"
  // Output format needs to group lyrics with the chord that precedes them.
  const regex = /\[(.*?)\]/g;
  
  const blocks: { chord: string; lyric: string }[] = [];
  
  let lastIndex = 0;
  let match;
  
  // If line doesn't start with a chord, there's an initial lyric without a chord
  match = regex.exec(line);
  if (!match && line.trim() !== '') {
    blocks.push({ chord: '', lyric: line });
  } else {
    // Reset regex
    regex.lastIndex = 0;
    
    // First, grab anything before the first chord
    const firstMatch = regex.exec(line);
    if (firstMatch && firstMatch.index > 0) {
      blocks.push({ chord: '', lyric: line.substring(0, firstMatch.index) });
    }
    
    // Reset again
    regex.lastIndex = 0;
    let currentChord = '';
    
    while ((match = regex.exec(line)) !== null) {
      const chord = match[1];
      const startOfLyric = match.index + match[0].length;
      
      // Look for the next chord to find the end of this lyric
      const nextMatchIndex = line.indexOf('[', startOfLyric);
      const endOfLyric = nextMatchIndex !== -1 ? nextMatchIndex : line.length;
      
      const lyric = line.substring(startOfLyric, endOfLyric);
      
      blocks.push({ chord, lyric });
    }
  }

  return blocks;
}

export function ChordLyricLine({ line }: { line: string }) {
  if (!line.includes('[')) {
    return (
      <div className="chord-lyric-line min-h-[1.5rem]">
        <div className="lyric-row text-foreground/90 font-sans text-[15px] sm:text-base leading-relaxed">
          {line || '\u00A0'}
        </div>
      </div>
    );
  }

  const blocks = parseChordLyricLine(line);

  return (
    <div className="chord-lyric-line mb-3 sm:mb-4">
      <div className="flex flex-wrap items-end">
        {blocks.map((block, idx) => (
          <div key={idx} className="chord-block mr-1">
            <div className="chord-row text-primary font-mono font-semibold text-[13px] sm:text-sm h-5 sm:h-6 -mb-1 relative z-10">
              {block.chord || '\u00A0'}
            </div>
            <div className="lyric-row text-foreground/90 font-sans text-[15px] sm:text-base leading-relaxed whitespace-pre-wrap">
              {block.lyric || '\u00A0'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
