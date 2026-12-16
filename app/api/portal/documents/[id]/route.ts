import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import TravelDocument from '@/lib/models/TravelDocument';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { sanitizeUploadFilename } from '@/lib/upload-validation';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCustomerPortalUser();
    const { id } = await params;

    await dbConnect();
    const doc: any = await TravelDocument.findOne({ _id: id, userId: user.id })
      .select('+dataBase64')
      .lean();
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const buf = Buffer.from(doc.dataBase64, 'base64');
    const safeName = sanitizeUploadFilename(doc.fileName || 'travel-document.pdf');

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': doc.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Unable to retrieve document' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCustomerPortalUser();
    const { id } = await params;

    await dbConnect();
    await TravelDocument.findOneAndDelete({ _id: id, userId: user.id });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
