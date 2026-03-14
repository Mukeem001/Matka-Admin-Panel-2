import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, resultsTable, marketsTable } from "@workspace/db";
import { GetResultsQueryParams, DeclareResultBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/results", authMiddleware, async (req, res): Promise<void> => {
  const query = GetResultsQueryParams.safeParse(req.query);

  const results = await db
    .select({
      id: resultsTable.id,
      marketId: resultsTable.marketId,
      marketName: marketsTable.name,
      resultDate: resultsTable.resultDate,
      openResult: resultsTable.openResult,
      closeResult: resultsTable.closeResult,
      jodiResult: resultsTable.jodiResult,
      pannaResult: resultsTable.pannaResult,
      declaredAt: resultsTable.declaredAt,
    })
    .from(resultsTable)
    .leftJoin(marketsTable, eq(resultsTable.marketId, marketsTable.id));

  res.json(results.map(r => ({
    ...r,
    marketName: r.marketName ?? "Unknown",
    declaredAt: r.declaredAt?.toISOString() ?? null,
  })));
});

router.post("/results", authMiddleware, async (req, res): Promise<void> => {
  const body = DeclareResultBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [result] = await db.insert(resultsTable).values({
    marketId: body.data.marketId,
    resultDate: body.data.resultDate,
    openResult: body.data.openResult,
    closeResult: body.data.closeResult,
    jodiResult: body.data.jodiResult,
    pannaResult: body.data.pannaResult,
    declaredAt: new Date(),
  }).returning();

  // Update market results
  await db.update(marketsTable).set({
    openResult: body.data.openResult,
    closeResult: body.data.closeResult,
    jodiResult: body.data.jodiResult,
  }).where(eq(marketsTable.id, body.data.marketId));

  const [market] = await db.select().from(marketsTable).where(eq(marketsTable.id, result.marketId));

  res.status(201).json({
    ...result,
    marketName: market?.name ?? "Unknown",
    declaredAt: result.declaredAt?.toISOString() ?? null,
  });
});

export default router;
