'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Database,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  importAllSiteContentDefaultsAdmin,
  resetSiteContentSectionAdmin,
  saveSiteContentSectionAdmin,
} from '@/app/actions/site-content';
import type {
  AboutPageContentData,
  CompanySocialsData,
  FaqItemData,
  FinanceGovernanceData,
  HeroSlideData,
  LegalPoliciesMap,
  OfficeLocationData,
  PartnerGroupsData,
  SiteContentKey,
  StatutoryRegData,
} from '@/lib/site-content-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

type TabId =
  | 'hero'
  | 'faqs'
  | 'offices'
  | 'finance'
  | 'partners'
  | 'legal'
  | 'about';

const TABS: Array<{ id: TabId; label: string; keys: SiteContentKey[] }> = [
  { id: 'hero', label: 'Home Hero', keys: ['heroSlides'] },
  { id: 'faqs', label: 'FAQs', keys: ['faqs'] },
  { id: 'offices', label: 'Offices & Socials', keys: ['offices', 'socials'] },
  { id: 'finance', label: 'Finance & Statutory', keys: ['financeGovernance', 'statutoryRegistrations'] },
  { id: 'partners', label: 'Partners', keys: ['partners'] },
  { id: 'legal', label: 'Legal Policies', keys: ['legalPolicies'] },
  { id: 'about', label: 'About Page', keys: ['aboutContent'] },
];

const PARTNER_GROUPS: Array<{ key: keyof PartnerGroupsData; label: string }> = [
  { key: 'hotels', label: 'Hotel Partners' },
  { key: 'airlines', label: 'Airline Partners' },
  { key: 'booking', label: 'Booking Partners' },
  { key: 'tour', label: 'Tour Partners' },
];

const LEGAL_SLUGS = [
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms-and-conditions', label: 'Terms & Conditions' },
  { slug: 'refund-policy', label: 'Cancellation & Refund Policy' },
];

function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const next = [...list];
  const target = index + delta;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function SectionHeader({
  title,
  sectionKey,
  isSaved,
  busyKey,
  onSave,
  onReset,
}: {
  title: string;
  sectionKey: SiteContentKey;
  isSaved: boolean;
  busyKey: string | null;
  onSave: () => void;
  onReset: (key: SiteContentKey) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-lg font-bold text-gray-900"><TranslatedText text={title} /></h2>
        <span
          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
            isSaved
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          <TranslatedText text={isSaved ? 'Saved in DB' : 'Default (Live)'} />
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {isSaved && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busyKey !== null}
            onClick={() => onReset(sectionKey)}
          >
            {busyKey === `reset:${sectionKey}` ? (
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            )}
            <TranslatedText text="Reset to Default" />
          </Button>
        )}
        <Button type="button" size="sm" disabled={busyKey !== null} onClick={onSave}>
          {busyKey === `save:${sectionKey}` ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5 mr-1.5" />
          )}
          <TranslatedText text="Save Section" />
        </Button>
      </div>
    </div>
  );
}

