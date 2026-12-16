import { z } from 'zod';

export const employeeCheckInSchema = z.object({
  action: z.enum(['checkin', 'checkout']),
  workMode: z.enum(['Office', 'Remote', 'Field / Site']).default('Office'),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const leaveRequestSchema = z.object({
  leaveType: z.enum(['Casual', 'Sick', 'Earned', 'Comp-Off', 'Unpaid']),
  startDate: z.string().trim().min(8, 'Start date required'),
  endDate: z.string().trim().min(8, 'End date required'),
  daysCount: z.coerce.number().min(0.5).max(90),
  reason: z.string().trim().min(5, 'Please state reason (min 5 chars)').max(1000),
});

export const departmentUpsertSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(16),
  name: z.string().trim().min(2).max(80),
  headName: z.string().trim().max(100).optional().or(z.literal('')),
  location: z.string().trim().min(2).max(100).default('Navi Mumbai HQ'),
  description: z.string().trim().min(5).max(500),
});

export const payrollCreateSchema = z.object({
  userId: z.string().trim().min(8),
  monthLabel: z.string().trim().regex(/^\d{4}-\d{2}$/, 'Format YYYY-MM expected'),
  basicINR: z.coerce.number().min(0).max(10_000_000),
  allowancesINR: z.coerce.number().min(0).max(10_000_000).default(0),
  deductionsINR: z.coerce.number().min(0).max(10_000_000).default(0),
  status: z.enum(['generated', 'paid']).default('generated'),
  paidDate: z.string().trim().optional().or(z.literal('')),
});

export const employeeTaskCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1500).optional().or(z.literal('')),
  assignedToUserId: z.string().trim().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().trim().optional().or(z.literal('')),
});

export const performanceSelfSubmitSchema = z.object({
  cycleLabel: z.string().trim().min(2).max(40),
  goalsSummary: z.string().trim().min(10).max(2000),
  selfAssessment: z.string().trim().min(10).max(3000),
});

export const performanceReviewGradeSchema = z.object({
  managerFeedback: z.string().trim().min(5).max(3000),
  rating: z.coerce.number().int().min(1).max(5),
});

export const announcementCreateSchema = z.object({
  title: z.string().trim().min(4).max(160),
  category: z.enum(['Company', 'HR & Policy', 'Operations', 'Events']),
  content: z.string().trim().min(10).max(4000),
  isPinned: z.boolean().default(false),
});
