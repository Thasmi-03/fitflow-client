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
  // partner is derived from auth token on the backend, so no partner id here
  image: z.string().min(1, "Image URL is required").trim(),
  name: z.string().min(1, "Name is required").trim(),
  category: z.enum(["top", "bottom", "dress", "outerwear", "shoes", "accessory", "other"]),
  brand: z.string().optional().trim(),
  color: z.string().optional().transform((s) =>
    typeof s === "string" && s.trim().length > 0
      ? s.split(",").map((c) => c.trim()).filter(Boolean)
      : []
  ),
  material: z.string().optional().trim(),
  size: z.string().optional().trim(),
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
});

type FormValues = z.infer<typeof formSchema>;

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function tryPost(url: string, payload: any) {
  try {
    const res = await axios.post(url, payload);
    console.log("[createPartnerCloth] success", url, res.status, res.data);
    return res;
  } catch (err: any) {
    console.warn("[createPartnerCloth] failed", url, err?.response?.status, err?.message);
    throw err;
  }
}

async function createPartnerCloth(payload: Partial<FormValues>) {
  const candidates = [
    `${BASE}/api/partner-clothes`,
    `${BASE}/api/partner/clothes`,
    `${BASE}/api/clothes`, // fallback if your API still uses /api/clothes for partner creation
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const res = await tryPost(url, payload);
      if (res?.status && (res.status === 200 || res.status === 201)) {
        return res.data;
      }
    } catch (err) {
      // try next endpoint
    }
  }

  throw new Error("No API endpoint accepted the request (tried several candidates).");
}

export default function PartnerClothesNewEditForm(): JSX.Element {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      image: "",
      name: "",
      category: "other",
      brand: "",
      color: "",
      material: "",
      size: "",
      season: "all",
      occasionTags: "",
      purchasedAt: "",
      usageCount: 0,
      price: 0,
      wearable: true,
      isArchived: false,
      visibility: "private",
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(raw: FormValues) {
    setSubmitting(true);
    toast.loading("Creating partner clothes item...");

    try {
      const payload = raw as any;
      // server should set ownerId from auth token, so we don't include partner id here
      const created = await createPartnerCloth(payload);
      toast.dismiss();
      toast.success("Partner cloth created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(created, null, 2)}</code>
          </pre>
        ),
      });
      form.reset();
    } catch (err: any) {
      toast.dismiss();
      console.error("create partner cloth error:", err);
      const message =
        err?.response?.status === 404
          ? "API endpoint not found (404). Check your API base/path."
          : err?.message ?? "Failed to create partner cloth";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>Add Partner Cloth</CardTitle>
        <CardDescription>Register a new cloth item for the authenticated partner.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-partner-cloth" onSubmit={form.handleSubmit(onSubmit)}>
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

            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="cloth-name">Name</FieldLabel>
                  <Input {...field} id="cloth-name" placeholder="Blue denim jacket" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="category"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-category">Category</FieldLabel>
                  <Select {...field} id="cloth-category">
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="dress">Dress</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="shoes">Shoes</option>
                    <option value="accessory">Accessory</option>
                    <option value="other">Other</option>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="brand"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-brand">Brand</FieldLabel>
                  <Input {...field} id="cloth-brand" />
                </Field>
              )}
            />

            <Controller
              name="color"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-color">Colors (comma separated)</FieldLabel>
                  <Input {...field} id="cloth-color" placeholder="blue, navy" />
                </Field>
              )}
            />

            <Controller
              name="material"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-material">Material</FieldLabel>
                  <Input {...field} id="cloth-material" />
                </Field>
              )}
            />

            <Controller
              name="size"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-size">Size</FieldLabel>
                  <Input {...field} id="cloth-size" />
                </Field>
              )}
            />

            <Controller
              name="season"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-season">Season (comma separated)</FieldLabel>
                  <Input {...field} id="cloth-season" placeholder="spring, summer, all" />
                </Field>
              )}
            />

            <Controller
              name="occasionTags"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-occasion">Occasion tags (comma separated)</FieldLabel>
                  <Input {...field} id="cloth-occasion" placeholder="casual, office" />
                </Field>
              )}
            />

            <Controller
              name="purchasedAt"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-purchasedAt">Purchased at</FieldLabel>
                  <Input {...field} id="cloth-purchasedAt" type="date" />
                </Field>
              )}
            />

            <Controller
              name="usageCount"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-usageCount">Usage count</FieldLabel>
                  <Input {...field} id="cloth-usageCount" type="number" min={0} />
                </Field>
              )}
            />

            <Controller
              name="price"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-price">Price</FieldLabel>
                  <Input {...field} id="cloth-price" type="number" min={0} step="0.01" />
                </Field>
              )}
            />

            <Controller
              name="visibility"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-visibility">Visibility</FieldLabel>
                  <Select {...field} id="cloth-visibility">
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="wearable"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-wearable">Wearable</FieldLabel>
                  <div className="flex items-center space-x-2">
                    <Input
                      {...field}
                      id="cloth-wearable"
                      type="checkbox"
                      checked={!!field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    <span>{field.value ? "Yes" : "No"}</span>
                  </div>
                </Field>
              )}
            />

            <Controller
              name="isArchived"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="cloth-archived">Archived</FieldLabel>
                  <div className="flex items-center space-x-2">
                    <Input
                      {...field}
                      id="cloth-archived"
                      type="checkbox"
                      checked={!!field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    <span>{field.value ? "Yes" : "No"}</span>
                  </div>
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

          <Button type="submit" form="form-partner-cloth" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
