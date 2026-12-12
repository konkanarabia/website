import { describe, it, expect } from 'vitest';
import {
  createPortalSessionToken,
  verifyPortalSessionToken,
  newPortalSessionId,
} from '@/lib/portal-session-token';
import {
  portalRegisterSchema,
  customerBookingRequestSchema,
  supportTicketCreateSchema,
  customerFeedbackSchema,
} from '@/lib/portal-validations';
import {
  employeeCheckInSchema,
  leaveRequestSchema,
  payrollCreateSchema,
  performanceReviewGradeSchema,
} from '@/lib/employee-validations';
import {
  partnerRegisterSchema,
  partnerServiceSchema,
} from '@/lib/partner-validations';

const SECRET = 'super_secret_test_key_at_least_16_chars';

describe('Portal HMAC session token helpers', () => {
  it('signs and verifies valid tokens cleanly', () => {
    const sid = newPortalSessionId();
    const exp = Date.now() + 60_000;
    const token = createPortalSessionToken(sid, 'user_123', 'customer', exp, SECRET);
    const verified = verifyPortalSessionToken(token, SECRET, exp - 10_000);
    expect(verified).toEqual({
      sid,
      uid: 'user_123',
      role: 'customer',
      expiresAt: exp,
    });
  });

  it('rejects tampered roles or expired tokens', () => {
    const sid = newPortalSessionId();
    const exp = Date.now() + 60_000;
    const token = createPortalSessionToken(sid, 'user_123', 'customer', exp, SECRET);
    const tampered = token.replace('.customer.', '.admin.');
    expect(verifyPortalSessionToken(tampered, SECRET)).toBeNull();
    expect(verifyPortalSessionToken(token, SECRET, exp + 1)).toBeNull();
    expect(verifyPortalSessionToken(token, 'wrong_secret_123456')).toBeNull();
  });
});

describe('Customer Portal Zod validations', () => {
  it('rejects weak passwords or password mismatch on register', () => {
    const weak = portalRegisterSchema.safeParse({
      name: 'Meera Nair',
      email: 'meera.nair@gmail.com',
      password: 'abc',
      confirmPassword: 'abc',
    });
    expect(weak.success).toBe(false);

    const mismatch = portalRegisterSchema.safeParse({
      name: 'Meera Nair',
      email: 'meera.nair@gmail.com',
      password: 'Password123',
      confirmPassword: 'Password124',
    });
    expect(mismatch.success).toBe(false);
  });

  it('validates booking request, support ticket, and customer feedback payloads', () => {
    expect(
      customerBookingRequestSchema.safeParse({
        division: 'holiday',
        itemTitle: 'Dubai 5N Luxury Package',
        startDate: '2026-12-25',
        travelers: 4,
      }).success,
    ).toBe(true);

    expect(
      supportTicketCreateSchema.safeParse({
        category: 'visa',
        subject: 'Passport copy query',
        message: 'Checking whether 6 month passport validity rule applies for UAE transit.',
      }).success,
    ).toBe(true);

    expect(
      customerFeedbackSchema.safeParse({
        serviceDivision: 'PedneCar Goa Transport',
        rating: 5,
        feedback: 'Punctual MOPA pickup and clean Toyota Rumion vehicle.',
      }).success,
    ).toBe(true);
  });

  it('validates employee attendance, leave, payroll, and manager grading schemas', () => {
    expect(
      employeeCheckInSchema.safeParse({ action: 'checkin', workMode: 'Office' }).success,
    ).toBe(true);
    expect(
      leaveRequestSchema.safeParse({
        leaveType: 'Casual',
        startDate: '2026-12-20',
        endDate: '2026-12-22',
        daysCount: 3,
        reason: 'Family travel to Sindhudurg.',
      }).success,
    ).toBe(true);
    expect(
      payrollCreateSchema.safeParse({
        userId: 'user_12345678',
        monthLabel: '2026-12',
        basicINR: 45000,
      }).success,
    ).toBe(true);
    expect(
      payrollCreateSchema.safeParse({
        userId: 'user_12345678',
        monthLabel: 'Dec-2026',
        basicINR: 45000,
      }).success,
    ).toBe(false);
    expect(
      performanceReviewGradeSchema.safeParse({
        managerFeedback: 'Consistent responsiveness on corporate itineraries.',
        rating: 4,
      }).success,
    ).toBe(true);
  });

  it('validates partner onboarding and service listing schemas', () => {
    expect(
      partnerRegisterSchema.safeParse({
        companyName: 'Malvan Coastal Inn',
        contactName: 'Ramesh Parab',
        email: 'ramesh@malvaninn.example',
        phone: '+91 98765 43210',
        partnerType: 'Resorts',
        city: 'Malvan',
        country: 'India',
        summary: '16-room heritage coastal guest resort near Tarkarli.',
        password: 'Password123',
        confirmPassword: 'Password123',
      }).success,
    ).toBe(true);

    expect(
      partnerServiceSchema.safeParse({
        title: 'Deluxe Cottage Double Occupancy',
        category: 'Resort Stay',
        location: 'Malvan, Maharashtra',
        indicativeRateINR: 4500,
        rateUnit: 'Per Night',
        description: 'Sea-breeze cottage with breakfast included.',
      }).success,
    ).toBe(true);
  });
});
