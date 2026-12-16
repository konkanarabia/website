import { z } from 'zod';
import { nameSchema, emailSchema, optionalPhoneSchema } from './validations';

export const portalRegisterSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: optionalPhoneSchema,
    city: z.string().trim().max(80).optional().or(z.literal('')),
    country: z.string().trim().max(80).optional().or(z.literal('')),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password cannot exceed 128 characters')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const portalLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter your account email address').toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, 'Invalid or missing reset token'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password cannot exceed 128 characters')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const customerProfileUpdateSchema = z.object({
  name: nameSchema,
  phone: optionalPhoneSchema,
  city: z.string().trim().max(80).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  preferredCurrency: z.enum(['INR', 'USD', 'AED', 'EUR', 'GBP']).default('INR'),
});

export const customerBookingRequestSchema = z.object({
  division: z.enum(['holiday', 'hospitality', 'pednecar', 'visa', 'event', 'restaurant']),
  itemTitle: z.string().trim().min(3, 'Package or service name is required').max(160),
  destination: z.string().trim().max(120).optional().or(z.literal('')),
  startDate: z.string().trim().min(4, 'Preferred start date is required'),
  endDate: z.string().trim().optional().or(z.literal('')),
  travelers: z.coerce.number().int().min(1).max(200),
  notes: z.string().trim().max(1500).optional().or(z.literal('')),
});

export const supportTicketCreateSchema = z.object({
  category: z.enum(['booking', 'payment', 'visa', 'transport', 'general']),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
  priority: z.enum(['normal', 'high']).default('normal'),
});

export const customerFeedbackSchema = z.object({
  serviceDivision: z.string().trim().min(2).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  feedback: z.string().trim().min(10, 'Please share at least 10 characters of feedback').max(2000),
});
