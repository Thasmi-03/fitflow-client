"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
// import { createStyler } from "@/services/styler";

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
  userId: z.string().min(1, "User id is required"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  bio: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  age: z.number().int().positive().optional().or(z.string().optional().transform((s) => (s ? Number(s) : undefined))),
  country: z.string().optional(),
  skinTone: z.string().optional(),
  mood: z.string().optional(),
  ratingAvg: z.number().min(0).max(5).optional().or(z.string().optional().transform((s) => (s ? Number(s) : undefined))),
});

type FormValues = z.infer<typeof formSchema>;

export default function StylerNewForm(): JSX.Element {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: "",
      name: "",
      bio: "",
      gender: "other",
      age: undefined,
      country: "",
      skinTone: "",
      mood: "",
      ratingAvg: 0,
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(data: FormValues) {
    setSubmitting(true);
    toast.loading("Creating styler...");
    try {
      const payload = data as any;
      const created = await createStyler(payload);
      toast.dismiss();
      toast.success("Styler created", {
        description: <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4"><code>{JSON.stringify(created, null, 2)}</code></pre>,
      });
      form.reset();
    } catch (err: any) {
      toast.dismiss();
      console.error("create styler error:", err);
      const message = err?.response?.status === 404 ? "API endpoint not found (404)." : err?.message ?? "Failed to create styler";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>Create Styler</CardTitle>
        <CardDescription>Register a new styler.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-styler" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller name="userId" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="styler-userId">User (id)</FieldLabel>
                <Input {...field} id="styler-userId" placeholder="User ObjectId" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="name" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="styler-name">Name</FieldLabel>
                <Input {...field} id="styler-name" placeholder="Full name" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="bio" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-bio">Bio</FieldLabel>
                <Input {...field} id="styler-bio" placeholder="Short bio" />
              </Field>
            )} />

            <Controller name="gender" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-gender">Gender</FieldLabel>
                <select {...field} id="styler-gender" className="rounded border px-2 py-1">
                  <option value="male">male</option>
                  <option value="female">female</option>
                  <option value="other">other</option>
                </select>
              </Field>
            )} />

            <Controller name="age" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-age">Age</FieldLabel>
                <Input {...field} id="styler-age" type="number" min={0} />
              </Field>
            )} />

            <Controller name="country" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-country">Country</FieldLabel>
                <Input {...field} id="styler-country" />
              </Field>
            )} />

            <Controller name="skinTone" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-skinTone">Skin tone</FieldLabel>
                <Input {...field} id="styler-skinTone" placeholder="e.g. fair, medium, deep" />
              </Field>
            )} />

            <Controller name="mood" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-mood">Mood</FieldLabel>
                <Input {...field} id="styler-mood" placeholder="e.g. cheerful, moody" />
              </Field>
            )} />

            <Controller name="ratingAvg" control={form.control} render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="styler-rating">Rating (0-5)</FieldLabel>
                <Input {...field} id="styler-rating" type="number" min={0} max={5} step={0.1} />
              </Field>
            )} />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <div className="flex w-full items-center justify-between gap-2">
          <Button type="button" variant="outline" onClick={() => form.reset()} disabled={submitting}>Reset</Button>
          <Button type="submit" form="form-styler" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
