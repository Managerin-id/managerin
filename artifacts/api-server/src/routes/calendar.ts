import { Router, type IRouter } from "express";
import { db, privateEventsTable, gigsTable, bandEventsTable, bandsTable } from "@workspace/db";
import {
  GetPrivateEventsResponse,
  CreatePrivateEventBody,
  CreatePrivateEventResponse,
  UpdatePrivateEventParams,
  UpdatePrivateEventBody,
  UpdatePrivateEventResponse,
  DeletePrivateEventParams,
  GetAllCalendarEventsResponse,
  GetAllCalendarEventsQueryParams,
} from "@workspace/api-zod";
import { eq, gte, lte } from "drizzle-orm";

const router: IRouter = Router();

function parseId(raw: string | string[]): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s, 10);
}

function mapPrivateEvent(e: typeof privateEventsTable.$inferSelect) {
  return {
    ...e,
    note: e.note ?? null,
    startAt: e.startAt.toISOString(),
    endAt: e.endAt.toISOString(),
    createdAt: e.createdAt.toISOString(),
  };
}

router.get("/calendar/private", async (req, res): Promise<void> => {
  const events = await db.select().from(privateEventsTable).orderBy(privateEventsTable.startAt);
  res.json(GetPrivateEventsResponse.parse(events.map(mapPrivateEvent)));
});

router.post("/calendar/private", async (req, res): Promise<void> => {
  const parsed = CreatePrivateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [event] = await db.insert(privateEventsTable).values({
    ...parsed.data,
    startAt: new Date(parsed.data.startAt),
    endAt: new Date(parsed.data.endAt),
  }).returning();
  res.status(201).json(CreatePrivateEventResponse.parse(mapPrivateEvent(event)));
});

router.patch("/calendar/private/:eventId", async (req, res): Promise<void> => {
  const params = UpdatePrivateEventParams.safeParse({ eventId: parseId(req.params.eventId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdatePrivateEventBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.startAt) updateData.startAt = new Date(parsed.data.startAt);
  if (parsed.data.endAt) updateData.endAt = new Date(parsed.data.endAt);

  const [event] = await db.update(privateEventsTable).set(updateData).where(eq(privateEventsTable.id, params.data.eventId)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json(UpdatePrivateEventResponse.parse(mapPrivateEvent(event)));
});

router.delete("/calendar/private/:eventId", async (req, res): Promise<void> => {
  const params = DeletePrivateEventParams.safeParse({ eventId: parseId(req.params.eventId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  await db.delete(privateEventsTable).where(eq(privateEventsTable.id, params.data.eventId));
  res.sendStatus(204);
});

router.get("/calendar/all", async (req, res): Promise<void> => {
  const queryParsed = GetAllCalendarEventsQueryParams.safeParse(req.query);
  const monthStr = queryParsed.success ? queryParsed.data.month : undefined;

  let startDate: Date;
  let endDate: Date;

  if (monthStr) {
    const [year, month] = monthStr.split("-").map(Number);
    startDate = new Date(year, month - 1, 1);
    endDate = new Date(year, month, 0, 23, 59, 59);
  } else {
    const now = new Date();
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  }

  const [gigs, bandEvents, privateEvents] = await Promise.all([
    db.select().from(gigsTable).where(
      gte(gigsTable.startAt, startDate)
    ).then(rows => rows.filter(r => r.startAt <= endDate)),
    db.select({ event: bandEventsTable, band: bandsTable })
      .from(bandEventsTable)
      .leftJoin(bandsTable, eq(bandEventsTable.bandId, bandsTable.id))
      .where(gte(bandEventsTable.startAt, startDate))
      .then(rows => rows.filter(r => r.event.startAt <= endDate)),
    db.select().from(privateEventsTable).where(
      gte(privateEventsTable.startAt, startDate)
    ).then(rows => rows.filter(r => r.startAt <= endDate)),
  ]);

  const items = [
    ...gigs.map(g => ({
      id: g.id,
      title: g.title,
      startAt: g.startAt.toISOString(),
      endAt: g.endAt.toISOString(),
      calendarType: "gig" as const,
      color: "#f59e0b",
      location: g.city,
      bandName: null,
      status: g.status,
    })),
    ...bandEvents.map(({ event: e, band }) => ({
      id: e.id,
      title: e.title,
      startAt: e.startAt.toISOString(),
      endAt: e.endAt.toISOString(),
      calendarType: "band" as const,
      color: "#14b8a6",
      location: e.location ?? null,
      bandName: band?.name ?? null,
      status: null,
    })),
    ...privateEvents.map(e => ({
      id: e.id,
      title: e.visibility === "busy" ? "Busy" : e.title,
      startAt: e.startAt.toISOString(),
      endAt: e.endAt.toISOString(),
      calendarType: "private" as const,
      color: "#8b5cf6",
      location: null,
      bandName: null,
      status: e.visibility,
    })),
  ].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  res.json(GetAllCalendarEventsResponse.parse(items));
});

export default router;
