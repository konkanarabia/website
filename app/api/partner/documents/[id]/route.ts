import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerDocument from '@/lib/models/PartnerDocument';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { isAdmin } from '@/lib/auth';
import { sanitizeUploadFilename } from '@/lib/upload-validation';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const [portalUser, adminCookieValid] = await Promise.all([
      getCurrentPortalUser(),
      isAdmin(),
    ]);

    if (!portalUser && !adminCookieValid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();
    const doc: any = await PartnerDocument.findById(id).select('+dataBase64').lean();
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const isOwner = portalUser && doc.userId === portalUser.id;
    const isAdminActor = adminCookieValid || portalUser?.role === 'admin';
    if (!isOwner && !isAdminActor) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const buf = Buffer.from(doc.dataBase64, 'base64');
    const safeName = sanitizeUploadFilename(doc.fileName || 'partner-doc.pdf');

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': doc.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to retrieve document' }, { status: 500 });
  }
}
