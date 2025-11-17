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
import { Select } from "@/components/ui/select";

const formSchema = z.object({
  image: z.string().min(1, "Image URL is required").trim(),
  name: z.string().min(1, "Name is required").trim(),
  category: z.enum([
    "top",
    "bottom",
    "dress",
    "outerwear",
    "shoes",
    "accessory",
    "other",
  ]),
  brand: z.string().optional().transform((val) => (typeof val === "string" ? val.trim() : "")),
  color: z
    .string()
    .optional()
    .transform((s) =>
      typeof s === "string" && s.trim().length > 0
        ? s.split(",").map((c) => c.trim()).filter(Boolean)
        : []
    ),
  material: z.string().optional().transform((val) => (typeof val === "string" ? val.trim() : "")),
  size: z.string().optional().transform((val) => (typeof val === "string" ? val.trim() : "")),
  season: z
    .string()
    .optional()
    .transform((s) =>
      typeof s === "string" && s.trim().length > 0
        ? s.split(",").map((c) => c.trim()).filter(Boolean)
        : ["all"]
    ),
  occasionTags: z
    .string()
    .optional()
    .transform((s) =>
      typeof s === "string" && s.trim().length > 0
        ? s.split(",").map((c) => c.trim()).filter(Boolean)
        : []
    ),
  purchasedAt: z.string().optional().transform((s) => (s ? new Date(s).toISOString() : undefined)),
  usageCount: z
    .union([z.number().int().nonnegative().optional(), z.string().optional()])
    .optional()
    .transform((v) => {
      if (typeof v === "number") return v;
      if (typeof v === "string") return v ? Number(v) : 0;
      return 0;
    }),
  price: z.preprocess((v) => (v === "" || v === undefined ? 0 : Number(v)), z.number().nonnegative()),
  wearable: z.boolean().optional().default(true),
  isArchived: z.boolean().optional().default(false),
  visibility: z.enum(["public", "private"]).default("private"),
  ownerId: z.string().optional().transform((val) => (typeof val === "string" ? val.trim() : "")),
});

type FormValues = z.infer<typeof formSchema>;

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function tryPost(url: string, payload: any) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await axios.post(url, payload, { headers });
    return res;
  } catch (err: any) {
    throw err;
  }
}

async function createCloth(payload: Partial<FormValues>) {
  const candidates = [
    `${BASE}/api/clothes`,
    `${BASE}/api/clothes/new`,
    `${BASE}/api/items/clothes`,
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const res = await tryPost(url, payload);
      if (res?.status && (res.status === 200 || res.status === 201)) {
        return res.data;
      }
    } catch (err) {
      // try next candidate
    }
  }

  throw new Error("No API endpoint accepted the request.");
}

export default function ClothesNewEditForm(): JSX.Element {
  const [submitting, setSubmitting] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      image: "",
      name: "",
      category: "other",
      brand: "",
      color: [],
      material: "",
      size: "",
      season: ["all"] as unknown as string, // schema expects string input which transforms to array
      occasionTags: [],
      purchasedAt: "",
      usageCount: 0,
      price: 0,
      wearable: true,
      isArchived: false,
      visibility: "private",
      ownerId: "",
    },
  });

  async function onSubmit(raw: FormValues) {
    setSubmitting(true);
    toast.loading("Creating cloth item...");

    try {
      const payload = raw as any;
      const created = await createCloth(payload);
      toast.dismiss();
      toast.success("Cloth created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(created, null, 2)}</code>
          </pre>
        ),
      });
      form.reset();
    } catch (err: any) {
      toast.dismiss();
      const message =
        err?.response?.status === 404
          ? "API endpoint not found (404)."
          : err?.message ?? "Failed to create cloth";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>Add Cloth</CardTitle>
        <CardDescription>Register a new cloth item.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-cloth" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="image"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="cloth-image">Image URL</FieldLabel>
                  <Input {...field} id="cloth-image" placeholder="https://.../1.jpg" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="cloth-name">Name</FieldLabel>
                  <Input {...field} id="cloth-name" placeholder="e.g. Blue Denim Jacket" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <Controller
              name="category"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-category">Category</FieldLabel>
                  <Select {...field} id="cloth-category" options={[
                    { value: "top", label: "Top" },
                    { value: "bottom", label: "Bottom" },
                    { value: "dress", label: "Dress" },
                    { value: "outerwear", label: "Outerwear" },
                    { value: "shoes", label: "Shoes" },
                    { value: "accessory", label: "Accessory" },
                    { value: "other", label: "Other" },
                  ]}/>
                </Field>
              )}
            />
          </FieldGroup>

          {/* add more fields as needed similarly (brand, color, price, etc.) */}

        </form>
      </CardContent>

      <CardFooter>
        <div className="flex w-full items-center justify-between gap-2">
          <Button type="button" variant="outline" onClick={() => form.reset()} disabled={submitting}>
            Reset
          </Button>

          <Button type="submit" form="form-cloth" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
