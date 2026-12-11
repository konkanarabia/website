import { describe, it, expect } from 'vitest';
import {
  sanitizeUploadFilename,
  validateUploadedDocument,
  MAX_RESUME_BYTES,
} from '@/lib/upload-validation';
import { jobApplicationSchema, jobPostingInputSchema } from '@/lib/validations';

function createMockFile(
  bytes: number[],
  name: string,
  type: string,
): File {
  const uint8 = new Uint8Array(bytes);
  return {
    name,
    type,
    size: uint8.byteLength,
    arrayBuffer: async () => uint8.buffer,
  } as unknown as File;
}

describe('sanitizeUploadFilename', () => {
  it('strips path traversal characters and unsafe punctuation', () => {
    expect(sanitizeUploadFilename('../../etc/passwd.pdf')).toBe('passwd.pdf');
    expect(sanitizeUploadFilename('John Doe <CV>.pdf')).toBe('John_Doe__CV_.pdf');
  });
});

describe('validateUploadedDocument', () => {
  it('accepts valid PDF with %PDF- magic header', async () => {
    const file = createMockFile(
      [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37],
      'candidate-cv.pdf',
      'application/pdf',
    );
    const res = await validateUploadedDocument(file);
    expect(res.ok).toBe(true);
    expect(res.ext).toBe('.pdf');
    expect(res.mimeType).toBe('application/pdf');
  });

  it('rejects renamed executable disguised as .pdf', async () => {
    // MZ executable header disguised as PDF
    const fakePdf = createMockFile(
      [0x4d, 0x5a, 0x90, 0x00, 0x03],
      'payload.pdf',
      'application/pdf',
    );
    const res = await validateUploadedDocument(fakePdf);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/signature/i);
  });

  it('rejects disallowed extensions like .html or .js', async () => {
    const htmlFile = createMockFile([0x3c, 0x73, 0x63, 0x72], 'evil.html', 'text/html');
    const res = await validateUploadedDocument(htmlFile);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/unsupported file type/i);
  });

  it('rejects files exceeding 2 MB resume limit', async () => {
    const bigFile = {
      name: 'huge.pdf',
      type: 'application/pdf',
      size: MAX_RESUME_BYTES + 1,
      arrayBuffer: async () => new ArrayBuffer(8),
    } as unknown as File;
    const res = await validateUploadedDocument(bigFile);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/exceeds/i);
  });
});

describe('Phase 3 Careers & Team Zod validations', () => {
  it('rejects invalid job posting slugs and disposable emails on application', () => {
    const badJob = jobPostingInputSchema.safeParse({
      slug: 'Invalid Slug!',
      title: 'Tour Consultant',
      department: 'Holidays',
      location: 'Mumbai',
      employmentType: 'Full-Time',
      experienceLevel: '2+ years',
      description: 'Valid long description explaining role duties clearly.',
    });
    expect(badJob.success).toBe(false);

    const badApp = jobApplicationSchema.safeParse({
      jobSlug: 'tour-consultant',
      jobTitle: 'Tour Consultant',
      applicantName: 'Asha Kulkarni',
      email: 'asha@mailinator.com',
      phone: '+91 9876543210',
      location: 'Mumbai',
      coverLetter: 'Excited to apply for the KonkanArabia Travel Consultant opening.',
    });
    expect(badApp.success).toBe(false);
  });

  it('accepts valid job application metadata', () => {
    const goodApp = jobApplicationSchema.safeParse({
      jobSlug: 'tour-consultant',
      jobTitle: 'Tour Consultant',
      applicantName: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@gmail.com',
      phone: '+91 9876543210',
      location: 'Navi Mumbai',
      coverLetter:
        'Experienced domestic & international holiday consultant interested in joining Navi Mumbai HQ.',
    });
    expect(goodApp.success).toBe(true);
  });
});
