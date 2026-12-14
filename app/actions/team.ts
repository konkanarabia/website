'use server';

import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import TeamMember from '@/lib/models/TeamMember';
import { requireAdmin } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { teamMemberInputSchema } from '@/lib/validations';
import { recordAuditLog } from '@/lib/audit';
import {
  VERIFIED_AND_PLACEHOLDER_TEAM,
  type PublicTeamProfile,
} from '@/lib/careers-defaults';

const PUBLIC_LEADERSHIP_ROLES: Record<
  string,
  Pick<PublicTeamProfile, 'designation' | 'department'>
> = {
  'sudesh-pednekar': {
    designation: 'Founder & MD',
    department: 'Founder & Executive Leadership',
  },
  'meerabai-mahadev-ankolekar': {
    designation: 'CEO & COO',
    department: 'Executive Leadership',
  },
  'rutvi-raghob-ankolekar': {
    designation: 'Director',
    department: 'Board of Directors',
  },
  'manthan-ankolekar': {
    designation: 'Technical & Creative Director',
    department: 'Technology & Creative Direction',
  },
};

/**
 * Public action: loads active TeamMember profiles from MongoDB,
 * falling back cleanly to verified alliance partner Eva Pérez + explicit
 * structural placeholder profiles when no DB records have been added.
 */
export async function getPublicTeamMembers(): Promise<{
  members: PublicTeamProfile[];
  fromDatabase: boolean;
}> {
  if (!isMongoConfigured()) {
    return { members: VERIFIED_AND_PLACEHOLDER_TEAM, fromDatabase: false };
  }

  try {
    await dbConnect();
    const docs = await TeamMember.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    if (!docs || docs.length === 0) {
      return { members: VERIFIED_AND_PLACEHOLDER_TEAM, fromDatabase: false };
    }

    const mapped: PublicTeamProfile[] = docs.map((d: any) => {
      const slug = String(d.slug);
      const publicRole = PUBLIC_LEADERSHIP_ROLES[slug];
      return {
        slug,
        name: String(d.name),
        designation: publicRole?.designation ?? String(d.designation),
        department: publicRole?.department ?? String(d.department),
        category: d.category || 'team',
        bio: String(d.bio || ''),
        qualifications: d.qualifications ? String(d.qualifications) : undefined,
        location: String(d.location || 'Navi Mumbai HQ'),
        photoUrl: String(d.photoUrl || '/logo/KonkanArabia-New-Logo.webp'),
        email: d.email ? String(d.email) : undefined,
        linkedinUrl: d.linkedinUrl ? String(d.linkedinUrl) : undefined,
        isPlaceholder: Boolean(d.isPlaceholder),
        showInPublicDirectory: Boolean(d.showInPublicDirectory),
        sortOrder: Number(d.sortOrder ?? 100),
      };
    });

    return { members: mapped, fromDatabase: true };
  } catch {
    return { members: VERIFIED_AND_PLACEHOLDER_TEAM, fromDatabase: false };
  }
}

export async function getTeamMemberBySlug(slug: string): Promise<PublicTeamProfile | null> {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return null;

  const { members } = await getPublicTeamMembers();
  return members.find((m) => m.slug === cleanSlug) || null;
}

// ---------- ADMIN ACTIONS ----------

export async function getAllTeamMembersAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return [];
  await dbConnect();
  const docs = await TeamMember.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(docs));
}

export async function upsertTeamMember(payload: unknown) {
  await requireAdmin();
  const parsed = teamMemberInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid team member fields.',
    };
  }

  await dbConnect();
  const data = parsed.data;
  const saved = await TeamMember.findOneAndUpdate(
    { slug: data.slug },
    data,
    { upsert: true, new: true, runValidators: true },
  );

  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPSERT_TEAM_MEMBER',
    resourceType: 'TeamMember',
    resourceId: data.slug,
    summary: `Saved team member "${data.name}" (${data.category})`,
  });

  revalidatePath('/team');
  revalidatePath(`/team/${data.slug}`);
  revalidatePath('/admin/team');
  return { success: true, id: String(saved._id) };
}

export async function deleteTeamMember(slug: string) {
  await requireAdmin();
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return { success: false, error: 'Invalid slug' };

  await dbConnect();
  await TeamMember.findOneAndDelete({ slug: cleanSlug });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'DELETE_TEAM_MEMBER',
    resourceType: 'TeamMember',
    resourceId: cleanSlug,
    summary: `Removed team member "${cleanSlug}"`,
  });

  revalidatePath('/team');
  revalidatePath('/admin/team');
  return { success: true };
}
