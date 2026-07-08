import { Router, type IRouter } from "express";
import { db, profilesTable, availabilitySlotsTable, bandsTable, gigsTable, activityLogsTable, songsTable } from "@workspace/db";
import {
  GetProfileResponse,
  UpdateProfileBody,
  UpdateProfileResponse,
  GetAvailabilityResponse,
  CreateAvailabilitySlotBody,
  CreateAvailabilitySlotResponse,
  DeleteAvailabilitySlotParams,
  GetDashboardResponse,
} from "@workspace/api-zod";
import { eq, gte, count } from "drizzle-orm";

const router: IRouter = Router();

async function getOrCreateProfile() {
  const existing = await db.select().from(profilesTable).limit(1);
  if (existing.length > 0) return existing[0];
  const [created] = await db.insert(profilesTable).values({ name: "Musician" }).returning();
  return created;
}

router.get("/profile", async (req, res): Promise<void> => {
  const profile = await getOrCreateProfile();
  res.json(GetProfileResponse.parse({
    ...profile,
    hourlyRate: profile.hourlyRate ? Number(profile.hourlyRate) : null,
    createdAt: profile.createdAt.toISOString(),
  }));
});

router.patch("/profile", async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const profile = await getOrCreateProfile();
  const [updated] = await db
    .update(profilesTable)
    .set(parsed.data)
    .where(eq(profilesTable.id, profile.id))
    .returning();
  res.json(UpdateProfileResponse.parse({
    ...updated,
    hourlyRate: updated.hourlyRate ? Number(updated.hourlyRate) : null,
    createdAt: updated.createdAt.toISOString(),
  }));
});

router.get("/profile/availability", async (req, res): Promise<void> => {
  const slots = await db.select().from(availabilitySlotsTable).orderBy(availabilitySlotsTable.date);
  res.json(GetAvailabilityResponse.parse(slots.map(s => ({
    ...s,
    createdAt: undefined,
  }))));
});

router.post("/profile/availability", async (req, res): Promise<void> => {
  const parsed = CreateAvailabilitySlotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [slot] = await db.insert(availabilitySlotsTable).values(parsed.data).returning();
  res.status(201).json(CreateAvailabilitySlotResponse.parse(slot));
});

router.delete("/profile/availability/:slotId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.slotId) ? req.params.slotId[0] : req.params.slotId;
  const params = DeleteAvailabilitySlotParams.safeParse({ slotId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(availabilitySlotsTable).where(eq(availabilitySlotsTable.id, params.data.slotId));
  res.sendStatus(204);
});

router.get("/profile/dashboard", async (req, res): Promise<void> => {
  const now = new Date();

  const [bandsCount] = await db.select({ count: count() }).from(bandsTable);
  const [songsCount] = await db.select({ count: count() }).from(songsTable);
  const upcomingGigsResult = await db
    .select()
    .from(gigsTable)
    .where(gte(gigsTable.startAt, now))
    .orderBy(gigsTable.startAt)
    .limit(1);

  const recentActivity = await db
    .select()
    .from(activityLogsTable)
    .orderBy(activityLogsTable.createdAt)
    .limit(5);

  const nextGig = upcomingGigsResult[0] ?? null;

  const allUpcomingGigs = await db
    .select()
    .from(gigsTable)
    .where(gte(gigsTable.startAt, now));

  res.json(GetDashboardResponse.parse({
    upcomingGigs: allUpcomingGigs.length,
    totalBands: Number(bandsCount.count),
    totalSongs: Number(songsCount.count),
    nextGig: nextGig ? {
      ...nextGig,
      payAmount: Number(nextGig.payAmount),
      startAt: nextGig.startAt.toISOString(),
      endAt: nextGig.endAt.toISOString(),
      applicationCount: 0,
      createdAt: nextGig.createdAt.toISOString(),
    } : null,
    recentActivity: recentActivity.map(a => ({
      ...a,
      entityId: a.entityId ?? null,
      entityName: a.entityName ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  }));
});

export default router;
