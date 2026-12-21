'use server';

import { randomBytes } from 'node:crypto';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { hashPassword } from '@/lib/portal-auth';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { recordAuditLog } from '@/lib/audit';
import { revalidatePath } from 'next/cache';
import User, { type UserRole, type AccountStatus } from '@/lib/models/User';
import Booking from '@/lib/models/Booking';
import Invoice from '@/lib/models/Invoice';
import PartnerProfile from '@/lib/models/PartnerProfile';
import PartnerDocument from '@/lib/models/PartnerDocument';
import PartnerEnquiry from '@/lib/models/PartnerEnquiry';
import SupportTicket from '@/lib/models/SupportTicket';
import PortalNotification from '@/lib/models/PortalNotification';
import ContentPost from '@/lib/models/ContentPost';
import GalleryPhotoRecord from '@/lib/models/GalleryPhotoRecord';
import CustomerFeedback from '@/lib/models/CustomerFeedback';
import SiteSettings from '@/lib/models/SiteSettings';
import AuditLog from '@/lib/models/AuditLog';
import { DEFAULT_CONTENT_POSTS, DEFAULT_GALLERY_PHOTO_RECORDS } from '@/lib/blog-defaults';

// ---- Overview & Reports ----

export async function getAdminOverviewMetrics() {
  await requireAdmin();
  if (!isMongoConfigured()) {
    return {
      usersCount: 0,
      staffCount: 0,
      pendingPartnersCount: 0,
      bookingsCount: 0,
      openTicketsCount: 0,
      invoicesTotalINR: 0,
      invoicesPaidINR: 0,
      recentAudits: [],
    };
  }
  await dbConnect();
  const [
    usersCount,
    staffCount,
    pendingPartnersCount,
    bookingsCount,
    openTicketsCount,
    invoices,
    recentAudits,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: { $in: ['employee', 'manager', 'hr', 'admin'] } }),
    PartnerProfile.countDocuments({ applicationStatus: { $in: ['pending', 'under_review'] } }),
    Booking.countDocuments(),
    SupportTicket.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
    Invoice.find().select('totalINR paidINR').lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(15).lean(),
  ]);

  const invoicesTotalINR = invoices.reduce((acc, i: any) => acc + Number(i.totalINR || 0), 0);
  const invoicesPaidINR = invoices.reduce((acc, i: any) => acc + Number(i.paidINR || 0), 0);

  return {
    usersCount,
    staffCount,
    pendingPartnersCount,
    bookingsCount,
    openTicketsCount,
    invoicesTotalINR,
    invoicesPaidINR,
    recentAudits: JSON.parse(JSON.stringify(recentAudits)),
  };
}

// ---- Users, Employees & Role Management ----

export async function getAllUsersAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return [];
  await dbConnect();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(users));
}

export async function createOrUpdateUserAdmin(payload: {
  id?: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  city?: string;
  role: UserRole;
  status: AccountStatus;
  department?: string;
  designation?: string;
  employeeCode?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const email = String(payload.email || '').trim().toLowerCase();
  if (!email || !payload.name?.trim()) {
    return { success: false, error: 'Name and email are required.' };
  }

  if (payload.id) {
    const update: Record<string, unknown> = {
      name: payload.name.trim(),
      phone: payload.phone || undefined,
      city: payload.city || undefined,
      role: payload.role,
      status: payload.status,
      department: payload.department || undefined,
      designation: payload.designation || undefined,
      employeeCode: payload.employeeCode || undefined,
    };
    if (payload.password && payload.password.length >= 8) {
      update.passwordHash = hashPassword(payload.password);
    }
    await User.findByIdAndUpdate(payload.id, { $set: update });
    await recordAuditLog({
      actorRole: 'admin',
      action: 'UPDATE_USER_ROLE',
      resourceType: 'User',
      resourceId: payload.id,
      summary: `Updated user ${email} (${payload.role}, ${payload.status})`,
    });
    revalidatePath('/admin/users');
    return { success: true };
  }

  if (!payload.password || payload.password.length < 8) {
    return { success: false, error: 'Password (min 8 chars) required for new accounts.' };
  }

  const existing = await User.findOne({ email }).select('_id').lean();
  if (existing) {
    return { success: false, error: 'User with this email already exists.' };
  }

  const created = await User.create({
    name: payload.name.trim(),
    email,
    passwordHash: hashPassword(payload.password),
    phone: payload.phone || undefined,
    city: payload.city || undefined,
    role: payload.role,
    status: payload.status,
    department: payload.department || undefined,
    designation: payload.designation || undefined,
    employeeCode: payload.employeeCode || undefined,
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'CREATE_USER_ACCOUNT',
    resourceType: 'User',
    resourceId: String(created._id),
    summary: `Provisioned ${payload.role} account for ${email}`,
  });

  revalidatePath('/admin/users');
  return { success: true, id: String(created._id) };
}

export async function deleteUserAdmin(userId: string) {
  await requireAdmin();
  await dbConnect();
  await User.findByIdAndDelete(userId);
  await recordAuditLog({
    actorRole: 'admin',
    action: 'DELETE_USER',
    resourceType: 'User',
    resourceId: userId,
    summary: `Deleted portal user ${userId}`,
  });
  revalidatePath('/admin/users');
  return { success: true };
}

// ---- Bookings, Invoices, Payments & Refunds ----

export async function getAllBookingsAndInvoicesAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return { bookings: [], invoices: [] };
  await dbConnect();
  const [bookings, invoices] = await Promise.all([
    Booking.find().sort({ createdAt: -1 }).limit(100).lean(),
    Invoice.find().sort({ issuedAt: -1 }).limit(100).lean(),
  ]);
  return {
    bookings: JSON.parse(JSON.stringify(bookings)),
    invoices: JSON.parse(JSON.stringify(invoices)),
  };
}

