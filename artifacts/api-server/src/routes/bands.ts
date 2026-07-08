import { Router, type IRouter } from "express";
import { db, bandsTable, bandMembersTable, bandEventsTable, activityLogsTable } from "@workspace/db";
import {
  GetBandsResponse,
  CreateBandBody,
  CreateBandResponse,
  GetBandParams,
  GetBandResponse,
  UpdateBandParams,
  UpdateBandBody,
  UpdateBandResponse,
  DeleteBandParams,
  GetBandMembersParams,
  GetBandMembersResponse,
  AddBandMemberParams,
  AddBandMemberBody,
  AddBandMemberResponse,
  RemoveBandMemberParams,
  GetBandEventsParams,
  GetBandEventsResponse,
  CreateBandEventParams,
  CreateBandEventBody,
  CreateBandEventResponse,
  UpdateBandEventParams,
  UpdateBandEventBody,
  UpdateBandEventResponse,
  DeleteBandEventParams,
  GetBandActivityParams,
  GetBandActivityResponse,
} from "@workspace/api-zod";
import { eq, count, desc, and } from "drizzle-orm";

const router: IRouter = Router();

function parseId(raw: string | string[]): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s, 10);
}

// ── Bands ──────────────────────────────────────────────────────────────────
router.get("/bands", async (req, res): Promise<void> => {
  const bands = await db.select().from(bandsTable).orderBy(bandsTable.createdAt);
  const bandsWithCount = await Promise.all(
    bands.map(async (band) => {
      const [{ memberCount }] = await db
        .select({ memberCount: count() })
        .from(bandMembersTable)
        .where(eq(bandMembersTable.bandId, band.id));
      return {
        ...band,
        memberCount: Number(memberCount),
        myRole: "admin",
        createdAt: band.createdAt.toISOString(),
      };
    })
  );
  res.json(GetBandsResponse.parse(bandsWithCount));
});

router.post("/bands", async (req, res): Promise<void> => {
  const parsed = CreateBandBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [band] = await db.insert(bandsTable).values(parsed.data).returning();
  res.status(201).json(CreateBandResponse.parse({
    ...band,
    memberCount: 0,
    myRole: "admin",
    createdAt: band.createdAt.toISOString(),
  }));
});

router.get("/bands/:bandId", async (req, res): Promise<void> => {
  const params = GetBandParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [band] = await db.select().from(bandsTable).where(eq(bandsTable.id, params.data.bandId));
  if (!band) { res.status(404).json({ error: "Band not found" }); return; }
  const [{ memberCount }] = await db.select({ memberCount: count() }).from(bandMembersTable).where(eq(bandMembersTable.bandId, band.id));
  res.json(GetBandResponse.parse({
    ...band,
    memberCount: Number(memberCount),
    myRole: "admin",
    createdAt: band.createdAt.toISOString(),
  }));
});

router.patch("/bands/:bandId", async (req, res): Promise<void> => {
  const params = UpdateBandParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateBandBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [band] = await db.update(bandsTable).set(parsed.data).where(eq(bandsTable.id, params.data.bandId)).returning();
  if (!band) { res.status(404).json({ error: "Band not found" }); return; }
  const [{ memberCount }] = await db.select({ memberCount: count() }).from(bandMembersTable).where(eq(bandMembersTable.bandId, band.id));
  res.json(UpdateBandResponse.parse({
    ...band,
    memberCount: Number(memberCount),
    myRole: "admin",
    createdAt: band.createdAt.toISOString(),
  }));
});

router.delete("/bands/:bandId", async (req, res): Promise<void> => {
  const params = DeleteBandParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  await db.delete(bandsTable).where(eq(bandsTable.id, params.data.bandId));
  res.sendStatus(204);
});

// ── Members ──────────────────────────────────────────────────────────────────
router.get("/bands/:bandId/members", async (req, res): Promise<void> => {
  const params = GetBandMembersParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const members = await db.select().from(bandMembersTable).where(eq(bandMembersTable.bandId, params.data.bandId));
  res.json(GetBandMembersResponse.parse(members.map(m => ({
    ...m,
    instrument: m.instrument ?? null,
    joinedAt: m.joinedAt.toISOString(),
  }))));
});

