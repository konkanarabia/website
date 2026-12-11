import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import EmployeeDocument from '@/lib/models/EmployeeDocument';
import { requirePortalRoles } from '@/lib/portal-auth';
import { sanitizeUploadFilename } from '@/lib/upload-validation';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const { id } = await params;

    await dbConnect();
    const doc: any = await EmployeeDocument.findById(id).select('+dataBase64').lean();
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    if (doc.userId !== user.id && !['hr', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const buf = Buffer.from(doc.dataBase64, 'base64');
    const safeName = sanitizeUploadFilename(doc.fileName || 'staff-doc.pdf');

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
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to retrieve file' }, { status: 500 });
  }
}
