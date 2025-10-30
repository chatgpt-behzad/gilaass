"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modals/alert-modal"; // یک مودال عمومی برای تایید
import { VerificationColumn } from "./columns";
import { verifyBankAccount } from "../actions"; // سرور اکشن ما

interface CellActionProps {
  data: VerificationColumn;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  const handleAction = async () => {
    if (!action) return;

    setLoading(true);
    const isApproved = action === "approve";
    const result = await verifyBankAccount(data.id, isApproved);

    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
    setLoading(false);
    setOpen(false);
  };

  return (
    <>
      {/* مودال برای تایید نهایی عملیات */}
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handleAction}
        loading={loading}
        title={action === "approve" ? "تایید اطلاعات" : "رد اطلاعات"}
        description={`آیا از ${
          action === "approve" ? "تایید کردن" : "رد کردن"
        } اطلاعات بانکی این فروشگاه اطمینان دارید؟`}
      />

      <div className="flex items-center gap-x-2">
        {/* دکمه تایید */}
        <Button
          size="sm"
          variant="outline"
          className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white"
          onClick={() => {
            setAction("approve");
            setOpen(true);
          }}
        >
          <Check className="h-4 w-4" />
        </Button>

        {/* دکمه رد */}
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            setAction("reject");
            setOpen(true);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </>
  );
};
