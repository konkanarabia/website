import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import TravelDocument from '@/lib/models/TravelDocument';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { validateUploadedDocument } from '@/lib/upload-validation';

export async function GET() {
  try {
    const user = await requireCustomerPortalUser();
    await dbConnect();
    const docs = await TravelDocument.find({ userId: user.id })
      .select('-dataBase64')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, documents: docs });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to load documents' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const formData = await request.formData();

    const title = String(formData.get('title') || '').trim().slice(0, 120);
    const docType = String(formData.get('docType') || 'other');
    const bookingRef = String(formData.get('bookingRef') || '').trim().slice(0, 60);
    const file = formData.get('file') as File | null;

    if (!title || title.length < 2) {
      return NextResponse.json({ success: false, error: 'Document title is required' }, { status: 400 });
    }

    const allowedTypes = new Set([
      'passport',
      'visa',
      'id_card',
      'flight_ticket',
      'hotel_voucher',
      'insurance',
      'other',
    ]);
    if (!allowedTypes.has(docType)) {
      return NextResponse.json({ success: false, error: 'Invalid document category' }, { status: 400 });
    }

    const check = await validateUploadedDocument(file, { allowImages: true });
    if (!check.ok || !check.buffer || !check.safeFilename || !check.mimeType) {
      return NextResponse.json({ success: false, error: check.error || 'Invalid file' }, { status: 400 });
    }

    await dbConnect();
    const doc = await TravelDocument.create({
      userId: user.id,
      title,
      docType,
      bookingRef: bookingRef || undefined,
      fileName: check.safeFilename,
      mimeType: check.mimeType,
      sizeBytes: check.buffer.length,
      dataBase64: check.buffer.toString('base64'),
    });

    return NextResponse.json(
      {
        success: true,
        document: {
          _id: String(doc._id),
          title: doc.title,
          docType: doc.docType,
          bookingRef: doc.bookingRef,
          fileName: doc.fileName,
          mimeType: doc.mimeType,
          sizeBytes: doc.sizeBytes,
          createdAt: doc.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Document upload failed' }, { status: 500 });
  }
}
