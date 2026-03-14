import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, marketsTable } from "@workspace/db";
import { CreateMarketBody, UpdateMarketParams, UpdateMarketBody, DeleteMarketParams, GetMarketByIdParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

const formatMarket = (m: typeof marketsTable.$inferSelect) => ({
  ...m,
  createdAt: m.createdAt.toISOString(),
});

router.get("/markets", authMiddleware, async (_req, res): Promise<void> => {
  const markets = await db.select().from(marketsTable);
  res.json(markets.map(formatMarket));
});

router.post("/markets", authMiddleware, async (req, res): Promise<void> => {
  const body = CreateMarketBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [market] = await db.insert(marketsTable).values(body.data).returning();
  res.status(201).json(formatMarket(market));
});

router.get("/markets/:id", authMiddleware, async (req, res): Promise<void> => {
  const params = GetMarketByIdParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const [market] = await db.select().from(marketsTable).where(eq(marketsTable.id, params.data.id));
  if (!market) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  res.json(formatMarket(market));
});

router.put("/markets/:id", authMiddleware, async (req, res): Promise<void> => {
  const params = UpdateMarketParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const body = UpdateMarketBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const [market] = await db.update(marketsTable).set(body.data).where(eq(marketsTable.id, params.data.id)).returning();
  if (!market) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  res.json(formatMarket(market));
});

router.delete("/markets/:id", authMiddleware, async (req, res): Promise<void> => {
  const params = DeleteMarketParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const [deleted] = await db.delete(marketsTable).where(eq(marketsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  res.json({ success: true, message: "Market deleted" });
});

export default router;
