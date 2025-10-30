"use client";

import { Heading } from "@/components/ui/heading";
import { DataTable } from "@/components/ui/data-table";
import { VerificationColumn, columns } from "./columns";

interface VerificationClientProps {
  data: VerificationColumn[];
}

export const VerificationClient: React.FC<VerificationClientProps> = ({
  data,
}) => {
  return (
    <>
      <Heading
        title={`درخواست‌های در انتظار تایید (${data.length})`}
        description="اطلاعات بانکی فروشگاه‌های زیر را بررسی و تایید یا رد کنید."
      />
      <DataTable searchKey="storeName" columns={columns} data={data} />
    </>
  );
};
