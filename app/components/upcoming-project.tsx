import { unstable_noStore as noStore } from 'next/cache';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import Hospitality from '@/lib/models/Hospitality';
import UpcomingProjectShowcase from './upcoming-project-showcase';

export default async function UpcomingProject() {
  noStore();
  let detailHref: string | undefined;

  if (isMongoConfigured()) {
    try {
      await dbConnect();
      const doc = (await Hospitality.findOne({ name: /suvarnkonkan/i })
        .select('id')
        .lean()) as { id?: number } | null;
      if (doc?.id) {
        detailHref = `/hospitality/${doc.id}`;
      }
    } catch {
      // Fallback safely to pre-opening enquiry link if database is unavailable during build.
    }
  }

  return <UpcomingProjectShowcase detailHref={detailHref} />;
}
