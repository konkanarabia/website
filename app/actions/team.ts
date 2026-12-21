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
    designation: 'Founder & Managing Director',
    department: 'Founder & Executive Leadership',
  },
  'meera-pednekar': {
    designation: 'CEO & COO',
    department: 'Executive Leadership',
  },
  'rutvi-raghob-ankolekar': {
    designation: 'Director',
    department: 'Board of Directors',
  },
  'raghob-m-ankolekar': {
    designation: 'Non-Executive Director — Strategic & Management Partner',
    department: 'Board of Directors',
  },
  'manthan-ankolekar': {
    designation: 'Technical & Creative Director',
    department: 'Technology & Creative Direction',
  },
};

const STATIC_PROFILE_BY_SLUG = new Map(
  VERIFIED_AND_PLACEHOLDER_TEAM.map((m) => [m.slug, m]),
);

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
      const staticMatch = STATIC_PROFILE_BY_SLUG.get(slug);
      return {
        slug,
        name: String(d.name),
        designation: String(d.designation || publicRole?.designation || ''),
        department: String(d.department || publicRole?.department || ''),
        category: d.category || 'team',
        bio: String(d.bio || staticMatch?.bio || ''),
        extendedBio: staticMatch?.extendedBio,
        motto: staticMatch?.motto,
        qualifications: d.qualifications
          ? String(d.qualifications)
          : staticMatch?.qualifications,
        location: String(d.location || staticMatch?.location || 'Navi Mumbai HQ'),
        photoUrl: String(d.photoUrl || staticMatch?.photoUrl || '/logo/KonkanArabia-New-Logo.webp'),
        email: d.email ? String(d.email) : staticMatch?.email,
        linkedinUrl: d.linkedinUrl ? String(d.linkedinUrl) : staticMatch?.linkedinUrl,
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
  const resolvedSlug = cleanSlug === 'meerabai-mahadev-ankolekar' ? 'meera-pednekar' : cleanSlug;

  const { members } = await getPublicTeamMembers();
  return members.find((m) => m.slug === resolvedSlug) || null;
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

export async function importDefaultTeamMembersAdmin() {
  await requireAdmin();
  await dbConnect();

  let imported = 0;
  for (const member of VERIFIED_AND_PLACEHOLDER_TEAM) {
    const res = await TeamMember.updateOne(
      { slug: member.slug },
      {
        $setOnInsert: {
          slug: member.slug,
          name: member.name,
          designation: member.designation,
          department: member.department,
          category: member.category,
          bio: member.bio,
          qualifications: member.qualifications || '',
          location: member.location,
          photoUrl: member.photoUrl,
          email: member.email || '',
          linkedinUrl: member.linkedinUrl || '',
          isPlaceholder: member.isPlaceholder,
          showInPublicDirectory: member.showInPublicDirectory,
          sortOrder: member.sortOrder,
          isActive: true,
        },
      },
      { upsert: true },
    );
    if (res.upsertedCount > 0) imported += 1;
  }

  await recordAuditLog({
    actorRole: 'admin',
    action: 'IMPORT_DEFAULT_TEAM',
    resourceType: 'TeamMember',
    resourceId: 'defaults',
    summary: `Imported ${imported} default team profile(s) into MongoDB`,
  });

  revalidatePath('/team');
  revalidatePath('/admin/team');
  return { success: true, imported };
}
