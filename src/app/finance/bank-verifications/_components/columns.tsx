"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";

// تعریف نوع داده برای هر ردیف از جدول
export type VerificationColumn = {
  id: string; // شناسه فروشگاه
  storeName: string;
  ownerName: string;
  ownerMobile: string;
  nationalId: string;
  bankCardNumber: string;
  bankIban: string;
  lastUpdate: string;
};

// تعریف ستون‌های جدول
export const columns: ColumnDef<VerificationColumn>[] = [
  {
    accessorKey: "storeName",
    header: "نام فروشگاه",
  },
  {
    accessorKey: "ownerName",
    header: "نام مالک",
  },
  {
    accessorKey: "ownerMobile",
    header: "موبایل مالک",
  },
  {
    accessorKey: "nationalId",
    header: "کد ملی",
  },
  {
    accessorKey: "bankCardNumber",
    header: "شماره کارت",
  },
  {
    accessorKey: "bankIban",
    header: "شماره شبا",
  },
  {
    accessorKey: "lastUpdate",
    header: "تاریخ درخواست",
  },
  {
    id: "actions",
    header: "عملیات",
    // سلول عملیات که دکمه‌های تایید و رد را رندر می‌کند
    cell: ({ row }) => <CellAction data={row.original} />,
  },
];
