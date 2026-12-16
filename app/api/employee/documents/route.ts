import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import EmployeeDocument from '@/lib/models/EmployeeDocument';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import { validateUploadedDocument } from '@/lib/upload-validation';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const formData = await request.formData();

    const title = String(formData.get('title') || '').trim().slice(0, 120);
    const category = String(formData.get('category') || 'other');
    const targetUserId = String(formData.get('targetUserId') || user.id).trim();
    const file = formData.get('file') as File | null;

    if (!title || title.length < 2) {
      return NextResponse.json({ success: false, error: 'Document title is required' }, { status: 400 });
    }

    if (
      targetUserId !== user.id &&
      !['hr', 'admin'].includes(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: 'Only HR or Admins may upload documents for another employee.' },
        { status: 403 },
      );
    }

    const allowedCats = new Set([
      'offer_letter',
      'id_proof',
      'policy_ack',
      'tax_form',
      'certification',
      'other',
    ]);
    if (!allowedCats.has(category)) {
      return NextResponse.json({ success: false, error: 'Invalid category' }, { status: 400 });
    }

    const check = await validateUploadedDocument(file, { allowImages: true });
    if (!check.ok || !check.buffer || !check.safeFilename || !check.mimeType) {
      return NextResponse.json({ success: false, error: check.error || 'Invalid file' }, { status: 400 });
    }

    await dbConnect();
    if (targetUserId !== user.id) {
      const targetExists = await User.findById(targetUserId).select('_id').lean();
      if (!targetExists) {
        return NextResponse.json({ success: false, error: 'Target employee not found' }, { status: 404 });
      }
    }

    const doc = await EmployeeDocument.create({
      userId: targetUserId,
      uploadedByName: user.name,
      title,
      category,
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
          userId: doc.userId,
          uploadedByName: doc.uploadedByName,
          title: doc.title,
          category: doc.category,
          fileName: doc.fileName,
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
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}
