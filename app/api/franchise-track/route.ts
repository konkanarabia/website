import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import Enquiry from '@/lib/models/Enquiry';
import { clientIpFromHeaders, rateLimit } from '@/lib/rate-limit';
import { z } from 'zod';

const trackSchema = z.object({
  referenceId: z.string().trim().min(12, 'Please enter a valid application reference ID'),
  email: z.string().trim().email('Please enter the applicant email address'),
});

export async function POST(request: Request) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    if (!rateLimit(`franchise-track:${ip}`, 15, 15 * 60 * 1000).allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many status lookup attempts. Please wait a few minutes.' },
        { status: 429 },
      );
    }

    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid lookup parameters' },
        { status: 400 },
      );
    }

    const { referenceId, email } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(referenceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid reference ID format.' },
        { status: 400 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Tracking service is offline in this environment.' },
        { status: 503 },
      );
    }

    await dbConnect();
    const record: any = await Enquiry.findOne({
      _id: referenceId,
      email: email.toLowerCase(),
      isSpam: { $ne: true },
    })
      .select('status travelType destination createdAt name')
      .lean();

    if (!record) {
      return NextResponse.json(
        {
          success: false,
          error: 'No matching application found for that Reference ID and email combination.',
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      application: {
        referenceId,
        applicantName: String(record.name || ''),
        category: String(record.travelType || 'Franchise'),
        region: String(record.destination || 'India / International'),
        status: String(record.status || 'New'),
        submittedAt: record.createdAt
          ? new Date(record.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
          : undefined,
      },
    });
  } catch (error) {
    console.error('POST /api/franchise-track error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to check status at this moment.' },
      { status: 500 },
    );
  }
}