export async function updateBookingFinanceAdmin(payload: {
  bookingId: string;
  status: string;
  paymentStatus: string;
  totalAmountINR: number;
  paidAmountINR: number;
  adminNotes?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const b: any = await Booking.findByIdAndUpdate(
    payload.bookingId,
    {
      status: payload.status,
      paymentStatus: payload.paymentStatus,
      totalAmountINR: Math.max(0, Number(payload.totalAmountINR || 0)),
      paidAmountINR: Math.max(0, Number(payload.paidAmountINR || 0)),
      ...(typeof payload.adminNotes === 'string' ? { adminNotes: payload.adminNotes } : {}),
    },
    { new: true },
  );

  if (!b) return { success: false, error: 'Booking not found' };

  await PortalNotification.create({
    userId: b.userId,
    title: `Booking Updated (${b.bookingRef})`,
    message: `Status: ${b.status.replace('_', ' ')} • Payment: ${b.paymentStatus.replace('_', ' ')}.`,
    href: '/portal/bookings',
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPDATE_BOOKING_FINANCE',
    resourceType: 'Booking',
    resourceId: String(b._id),
    summary: `Updated booking ${b.bookingRef} (${b.status}, ${b.paymentStatus})`,
  });

  revalidatePath('/admin/bookings');
  return { success: true };
}

export async function createInvoiceForBookingAdmin(bookingId: string) {
  await requireAdmin();
  await dbConnect();

  const b: any = await Booking.findById(bookingId).lean();
  if (!b) return { success: false, error: 'Booking not found' };

  const totalINR = Number(b.totalAmountINR || 0);
  const subtotalINR = Math.round(totalINR / 1.05);
  const taxINR = Math.max(0, totalINR - subtotalINR);
  const paidINR = Number(b.paidAmountINR || 0);
  const invoiceNumber = `KA-INV-${new Date().getFullYear()}-${randomBytes(2).toString('hex').toUpperCase()}`;

  const inv = await Invoice.create({
    invoiceNumber,
    userId: b.userId,
    bookingId: String(b._id),
    bookingRef: b.bookingRef,
    customerName: b.customerName,
    customerEmail: b.customerEmail,
    description: `${b.division.toUpperCase()} — ${b.itemTitle} (${b.startDate})`,
    subtotalINR,
    taxINR,
    totalINR,
    paidINR,
    status: paidINR >= totalINR && totalINR > 0 ? 'paid' : paidINR > 0 ? 'partially_paid' : 'issued',
  });

  await PortalNotification.create({
    userId: b.userId,
    title: `Invoice Issued (${invoiceNumber})`,
    message: `Invoice for ${b.itemTitle} (₹${totalINR.toLocaleString('en-IN')}) is ready for download.`,
    href: `/portal/invoices/${String(inv._id)}`,
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'CREATE_INVOICE',
    resourceType: 'Invoice',
    resourceId: invoiceNumber,
    summary: `Issued invoice ${invoiceNumber} for booking ${b.bookingRef}`,
  });

  revalidatePath('/admin/bookings');
  return { success: true, invoiceNumber };
}

// ---- Partners, Support Tickets & CRM ----

export async function getPartnersAndTicketsAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return { partners: [], docs: [], tickets: [] };
  await dbConnect();

  const [partners, docs, tickets] = await Promise.all([
    PartnerProfile.find().sort({ createdAt: -1 }).lean(),
    PartnerDocument.find().select('-dataBase64').sort({ createdAt: -1 }).lean(),
    SupportTicket.find().sort({ updatedAt: -1 }).limit(80).lean(),
  ]);

  return {
    partners: JSON.parse(JSON.stringify(partners)),
    docs: JSON.parse(JSON.stringify(docs)),
    tickets: JSON.parse(JSON.stringify(tickets)),
  };
}

