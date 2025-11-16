"use client";
import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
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

import { createOccasion } from "@/services/occasion";

// ---------------- Zod Schema ----------------
const formSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  title: z.string().min(1, "Title is required"),
  type: z.array(z.string()).optional().default([]),
  date: z
    .string()
    .min(1, "Date is required")
    .transform((s) => {
      const d = new Date(s);
      if (isNaN(d.getTime())) throw new Error("Invalid date");
      return d.toISOString();
    }),
  location: z.string().optional().nullable(),
  dressCode: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  clothesList: z.preprocess((val) => {
    if (typeof val === "string") {
      const s = val.trim();
      if (!s) return [];
      return s.split(",").map((x) => x.trim()).filter(Boolean);
    }
    return val ?? [];
  }, z.array(z.string()).optional().default([])),
});

export type OccasionFormValues = z.infer<typeof formSchema>;

// ---------------- Component ----------------
export default function OccasionNewForm() {
  const form = useForm<any>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: "",
      title: "",
      type: [],
      date: "",
      location: "",
      dressCode: "",
      notes: "",
      clothesList: "",
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  const onSubmit = async (data: OccasionFormValues) => {
    setSubmitting(true);
    toast.loading("Creating occasion...");
    try {
      const created = await createOccasion(data);
      toast.dismiss();
      toast.success("Occasion created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(created, null, 2)}</code>
          </pre>
        ),
      });
      form.reset();
      window.dispatchEvent(new CustomEvent("occasion:deleted")); // refresh list
    } catch (err: any) {
      toast.dismiss();
      console.error("Create occasion error:", err);
      const status = err?.response?.status;
      const message =
        status === 404
          ? "API endpoint not found (404). Check your API base/path."
          : err?.message ?? "Failed to create occasion";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>Add Occasion</CardTitle>
        <CardDescription>Register a new occasion.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-occasion" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            {/** User ID */}
            <Controller
              name="userId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="occasion-userId">User ID</FieldLabel>
                  <Input {...field} id="occasion-userId" placeholder="User ObjectId" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/** Title */}
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="occasion-title">Title</FieldLabel>
                  <Input {...field} id="occasion-title" placeholder="e.g., John's Wedding" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/** Type */}
            <Controller
              name="type"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Type</FieldLabel>
                  <div className="flex flex-col gap-2">
                    {["wedding", "party", "meeting", "formal", "casual", "other"].map((t) => (
                      <label key={t} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={field.value?.includes(t)}
                          onChange={(e) => {
                            const current: string[] = Array.isArray(field.value) ? field.value : [];
                            const newValue = e.target.checked
                              ? [...current, t]
                              : current.filter((x) => x !== t);
                            field.onChange(newValue);
                          }}


                        />
                        <span className="capitalize">{t}</span>
                      </label>
                    ))}
                  </div>
                </Field>
              )}
            />

            {/** Date */}
            <Controller
              name="date"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="occasion-date">Date</FieldLabel>
                  <Input {...field} id="occasion-date" type="date" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/** Location */}
            <Controller
              name="location"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="occasion-location">Location</FieldLabel>
                  <Input
                    {...field}
                    id="occasion-location"
                    placeholder="Venue or address"
                    value={field.value ?? ""}   // <-- ensure string
                  />

                </Field>
              )}
            />

            {/** Dress Code */}
            <Controller
              name="dressCode"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="occasion-dressCode">Dress Code</FieldLabel>
                  <Input
                    {...field}
                    id="occasion-dressCode"
                    placeholder="e.g., Formal, Smart casual"
                    value={field.value ?? ""}
                  />
                </Field>
              )}
            />

            {/** Notes */}
            <Controller
              name="notes"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="occasion-notes">Notes</FieldLabel>
                  <Input
                    {...field}
                    id="occasion-notes"
                    placeholder="Optional notes"
                    value={field.value ?? ""}
                  />
                </Field>
              )}
            />

            {/** Clothes List */}
            <Controller
              name="clothesList"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="occasion-clothes">Clothes List (comma separated IDs)</FieldLabel>
                  <Input {...field} id="occasion-clothes" placeholder="64aa...01, 64aa...02" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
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
          <Button type="submit" form="form-occasion" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
