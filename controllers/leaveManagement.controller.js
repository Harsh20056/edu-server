import { LeaveManagementService } from "../services/leaveManagement.service.js";
import { catchAsync } from "../utils/catchAsync.js";
import { BaseController } from "./base.controller.js";

const leaveService = new LeaveManagementService();

export class LeaveManagementController extends BaseController {
  constructor() {
    super(leaveService);
  }

  getAllLeaveTypes = catchAsync(async (req, res) => {
    const data = await leaveService.getAllLeaveTypes(req.tenantId);
    res.status(200).json({ success: true, results: data.length, data });
  });

  getLeaveByStaff = catchAsync(async (req, res) => {
    const { staffId } = req.params;
    const data = await leaveService.getLeaveByStaff(staffId, req.tenantId);
    res.status(200).json({ success: true, results: data.length, data });
  });

  applyLeave = catchAsync(async (req, res) => {
    const data = await leaveService.applyLeave(
      {
        ...req.body,
        staffId: req.body.staffId || req.user?.id, // fallback if user profile maps directly
      },
      req.tenantId
    );
    res.status(201).json({ success: true, data });
  });

  updateLeaveStatus = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { status, reviewNote } = req.body;
    const reviewData = {
      reviewedById: req.user.id,
      reviewNote,
    };
    const data = await leaveService.updateLeaveStatus(id, req.tenantId, status, reviewData);
    res.status(200).json({ success: true, data });
  });

  getLeaveBalance = catchAsync(async (req, res) => {
    const { staffId } = req.params;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const data = await leaveService.getLeaveBalance(staffId, year, req.tenantId);
    res.status(200).json({ success: true, results: data.length, data });
  });

  cancelLeave = catchAsync(async (req, res) => {
    const { id } = req.params;
    const data = await leaveService.cancelLeave(id, req.tenantId);
    res.status(200).json({ success: true, data });
  });
}
