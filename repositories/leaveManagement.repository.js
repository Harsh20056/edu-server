import { LeaveApplication, LeaveType, LeaveBalance } from "../models/index.js";
import { BaseRepository } from "./base.repository.js";


export class LeaveManagementRepository extends BaseRepository{
    constructor (){
        super(LeaveApplication)
    }

    async getAllLeaveTypes(tenantId){
        return await LeaveType.findAll({
            where: { tenantId, isActive: true }
        });
    }

    async getLeaveByStaff(staffId, tenantId){
        return await this.findAll(tenantId, { staffId }, { include: ["leaveType"] });
    }

    async applyLeave(data, options = {}){
        return await this.create(data, options);
    }

    async updateLeaveStatus(id, tenantId, status, reviewData, options = {}){
        return await this.update(id, tenantId, {
            status,
            reviewedById: reviewData.reviewedById,
            reviewedAt: new Date(),
            reviewNote: reviewData.reviewNote
        }, options);
    }

    async getLeaveBalance (staffId, year, tenantId){
        return await LeaveBalance.findAll({
            where: { staffId, year, tenantId },
            include: ["leaveType"]
        });
    }

    async cancelLeave(id, tenantId, options = {}){
        return await this.update(id, tenantId, { status: "canceled" }, options);
    }
}