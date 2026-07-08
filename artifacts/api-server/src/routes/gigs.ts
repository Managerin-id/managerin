import { Router, type IRouter } from "express";
import { db, gigsTable, gigApplicationsTable } from "@workspace/db";
import {
  GetGigsResponse,
  CreateGigBody,
  CreateGigResponse,
  GetGigParams,
  GetGigResponse,
  UpdateGigParams,
  UpdateGigBody,
  UpdateGigResponse,
  DeleteGigParams,
  ApplyForGigParams,
  ApplyForGigBody,
  ApplyForGigResponse,
  GetGigsQueryParams,
} from "@workspace/api-zod";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

function parseId(raw: string | string[]): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s, 10);
}

function mapGig(gig: typeof gigsTable.$inferSelect, applicationCount: number) {
  return {
    ...gig,
    payAmount: Number(gig.payAmount),
    applicationCount,
    startAt: gig.startAt.toISOString(),
    endAt: gig.endAt.toISOString(),
    createdAt: gig.createdAt.toISOString(),
    description: gig.description ?? null,
  };
}

router.get("/gigs", async (req, res): Promise<void> => {
  const queryParsed = GetGigsQueryParams.safeParse(req.query);
  let gigs = await db.select().from(gigsTable).orderBy(gigsTable.startAt);

  if (queryParsed.success && queryParsed.data.status) {
    gigs = gigs.filter(g => g.status === queryParsed.data.status);
  }
  if (queryParsed.success && queryParsed.data.type) {
    gigs = gigs.filter(g => g.gigType === queryParsed.data.type);
  }

  const gigsWithCount = await Promise.all(
    gigs.map(async (gig) => {
      const [{ appCount }] = await db
        .select({ appCount: count() })
        .from(gigApplicationsTable)
        .where(eq(gigApplicationsTable.gigId, gig.id));
      return mapGig(gig, Number(appCount));
    })
  );
  res.json(GetGigsResponse.parse(gigsWithCount));
});

router.post("/gigs", async (req, res): Promise<void> => {
  const parsed = CreateGigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [gig] = await db.insert(gigsTable).values({
    ...parsed.data,
    payAmount: String(parsed.data.payAmount),
    startAt: new Date(parsed.data.startAt),
    endAt: new Date(parsed.data.endAt),
  }).returning();
  res.status(201).json(CreateGigResponse.parse(mapGig(gig, 0)));
});

router.get("/gigs/:gigId", async (req, res): Promise<void> => {
  const params = GetGigParams.safeParse({ gigId: parseId(req.params.gigId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [gig] = await db.select().from(gigsTable).where(eq(gigsTable.id, params.data.gigId));
  if (!gig) { res.status(404).json({ error: "Gig not found" }); return; }
  const [{ appCount }] = await db.select({ appCount: count() }).from(gigApplicationsTable).where(eq(gigApplicationsTable.gigId, gig.id));
  res.json(GetGigResponse.parse(mapGig(gig, Number(appCount))));
});

router.patch("/gigs/:gigId", async (req, res): Promise<void> => {
  const params = UpdateGigParams.safeParse({ gigId: parseId(req.params.gigId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateGigBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.payAmount != null) updateData.payAmount = String(parsed.data.payAmount);
  if (parsed.data.startAt) updateData.startAt = new Date(parsed.data.startAt);
  if (parsed.data.endAt) updateData.endAt = new Date(parsed.data.endAt);

  const [gig] = await db.update(gigsTable).set(updateData).where(eq(gigsTable.id, params.data.gigId)).returning();
  if (!gig) { res.status(404).json({ error: "Gig not found" }); return; }
  const [{ appCount }] = await db.select({ appCount: count() }).from(gigApplicationsTable).where(eq(gigApplicationsTable.gigId, gig.id));
  res.json(UpdateGigResponse.parse(mapGig(gig, Number(appCount))));
});

router.delete("/gigs/:gigId", async (req, res): Promise<void> => {
  const params = DeleteGigParams.safeParse({ gigId: parseId(req.params.gigId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  await db.delete(gigsTable).where(eq(gigsTable.id, params.data.gigId));
  res.sendStatus(204);
});

router.post("/gigs/:gigId/apply", async (req, res): Promise<void> => {
  const params = ApplyForGigParams.safeParse({ gigId: parseId(req.params.gigId) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = ApplyForGigBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [app] = await db.insert(gigApplicationsTable).values({
    ...parsed.data,
    gigId: params.data.gigId,
  }).returning();
  res.status(201).json(ApplyForGigResponse.parse({
    ...app,
    message: app.message ?? null,
    appliedAt: app.appliedAt.toISOString(),
  }));
});

export default router;
