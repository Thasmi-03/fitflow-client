"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import * as z from "zod";

import { Button } from "@/components/ui/button";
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
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().optional(),
  location: z.string().optional(),
  partnershipFee: z
    .number({ invalid_type_error: "Fee must be a number" })
    .min(0, "Fee must be >= 0")
    .optional(),
});

type FormValues = z.infer<typeof formSchema>;

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function tryPost(url: string, payload: any) {
  try {
    const res = await axios.post(url, payload);
    console.log("[createPartner] success", url, res.status, res.data);
    return res;
  } catch (err: any) {
    console.warn("[createPartner] failed", url, err?.response?.status, err?.message);
    throw err;
  }
}

async function createPartner(payload: Partial<FormValues>) {
  const candidates = [
    `${BASE}/api/partner`,
    `${BASE}/api/partners`,
    `${BASE}/partner`,
    `${BASE}/partners`,
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const res = await tryPost(url, payload);
      if (res?.status && (res.status === 200 || res.status === 201)) {
        return res.data;
      }
    } catch (err) {}
  }

  throw new Error("No API endpoint accepted the request (tried several candidates).");
}

export default function PartnerNewForm(): JSX.Element {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      location: "",
      partnershipFee: 0,
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(data: FormValues) {
    setSubmitting(true);
    toast.loading("Creating partner...");

    try {
      const created = await createPartner(data);
      toast.dismiss();
      toast.success("Partner created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(created, null, 2)}</code>
          </pre>
        ),
      });
      form.reset();
    } catch (err: any) {
      toast.dismiss();
      console.error("create partner error:", err);
      const message =
        err?.response?.status === 404
          ? "API endpoint not found (404). Check your API base/path."
          : err?.message ?? "Failed to create partner";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Partner Register</CardTitle>
        <CardDescription>Create a new partner.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-partner" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="partner-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="partner-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter name"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="partner-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="partner-email"
                    aria-invalid={fieldState.invalid}
                    placeholder="email@domain.com"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="phone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="partner-phone">Phone</FieldLabel>
                  <Input {...field} id="partner-phone" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="location"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="partner-location">Location</FieldLabel>
                  <Input {...field} id="partner-location" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="partnershipFee"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="partner-fee">Partnership Fee</FieldLabel>
                  <Input
                    {...field}
                    id="partner-fee"
                    type="number"
                    aria-invalid={fieldState.invalid}
                    min={0}
                    step={0.01}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={submitting}
          >
            Reset
          </Button>

          <Button type="submit" form="form-partner" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
