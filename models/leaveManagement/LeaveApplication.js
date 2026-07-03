import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";
import { withTenant } from "../withTenant.js";

export const LeaveApplication = sequelize.define(
  "LeaveApplication",
  withTenant({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    staffId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "staff", key: "id" },
    },
    leaveTypeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "leave_types", key: "id" },
    },
    fromDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    toDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    totalDays: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
      comment: "Calculated number of working days",
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("pending", "approved", "rejected", "canceled"),
      defaultValue: "pending",
    },
    reviewedById: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      comment: "Manager/Admin who approved or rejected",
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewNote: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: "Reason for rejection or approval note",
    },
  }),
  {
    timestamps: true,
    underscored: true,
    tableName: "leave_applications",
    indexes: [
      // ...tenantIndex(["staff_id", "status"]),
      // ...tenantIndex(["from_date", "to_date"]),
    ],
  },
);