export async function reviewPartnerApplicationAdmin(payload: {
  partnerId: string;
  decision: 'approved' | 'rejected' | 'under_review';
  rejectionReason?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const partner: any = await PartnerProfile.findById(payload.partnerId);
  if (!partner) return { success: false, error: 'Partner profile not found' };

  partner.applicationStatus = payload.decision;
  partner.reviewedAt = new Date();
  if (payload.rejectionReason) partner.rejectionReason = payload.rejectionReason;
  await partner.save();

  if (payload.decision === 'approved') {
    await User.updateOne({ _id: partner.userId }, { $set: { status: 'active' } });
    await PartnerDocument.updateMany(
      { userId: partner.userId },
      { $set: { verificationStatus: 'verified' } },
    );
  } else if (payload.decision === 'rejected') {
    await User.updateOne({ _id: partner.userId }, { $set: { status: 'suspended' } });
  }

  await PortalNotification.create({
    userId: partner.userId,
    title: `Partner Application ${payload.decision.toUpperCase()}`,
    message:
      payload.decision === 'approved'
        ? 'Your KonkanArabia Partner account is active. You may now list services and receive enquiries.'
        : `Partner review update: ${payload.rejectionReason || payload.decision}`,
    href: '/partner',
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: `PARTNER_${payload.decision.toUpperCase()}`,
    resourceType: 'PartnerProfile',
    resourceId: partner.partnerRef,
    summary: `Admin set partner ${partner.companyName} (${partner.partnerRef}) to ${payload.decision}`,
  });

  revalidatePath('/admin/partners');
  return { success: true };
}

export async function assignPartnerEnquiryAdmin(payload: {
  partnerUserId: string;
  customerName: string;
  customerContact: string;
  serviceTitle: string;
  requestedDate: string;
  unitsOrGuests: number;
  notes?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const enquiryRef = `KA-PE-${randomBytes(3).toString('hex').toUpperCase()}`;
  await PartnerEnquiry.create({
    enquiryRef,
    ...payload,
    status: 'new',
  });

  await PortalNotification.create({
    userId: payload.partnerUserId,
    title: `New Partner Enquiry Assigned (${enquiryRef})`,
    message: `${payload.serviceTitle} for ${payload.customerName} on ${payload.requestedDate}.`,
    href: '/partner/enquiries',
  });

  await recordAuditLog({
    actorRole: 'admin',
    action: 'ASSIGN_PARTNER_ENQUIRY',
    resourceType: 'PartnerEnquiry',
    resourceId: enquiryRef,
    summary: `Assigned partner enquiry ${enquiryRef}`,
  });

  revalidatePath('/admin/partners');
  return { success: true, enquiryRef };
}

export async function replySupportTicketAdmin(payload: {
  ticketId: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  replyMessage?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const t: any = await SupportTicket.findById(payload.ticketId);
  if (!t) return { success: false, error: 'Ticket not found' };

  t.status = payload.status;
  if (payload.replyMessage?.trim()) {
    t.replies.push({
      senderRole: 'admin',
      senderName: 'KonkanArabia Support Admin',
      message: payload.replyMessage.trim(),
      createdAt: new Date(),
    });
  }
  await t.save();

  await PortalNotification.create({
    userId: t.userId,
    title: `Support Ticket Update (${t.ticketRef})`,
    message: `Your support ticket is marked "${payload.status.replace('_', ' ')}".`,
    href: '/portal/tickets',
  });

  revalidatePath('/admin/partners');
  return { success: true };
}

// ---- CMS: Blog, News, Press, Gallery, Testimonials & Broadcasts ----

export async function getAdminCmsData() {
  await requireAdmin();
  if (!isMongoConfigured()) {
    return { posts: [], gallery: [], feedbackList: [], settings: null };
  }
  await dbConnect();
  const [posts, gallery, feedbackList, settings] = await Promise.all([
    ContentPost.find().sort({ createdAt: -1 }).lean(),
    GalleryPhotoRecord.find().sort({ createdAt: -1 }).lean(),
    CustomerFeedback.find().sort({ createdAt: -1 }).lean(),
    SiteSettings.findOne({ key: 'global' }).lean(),
  ]);
  return {
    posts: JSON.parse(JSON.stringify(posts)),
    gallery: JSON.parse(JSON.stringify(gallery)),
    feedbackList: JSON.parse(JSON.stringify(feedbackList)),
    settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
  };
}

export async function upsertContentPostAdmin(payload: {
  slug: string;
  postType: 'blog' | 'news' | 'press';
  category: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  imageUrl?: string;
  isPublished: boolean;
}) {
  await requireAdmin();
  await dbConnect();
  const cleanSlug = payload.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  await ContentPost.findOneAndUpdate(
    { slug: cleanSlug },
    {
      ...payload,
      slug: cleanSlug,
      contentHtml: sanitizeRichHtml(payload.contentHtml) || payload.contentHtml,
    },
    { upsert: true, new: true },
  );
  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPSERT_CONTENT_POST',
    resourceType: 'ContentPost',
    resourceId: cleanSlug,
    summary: `Published ${payload.postType} post "${payload.title}"`,
  });
  revalidatePath('/blog');
  revalidatePath('/admin/cms');
  return { success: true };
}

export async function deleteContentPostAdmin(slug: string) {
  await requireAdmin();
  await dbConnect();
  await ContentPost.findOneAndDelete({ slug });
  revalidatePath('/blog');
  revalidatePath('/admin/cms');
  return { success: true };
}

export async function addGalleryPhotoAdmin(payload: {
  title: string;
  category: 'Hospitality' | 'Holidays' | 'PedneCar Fleet' | 'Food & Franchise' | 'Global Alliances';
  location: string;
  imageUrl: string;
  caption: string;
}) {
  await requireAdmin();
  await dbConnect();
  const created = await GalleryPhotoRecord.create({ ...payload, isActive: true });
  revalidatePath('/gallery');
  revalidatePath('/admin/cms');
  return { success: true, item: JSON.parse(JSON.stringify(created)) };
}

export async function updateGalleryPhotoAdmin(
  id: string,
  payload: {
    title: string;
    category: 'Hospitality' | 'Holidays' | 'PedneCar Fleet' | 'Food & Franchise' | 'Global Alliances';
    location: string;
    imageUrl: string;
    caption: string;
    isActive?: boolean;
  },
) {
  await requireAdmin();
  await dbConnect();
  const updated = await GalleryPhotoRecord.findByIdAndUpdate(
    id,
    {
      title: payload.title.trim(),
      category: payload.category,
      location: payload.location.trim(),
      imageUrl: payload.imageUrl.trim(),
      caption: payload.caption.trim(),
      ...(typeof payload.isActive === 'boolean' ? { isActive: payload.isActive } : {}),
    },
    { new: true },
  ).lean();
  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPDATE_GALLERY_PHOTO',
    resourceType: 'GalleryPhotoRecord',
    resourceId: id,
    summary: `Updated gallery photo "${payload.title}"`,
  });
  revalidatePath('/gallery');
  revalidatePath('/admin/cms');
  return { success: true, item: updated ? JSON.parse(JSON.stringify(updated)) : null };
}

