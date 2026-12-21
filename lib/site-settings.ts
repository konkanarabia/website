import { cache } from 'react';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import SiteSettings from '@/lib/models/SiteSettings';
import { COMPANY_INFO } from '@/lib/corporate-data';

export interface PublicSiteSettings {
  announcementBanner: string;
  showAnnouncementBanner: boolean;
  supportPhoneIndia: string;
  supportPhoneGoa: string;
  supportPhoneUAE: string;
  primaryEmail: string;
  defaultCurrency: string;
  maintenanceNotice: string;
  legalCounselReviewed: boolean;
}

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  announcementBanner: '',
  showAnnouncementBanner: false,
  supportPhoneIndia: COMPANY_INFO.phones.indiaPrimary,
  supportPhoneGoa: COMPANY_INFO.phones.pednecarGoa,
  supportPhoneUAE: COMPANY_INFO.phones.uaePrimary,
  primaryEmail: COMPANY_INFO.emails.primary,
  defaultCurrency: 'INR',
  maintenanceNotice: '',
  legalCounselReviewed: false,
};

/**
 * Loads global SiteSettings from MongoDB with safe fallback to verified COMPANY_INFO.
 * Safe to invoke during static builds without MONGO_URI.
 */
export const getPublicSiteSettings = cache(async (): Promise<PublicSiteSettings> => {
  if (!isMongoConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    await dbConnect();
    const doc = await SiteSettings.findOne({ key: 'global' }).lean<Partial<PublicSiteSettings> | null>();
    if (!doc) return DEFAULT_SITE_SETTINGS;
    return {
      announcementBanner: String(doc.announcementBanner ?? ''),
      showAnnouncementBanner: Boolean(doc.showAnnouncementBanner),
      supportPhoneIndia: String(doc.supportPhoneIndia || DEFAULT_SITE_SETTINGS.supportPhoneIndia),
      supportPhoneGoa: String(doc.supportPhoneGoa || DEFAULT_SITE_SETTINGS.supportPhoneGoa),
      supportPhoneUAE: String(doc.supportPhoneUAE || DEFAULT_SITE_SETTINGS.supportPhoneUAE),
      primaryEmail: String(doc.primaryEmail || DEFAULT_SITE_SETTINGS.primaryEmail),
      defaultCurrency: String(doc.defaultCurrency || DEFAULT_SITE_SETTINGS.defaultCurrency),
      maintenanceNotice: String(doc.maintenanceNotice ?? ''),
      legalCounselReviewed: Boolean(doc.legalCounselReviewed),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});
