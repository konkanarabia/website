import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { requireAdmin, UnauthorizedError } from '@/lib/auth';
import { validateUploadedDocument } from '@/lib/upload-validation';

const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('photo') as File | null;
    const rawSlug = String(formData.get('slug') || 'member')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/^-+|-+$/g, '') || 'member';

    const check = await validateUploadedDocument(file, {
      allowImages: true,
      maxBytes: 4 * 1024 * 1024,
    });

    if (!check.ok || !check.buffer || !check.ext || !ALLOWED_IMAGE_EXTS.has(check.ext)) {
      return NextResponse.json(
        {
          success: false,
          error: check.error || 'Please upload a valid PNG, JPG, JPEG, or WebP portrait image (max 4 MB).',
        },
        { status: 400 },
      );
    }

    const normalizedWebp = await sharp(check.buffer)
      .rotate()
      .resize(800, 640, { fit: 'cover', position: 'top' })
      .webp({ quality: 90 })
      .toBuffer();

    // Upload to Cloudinary when credentials are configured
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const uploadedUrl = await new Promise<string>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'team', public_id: `${rawSlug}-${Date.now()}`, format: 'webp' },
          (err, result) => {
            if (err || !result?.secure_url) reject(err || new Error('Cloudinary upload failed'));
            else resolve(result.secure_url);
          },
        );
        stream.end(normalizedWebp);
      });

      return NextResponse.json({ success: true, url: uploadedUrl });
    }

    // Local Node fallback: save optimized portrait under public/team/
    const teamDir = path.join(process.cwd(), 'public', 'team');
    await mkdir(teamDir, { recursive: true });
    const fileName = `${rawSlug}-photo-${Date.now()}.webp`;
    await writeFile(path.join(teamDir, fileName), normalizedWebp);

    return NextResponse.json({ success: true, url: `/team/${fileName}` });
  } catch (err) {
    console.error('Team portrait upload error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process team photo upload.' },
      { status: 500 },
    );
  }
}
