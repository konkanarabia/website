import { NextResponse } from 'next/server';
import { endPortalSession } from '@/lib/portal-auth';

export async function POST() {
  await endPortalSession();
  return NextResponse.json({ success: true });
}
