'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import SiteContent from '@/lib/models/SiteContent';
import { requireAdmin } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';
import {
  getDefaultSiteContentByKey,
  type SiteContentKey,
} from '@/lib/site-content-defaults';

const safeUrlOrPath = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v),
    'Must be a relative path starting with / or an http(s) URL',
  );

const heroSlideSchema = z.object({
  id: z.number().int().positive(),
  location: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(400),
  image: safeUrlOrPath.refine((v) => v.length > 0, 'Image URL is required'),
  cta: z.string().trim().min(1).max(80),
  link: safeUrlOrPath.refine((v) => v.length > 0, 'CTA link is required'),
  badge: z.string().trim().max(120),
  priority: z.boolean().default(false),
  isBanner: z.boolean().optional(),
  objectPosition: z.string().trim().max(80).optional(),
});

const faqItemSchema = z.object({
  id: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
  question: z.string().trim().min(3).max(400),
  answer: z.string().trim().min(3).max(3000),
});

const officeSchema = z.object({
  id: z.string().trim().min(1).max(80),
  region: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(200),
  designation: z.string().trim().min(1).max(200),
  address: z.string().trim().min(1).max(500),
  phones: z.array(z.string().trim().min(1).max(60)),
  email: z.string().trim().min(3).max(160),
  hours: z.string().trim().max(200),
  mapUrl: safeUrlOrPath.optional(),
});

const socialsSchema = z.object({
  facebook: safeUrlOrPath,
  instagram: safeUrlOrPath,
  youtube: safeUrlOrPath,
  linkedin: safeUrlOrPath,
  google: safeUrlOrPath,
});

const financeGovernanceSchema = z.object({
  auditors: z.object({
    firmName: z.string().trim().min(1).max(200),
    location: z.string().trim().min(1).max(200),
    roles: z.string().trim().min(1).max(300),
    logo: safeUrlOrPath,
    logoAlt: z.string().trim().max(200),
    summary: z.string().trim().min(1).max(1200),
  }),
  bankers: z.object({
    name: z.string().trim().min(1).max(200),
    regions: z.string().trim().min(1).max(200),
    logo: safeUrlOrPath,
    logoAlt: z.string().trim().max(200),
    summary: z.string().trim().min(1).max(1200),
  }),
});

const statutoryRegSchema = z.object({
  label: z.string().trim().min(1).max(200),
  value: z.string().trim().min(1).max(200),
  authority: z.string().trim().min(1).max(240),
  note: z.string().trim().max(500).optional(),
  documentUrl: safeUrlOrPath.optional(),
  pdfUrl: safeUrlOrPath.optional(),
});

const partnerItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  logo: safeUrlOrPath.refine((v) => v.length > 0, 'Logo URL is required'),
});

const partnersSchema = z.object({
  hotels: z.array(partnerItemSchema),
  airlines: z.array(partnerItemSchema),
  booking: z.array(partnerItemSchema),
  tour: z.array(partnerItemSchema),
});

const legalPolicyDocSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(600),
  sections: z.array(
    z.object({
      id: z.string().trim().min(1).max(100),
      heading: z.string().trim().min(1).max(200),
      paragraphs: z.array(z.string().trim().min(1).max(4000)),
      bullets: z.array(z.string().trim().min(1).max(1000)).optional(),
    }),
  ),
});

const legalPoliciesSchema = z.record(z.string(), legalPolicyDocSchema);

const aboutContentSchema = z.object({
  heroTitle: z.string().trim().min(1).max(160),
  heroQuote: z.string().trim().min(1).max(400),
  storyIntro: z.string().trim().min(1).max(800),
  konkanTitle: z.string().trim().min(1).max(160),
  konkanDescription: z.string().trim().min(1).max(1000),
  arabianTitle: z.string().trim().min(1).max(160),
  arabianDescription: z.string().trim().min(1).max(1000),
  closingNote: z.string().trim().min(1).max(1000),
  visionLabel: z.string().trim().min(1).max(120),
  visionHeadline: z.string().trim().min(1).max(240),
  visionDescription: z.string().trim().min(1).max(1000),
});

const SECTION_SCHEMAS: Record<SiteContentKey, z.ZodTypeAny> = {
  heroSlides: z.array(heroSlideSchema).min(1),
  faqs: z.array(faqItemSchema),
  offices: z.array(officeSchema),
  socials: socialsSchema,
  financeGovernance: financeGovernanceSchema,
  statutoryRegistrations: z.array(statutoryRegSchema),
  partners: partnersSchema,
  legalPolicies: legalPoliciesSchema,
  aboutContent: aboutContentSchema,
};