router.post("/bands/:bandId/members", async (req, res): Promise<void> => {
  const params = AddBandMemberParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AddBandMemberBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [member] = await db.insert(bandMembersTable).values({ ...parsed.data, bandId: params.data.bandId }).returning();
  // Log activity
  await db.insert(activityLogsTable).values({
    bandId: params.data.bandId,
    action: `added ${member.name} as ${member.role}`,
    actorName: "You",
    entityType: "member",
    entityId: member.id,
    entityName: member.name,
  });
  res.status(201).json(AddBandMemberResponse.parse({
    ...member,
    joinedAt: member.joinedAt.toISOString(),
  }));
});

router.delete("/bands/:bandId/members/:memberId", async (req, res): Promise<void> => {
  const params = RemoveBandMemberParams.safeParse({
    bandId: parseId(req.params.bandId),
    memberId: parseId(req.params.memberId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  // Scoped by bandId to prevent cross-band mutations
  await db.delete(bandMembersTable).where(
    and(eq(bandMembersTable.id, params.data.memberId), eq(bandMembersTable.bandId, params.data.bandId))
  );
  res.sendStatus(204);
});

// ── Band Events ───────────────────────────────────────────────────────────────
router.get("/bands/:bandId/events", async (req, res): Promise<void> => {
  const params = GetBandEventsParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const events = await db.select().from(bandEventsTable).where(eq(bandEventsTable.bandId, params.data.bandId)).orderBy(bandEventsTable.startAt);
  res.json(GetBandEventsResponse.parse(events.map(e => ({
    ...e,
    description: e.description ?? null,
    location: e.location ?? null,
    startAt: e.startAt.toISOString(),
    endAt: e.endAt.toISOString(),
    createdAt: e.createdAt.toISOString(),
  }))));
});

router.post("/bands/:bandId/events", async (req, res): Promise<void> => {
  const params = CreateBandEventParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = CreateBandEventBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [event] = await db.insert(bandEventsTable).values({
    ...parsed.data,
    bandId: params.data.bandId,
    startAt: new Date(parsed.data.startAt),
    endAt: new Date(parsed.data.endAt),
  }).returning();
  // Log activity
  await db.insert(activityLogsTable).values({
    bandId: params.data.bandId,
    action: `created event "${event.title}"`,
    actorName: "You",
    entityType: "event",
    entityId: event.id,
    entityName: event.title,
  });
  res.status(201).json(CreateBandEventResponse.parse({
    ...event,
    description: event.description ?? null,
    location: event.location ?? null,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    createdAt: event.createdAt.toISOString(),
  }));
});

router.patch("/bands/:bandId/events/:eventId", async (req, res): Promise<void> => {
  const params = UpdateBandEventParams.safeParse({
    bandId: parseId(req.params.bandId),
    eventId: parseId(req.params.eventId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateBandEventBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.startAt) updateData.startAt = new Date(parsed.data.startAt);
  if (parsed.data.endAt) updateData.endAt = new Date(parsed.data.endAt);

  const [event] = await db.update(bandEventsTable).set(updateData).where(
    and(eq(bandEventsTable.id, params.data.eventId), eq(bandEventsTable.bandId, params.data.bandId))
  ).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json(UpdateBandEventResponse.parse({
    ...event,
    description: event.description ?? null,
    location: event.location ?? null,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    createdAt: event.createdAt.toISOString(),
  }));
});

router.delete("/bands/:bandId/events/:eventId", async (req, res): Promise<void> => {
  const params = DeleteBandEventParams.safeParse({
    bandId: parseId(req.params.bandId),
    eventId: parseId(req.params.eventId),
  });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  // Scoped by bandId to prevent cross-band mutations
  await db.delete(bandEventsTable).where(
    and(eq(bandEventsTable.id, params.data.eventId), eq(bandEventsTable.bandId, params.data.bandId))
  );
  res.sendStatus(204);
});

// ── Activity ──────────────────────────────────────────────────────────────────
router.get("/bands/:bandId/activity", async (req, res): Promise<void> => {
  const params = GetBandActivityParams.safeParse({ bandId: parseId(req.params.bandId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const logs = await db
    .select()
    .from(activityLogsTable)
    .where(eq(activityLogsTable.bandId, params.data.bandId))
    .orderBy(desc(activityLogsTable.createdAt))
    .limit(50);
  res.json(GetBandActivityResponse.parse(logs.map(l => ({
    ...l,
    entityId: l.entityId ?? null,
    entityName: l.entityName ?? null,
    createdAt: l.createdAt.toISOString(),
  }))));
});

export default router;
