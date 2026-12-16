import { z } from "zod";

/**
 * Server-side schemas for admin input (rulebook rule 4: all external input is
 * validated on the server, even when the client validated it too).
 */

const searchValue = z
  .string()
  .trim()
  .max(100)
  // Strip PostgREST filter metacharacters so the search term cannot alter
  // the `.or()` filter expression sent to Supabase.
  .transform((value) => value.replace(/[,()*%\\]/g, ""))
  .transform((value) => value.replace(/\s+/g, " "));

export const bookingStatusValues = [
  "pending",
  "approved",
  "rescheduled",
  "rejected",
] as const;
export type BookingStatus = (typeof bookingStatusValues)[number];

export const inquiryStatusValues = [
  "new",
  "read",
  "replied",
  "archived",
] as const;
export type InquiryStatus = (typeof inquiryStatusValues)[number];

const pageValue = z.coerce.number().int().min(1).max(10000).catch(1);
const pageSizeValue = z.coerce.number().int().min(1).max(100).catch(20);

export const bookingFiltersSchema = z.object({
  status: z.enum([...bookingStatusValues, "all"]).catch("all"),
  search: searchValue.optional().default(""),
  page: pageValue,
  pageSize: pageSizeValue,
});

export const inquiryFiltersSchema = z.object({
  status: z.enum([...inquiryStatusValues, "all"]).catch("all"),
  search: searchValue.optional().default(""),
  page: pageValue,
  pageSize: pageSizeValue,
});

const dateValue = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");
const timeValue = z
  .string()
  .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Time must be HH:MM");

export const bookingUpdateSchema = z
  .object({
    status: z.enum(bookingStatusValues),
    confirmedDate: dateValue.nullish(),
    confirmedTime: timeValue.nullish(),
    adminNotes: z.string().trim().max(2000).nullish(),
  })
  .superRefine((value, ctx) => {
    if (
      (value.status === "approved" || value.status === "rescheduled") &&
      (!value.confirmedDate || !value.confirmedTime)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmedDate"],
        message: "Confirmed date and time are required",
      });
    }
  });

export const inquiryUpdateSchema = z.object({
  status: z.enum(inquiryStatusValues),
});

const serviceSlug = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers and single hyphens",
  );

export const serviceCreateSchema = z.object({
  slug: serviceSlug,
  name: z.string().trim().min(2).max(120),
  summary: z.string().trim().max(500).nullish(),
  sort_order: z.coerce.number().int().min(0).max(9999).catch(0),
  is_published: z.boolean().catch(false),
});

export const serviceUpdateSchema = serviceCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "No fields to update",
  });

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

export type BookingUpdateInput = z.infer<typeof bookingUpdateSchema>;
export type InquiryUpdateInput = z.infer<typeof inquiryUpdateSchema>;
export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
