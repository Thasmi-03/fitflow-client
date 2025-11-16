"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import * as z from "zod";



import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";  


import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  amount: z.coerce.number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0"),

  currency: z.string().optional().default("USD"),
  method: z.enum(["card", "paypal", "stripe", "bank_transfer", "inapp"]).default("card"),
  status: z.enum(["pending", "completed", "failed", "refunded"]).default("pending"),
  description: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof formSchema>;

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function createOrUpdatePayment(payload: Partial<PaymentFormValues>, id?: string) {
  const url = id ? `${BASE}/api/payments/${id}` : `${BASE}/api/payments`;
  const method = id ? "PUT" : "POST";
  try {
    const res = await axios({ url, method, data: payload });
    return res.data;
  } catch (err: any) {
    console.error("[PaymentForm] error", err?.response?.data ?? err.message);
    throw err;
  }
}

export default function PaymentNewEditForm({
  defaultValues,
  paymentId,
}: {
  defaultValues?: Partial<PaymentFormValues>;
  paymentId?: string;
}) {
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: "",
      amount: defaultValues?.amount ? Number(defaultValues.amount) : 0,
      currency: "USD",
      method: "card",
      status: "pending",
      description: "",
      ...defaultValues,
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(values: PaymentFormValues) {
    setSubmitting(true);
    toast.loading(paymentId ? "Updating payment..." : "Creating payment...");
    try {
      const createdOrUpdated = await createOrUpdatePayment(values, paymentId);
      toast.dismiss();
      toast.success(paymentId ? "Payment updated" : "Payment created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(createdOrUpdated, null, 2)}</code>
          </pre>
        ),
      });
      form.reset(createdOrUpdated);
    } catch (err: any) {
      toast.dismiss();
      toast.error("Failed", {
        description: err?.response?.data?.message ?? err?.message ?? "Unknown error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>{paymentId ? "Edit Payment" : "New Payment"}</CardTitle>
        <CardDescription>
          {paymentId ? "Update existing payment" : "Create a new payment"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-payment" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="userId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="payment-userId">User ID</FieldLabel>
                  <Input {...field} id="payment-userId" placeholder="User ObjectId" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="amount"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="payment-amount">Amount</FieldLabel>
                  <Input {...field} id="payment-amount" type="number" min={0} step={0.01} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="currency"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="payment-currency">Currency</FieldLabel>
                  <Input {...field} id="payment-currency" placeholder="USD" />
                </Field>
              )}
            />

            <Controller
              name="method"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Payment Method</FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value || "card"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="stripe">Stripe</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="inapp">In-App</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />



            <Controller
              name="status"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="payment-status">Status</FieldLabel>
                  <Select {...field} id="payment-status">
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="payment-description">Description</FieldLabel>
                  <Input {...field} id="payment-description" placeholder="Optional" />
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <div className="flex w-full items-center justify-between gap-2">
          <Button type="button" variant="outline" onClick={() => form.reset()} disabled={submitting}>
            Reset
          </Button>

          <Button type="submit" form="form-payment" disabled={submitting}>
            {submitting ? "Submitting..." : paymentId ? "Update Payment" : "Create Payment"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
