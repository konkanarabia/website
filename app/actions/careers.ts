'use server';

import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import JobPosting from '@/lib/models/JobPosting';
import JobApplication from '@/lib/models/JobApplication';
import { requireAdmin } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { jobPostingInputSchema } from '@/lib/validations';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { recordAuditLog } from '@/lib/audit';
import { SAMPLE_CAREER_TEMPLATES, type PublicJobView } from '@/lib/careers-defaults';

/**
 * Public action: returns open job postings from MongoDB when available,
 * or clearly flagged editable role templates when no live DB vacancies exist.
 */
export async function getOpenJobs(options?: {
  department?: string;
  location?: string;
  internshipsOnly?: boolean;
}): Promise<{ jobs: PublicJobView[]; hasLiveDatabaseJobs: boolean }> {
  if (!isMongoConfigured()) {
    const filtered = filterJobViews(SAMPLE_CAREER_TEMPLATES, options);
    return { jobs: filtered, hasLiveDatabaseJobs: false };
  }

  try {
    await dbConnect();
    const docs = await JobPosting.find({ status: 'open' })
      .sort({ createdAt: -1 })
      .lean();

    if (!docs || docs.length === 0) {
      return {
        jobs: filterJobViews(SAMPLE_CAREER_TEMPLATES, options),
        hasLiveDatabaseJobs: false,
      };
    }

    const mapped: PublicJobView[] = docs.map((d: any) => ({
      slug: String(d.slug),
      title: String(d.title),
      department: String(d.department),
      location: String(d.location),
      employmentType: d.employmentType || 'Full-Time',
      experienceLevel: String(d.experienceLevel || ''),
      description: String(d.description || ''),
      requirements: Array.isArray(d.requirements) ? d.requirements.map(String) : [],
      responsibilities: Array.isArray(d.responsibilities) ? d.responsibilities.map(String) : [],
      salaryRange: d.salaryRange ? String(d.salaryRange) : undefined,
      isInternship: Boolean(d.isInternship),
      status: d.status || 'open',
      isVerifiedLive: Boolean(d.isVerifiedLive),
      isTemplate: false,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : undefined,
    }));

    return {
      jobs: filterJobViews(mapped, options),
      hasLiveDatabaseJobs: true,
    };
  } catch {
    return {
      jobs: filterJobViews(SAMPLE_CAREER_TEMPLATES, options),
      hasLiveDatabaseJobs: false,
    };
  }
}

export async function getJobBySlug(slug: string): Promise<PublicJobView | null> {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return null;

  if (isMongoConfigured()) {
    try {
      await dbConnect();
      const doc: any = await JobPosting.findOne({ slug: cleanSlug }).lean();
      if (doc) {
        return {
          slug: String(doc.slug),
          title: String(doc.title),
          department: String(doc.department),
          location: String(doc.location),
          employmentType: doc.employmentType || 'Full-Time',
          experienceLevel: String(doc.experienceLevel || ''),
          description: String(doc.description || ''),
          requirements: Array.isArray(doc.requirements) ? doc.requirements.map(String) : [],
          responsibilities: Array.isArray(doc.responsibilities) ? doc.responsibilities.map(String) : [],
          salaryRange: doc.salaryRange ? String(doc.salaryRange) : undefined,
          isInternship: Boolean(doc.isInternship),
          status: doc.status || 'open',
          isVerifiedLive: Boolean(doc.isVerifiedLive),
          isTemplate: false,
          createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
        };
      }
    } catch {
      // Fallback safely to templates
    }
  }

  return SAMPLE_CAREER_TEMPLATES.find((j) => j.slug === cleanSlug) || null;
}

