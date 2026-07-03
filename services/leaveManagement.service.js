import { LeaveManagementRepository } from "../repositories/leaveManagement.repository.js";
import { BaseService } from "./base.service.js";
import { AppError } from "../utils/AppError.js";
import sequelize from "../config/db.js";

const LeaveRepo = new LeaveManagementRepository();

export class LeaveManagementService extends BaseService {
  constructor() {
    super(LeaveRepo);
  }

  async getAllLeaveTypes(tenantId) {
    return await LeaveRepo.getAllLeaveTypes(tenantId);
  }

  async getLeaveByStaff(staffId, tenantId) {
    return await LeaveRepo.getLeaveByStaff(staffId, tenantId);
  }

  async applyLeave(data, tenantId) {
    const transaction = await sequelize.transaction();
    try {
      const fromDate = new Date(data.fromDate);
      const toDate = new Date(data.toDate);

      if (toDate < fromDate) {
        throw new AppError("End date cannot be before start date", 400);
      }

      const timeDiff = toDate.getTime() - fromDate.getTime();
      const totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

      const year = fromDate.getFullYear();

      const balances = await LeaveRepo.getLeaveBalance(data.staffId, year, tenantId);
      const userBalance = balances.find((b) => b.leaveTypeId === data.leaveTypeId);

      if (!userBalance) {
        throw new AppError("No leave balance configured for this leave type for the current year", 400);
      }

      if (parseFloat(userBalance.remaining) < totalDays) {
        throw new AppError(`Insufficient leave balance. Remaining: ${userBalance.remaining}, Requested: ${totalDays}`, 400);
      }

      // Create leave application
      const leaveApplication = await LeaveRepo.applyLeave(
        {
          ...data,
          tenantId,
          totalDays,
          status: "pending",
        },
        { transaction }
      );

      await userBalance.increment("totalPending", {
        by: totalDays,
        transaction,
      });

      await transaction.commit();
      return leaveApplication;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateLeaveStatus(id, tenantId, status, reviewData) {
    const transaction = await sequelize.transaction();
    try {
      const application = await LeaveRepo.findById(id, tenantId, { transaction });

      if (application.status !== "pending") {
        throw new AppError(`Cannot update status of a leave application that is already ${application.status}`, 400);
      }

      if (!["approved", "rejected"].includes(status)) {
        throw new AppError("Invalid status transition from service", 400);
      }

      const year = new Date(application.fromDate).getFullYear();
      const balances = await LeaveRepo.getLeaveBalance(application.staffId, year, tenantId);
      const userBalance = balances.find((b) => b.leaveTypeId === application.leaveTypeId);

      if (!userBalance) {
        throw new AppError("Leave balance record not found", 404);
      }

      const totalDays = parseFloat(application.totalDays);

      if (status === "approved") {
        // Increment totalUsed, Decrement totalPending
        await userBalance.increment({
          totalUsed: totalDays,
        }, { transaction });
        
        await userBalance.decrement({
          totalPending: totalDays,
        }, { transaction });
      } else if (status === "rejected") {
        // Just Decrement totalPending
        await userBalance.decrement({
          totalPending: totalDays,
        }, { transaction });
      }

      const updatedApplication = await LeaveRepo.updateLeaveStatus(
        id,
        tenantId,
        status,
        reviewData,
        { transaction }
      );

      await transaction.commit();
      return updatedApplication;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getLeaveBalance(staffId, year, tenantId) {
    return await LeaveRepo.getLeaveBalance(staffId, year, tenantId);
  }

  async cancelLeave(id, tenantId) {
    const transaction = await sequelize.transaction();
    try {
      const application = await LeaveRepo.findById(id, tenantId, { transaction });

      if (["canceled", "rejected"].includes(application.status)) {
        throw new AppError(`Cannot cancel a leave application that is already ${application.status}`, 400);
      }

      const year = new Date(application.fromDate).getFullYear();
      const balances = await LeaveRepo.getLeaveBalance(application.staffId, year, tenantId);
      const userBalance = balances.find((b) => b.leaveTypeId === application.leaveTypeId);

      if (userBalance) {
        const totalDays = parseFloat(application.totalDays);

        if (application.status === "pending") {
          await userBalance.decrement("totalPending", {
            by: totalDays,
            transaction,
          });
        } else if (application.status === "approved") {
          await userBalance.decrement("totalUsed", {
            by: totalDays,
            transaction,
          });
        }
      }

      const canceledApplication = await LeaveRepo.cancelLeave(id, tenantId, { transaction });
      await transaction.commit();
      return canceledApplication;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}