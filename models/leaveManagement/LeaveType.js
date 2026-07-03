import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";
import { withTenant } from "../withTenant.js";

export const LeaveType = sequelize.define(
  "LeaveType",
  withTenant({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: "e.g. Annual Leave, Sick Leave, Casual Leave",
    },
    code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      comment: "Short code e.g. AL, SL, CL",
    },
    annualQuota: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
      defaultValue: 0,
      comment: "Total days allowed per year",
    },
    isPaid: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: "Whether this leave type is paid or unpaid",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }),
  {
    timestamps: true,
    underscored: true,
    tableName: "leave_types",
  },
);
