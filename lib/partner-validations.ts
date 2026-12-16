import { z } from 'zod';
import { nameSchema, emailSchema, phoneSchema } from './validations';

export const PARTNER_TYPES = [
  'Hotels',
  'Resorts',
  'Vehicle Owners',
  'Drivers',
  'Travel Agents',
  'Restaurant Franchisees',
  'Tourism Operators',
  'Business Partners',
] as const;

export const partnerRegisterSchema = z
  .object({
    companyName: z.string().trim().min(2, 'Company or operator name is required').max(140),
    contactName: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    partnerType: z.enum(PARTNER_TYPES),
    city: z.string().trim().min(2, 'Operating city is required').max(80),
    country: z.string().trim().min(2, 'Country is required').max(80).default('India'),
    licenseOrGstNumber: z.string().trim().max(80).optional().or(z.literal('')),
    website: z
      .string()
      .trim()
      .optional()
      .or(z.literal(''))
      .refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Website must start with http:// or https://'),
    summary: z.string().trim().min(15, 'Briefly describe your fleet, property, or services (min 15 chars)').max(2000),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include a letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const partnerProfileUpdateSchema = z.object({
  companyName: z.string().trim().min(2).max(140),
  contactName: nameSchema,
  phone: phoneSchema,
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  licenseOrGstNumber: z.string().trim().max(80).optional().or(z.literal('')),
  website: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Website must start with http:// or https://'),
  summary: z.string().trim().min(10).max(2000),
});

export const partnerServiceSchema = z.object({
  title: z.string().trim().min(3).max(140),
  category: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(100),
  indicativeRateINR: z.coerce.number().min(0).max(10_000_000),
  rateUnit: z.string().trim().min(2).max(40).default('Per Booking'),
  description: z.string().trim().min(10).max(2000),
  isActive: z.boolean().default(true),
});
