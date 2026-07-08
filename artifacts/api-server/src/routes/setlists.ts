import { Router, type IRouter } from "express";
import { db, setlistsTable, setlistSongsTable, songsTable, activityLogsTable } from "@workspace/db";
import {
  GetSetlistsParams,
  GetSetlistsResponse,
  CreateSetlistParams,
  CreateSetlistBody,
  CreateSetlistResponse,
  GetSetlistParams,
  GetSetlistResponse,
  UpdateSetlistParams,
  UpdateSetlistBody,
  UpdateSetlistResponse,
  DeleteSetlistParams,
  AddSongToSetlistParams,
  AddSongToSetlistBody,
  AddSongToSetlistResponse,
  RemoveSongFromSetlistParams,
} from "@workspace/api-zod";
import { eq, count, and } from "drizzle-orm";

const router: IRouter = Router();

function parseId(raw: string | string[]): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s, 10);
}

router.get("/bands/:bandId/setlists", async (req, res): Promise<void> => {
  const params = GetSetlistsParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const setlists = await db.select().from(setlistsTable).where(eq(setlistsTable.bandId, params.data.bandId)).orderBy(setlistsTable.name);
  const withCount = await Promise.all(setlists.map(async (s) => {
    const [{ songCount }] = await db.select({ songCount: count() }).from(setlistSongsTable).where(eq(setlistSongsTable.setlistId, s.id));
    return {
      ...s,
      description: s.description ?? null,
      songCount: Number(songCount),
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    };
  }));
  res.json(GetSetlistsResponse.parse(withCount));
});

router.post("/bands/:bandId/setlists", async (req, res): Promise<void> => {
  const params = CreateSetlistParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = CreateSetlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [setlist] = await db.insert(setlistsTable).values({ ...parsed.data, bandId: params.data.bandId }).returning();
  await db.insert(activityLogsTable).values({
    bandId: params.data.bandId,
    action: `created setlist "${setlist.name}"`,
    actorName: "You",
    entityType: "setlist",
    entityId: setlist.id,
    entityName: setlist.name,
  });
  res.status(201).json(CreateSetlistResponse.parse({
    ...setlist,
    description: setlist.description ?? null,
    songCount: 0,
    createdAt: setlist.createdAt.toISOString(),
    updatedAt: setlist.updatedAt.toISOString(),
  }));
});

router.get("/bands/:bandId/setlists/:setlistId", async (req, res): Promise<void> => {
  const params = GetSetlistParams.safeParse({
    bandId: parseId(req.params.bandId),
    setlistId: parseId(req.params.setlistId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [setlist] = await db.select().from(setlistsTable).where(eq(setlistsTable.id, params.data.setlistId));
  if (!setlist) { res.status(404).json({ error: "Setlist not found" }); return; }

  const setlistSongs = await db
    .select({ ss: setlistSongsTable, song: songsTable })
    .from(setlistSongsTable)
    .leftJoin(songsTable, eq(setlistSongsTable.songId, songsTable.id))
    .where(eq(setlistSongsTable.setlistId, setlist.id))
    .orderBy(setlistSongsTable.position);

  res.json(GetSetlistResponse.parse({
    ...setlist,
    description: setlist.description ?? null,
    createdAt: setlist.createdAt.toISOString(),
    songs: setlistSongs.map(({ ss, song }) => ({
      id: ss.id,
      setlistId: ss.setlistId,
      songId: ss.songId,
      position: ss.position,
      title: song?.title ?? "Unknown",
      artist: song?.artist ?? null,
      key: song?.key ?? null,
      durationSecs: null,
    })),
  }));
});

router.patch("/bands/:bandId/setlists/:setlistId", async (req, res): Promise<void> => {
  const params = UpdateSetlistParams.safeParse({
    bandId: parseId(req.params.bandId),
    setlistId: parseId(req.params.setlistId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateSetlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [setlist] = await db.update(setlistsTable).set(parsed.data).where(
    and(eq(setlistsTable.id, params.data.setlistId), eq(setlistsTable.bandId, params.data.bandId))
  ).returning();
  if (!setlist) { res.status(404).json({ error: "Setlist not found" }); return; }
  const [{ songCount }] = await db.select({ songCount: count() }).from(setlistSongsTable).where(eq(setlistSongsTable.setlistId, setlist.id));
  res.json(UpdateSetlistResponse.parse({
    ...setlist,
    description: setlist.description ?? null,
    songCount: Number(songCount),
    createdAt: setlist.createdAt.toISOString(),
    updatedAt: setlist.updatedAt.toISOString(),
  }));
});

router.delete("/bands/:bandId/setlists/:setlistId", async (req, res): Promise<void> => {
  const params = DeleteSetlistParams.safeParse({
    bandId: parseId(req.params.bandId),
    setlistId: parseId(req.params.setlistId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  // Scoped by bandId to prevent cross-band mutations
  await db.delete(setlistsTable).where(
    and(eq(setlistsTable.id, params.data.setlistId), eq(setlistsTable.bandId, params.data.bandId))
  );
  res.sendStatus(204);
});

router.post("/bands/:bandId/setlists/:setlistId/songs", async (req, res): Promise<void> => {
  const params = AddSongToSetlistParams.safeParse({
    bandId: parseId(req.params.bandId),
    setlistId: parseId(req.params.setlistId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AddSongToSetlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [ss] = await db.insert(setlistSongsTable).values({
    setlistId: params.data.setlistId,
    songId: parsed.data.songId,
    position: parsed.data.position,
  }).returning();

  const [song] = await db.select().from(songsTable).where(eq(songsTable.id, ss.songId));
  await db.insert(activityLogsTable).values({
    bandId: params.data.bandId,
    action: `added "${song?.title ?? 'song'}" to setlist`,
    actorName: "You",
    entityType: "song",
    entityId: song?.id ?? null,
    entityName: song?.title ?? null,
  });

  res.status(201).json(AddSongToSetlistResponse.parse({
    ...ss,
    title: song?.title ?? "Unknown",
    artist: song?.artist ?? null,
    key: song?.key ?? null,
    durationSecs: null,
  }));
});

router.delete("/bands/:bandId/setlists/:setlistId/songs/:songId", async (req, res): Promise<void> => {
  const params = RemoveSongFromSetlistParams.safeParse({
    bandId: parseId(req.params.bandId),
    setlistId: parseId(req.params.setlistId),
    songId: parseId(req.params.songId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  // Delete by (setlistId, songId) so we remove the correct entry, not by row id
  await db.delete(setlistSongsTable).where(
    and(
      eq(setlistSongsTable.setlistId, params.data.setlistId),
      eq(setlistSongsTable.songId, params.data.songId)
    )
  );
  res.sendStatus(204);
});

export default router;