const ALL_KEYS: SiteContentKey[] = [
  'heroSlides',
  'faqs',
  'offices',
  'socials',
  'financeGovernance',
  'statutoryRegistrations',
  'partners',
  'legalPolicies',
  'aboutContent',
];

function revalidateForKey(key: SiteContentKey) {
  revalidatePath('/admin/pages');
  switch (key) {
    case 'heroSlides':
      revalidatePath('/');
      break;
    case 'faqs':
      revalidatePath('/faqs');
      break;
    case 'offices':
      revalidatePath('/contact');
      revalidatePath('/', 'layout');
      break;
    case 'socials':
      revalidatePath('/contact');
      revalidatePath('/', 'layout');
      break;
    case 'financeGovernance':
    case 'statutoryRegistrations':
      revalidatePath('/');
      revalidatePath('/finance');
      revalidatePath('/certifications');
      break;
    case 'partners':
      revalidatePath('/');
      revalidatePath('/partners');
      break;
    case 'legalPolicies':
      revalidatePath('/privacy-policy');
      revalidatePath('/terms-and-conditions');
      revalidatePath('/refund-policy');
      break;
    case 'aboutContent':
      revalidatePath('/about');
      break;
  }
}

export async function getAllSiteContentAdmin(): Promise<{
  sections: Record<SiteContentKey, unknown>;
  savedKeys: SiteContentKey[];
}> {
  await requireAdmin();
  const sections = {} as Record<SiteContentKey, unknown>;
  for (const key of ALL_KEYS) {
    sections[key] = getDefaultSiteContentByKey(key);
  }
  if (!isMongoConfigured()) {
    return { sections, savedKeys: [] };
  }
  await dbConnect();
  const docs = await SiteContent.find({ key: { $in: ALL_KEYS } }).lean<
    Array<{ key: string; data: unknown }>
  >();
  const savedKeys: SiteContentKey[] = [];
  for (const doc of docs) {
    if (ALL_KEYS.includes(doc.key as SiteContentKey) && doc.data != null) {
      const k = doc.key as SiteContentKey;
      sections[k] = JSON.parse(JSON.stringify(doc.data));
      savedKeys.push(k);
    }
  }
  return { sections, savedKeys };
}

export async function saveSiteContentSectionAdmin(key: SiteContentKey, rawData: unknown) {
  await requireAdmin();
  const schema = SECTION_SCHEMAS[key];
  if (!schema) {
    return { success: false, error: 'Unknown content section.' };
  }
  const parsed = schema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Validation failed for this section.',
    };
  }
  await dbConnect();
  await SiteContent.findOneAndUpdate(
    { key },
    { key, data: parsed.data },
    { upsert: true, new: true },
  );
  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPDATE_SITE_CONTENT',
    resourceType: 'SiteContent',
    resourceId: key,
    summary: `Updated site content section "${key}"`,
  });
  revalidateForKey(key);
  return { success: true };
}

export async function resetSiteContentSectionAdmin(key: SiteContentKey) {
  await requireAdmin();
  if (!ALL_KEYS.includes(key)) {
    return { success: false, error: 'Unknown content section.' };
  }
  await dbConnect();
  await SiteContent.findOneAndDelete({ key });
  await recordAuditLog({
    actorRole: 'admin',
    action: 'RESET_SITE_CONTENT',
    resourceType: 'SiteContent',
    resourceId: key,
    summary: `Reset site content section "${key}" to verified defaults`,
  });
  revalidateForKey(key);
  return {
    success: true,
    data: JSON.parse(JSON.stringify(getDefaultSiteContentByKey(key))),
  };
}

export async function importAllSiteContentDefaultsAdmin() {
  await requireAdmin();
  await dbConnect();
  let imported = 0;
  for (const key of ALL_KEYS) {
    const res = await SiteContent.updateOne(
      { key },
      { $setOnInsert: { key, data: getDefaultSiteContentByKey(key) } },
      { upsert: true },
    );
    if (res.upsertedCount > 0) imported += 1;
  }
  await recordAuditLog({
    actorRole: 'admin',
    action: 'IMPORT_SITE_CONTENT_DEFAULTS',
    resourceType: 'SiteContent',
    resourceId: 'all',
    summary: `Imported ${imported} default site content section(s) into MongoDB`,
  });
  for (const key of ALL_KEYS) revalidateForKey(key);
  return { success: true, imported };
}
