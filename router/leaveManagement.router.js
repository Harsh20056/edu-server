import express from "express";
import { LeaveManagementController } from "../controllers/leaveManagement.controller.js";
import { identifyUser, checkPermission } from "../middlewares/security/index.js";

const router = express.Router();
const ctrl = new LeaveManagementController();

router.get("/types", identifyUser, ctrl.getAllLeaveTypes);
router.post("/apply", identifyUser, ctrl.applyLeave);
router.get("/staff/:staffId", identifyUser, ctrl.getLeaveByStaff);
router.get("/balance/:staffId", identifyUser, ctrl.getLeaveBalance);
router.patch("/:id/status", identifyUser, checkPermission("update:leave_application"), ctrl.updateLeaveStatus);
router.patch("/:id/cancel", identifyUser, ctrl.cancelLeave);
router.get("/:id", identifyUser, ctrl.getOne);

export default router;