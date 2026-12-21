import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerProfileClient from '@/components/portal/CustomerProfileClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerProfilePage() {
  const user = await requireCustomerPortalUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="My Profile" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Update your contact details and preferred multi-currency quote display." />
        </p>
      </div>
      <CustomerProfileClient initialUser={user} />
    </div>
  );
}
