"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";
import { updatePayoutInfo } from "../actions";

interface PayoutInfoFormWrapperProps {
  store: {
    nationalId: string | null;
    bankCardNumber: string | null;
    bankIban: string | null;
    bankInfoVerified: boolean;
  };
}

const formSchema = z.object({
  nationalId: z.string().length(10, "کد ملی باید دقیقاً ۱۰ رقم باشد."),
  bankCardNumber: z.string().length(16, "شماره کارت باید دقیقاً ۱۶ رقم باشد."),
  bankIban: z.string().length(24, "شماره شبا باید ۲۴ رقم (بدون IR) باشد."),
});

type FormValues = z.infer<typeof formSchema>;

export function PayoutInfoFormWrapper({ store }: PayoutInfoFormWrapperProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nationalId: store.nationalId || "",
      bankCardNumber: store.bankCardNumber || "",
      bankIban: store.bankIban?.replace("IR", "") || "",
    },
  });

  const { isSubmitting } = form.formState;

  const onSubmit = async (data: FormValues) => {
    // فراخوانی سرور اکشنی که قبلا با هم ساختیم
    const formData = new FormData();
    formData.append("nationalId", data.nationalId);
    formData.append("bankCardNumber", data.bankCardNumber);
    formData.append("bankIban", data.bankIban);

    const result = await updatePayoutInfo(
      { success: false, message: "" },
      formData
    );
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  const StatusAlert = () => {
    if (store.bankInfoVerified) {
      return (
        <Alert className="bg-green-50 border-green-300 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertTitle>تایید شده</AlertTitle>
          <AlertDescription>اطلاعات بانکی شما تایید شده است.</AlertDescription>
        </Alert>
      );
    }
    if (store.nationalId) {
      return (
        <Alert className="bg-yellow-50 border-yellow-300 dark:bg-yellow-950">
          <Clock className="h-4 w-4 text-yellow-600" />
          <AlertTitle>در انتظار بررسی</AlertTitle>
          <AlertDescription>
            اطلاعات شما برای بررسی ارسال شده است.
          </AlertDescription>
        </Alert>
      );
    }
    return (
      <Alert
        variant="destructive"
        className="bg-red-50 border-red-300 dark:bg-red-950"
      >
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>نیاز به اقدام</AlertTitle>
        <AlertDescription>
          برای فعال شدن تسویه حساب، لطفا اطلاعات بانکی خود را وارد کنید.
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>اطلاعات بانکی برای تسویه حساب</CardTitle>
        <CardDescription>
          این اطلاعات برای واریز وجه فروش‌های شما استفاده خواهد شد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <StatusAlert />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="nationalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>کد ملی</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="کد ملی ۱۰ رقمی"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bankCardNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>شماره کارت</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="شماره کارت ۱۶ رقمی"
                      disabled={isSubmitting}
                      dir="ltr"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bankIban"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>شماره شبا (IBAN)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        placeholder="24 رقم شماره شبا"
                        disabled={isSubmitting}
                        className="pl-10"
                        dir="ltr"
                      />
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                        IR
                      </span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "در حال ذخیره..." : "ذخیره و ارسال برای تایید"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
