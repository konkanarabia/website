import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import JobApplication from '@/lib/models/JobApplication';
import JobPosting from '@/lib/models/JobPosting';
import { jobApplicationSchema, formatZodErrors } from '@/lib/validations';
import { evaluateSpam } from '@/lib/antispam';
import { validateUploadedDocument } from '@/lib/upload-validation';
import { sendEmail } from '@/lib/email';
import { escapeHtml } from '@/lib/email-templates';
import { clientIpFromHeaders, rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    if (!rateLimit(`careers-apply:${ip}`, 8, 15 * 60 * 1000).allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many application attempts. Please wait a few minutes before retrying.' },
        { status: 429 },
      );
    }

    const formData = await request.formData();

    const rawPayload = {
      jobSlug: String(formData.get('jobSlug') || ''),
      jobTitle: String(formData.get('jobTitle') || ''),
      applicantName: String(formData.get('applicantName') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      location: String(formData.get('location') || ''),
      linkedinUrl: String(formData.get('linkedinUrl') || ''),
      portfolioUrl: String(formData.get('portfolioUrl') || ''),
      experienceSummary: String(formData.get('experienceSummary') || ''),
      coverLetter: String(formData.get('coverLetter') || ''),
      isInternshipApplication: formData.get('isInternshipApplication') === 'true',
      website_hp: String(formData.get('website_hp') || ''),
      business_url: String(formData.get('business_url') || ''),
      _form_loaded_at: String(formData.get('_form_loaded_at') || ''),
    };

    const spamVerdict = evaluateSpam({
      name: rawPayload.applicantName,
      email: rawPayload.email,
      message: rawPayload.coverLetter,
      website_hp: rawPayload.website_hp,
      business_url: rawPayload.business_url,
      _form_loaded_at: rawPayload._form_loaded_at,
    });
    if (spamVerdict.isSpam) {
      return NextResponse.json(
        { success: false, error: 'Application rejected by anti-spam protection.' },
        { status: 400 },
      );
    }

    const parsed = jobApplicationSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: Object.values(formatZodErrors(parsed.error))[0] || 'Validation failed',
          fieldErrors: formatZodErrors(parsed.error),
        },
        { status: 400 },
      );
    }

    const resumeFile = formData.get('resume') as File | null;
    const uploadCheck = await validateUploadedDocument(resumeFile, {
      allowImages: false,
    });
    if (!uploadCheck.ok || !uploadCheck.buffer || !uploadCheck.safeFilename || !uploadCheck.mimeType) {
      return NextResponse.json(
        { success: false, error: uploadCheck.error || 'Invalid resume file.' },
        { status: 400 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Application storage database is not configured in this environment.' },
        { status: 503 },
      );
    }

    await dbConnect();

    const data = parsed.data;
    const linkedJob: any = await JobPosting.findOne({ slug: data.jobSlug })
      .select('_id department title isInternship')
      .lean();

    let resumeStorageType: 'cloudinary' | 'database' = 'database';
    let resumeUrl: string | undefined;
    let resumeDataBase64: string | undefined;

    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });
        const uploadedUrl = await new Promise<string>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              {
                folder: 'konkanarabia/resumes',
                resource_type: 'raw',
                use_filename: false,
                unique_filename: true,
              },
              (err, result) => {
                if (err || !result?.secure_url) reject(err || new Error('Upload error'));
                else resolve(result.secure_url);
              },
            )
            .end(uploadCheck.buffer);
        });
        resumeStorageType = 'cloudinary';
        resumeUrl = uploadedUrl;
      } catch {
        // Fall back reliably to database storage
        resumeStorageType = 'database';
        resumeDataBase64 = uploadCheck.buffer.toString('base64');
      }
    } else {
      resumeDataBase64 = uploadCheck.buffer.toString('base64');
    }

    const applicationRef = `KA-APP-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    await JobApplication.create({
      applicationRef,
      jobId: linkedJob?._id ? String(linkedJob._id) : undefined,
      jobSlug: data.jobSlug,
      jobTitle: linkedJob?.title || data.jobTitle,
      department: linkedJob?.department || undefined,
      applicantName: data.applicantName,
      email: data.email,
      phone: data.phone,
      location: data.location,
      linkedinUrl: data.linkedinUrl || undefined,
      portfolioUrl: data.portfolioUrl || undefined,
      experienceSummary: data.experienceSummary || undefined,
      coverLetter: data.coverLetter,
      isInternshipApplication: Boolean(
        linkedJob?.isInternship ?? data.isInternshipApplication,
      ),
      resumeFileName: uploadCheck.safeFilename,
      resumeMimeType: uploadCheck.mimeType,
      resumeSizeBytes: uploadCheck.buffer.length,
      resumeStorageType,
      resumeUrl,
      resumeDataBase64,
      status: 'submitted',
    });

    // Optional confirmation emails if Resend is configured
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      try {
        await sendEmail({
          to: data.email,
          subject: `Application Received (${applicationRef}) — KonkanArabia Careers`,
          text: `Dear ${data.applicantName},\n\nThank you for applying for "${data.jobTitle}" with KonkanArabia Hospitality Group.\nReference ID: ${applicationRef}\nAttached Resume: ${uploadCheck.safeFilename}\n\nOur HR / Recruitment team will review your application cleanly and contact shortlisted candidates.\n\nWarm regards,\nKonkanArabia Hospitality Group`,
          html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="color:#004e7c;">Application Received — KonkanArabia Careers</h2>
            <p>Dear ${escapeHtml(data.applicantName)},</p>
            <p>Thank you for submitting your application for <strong>${escapeHtml(data.jobTitle)}</strong>.</p>
            <p><strong>Reference ID:</strong> ${escapeHtml(applicationRef)}<br/>
            <strong>Resume Uploaded:</strong> ${escapeHtml(uploadCheck.safeFilename)}</p>
            <p>Our recruitment desk will review your profile and reach out to shortlisted candidates directly.</p>
            <p style="color:#64748b;font-size:13px;">KonkanArabia Hospitality & Holiday Group</p>
          </div>`,
        });

        if (process.env.EMAIL_TO) {
          await sendEmail({
            to: process.env.EMAIL_TO,
            subject: `[Careers] New Application ${applicationRef}: ${data.jobTitle}`,
            text: `Applicant: ${data.applicantName} (${data.email} / ${data.phone})\nRole: ${data.jobTitle}\nLocation: ${data.location}\nRef: ${applicationRef}`,
            html: `<p><strong>New Career Application:</strong> ${escapeHtml(applicationRef)}</p><p>Role: ${escapeHtml(data.jobTitle)}<br/>Candidate: ${escapeHtml(data.applicantName)} (${escapeHtml(data.email)}, ${escapeHtml(data.phone)})<br/>Location: ${escapeHtml(data.location)}</p>`,
          });
        }
      } catch (emailErr) {
        console.warn('[Careers] Notification email skipped/failed:', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      applicationRef,
      fileName: uploadCheck.safeFilename,
    });
  } catch (error) {
    console.error('POST /api/careers/apply error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit application. Please try again.' },
      { status: 500 },
    );
  }
}
