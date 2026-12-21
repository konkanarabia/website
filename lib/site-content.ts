import { cache } from 'react';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import SiteContent from '@/lib/models/SiteContent';
import {
  getDefaultSiteContentByKey,
  type SiteContentKey,
} from '@/lib/site-content-defaults';

/**
 * Loads a structured SiteContent document from MongoDB, falling back cleanly
 * to verified defaults when MONGO_URI is unset or no override has been saved.
 */
export const getSiteContentSection = cache(
  async <T>(key: SiteContentKey): Promise<T> => {
    const fallback = getDefaultSiteContentByKey(key) as T;
    if (!isMongoConfigured()) return fallback;
    try {
      await dbConnect();
      const doc = await SiteContent.findOne({ key }).lean<{ data?: unknown } | null>();
      if (!doc || doc.data == null) return fallback;
      return doc.data as T;
    } catch {
      return fallback;
    }
  },
);
