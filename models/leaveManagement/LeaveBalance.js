import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";
import { withTenant } from "../withTenant.js";

export const LeaveBalance = sequelize.define(
  "LeaveBalance",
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
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "Calendar year e.g. 2025",
    },
    totalAllocated: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
      defaultValue: 0,
      comment: "Total days allocated for this leave type in this year",
    },
    totalUsed: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
      defaultValue: 0,
      comment: "Total days consumed (approved leaves)",
    },
    totalPending: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
      defaultValue: 0,
      comment: "Days from pending (not yet decided) applications",
    },
    remaining: {
      type: DataTypes.VIRTUAL,
      get() {
        return (
          parseFloat(this.totalAllocated) -
          parseFloat(this.totalUsed) -
          parseFloat(this.totalPending)
        );
      },
      comment: "Computed: totalAllocated - totalUsed - totalPending",
    },
  }),
  {
    timestamps: true,
    underscored: true,
    tableName: "leave_balances",
  },
);
