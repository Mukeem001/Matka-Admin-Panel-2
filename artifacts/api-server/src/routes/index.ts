import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import dashboardRouter from "./dashboard.js";
import usersRouter from "./users.js";
import marketsRouter from "./markets.js";
import resultsRouter from "./results.js";
import bidsRouter from "./bids.js";
import depositsRouter from "./deposits.js";
import withdrawalsRouter from "./withdrawals.js";
import gameRatesRouter from "./game-rates.js";
import noticesRouter from "./notices.js";
import settingsRouter from "./settings.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(usersRouter);
router.use(marketsRouter);
router.use(resultsRouter);
router.use(bidsRouter);
router.use(depositsRouter);
router.use(withdrawalsRouter);
router.use(gameRatesRouter);
router.use(noticesRouter);
router.use(settingsRouter);

export default router;
