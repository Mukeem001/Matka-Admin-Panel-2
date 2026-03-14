import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, withdrawalsTable, usersTable } from "@workspace/db";
import { ApproveWithdrawalParams, RejectWithdrawalParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

const formatWithdrawal = (w: typeof withdrawalsTable.$inferSelect, userName: string) => ({
  id: w.id,
  userId: w.userId,
  userName,
  amount: parseFloat(w.amount as string),
  status: w.status,
  bankName: w.bankName,
  accountNumber: w.accountNumber,
  ifscCode: w.ifscCode,
  upiId: w.upiId,
  createdAt: w.createdAt.toISOString(),
  processedAt: w.processedAt?.toISOString() ?? null,
});

router.get("/withdrawals", authMiddleware, async (_req, res): Promise<void> => {
  const withdrawals = await db
    .select({
      id: withdrawalsTable.id,
      userId: withdrawalsTable.userId,
      userName: usersTable.name,
      amount: withdrawalsTable.amount,
      status: withdrawalsTable.status,
      bankName: withdrawalsTable.bankName,
      accountNumber: withdrawalsTable.accountNumber,
      ifscCode: withdrawalsTable.ifscCode,
      upiId: withdrawalsTable.upiId,
      createdAt: withdrawalsTable.createdAt,
      processedAt: withdrawalsTable.processedAt,
    })
    .from(withdrawalsTable)
    .leftJoin(usersTable, eq(withdrawalsTable.userId, usersTable.id));

  res.json(withdrawals.map(w => ({
    ...w,
    userName: w.userName ?? "Unknown",
    amount: parseFloat(w.amount as string),
    createdAt: w.createdAt.toISOString(),
    processedAt: w.processedAt?.toISOString() ?? null,
  })));
});

router.post("/withdrawals/:id/approve", authMiddleware, async (req, res): Promise<void> => {
  const params = ApproveWithdrawalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [withdrawal] = await db.update(withdrawalsTable)
    .set({ status: "approved", processedAt: new Date() })
    .where(eq(withdrawalsTable.id, params.data.id))
    .returning();

  if (!withdrawal) {
    res.status(404).json({ error: "Withdrawal not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, withdrawal.userId));
  res.json(formatWithdrawal(withdrawal, user?.name ?? "Unknown"));
});

router.post("/withdrawals/:id/reject", authMiddleware, async (req, res): Promise<void> => {
  const params = RejectWithdrawalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [withdrawal] = await db.update(withdrawalsTable)
    .set({ status: "rejected", processedAt: new Date() })
    .where(eq(withdrawalsTable.id, params.data.id))
    .returning();

  if (!withdrawal) {
    res.status(404).json({ error: "Withdrawal not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, withdrawal.userId));
  res.json(formatWithdrawal(withdrawal, user?.name ?? "Unknown"));
});

export default router;
