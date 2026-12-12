import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import JobApplication from '@/lib/models/JobApplication';
import { requireAdmin, UnauthorizedError } from '@/lib/auth';
import { sanitizeUploadFilename } from '@/lib/upload-validation';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await dbConnect();
    const doc: any = await JobApplication.findById(id)
      .select('+resumeDataBase64')
      .lean();

    if (!doc) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    if (doc.resumeStorageType === 'cloudinary' && doc.resumeUrl) {
      return NextResponse.redirect(doc.resumeUrl);
    }

    if (!doc.resumeDataBase64) {
      return NextResponse.json({ error: 'Resume file unavailable' }, { status: 404 });
    }

    const buffer = Buffer.from(doc.resumeDataBase64, 'base64');
    const safeName = sanitizeUploadFilename(doc.resumeFileName || 'resume.pdf');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': doc.resumeMimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    console.error('Resume download error:', error);
    return NextResponse.json({ error: 'Failed to retrieve resume' }, { status: 500 });
  }
}
