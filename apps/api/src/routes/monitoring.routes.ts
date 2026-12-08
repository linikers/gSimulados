import { Router } from "express";
import { MonitoringController } from "../controllers/monitoring.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";

const router = Router();

router.use(authMiddleware, requireRole("admin"));
router.get("/resumo", MonitoringController.resumo);

export default router;
