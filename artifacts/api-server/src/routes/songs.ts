import { Router, type IRouter } from "express";
import { db, songsTable } from "@workspace/db";
import {
  GetSongsResponse,
  CreateSongBody,
  CreateSongResponse,
  GetSongParams,
  GetSongResponse,
  UpdateSongParams,
  UpdateSongBody,
  UpdateSongResponse,
  DeleteSongParams,
  GetSongsQueryParams,
} from "@workspace/api-zod";
import { eq, ilike } from "drizzle-orm";

const router: IRouter = Router();

function parseId(raw: string | string[]): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s, 10);
}

function mapSong(song: typeof songsTable.$inferSelect) {
  return {
    ...song,
    artist: song.artist ?? null,
    key: song.key ?? null,
    tempo: song.tempo ?? null,
    timeSignature: song.timeSignature ?? null,
    notes: song.notes ?? null,
    createdAt: song.createdAt.toISOString(),
    updatedAt: song.updatedAt.toISOString(),
  };
}

router.get("/songs", async (req, res): Promise<void> => {
  const queryParsed = GetSongsQueryParams.safeParse(req.query);
  let songs = await db.select().from(songsTable).orderBy(songsTable.title);

  if (queryParsed.success) {
    if (queryParsed.data.query) {
      songs = songs.filter(s =>
        s.title.toLowerCase().includes(queryParsed.data.query!.toLowerCase()) ||
        (s.artist && s.artist.toLowerCase().includes(queryParsed.data.query!.toLowerCase()))
      );
    }
    if (queryParsed.data.key) {
      songs = songs.filter(s => s.key === queryParsed.data.key);
    }
  }

  res.json(GetSongsResponse.parse(songs.map(mapSong)));
});

router.post("/songs", async (req, res): Promise<void> => {
  const parsed = CreateSongBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [song] = await db.insert(songsTable).values(parsed.data).returning();
  res.status(201).json(CreateSongResponse.parse(mapSong(song)));
});

router.get("/songs/:songId", async (req, res): Promise<void> => {
  const params = GetSongParams.safeParse({ songId: parseId(req.params.songId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [song] = await db.select().from(songsTable).where(eq(songsTable.id, params.data.songId));
  if (!song) { res.status(404).json({ error: "Song not found" }); return; }
  res.json(GetSongResponse.parse(mapSong(song)));
});

router.patch("/songs/:songId", async (req, res): Promise<void> => {
  const params = UpdateSongParams.safeParse({ songId: parseId(req.params.songId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateSongBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [song] = await db.update(songsTable).set(parsed.data).where(eq(songsTable.id, params.data.songId)).returning();
  if (!song) { res.status(404).json({ error: "Song not found" }); return; }
  res.json(UpdateSongResponse.parse(mapSong(song)));
});

router.delete("/songs/:songId", async (req, res): Promise<void> => {
  const params = DeleteSongParams.safeParse({ songId: parseId(req.params.songId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  await db.delete(songsTable).where(eq(songsTable.id, params.data.songId));
  res.sendStatus(204);
});

export default router;
