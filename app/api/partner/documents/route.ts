import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerDocument from '@/lib/models/PartnerDocument';
import PartnerProfile from '@/lib/models/PartnerProfile';
import { requirePortalRoles } from '@/lib/portal-auth';
import { validateUploadedDocument } from '@/lib/upload-validation';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const formData = await request.formData();

    const title = String(formData.get('title') || '').trim().slice(0, 120);
    const docCategory = String(formData.get('docCategory') || 'other');
    const file = formData.get('file') as File | null;

    if (!title || title.length < 2) {
      return NextResponse.json({ success: false, error: 'Document title required' }, { status: 400 });
    }

    const allowedCats = new Set([
      'gst',
      'trade_license',
      'tourism_reg',
      'vehicle_permit',
      'fssai',
      'kyc_id',
      'other',
    ]);
    if (!allowedCats.has(docCategory)) {
      return NextResponse.json({ success: false, error: 'Invalid category' }, { status: 400 });
    }

    const check = await validateUploadedDocument(file, { allowImages: true });
    if (!check.ok || !check.buffer || !check.safeFilename || !check.mimeType) {
      return NextResponse.json({ success: false, error: check.error || 'Invalid file' }, { status: 400 });
    }

    await dbConnect();
    const profile: any = await PartnerProfile.findOne({ userId: user.id }).select('partnerRef').lean();

    const doc = await PartnerDocument.create({
      userId: user.id,
      partnerRef: profile?.partnerRef || 'ADMIN',
      title,
      docCategory,
      fileName: check.safeFilename,
      mimeType: check.mimeType,
      sizeBytes: check.buffer.length,
      dataBase64: check.buffer.toString('base64'),
      verificationStatus: 'pending',
    });

    return NextResponse.json(
      {
        success: true,
        document: {
          _id: String(doc._id),
          title: doc.title,
          docCategory: doc.docCategory,
          fileName: doc.fileName,
          sizeBytes: doc.sizeBytes,
          verificationStatus: doc.verificationStatus,
          createdAt: doc.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}
