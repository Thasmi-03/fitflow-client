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
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password too long."),
  role: z.enum(["user", "styler", "admin"]).default("user"),
});

type FormValues = z.infer<typeof formSchema>;

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function tryPost(url: string, payload: any) {
  try {
    const res = await axios.post(url, payload);
    console.log("[createUser] success", url, res.status, res.data);
    return res;
  } catch (err: any) {
    console.warn("[createUser] failed", url, err?.response?.status, err?.message);
    throw err;
  }
}

async function createUser(payload: Partial<FormValues>) {
  const candidates = [
    `${BASE}/api/user`,
    `${BASE}/api/users`,
    `${BASE}/user`,
    `${BASE}/users`,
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

export default function UserNewEditForm(): JSX.Element {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
    },
  });

  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(data: FormValues) {
    setSubmitting(true);
    toast.loading("Creating user...");

    try {
      const created = await createUser(data);
      toast.dismiss();
      toast.success("User created", {
        description: (
          <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
            <code>{JSON.stringify(created, null, 2)}</code>
          </pre>
        ),
      });
      form.reset();
    } catch (err: any) {
      toast.dismiss();
      console.error("create user error:", err);
      const message =
        err?.response?.status === 404
          ? "API endpoint not found (404). Check your API base/path."
          : err?.message ?? "Failed to create user";
      toast.error("Create failed", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>User Register</CardTitle>
        <CardDescription>Create a new user.</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="user-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="user-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your name"
                    autoComplete="name"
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
                  <FieldLabel htmlFor="user-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="user-email"
                    aria-invalid={fieldState.invalid}
                    placeholder="email@domain.com"
                    autoComplete="email"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="user-password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="user-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="role"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="user-role">Role</FieldLabel>
                  <select
                    {...field}
                    id="user-role"
                    aria-invalid={fieldState.invalid}
                    className="w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-offset-1"
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  >
                    <option value="user">User</option>
                    <option value="styler">Styler</option>
                    <option value="admin">Admin</option>
                  </select>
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
            onClick={() => {
              form.reset();
            }}
            disabled={submitting}
          >
            Reset
          </Button>

          <Button type="submit" form="form-rhf-demo" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
