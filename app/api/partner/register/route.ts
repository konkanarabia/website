import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import User from '@/lib/models/User';
import PartnerProfile from '@/lib/models/PartnerProfile';
import PartnerDocument from '@/lib/models/PartnerDocument';
import PortalNotification from '@/lib/models/PortalNotification';
import { hashPassword } from '@/lib/portal-auth';
import { partnerRegisterSchema } from '@/lib/partner-validations';
import { formatZodErrors } from '@/lib/validations';
import { validateUploadedDocument } from '@/lib/upload-validation';
import { recordAuditLog } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Database unavailable for partner registration.' },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const rawPayload = {
      companyName: String(formData.get('companyName') || ''),
      contactName: String(formData.get('contactName') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      partnerType: String(formData.get('partnerType') || ''),
      city: String(formData.get('city') || ''),
      country: String(formData.get('country') || 'India'),
      licenseOrGstNumber: String(formData.get('licenseOrGstNumber') || ''),
      website: String(formData.get('website') || ''),
      summary: String(formData.get('summary') || ''),
      password: String(formData.get('password') || ''),
      confirmPassword: String(formData.get('confirmPassword') || ''),
    };

    const parsed = partnerRegisterSchema.safeParse(rawPayload);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      return NextResponse.json(
        {
          success: false,
          error: Object.values(errMap)[0] || 'Validation failed',
          fieldErrors: errMap,
        },
        { status: 400 },
      );
    }

    const kycFile = formData.get('kycDocument') as File | null;
    let validFile = null;
    if (kycFile && kycFile.size > 0) {
      const check = await validateUploadedDocument(kycFile, { allowImages: true });
      if (!check.ok || !check.buffer || !check.safeFilename || !check.mimeType) {
        return NextResponse.json(
          { success: false, error: check.error || 'Invalid verification document' },
          { status: 400 },
        );
      }
      validFile = check;
    }

    await dbConnect();
    const d = parsed.data;
    const existing = await User.findOne({ email: d.email.toLowerCase() }).select('_id').lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists.' },
        { status: 409 },
      );
    }

    // Security invariant: public partner registration forces role='partner' & status='pending' until Admin review
    const newUser = await User.create({
      email: d.email.toLowerCase(),
      passwordHash: hashPassword(d.password),
      name: d.contactName,
      phone: d.phone,
      city: d.city,
      country: d.country,
      role: 'partner',
      status: 'pending',
      designation: d.partnerType,
      emailVerified: false,
    });

    const partnerRef = `KA-PRT-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    await PartnerProfile.create({
      partnerRef,
      userId: String(newUser._id),
      companyName: d.companyName,
      contactName: d.contactName,
      email: d.email.toLowerCase(),
      phone: d.phone,
      partnerType: d.partnerType,
      city: d.city,
      country: d.country,
      licenseOrGstNumber: d.licenseOrGstNumber || undefined,
      website: d.website || undefined,
      summary: d.summary,
      applicationStatus: 'pending',
    });

    if (validFile && validFile.buffer && validFile.safeFilename && validFile.mimeType) {
      await PartnerDocument.create({
        userId: String(newUser._id),
        partnerRef,
        title: String(formData.get('kycTitle') || 'Initial Registration KYC / License'),
        docCategory: 'trade_license',
        fileName: validFile.safeFilename,
        mimeType: validFile.mimeType,
        sizeBytes: validFile.buffer.length,
        dataBase64: validFile.buffer.toString('base64'),
        verificationStatus: 'pending',
      });
    }

    await PortalNotification.create({
      userId: String(newUser._id),
      targetRole: 'partner',
      title: `Partner Application Submitted (${partnerRef})`,
      message: `Your registration under "${d.partnerType}" is pending verification by KonkanArabia Admin.`,
      href: '/partner',
    });

    await recordAuditLog({
      actorRole: 'public',
      actorEmail: d.email.toLowerCase(),
      action: 'PARTNER_REGISTERED',
      resourceType: 'PartnerProfile',
      resourceId: partnerRef,
      summary: `New ${d.partnerType} partner registration: ${d.companyName}`,
    });

    return NextResponse.json(
      {
        success: true,
        partnerRef,
        message: 'Application submitted. Once Admin reviews and approves your account, you can sign in to the Partner Portal.',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST /api/partner/register error:', error);
    return NextResponse.json(
      { success: false, error: 'Partner registration failed.' },
      { status: 500 },
    );
  }
}
