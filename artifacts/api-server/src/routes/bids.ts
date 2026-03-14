import { Router, type IRouter } from "express";
import { eq, count, desc } from "drizzle-orm";
import { db, bidsTable, usersTable, marketsTable } from "@workspace/db";
import { GetBidsQueryParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/bids", authMiddleware, async (req, res): Promise<void> => {
  const query = GetBidsQueryParams.safeParse(req.query);
  const page = query.success ? (query.data.page ?? 1) : 1;
  const limit = query.success ? (query.data.limit ?? 20) : 20;
  const offset = (page - 1) * limit;

  const [totalResult] = await db.select({ count: count() }).from(bidsTable);

  const bids = await db
    .select({
      id: bidsTable.id,
      userId: bidsTable.userId,
      userName: usersTable.name,
      marketId: bidsTable.marketId,
      marketName: marketsTable.name,
      gameType: bidsTable.gameType,
      amount: bidsTable.amount,
      number: bidsTable.number,
      status: bidsTable.status,
      createdAt: bidsTable.createdAt,
    })
    .from(bidsTable)
    .leftJoin(usersTable, eq(bidsTable.userId, usersTable.id))
    .leftJoin(marketsTable, eq(bidsTable.marketId, marketsTable.id))
    .orderBy(desc(bidsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({
    bids: bids.map(b => ({
      ...b,
      userName: b.userName ?? "Unknown",
      marketName: b.marketName ?? "Unknown",
      amount: parseFloat(b.amount as string),
      createdAt: b.createdAt.toISOString(),
    })),
    total: totalResult?.count ?? 0,
    page,
    limit,
  });
});

export default router;
