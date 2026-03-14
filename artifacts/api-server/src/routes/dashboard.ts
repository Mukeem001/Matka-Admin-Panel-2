import { Router, type IRouter } from "express";
import { gte, count, sum, eq, desc } from "drizzle-orm";
import { db, usersTable, bidsTable, marketsTable, depositsTable, withdrawalsTable } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/dashboard/stats", authMiddleware, async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalUsersResult] = await db.select({ count: count() }).from(usersTable);
  const [bidsResult] = await db.select({ count: count() }).from(bidsTable).where(gte(bidsTable.createdAt, today));
  const [activeMarketsResult] = await db.select({ count: count() }).from(marketsTable).where(eq(marketsTable.isActive, true));
  const [depositsTodayResult] = await db.select({ total: sum(depositsTable.amount) }).from(depositsTable)
    .where(gte(depositsTable.createdAt, today));
  const [withdrawalsTodayResult] = await db.select({ total: sum(withdrawalsTable.amount) }).from(withdrawalsTable)
    .where(gte(withdrawalsTable.createdAt, today));

  const recentBidsRaw = await db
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
    .limit(10);

  const recentBids = recentBidsRaw.map(b => ({
    ...b,
    userName: b.userName ?? "Unknown",
    marketName: b.marketName ?? "Unknown",
    amount: parseFloat(b.amount as string),
    createdAt: b.createdAt.toISOString(),
  }));

  res.json({
    totalUsers: totalUsersResult?.count ?? 0,
    totalBidsToday: bidsResult?.count ?? 0,
    totalProfit: 0,
    activeMarkets: activeMarketsResult?.count ?? 0,
    depositsToday: parseFloat((depositsTodayResult?.total as string) ?? "0") || 0,
    withdrawalsToday: parseFloat((withdrawalsTodayResult?.total as string) ?? "0") || 0,
    recentBids,
  });
});

export default router;
