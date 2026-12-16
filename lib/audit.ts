import dbConnect, { isMongoConfigured } from './mongodb';
import AuditLog from './models/AuditLog';

export async function recordAuditLog(params: {
  actorRole: string;
  actorId?: string;
  actorEmail?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    await dbConnect();
    await AuditLog.create(params);
  } catch (err) {
    console.warn('[AuditLog] Failed to record audit entry:', err);
  }
}