export default function AdminPagesClient({
  initialSections,
  initialSavedKeys,
}: {
  initialSections: Record<SiteContentKey, unknown>;
  initialSavedKeys: SiteContentKey[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [activeTab, setActiveTab] = useState<TabId>('hero');
  const [savedKeys, setSavedKeys] = useState<Set<SiteContentKey>>(new Set(initialSavedKeys));
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [importingAll, setImportingAll] = useState(false);

  const [heroSlides, setHeroSlides] = useState<HeroSlideData[]>(
    initialSections.heroSlides as HeroSlideData[],
  );
  const [faqs, setFaqs] = useState<FaqItemData[]>(initialSections.faqs as FaqItemData[]);
  const [offices, setOffices] = useState<OfficeLocationData[]>(
    initialSections.offices as OfficeLocationData[],
  );
  const [socials, setSocials] = useState<CompanySocialsData>(
    initialSections.socials as CompanySocialsData,
  );
  const [finance, setFinance] = useState<FinanceGovernanceData>(
    initialSections.financeGovernance as FinanceGovernanceData,
  );
  const [regs, setRegs] = useState<StatutoryRegData[]>(
    initialSections.statutoryRegistrations as StatutoryRegData[],
  );
  const [partners, setPartners] = useState<PartnerGroupsData>(
    initialSections.partners as PartnerGroupsData,
  );
  const [legalPolicies, setLegalPolicies] = useState<LegalPoliciesMap>(
    initialSections.legalPolicies as LegalPoliciesMap,
  );
  const [activeLegalSlug, setActiveLegalSlug] = useState<string>('privacy-policy');
  const [about, setAbout] = useState<AboutPageContentData>(
    initialSections.aboutContent as AboutPageContentData,
  );

  const saveSection = async (key: SiteContentKey, data: unknown) => {
    setBusyKey(`save:${key}`);
    try {
      const res = await saveSiteContentSectionAdmin(key, data);
      if (!res.success) {
        toast({ title: tr('Save Failed'), description: res.error, variant: 'destructive' });
        return;
      }
      setSavedKeys((prev) => new Set(prev).add(key));
      toast({ title: tr('Saved to MongoDB'), description: `${key} updated on live site.` });
    } finally {
      setBusyKey(null);
    }
  };

  const resetSection = async (key: SiteContentKey) => {
    setBusyKey(`reset:${key}`);
    try {
      const res = await resetSiteContentSectionAdmin(key);
      if (!res.success) return;
      const fresh = res.data;
      switch (key) {
        case 'heroSlides':
          setHeroSlides(fresh as HeroSlideData[]);
          break;
        case 'faqs':
          setFaqs(fresh as FaqItemData[]);
          break;
        case 'offices':
          setOffices(fresh as OfficeLocationData[]);
          break;
        case 'socials':
          setSocials(fresh as CompanySocialsData);
          break;
        case 'financeGovernance':
          setFinance(fresh as FinanceGovernanceData);
          break;
        case 'statutoryRegistrations':
          setRegs(fresh as StatutoryRegData[]);
          break;
        case 'partners':
          setPartners(fresh as PartnerGroupsData);
          break;
        case 'legalPolicies':
          setLegalPolicies(fresh as LegalPoliciesMap);
          break;
        case 'aboutContent':
          setAbout(fresh as AboutPageContentData);
          break;
      }
      setSavedKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      toast({ title: tr('Reset to verified default'), description: key });
    } finally {
      setBusyKey(null);
    }
  };

  const handleImportAll = async () => {
    setImportingAll(true);
    try {
      const res = await importAllSiteContentDefaultsAdmin();
      if (res.success) {
        setSavedKeys(
          new Set([
            'heroSlides',
            'faqs',
            'offices',
            'socials',
            'financeGovernance',
            'statutoryRegistrations',
            'partners',
            'legalPolicies',
            'aboutContent',
          ]),
        );
        toast({
          title: tr('All defaults imported'),
          description: `${res.imported} section(s) saved into MongoDB.`,
        });
      }
    } finally {
      setImportingAll(false);
    }
  };

  const missingCount = 9 - savedKeys.size;
  const activeLegal = legalPolicies[activeLegalSlug];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <TranslatedText text={t.label} />
              </button>
            );
          })}
        </div>
        {missingCount > 0 && (
          <Button type="button" size="sm" variant="outline" disabled={importingAll} onClick={handleImportAll}>
            {importingAll ? (
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5 mr-1.5" />
            )}
            <TranslatedText text="Import Defaults into DB" /> ({missingCount})
          </Button>
        )}
      </div>

      {/* 1. HOME HERO SLIDES */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <SectionHeader
            title="Home Hero Slides"
            sectionKey="heroSlides"
            isSaved={savedKeys.has('heroSlides')}
            busyKey={busyKey}
            onReset={resetSection}
            onSave={() => saveSection('heroSlides', heroSlides)}
          />
          <div className="space-y-4">
            {heroSlides.map((slide, idx) => (
              <div key={`${slide.id}-${idx}`} className="rounded-xl border border-gray-200 p-4 space-y-3 bg-gray-50/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-blue-700">
                    Slide {idx + 1} — {slide.location || 'Untitled'}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setHeroSlides((p) => moveItem(p, idx, -1))} disabled={idx === 0}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setHeroSlides((p) => moveItem(p, idx, 1))} disabled={idx === heroSlides.length - 1}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => setHeroSlides((p) => p.filter((_, i) => i !== idx))} disabled={heroSlides.length <= 1}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input placeholder={tr('Location')} value={slide.location} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, location: e.target.value } : s)))} />
                  <Input placeholder={tr('Badge')} value={slide.badge} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, badge: e.target.value } : s)))} />
                  <Input placeholder={tr('Image URL')} value={slide.image} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, image: e.target.value } : s)))} />
                  <Input placeholder={tr('Headline')} value={slide.title} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)))} />
                  <Input placeholder={tr('Button Text')} value={slide.cta} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, cta: e.target.value } : s)))} />
                  <Input placeholder={tr('Button Link')} value={slide.link} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, link: e.target.value } : s)))} />
                </div>
                <Input placeholder={tr('Subtitle')} value={slide.subtitle} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, subtitle: e.target.value } : s)))} />
                <div className="flex flex-wrap gap-4 text-xs text-gray-700">
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={Boolean(slide.isBanner)} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, isBanner: e.target.checked } : s)))} />
                    <span><TranslatedText text="Split Welcome Banner Style" /></span>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={Boolean(slide.priority)} onChange={(e) => setHeroSlides((p) => p.map((s, i) => (i === idx ? { ...s, priority: e.target.checked } : s)))} />
                    <span><TranslatedText text="High Priority Load" /></span>
                  </label>
                </div>
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setHeroSlides((p) => [
                ...p,
                {
                  id: Math.max(0, ...p.map((s) => s.id)) + 1,
                  location: 'Destination',
                  title: 'New Headline',
                  subtitle: 'Short highlight description',
                  image: '/hero/hero-dubai.webp',
                  cta: 'Explore Packages',
                  link: '/destinations',
                  badge: 'Featured',
                  priority: false,
                },
              ])
            }
          >
            <Plus className="h-4 w-4 mr-1.5" /> <TranslatedText text="Add Slide" />
          </Button>
        </div>
      )}

      {/* 2. FAQS */}
      {activeTab === 'faqs' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <SectionHeader title="Frequently Asked Questions" sectionKey="faqs" isSaved={savedKeys.has('faqs')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('faqs', faqs)} />
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={`${faq.id}-${idx}`} className="rounded-xl border border-gray-200 p-4 space-y-3 bg-gray-50/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-blue-700">FAQ #{idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setFaqs((p) => moveItem(p, idx, -1))} disabled={idx === 0}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setFaqs((p) => moveItem(p, idx, 1))} disabled={idx === faqs.length - 1}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => setFaqs((p) => p.filter((_, i) => i !== idx))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input placeholder={tr('Category')} value={faq.category} onChange={(e) => setFaqs((p) => p.map((f, i) => (i === idx ? { ...f, category: e.target.value } : f)))} />
                  <Input placeholder={tr('ID slug')} value={faq.id} onChange={(e) => setFaqs((p) => p.map((f, i) => (i === idx ? { ...f, id: e.target.value } : f)))} />
                </div>
                <Input placeholder={tr('Question')} value={faq.question} onChange={(e) => setFaqs((p) => p.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f)))} />
                <Textarea rows={3} placeholder={tr('Answer')} value={faq.answer} onChange={(e) => setFaqs((p) => p.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f)))} />
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setFaqs((p) => [
                ...p,
                {
                  id: `faq-${Date.now()}`,
                  category: 'Holidays & Packages',
                  question: 'New question?',
                  answer: 'Answer text here.',
                },
              ])
            }
          >
            <Plus className="h-4 w-4 mr-1.5" /> <TranslatedText text="Add FAQ" />
          </Button>
        </div>
      )}

      {/* 3. OFFICES & SOCIALS */}
      {activeTab === 'offices' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <SectionHeader title="Social Media & Google Links" sectionKey="socials" isSaved={savedKeys.has('socials')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('socials', socials)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(['facebook', 'instagram', 'youtube', 'linkedin', 'google'] as const).map((k) => (
                <div key={k} className="space-y-1">
                  <label className="text-xs font-bold uppercase text-gray-500">{k}</label>
                  <Input value={socials[k]} onChange={(e) => setSocials({ ...socials, [k]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <SectionHeader title="Office Locations" sectionKey="offices" isSaved={savedKeys.has('offices')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('offices', offices)} />
            <div className="space-y-4">
              {offices.map((office, idx) => (
                <div key={`${office.id}-${idx}`} className="rounded-xl border border-gray-200 p-4 space-y-3 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-blue-700">{office.region}</span>
                    <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => setOffices((p) => p.filter((_, i) => i !== idx))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input placeholder={tr('Region')} value={office.region} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, region: e.target.value } : o)))} />
                    <Input placeholder={tr('Office Title')} value={office.title} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, title: e.target.value } : o)))} />
                    <Input placeholder={tr('Designation')} value={office.designation} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, designation: e.target.value } : o)))} />
                    <Input placeholder={tr('Email')} value={office.email} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, email: e.target.value } : o)))} />
                    <Input placeholder={tr('Phones (comma separated)')} value={office.phones.join(', ')} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, phones: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : o)))} />
                    <Input placeholder={tr('Business Hours')} value={office.hours} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, hours: e.target.value } : o)))} />
                  </div>
                  <Textarea rows={2} placeholder={tr('Full Address')} value={office.address} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, address: e.target.value } : o)))} />
                  <Input placeholder={tr('Google Maps URL (optional)')} value={office.mapUrl || ''} onChange={(e) => setOffices((p) => p.map((o, i) => (i === idx ? { ...o, mapUrl: e.target.value } : o)))} />
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setOffices((p) => [
                  ...p,
                  {
                    id: `office-${Date.now()}`,
                    region: 'New Region',
                    title: 'KonkanArabia Office',
                    designation: 'Regional Desk',
                    address: 'Office address',
                    phones: ['+91-9370528517'],
                    email: 'bookings@konkanarabiahospitalitygroup.com',
                    hours: 'Mon – Sat',
                    mapUrl: '',
                  },
                ])
              }
            >
              <Plus className="h-4 w-4 mr-1.5" /> <TranslatedText text="Add Office" />
            </Button>
          </div>
        </div>
      )}

      {/* 4. FINANCE, CA, BANKERS & STATUTORY */}
      {activeTab === 'finance' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
            <SectionHeader title="Statutory Auditors & Bankers" sectionKey="financeGovernance" isSaved={savedKeys.has('financeGovernance')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('financeGovernance', finance)} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <h3 className="font-bold text-sm text-gray-800"><TranslatedText text="Auditors & Corporate Affairs" /></h3>
                <Input placeholder={tr('Firm Name')} value={finance.auditors.firmName} onChange={(e) => setFinance({ ...finance, auditors: { ...finance.auditors, firmName: e.target.value } })} />
                <Input placeholder={tr('Location')} value={finance.auditors.location} onChange={(e) => setFinance({ ...finance, auditors: { ...finance.auditors, location: e.target.value } })} />
                <Input placeholder={tr('Roles')} value={finance.auditors.roles} onChange={(e) => setFinance({ ...finance, auditors: { ...finance.auditors, roles: e.target.value } })} />
                <Input placeholder={tr('Logo Path / URL')} value={finance.auditors.logo} onChange={(e) => setFinance({ ...finance, auditors: { ...finance.auditors, logo: e.target.value } })} />
                <Textarea rows={3} placeholder={tr('Summary')} value={finance.auditors.summary} onChange={(e) => setFinance({ ...finance, auditors: { ...finance.auditors, summary: e.target.value } })} />
              </div>
              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <h3 className="font-bold text-sm text-gray-800"><TranslatedText text="Our Bankers" /></h3>
                <Input placeholder={tr('Bank Name')} value={finance.bankers.name} onChange={(e) => setFinance({ ...finance, bankers: { ...finance.bankers, name: e.target.value } })} />
                <Input placeholder={tr('Regions')} value={finance.bankers.regions} onChange={(e) => setFinance({ ...finance, bankers: { ...finance.bankers, regions: e.target.value } })} />
                <Input placeholder={tr('Logo Path / URL')} value={finance.bankers.logo} onChange={(e) => setFinance({ ...finance, bankers: { ...finance.bankers, logo: e.target.value } })} />
                <Textarea rows={3} placeholder={tr('Summary')} value={finance.bankers.summary} onChange={(e) => setFinance({ ...finance, bankers: { ...finance.bankers, summary: e.target.value } })} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <SectionHeader title="Statutory Registrations (CIN, PAN, GSTIN, Tourism)" sectionKey="statutoryRegistrations" isSaved={savedKeys.has('statutoryRegistrations')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('statutoryRegistrations', regs)} />
            <div className="space-y-3">
              {regs.map((r, idx) => (
                <div key={`${r.label}-${idx}`} className="rounded-xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start bg-gray-50/50">
                  <Input className="md:col-span-3" placeholder={tr('Label')} value={r.label} onChange={(e) => setRegs((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} />
                  <Input className="md:col-span-3" placeholder={tr('Value / ID')} value={r.value} onChange={(e) => setRegs((p) => p.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))} />
                  <Input className="md:col-span-3" placeholder={tr('Authority')} value={r.authority} onChange={(e) => setRegs((p) => p.map((x, i) => (i === idx ? { ...x, authority: e.target.value } : x)))} />
                  <Input className="md:col-span-2" placeholder={tr('Certificate URL')} value={r.documentUrl || ''} onChange={(e) => setRegs((p) => p.map((x, i) => (i === idx ? { ...x, documentUrl: e.target.value } : x)))} />
                  <Button type="button" size="sm" variant="ghost" className="text-red-600 md:col-span-1" onClick={() => setRegs((p) => p.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => setRegs((p) => [...p, { label: 'New Registration', value: 'ID', authority: 'Issuing Authority' }])}>
              <Plus className="h-4 w-4 mr-1.5" /> <TranslatedText text="Add Registration" />
            </Button>
          </div>
        </div>
      )}

      {/* 5. PARTNERS */}
      {activeTab === 'partners' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <SectionHeader title="Strategic Partner Showcase" sectionKey="partners" isSaved={savedKeys.has('partners')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('partners', partners)} />
          {PARTNER_GROUPS.map(({ key, label }) => (
            <div key={key} className="space-y-3 border-t border-gray-100 pt-4 first:border-0 first:pt-0">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900"><TranslatedText text={label} /> ({partners[key].length})</h3>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setPartners((p) => ({
                      ...p,
                      [key]: [...p[key], { name: 'Partner Name', logo: '/logo/KonkanArabia-New-Logo.webp' }],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="Add" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {partners[key].map((item, idx) => (
                  <div key={`${key}-${idx}`} className="flex items-center gap-2 rounded-xl border border-gray-200 p-2.5 bg-gray-50/50">
                    <Input className="flex-1" placeholder={tr('Name')} value={item.name} onChange={(e) => setPartners((p) => ({ ...p, [key]: p[key].map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)) }))} />
                    <Input className="flex-1" placeholder={tr('Logo URL')} value={item.logo} onChange={(e) => setPartners((p) => ({ ...p, [key]: p[key].map((x, i) => (i === idx ? { ...x, logo: e.target.value } : x)) }))} />
                    <Button type="button" size="sm" variant="ghost" className="text-red-600 shrink-0" onClick={() => setPartners((p) => ({ ...p, [key]: p[key].filter((_, i) => i !== idx) }))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. LEGAL POLICIES */}
      {activeTab === 'legal' && activeLegal && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <SectionHeader title="Legal Policies" sectionKey="legalPolicies" isSaved={savedKeys.has('legalPolicies')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('legalPolicies', legalPolicies)} />
          <div className="flex flex-wrap gap-2">
            {LEGAL_SLUGS.map((l) => (
              <Button
                key={l.slug}
                type="button"
                size="sm"
                variant={activeLegalSlug === l.slug ? 'default' : 'outline'}
                onClick={() => setActiveLegalSlug(l.slug)}
              >
                <TranslatedText text={l.label} />
              </Button>
            ))}
          </div>
          <div className="space-y-3">
            <Input
              placeholder={tr('Policy Title')}
              value={activeLegal.title}
              onChange={(e) =>
                setLegalPolicies((p) => ({ ...p, [activeLegalSlug]: { ...activeLegal, title: e.target.value } }))
              }
            />
            <Textarea
              rows={2}
              placeholder={tr('Short Description')}
              value={activeLegal.description}
              onChange={(e) =>
                setLegalPolicies((p) => ({ ...p, [activeLegalSlug]: { ...activeLegal, description: e.target.value } }))
              }
            />
            {activeLegal.sections.map((sec, sIdx) => (
              <div key={`${sec.id}-${sIdx}`} className="rounded-xl border border-gray-200 p-4 space-y-2.5 bg-gray-50/50">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    value={sec.heading}
                    onChange={(e) =>
                      setLegalPolicies((p) => ({
                        ...p,
                        [activeLegalSlug]: {
                          ...activeLegal,
                          sections: activeLegal.sections.map((s, i) => (i === sIdx ? { ...s, heading: e.target.value } : s)),
                        },
                      }))
                    }
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() =>
                      setLegalPolicies((p) => ({
                        ...p,
                        [activeLegalSlug]: {
                          ...activeLegal,
                          sections: activeLegal.sections.filter((_, i) => i !== sIdx),
                        },
                      }))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  rows={3}
                  placeholder={tr('Paragraphs (separate with a blank line)')}
                  value={sec.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    setLegalPolicies((p) => ({
                      ...p,
                      [activeLegalSlug]: {
                        ...activeLegal,
                        sections: activeLegal.sections.map((s, i) =>
                          i === sIdx
                            ? { ...s, paragraphs: e.target.value.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean) }
                            : s,
                        ),
                      },
                    }))
                  }
                />
                <Textarea
                  rows={2}
                  placeholder={tr('Bullet points (one per line, optional)')}
                  value={(sec.bullets || []).join('\n')}
                  onChange={(e) =>
                    setLegalPolicies((p) => ({
                      ...p,
                      [activeLegalSlug]: {
                        ...activeLegal,
                        sections: activeLegal.sections.map((s, i) =>
                          i === sIdx
                            ? { ...s, bullets: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) }
                            : s,
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setLegalPolicies((p) => ({
                  ...p,
                  [activeLegalSlug]: {
                    ...activeLegal,
                    sections: [
                      ...activeLegal.sections,
                      { id: `sec-${Date.now()}`, heading: 'New Section', paragraphs: ['Section text.'] },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-4 w-4 mr-1.5" /> <TranslatedText text="Add Policy Section" />
            </Button>
          </div>
        </div>
      )}

      {/* 7. ABOUT PAGE */}
      {activeTab === 'about' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <SectionHeader title="About Page Copy" sectionKey="aboutContent" isSaved={savedKeys.has('aboutContent')} busyKey={busyKey} onReset={resetSection} onSave={() => saveSection('aboutContent', about)} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Hero Title" /></label>
              <Input value={about.heroTitle} onChange={(e) => setAbout({ ...about, heroTitle: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Vision Label" /></label>
              <Input value={about.visionLabel} onChange={(e) => setAbout({ ...about, visionLabel: e.target.value })} />
            </div>
          </div>
          <Input placeholder={tr('Hero Quote')} value={about.heroQuote} onChange={(e) => setAbout({ ...about, heroQuote: e.target.value })} />
          <Textarea rows={2} placeholder={tr('Story Introduction')} value={about.storyIntro} onChange={(e) => setAbout({ ...about, storyIntro: e.target.value })} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Input placeholder={tr('Konkan Title')} value={about.konkanTitle} onChange={(e) => setAbout({ ...about, konkanTitle: e.target.value })} />
              <Textarea rows={3} value={about.konkanDescription} onChange={(e) => setAbout({ ...about, konkanDescription: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Input placeholder={tr('Arabian Title')} value={about.arabianTitle} onChange={(e) => setAbout({ ...about, arabianTitle: e.target.value })} />
              <Textarea rows={3} value={about.arabianDescription} onChange={(e) => setAbout({ ...about, arabianDescription: e.target.value })} />
            </div>
          </div>
          <Textarea rows={2} placeholder={tr('Closing Note')} value={about.closingNote} onChange={(e) => setAbout({ ...about, closingNote: e.target.value })} />
          <Input placeholder={tr('Vision Headline')} value={about.visionHeadline} onChange={(e) => setAbout({ ...about, visionHeadline: e.target.value })} />
          <Textarea rows={2} placeholder={tr('Vision Description')} value={about.visionDescription} onChange={(e) => setAbout({ ...about, visionDescription: e.target.value })} />
        </div>
      )}
    </div>
  );
}