export async function importDefaultCmsAdmin() {
  await requireAdmin();
  await dbConnect();

  let postsImported = 0;
  for (const post of DEFAULT_CONTENT_POSTS) {
    const res = await ContentPost.updateOne(
      { slug: post.slug },
      {
        $setOnInsert: {
          slug: post.slug,
          postType: post.postType,
          category: post.category,
          title: post.title,
          excerpt: post.excerpt,
          contentHtml: sanitizeRichHtml(post.contentHtml) || post.contentHtml,
          imageUrl: post.imageUrl,
          isPublished: post.isPublished,
        },
      },
      { upsert: true },
    );
    if (res.upsertedCount > 0) postsImported += 1;
  }

  let photosImported = 0;
  for (const photo of DEFAULT_GALLERY_PHOTO_RECORDS) {
    const existing = await GalleryPhotoRecord.findOne({ imageUrl: photo.imageUrl }).select('_id').lean();
    if (!existing) {
      await GalleryPhotoRecord.create({
        title: photo.title,
        category: photo.category,
        location: photo.location,
        imageUrl: photo.imageUrl,
        caption: photo.caption,
        isActive: photo.isActive,
      });
      photosImported += 1;
    }
  }

  await recordAuditLog({
    actorRole: 'admin',
    action: 'IMPORT_DEFAULT_CMS',
    resourceType: 'ContentPost',
    resourceId: 'defaults',
    summary: `Imported ${postsImported} post(s) and ${photosImported} gallery photo(s)`,
  });

  revalidatePath('/blog');
  revalidatePath('/gallery');
  revalidatePath('/admin/cms');
  return { success: true, postsImported, photosImported };
}

