import Link from "next/link";
import { BrandName } from "@/components/BrandName";
import TranslatedText from "@/components/TranslatedText";
import { FacebookIcon, InstagramIcon, YoutubeIcon, WhatsAppIcon, LinkedInIcon, GoogleIcon } from "./social-icons";
import { COMPANY_INFO, LEGAL_POLICIES } from "@/lib/corporate-data";
import type { PublicSiteSettings } from "@/lib/site-settings";
import { DEFAULT_OFFICES, type CompanySocialsData, type OfficeLocationData } from "@/lib/site-content-defaults";

export default function Footer({
  siteSettings,
  socials,
  offices,
}: {
  siteSettings?: PublicSiteSettings;
  socials?: CompanySocialsData;
  offices?: OfficeLocationData[];
}) {
  const socialLinks = socials ?? COMPANY_INFO.socials;
  const officeList: OfficeLocationData[] = offices && offices.length > 0 ? offices : DEFAULT_OFFICES;
  const hqOffice = officeList.find((o) => o.id === "vashi-hq") ?? officeList[0];
  const goaOffice = officeList.find((o) => o.id === "goa-pednecar") ?? officeList[2] ?? officeList[0];
  const dubaiOffice = officeList.find((o) => o.id === "dubai-uae") ?? officeList[3] ?? officeList[0];
  const primaryEmail = siteSettings?.primaryEmail || COMPANY_INFO.emails.primary;
  const indiaPhone = siteSettings?.supportPhoneIndia || COMPANY_INFO.phones.indiaPrimary;
  const goaPhone = siteSettings?.supportPhoneGoa || COMPANY_INFO.phones.pednecarGoa;
  const uaePhone = siteSettings?.supportPhoneUAE || COMPANY_INFO.phones.uaePrimary;
  const waDigits = indiaPhone.replace(/\D/g, "");
  return (
    <footer className="bg-slate-50 text-slate-800 pt-16 pb-24 sm:pb-10 border-t border-slate-200">
      <div className="container mx-auto px-4 max-w-[1440px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand & Statutory Credentials */}
          <div className="space-y-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-[#004e7c] break-words leading-snug">
              <BrandName className="font-black" /> Hospitality &amp; Holiday Mgmt. Pvt. Ltd.
            </h3>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              <TranslatedText text={COMPANY_INFO.tagline} />
            </p>
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-[#004e7c]">
                <TranslatedText text="Statutory Registrations" />
              </p>
              <p>CIN: U55101PN2023PTC225460</p>
              <p>GSTIN: 27AAKCK6182G1Z7</p>
              <p>NIDHI Pledge: EGA000031</p>
              <Link href="/certifications" className="inline-block text-[#0066a1] font-bold hover:underline pt-1">
                <TranslatedText text="Verify Certificates →" />
              </Link>
            </div>
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <TranslatedText text="Follow Our Social Channels" />
              </p>
              <div className="flex flex-wrap gap-2 items-center">
                <Link
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#1877F2]/50 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="Facebook"
                >
                  <FacebookIcon size={18} className="w-[18px] h-[18px]" />
                  <span>Facebook</span>
                </Link>
                <Link
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-pink-400/60 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="Instagram"
                >
                  <InstagramIcon size={18} className="w-[18px] h-[18px]" />
                  <span>Instagram</span>
                </Link>
                <Link
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-red-400/60 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="YouTube"
                >
                  <YoutubeIcon size={18} className="w-[18px] h-[18px]" />
                  <span>YouTube</span>
                </Link>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400/60 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="WhatsApp Concierge"
                >
                  <WhatsAppIcon size={18} className="w-[18px] h-[18px]" />
                  <span>WhatsApp</span>
                </a>
                <Link
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#0A66C2]/60 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="LinkedIn"
                >
                  <LinkedInIcon size={18} className="w-[18px] h-[18px]" />
                  <span>LinkedIn</span>
                </Link>
                <Link
                  href={socialLinks.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#4285F4]/60 hover:shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all"
                  title="Google Profile"
                >
                  <GoogleIcon size={18} className="w-[18px] h-[18px]" />
                  <span><TranslatedText text="Google Profile" /></span>
                </Link>
              </div>
            </div>
          </div>

          {/* Column 2: Business Divisions */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              <TranslatedText text="Our Business" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Holidays Hub", href: "/holidays" },
                { label: "Tour Packages", href: "/destinations" },
                { label: "Custom Tour Builder", href: "/holidays/custom-tours" },
                { label: "PedneCar Goa Fleet", href: "/pednecar" },
                { label: "Fare Calculator", href: "/pednecar/fare-calculator" },
                { label: "Hotels & Resorts", href: "/hospitality" },
                { label: "Dining, Theme Bars & Events", href: "/restaurants" },
                { label: "Visa Assistance", href: "/visas" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-[#004e7c] font-medium transition-colors flex items-center"
                  >
                    <span className="mr-2 text-[#0066a1]">→</span> <TranslatedText text={item.label} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company & Resources */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              <TranslatedText text="Company & Ventures" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "About Us & Our Story", href: "/about" },
                { label: "Our Management Team", href: "/team" },
                { label: "Careers", href: "/careers" },
                { label: "Our Partners & B2B", href: "/partners" },
                { label: "Europe Joint Venture", href: "/europe-joint-venture" },
                { label: "Software & Portals", href: "/digital-solutions" },
                { label: "Franchise Opportunities", href: "/franchise" },
                { label: "Finance & Advisors", href: "/finance" },
                { label: "Travel Blog & Gallery", href: "/blog" },
                { label: "FAQs & Reviews", href: "/faqs" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-[#004e7c] font-medium transition-colors flex items-center"
                  >
                    <span className="mr-2 text-[#0066a1]">→</span> <TranslatedText text={item.label} />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-[#004e7c]">
              <Link href="/portal/login" className="hover:underline"><TranslatedText text="Customer Portal" /></Link>
              <Link href="/partner/register" className="hover:underline"><TranslatedText text="Partner Portal" /></Link>
              <Link href="/employee/login" className="hover:underline"><TranslatedText text="Staff Portal" /></Link>
            </div>
          </div>

          {/* Column 4: Verified Offices & Direct Lines */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              <TranslatedText text="Offices & Helpline" />
            </h4>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-bold text-slate-900"><TranslatedText text="Email" />:</p>
                <p className="text-slate-600 break-all">{primaryEmail}</p>
                <p className="text-slate-600 break-all">{COMPANY_INFO.emails.secondary}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900"><TranslatedText text="Helpline" />:</p>
                <p className="text-slate-600"><TranslatedText text="India" />: <span dir="ltr">{indiaPhone} | 9326380922</span></p>
                <p className="text-slate-600"><TranslatedText text="PedneCar Goa" />: <span dir="ltr">{goaPhone}</span></p>
                <p className="text-slate-600"><TranslatedText text="UAE" />: <span dir="ltr">{uaePhone} | 0557337618</span></p>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-[#004e7c] font-bold"><TranslatedText text="Corporate HQ (Navi Mumbai)" />:</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {hqOffice.address}
                </p>
                {hqOffice.mapUrl ? (
                  <a
                    href={hqOffice.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[11px] font-bold text-[#0066a1] hover:underline mt-1"
                  >
                    <TranslatedText text="Open Google Location →" />
                  </a>
                ) : null}
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-slate-800 font-bold"><TranslatedText text="Goa Fleet Desk (PedneCar)" />:</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {goaOffice.address}
                </p>
                {goaOffice.mapUrl ? (
                  <a
                    href={goaOffice.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[11px] font-bold text-[#0066a1] hover:underline mt-1"
                  >
                    <TranslatedText text="View Goa Desk on Google →" />
                  </a>
                ) : null}
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-[#004e7c] font-bold"><TranslatedText text="Dubai" />: {dubaiOffice.title}</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {dubaiOffice.address}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Policies Strip */}
        <div className="mt-10 pt-6 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-600 mb-4">
            {LEGAL_POLICIES.map((policy) => (
              <Link
                key={policy.slug}
                href={`/${policy.slug}`}
                className="hover:text-[#004e7c] hover:underline font-medium"
              >
                <TranslatedText text={policy.shortLabel} />
              </Link>
            ))}
          </div>
          <p className="text-slate-500 text-xs sm:text-sm font-medium text-center break-words" suppressHydrationWarning>
            &copy; {new Date().getFullYear()} <BrandName className="font-serif font-bold" /> Hospitality &amp; Holiday
            Group. <TranslatedText text="All rights reserved." />
          </p>
        </div>
      </div>
    </footer>
  );
}