function filterJobViews(
  items: PublicJobView[],
  options?: { department?: string; location?: string },
): PublicJobView[] {
  return items.filter((job) => {
    if (job.isInternship) return false;
    if (
      options?.department &&
      options.department !== 'All' &&
      job.department.toLowerCase() !== options.department.toLowerCase()
    ) {
      return false;
    }
    if (
      options?.location &&
      options.location !== 'All' &&
      !job.location.toLowerCase().includes(options.location.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
}

// ---------- ADMIN ACTIONS ----------

export async function getAllJobPostingsAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return [];
  await dbConnect();
  const docs = await JobPosting.find().sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(docs));
}

export async function upsertJobPosting(payload: unknown) {
  await requireAdmin();
  const parsed = jobPostingInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid job posting data.',
    };
  }

  await dbConnect();
  const data = parsed.data;
  const cleanDescription = sanitizeRichHtml(data.description);

  const updated = await JobPosting.findOneAndUpdate(
    { slug: data.slug },
    {
      ...data,
      description: cleanDescription || data.description,
    },
    { upsert: true, new: true, runValidators: true },
  );

  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPSERT_JOB_POSTING',
    resourceType: 'JobPosting',
    resourceId: data.slug,
    summary: `Saved job posting "${data.title}" (${data.status})`,
  });

  revalidatePath('/careers');
  revalidatePath(`/careers/${data.slug}`);
  revalidatePath('/admin/careers');
  return { success: true, id: String(updated._id) };
}

export async function deleteJobPosting(slug: string) {
  await requireAdmin();
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return { success: false, error: 'Invalid job slug' };

  await dbConnect();
  await JobPosting.findOneAndDelete({ slug: cleanSlug });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'DELETE_JOB_POSTING',
    resourceType: 'JobPosting',
    resourceId: cleanSlug,
    summary: `Deleted job posting "${cleanSlug}"`,
  });

  revalidatePath('/careers');
  revalidatePath('/admin/careers');
  return { success: true };
}

export async function importDefaultJobsAdmin() {
  await requireAdmin();
  await dbConnect();

  let imported = 0;
  for (const job of SAMPLE_CAREER_TEMPLATES) {
    const res = await JobPosting.updateOne(
      { slug: job.slug },
      {
        $setOnInsert: {
          slug: job.slug,
          title: job.title,
          department: job.department,
          location: job.location,
          employmentType: job.employmentType,
          experienceLevel: job.experienceLevel,
          description: job.description,
          requirements: job.requirements,
          responsibilities: job.responsibilities,
          salaryRange: job.salaryRange || '',
          isInternship: job.isInternship,
          status: job.status,
          isVerifiedLive: job.isVerifiedLive,
        },
      },
      { upsert: true },
    );
    if (res.upsertedCount > 0) imported += 1;
  }

  await recordAuditLog({
    actorRole: 'admin',
    action: 'IMPORT_DEFAULT_JOBS',
    resourceType: 'JobPosting',
    resourceId: 'defaults',
    summary: `Imported ${imported} default career template(s) into MongoDB`,
  });

  revalidatePath('/careers');
  revalidatePath('/admin/careers');
  return { success: true, imported };
}

export async function getJobApplicationsAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return [];
  await dbConnect();
  const docs = await JobApplication.find()
    .select('-resumeDataBase64')
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(docs));
}

export async function updateJobApplicationStatus(
  id: string,
  status: string,
  adminNotes?: string,
) {
  await requireAdmin();
  const allowedStatuses = new Set([
    'submitted',
    'shortlisted',
    'interview',
    'offered',
    'rejected',
    'withdrawn',
  ]);
  if (!allowedStatuses.has(status)) {
    return { success: false, error: 'Invalid status' };
  }

  await dbConnect();
  await JobApplication.findByIdAndUpdate(id, {
    status,
    ...(typeof adminNotes === 'string' ? { adminNotes: adminNotes.slice(0, 1500) } : {}),
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPDATE_JOB_APPLICATION',
    resourceType: 'JobApplication',
    resourceId: id,
    summary: `Updated job application ${id} status to ${status}`,
  });

  revalidatePath('/admin/careers');
  return { success: true };
}

export async function deleteJobApplication(id: string) {
  await requireAdmin();
  await dbConnect();
  await JobApplication.findByIdAndDelete(id);

  await recordAuditLog({
    actorRole: 'admin',
    action: 'DELETE_JOB_APPLICATION',
    resourceType: 'JobApplication',
    resourceId: id,
    summary: `Deleted job application ${id}`,
  });

  revalidatePath('/admin/careers');
  return { success: true };
}