export async function deleteGalleryPhotoAdmin(id: string) {
  await requireAdmin();
  await dbConnect();
  await GalleryPhotoRecord.findByIdAndDelete(id);
  revalidatePath('/gallery');
  revalidatePath('/admin/cms');
  return { success: true };
}

export async function updateFeedbackStatusAdmin(id: string, status: 'pending' | 'reviewed' | 'published') {
  await requireAdmin();
  await dbConnect();
  await CustomerFeedback.findByIdAndUpdate(id, { status });
  revalidatePath('/admin/cms');
  return { success: true };
}

export async function broadcastNotificationAdmin(payload: {
  targetRole: 'customer' | 'employee' | 'partner';
  title: string;
  message: string;
  href?: string;
}) {
  await requireAdmin();
  await dbConnect();

  const roleFilter =
    payload.targetRole === 'employee'
      ? { $in: ['employee', 'manager', 'hr'] }
      : payload.targetRole;

  const recipients = await User.find({ role: roleFilter, status: 'active' })
    .select('_id')
    .lean();

  if (recipients.length > 0) {
    await PortalNotification.insertMany(
      recipients.map((u: any) => ({
        userId: String(u._id),
        targetRole: payload.targetRole,
        title: payload.title,
        message: payload.message,
        href: payload.href || undefined,
      })),
    );
  }

  await recordAuditLog({
    actorRole: 'admin',
    action: 'BROADCAST_NOTIFICATION',
    resourceType: 'PortalNotification',
    summary: `Broadcasted alert "${payload.title}" to ${recipients.length} ${payload.targetRole} user(s)`,
  });

  return { success: true, count: recipients.length };
}

// ---- Audit Logs & Global Website Settings ----

export async function getAuditLogsAdmin(limit = 100) {
  await requireAdmin();
  if (!isMongoConfigured()) return [];
  await dbConnect();
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  return JSON.parse(JSON.stringify(logs));
}

export async function getSiteSettingsAdmin() {
  await requireAdmin();
  if (!isMongoConfigured()) return null;
  await dbConnect();
  const doc = await SiteSettings.findOne({ key: 'global' }).lean();
  return doc ? JSON.parse(JSON.stringify(doc)) : null;
}

export async function updateSiteSettingsAdmin(payload: {
  announcementBanner?: string;
  showAnnouncementBanner: boolean;
  supportPhoneIndia: string;
  supportPhoneGoa: string;
  supportPhoneUAE: string;
  primaryEmail: string;
  defaultCurrency: string;
  maintenanceNotice?: string;
  legalCounselReviewed: boolean;
}) {
  await requireAdmin();
  await dbConnect();
  await SiteSettings.findOneAndUpdate(
    { key: 'global' },
    { key: 'global', ...payload },
    { upsert: true, new: true },
  );
  await recordAuditLog({
    actorRole: 'admin',
    action: 'UPDATE_SITE_SETTINGS',
    resourceType: 'SiteSettings',
    resourceId: 'global',
    summary: 'Updated global website configuration settings',
  });
  revalidatePath('/', 'layout');
  revalidatePath('/admin/settings');
  return { success: true };
}
