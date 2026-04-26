import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  ownerName: z.string().min(2, "Owner name is required"),
  address: z.string().min(5, "Address is required"),
  whatsapp: z.string().min(10, "Valid WhatsApp number is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  plan: z.string().default("basic"),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price must be positive"),
  imageUrl: z.string().url().optional().nullable().or(z.literal("")),
  available: z.boolean().default(true),
});

export const orderSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  address: z.string().min(5, "Address is required"),
  deliveryOption: z.enum(["pickup", "maxim"]),
  paymentMethod: z.enum(["bank_transfer", "qris"]),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().min(1),
      })
    )
    .min(1, "At least one item is required"),
  notes: z.string().optional(),
  paymentProofUrl: z.string().url().optional().or(z.literal("")),
});

export const paymentMethodSchema = z.object({
  type: z.enum(["bank_transfer", "qris"]),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  accountHolder: z.string().optional(),
  qrisImageUrl: z.string().url().optional().nullable().or(z.literal("")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type PaymentMethodInput = z.infer<typeof paymentMethodSchema>;
