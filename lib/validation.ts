import { z } from "zod";

// Identity = information only (owner's rule): name, phone, town, birthdate,
// email. No document or file uploads anywhere in registration or admin.
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Non an twò kout").max(120),
  email: z.string().trim().toLowerCase().email("Imèl la pa valab"),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  town: z.string().trim().max(120).optional().or(z.literal("")),
  birthdate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Dat nesans la dwe nan fòma AAAA-MM-JJ"),
  password: z.string().min(8, "Modpas la dwe gen omwen 8 karaktè").max(200),
  // Honeypot: a hidden field real people leave empty.
  website: z.string().max(0).optional().or(z.literal("")),
});

// One-time owner setup (/setup): the owner creates his own ADMIN account
// with his own password, in his own browser. Stronger minimum than student
// registration — this password guards the whole registry.
export const setupSchema = z.object({
  name: z.string().trim().min(2, "Non an twò kout").max(120),
  email: z.string().trim().toLowerCase().email("Imèl la pa valab"),
  password: z.string().min(10, "Modpas la dwe gen omwen 10 karaktè").max(200),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(200), // studentNumber OR email
  password: z.string().min(1).max(200),
});

export const progressSchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean(),
});

export const adminActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("toggle-status") }),
  z.object({
    action: z.literal("reset-password"),
    newPassword: z.string().min(8, "Modpas la dwe gen omwen 8 karaktè").max(200),
  }),
  z.object({
    action: z.literal("update-email"),
    email: z.string().trim().toLowerCase().email("Imèl la pa valab"),
  }),
]);
