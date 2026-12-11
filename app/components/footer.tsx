import Link from "next/link";
import { BrandName } from "@/components/BrandName";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./social-icons";
import { COMPANY_INFO, LEGAL_POLICIES } from "@/lib/corporate-data";

export default function Footer() {
  return (
    <footer className="bg-slate-50 text-slate-800 pt-16 pb-10 border-t border-slate-200">
      <div className="container mx-auto px-4 max-w-[1440px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand & Statutory Credentials */}
          <div className="space-y-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-[#004e7c] break-words leading-snug">
              <BrandName className="font-black" /> Hospitality &amp; Holiday Mgmt. Pvt. Ltd.
            </h3>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              {COMPANY_INFO.tagline}
            </p>
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-[#004e7c]">Statutory Registrations</p>
              <p>CIN: U55101PN2023PTC225460</p>
              <p>GSTIN: 27AAKCK6182G1Z7</p>
              <p>NIDHI Pledge: EGA000031</p>
              <Link href="/certifications" className="inline-block text-[#0066a1] font-bold hover:underline pt-1">
                Verify Certificates →
              </Link>
            </div>
            <div className="flex pt-2 space-x-4 items-center">
              <Link
                href={COMPANY_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:scale-110 transition-transform flex items-center"
                title="Facebook"
              >
                <FacebookIcon size={26} className="w-6 h-6" />
              </Link>
              <Link
                href={COMPANY_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:scale-110 transition-transform flex items-center"
                title="Instagram"
              >
                <InstagramIcon size={26} className="w-6 h-6" />
              </Link>
              <Link
                href={COMPANY_INFO.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:scale-110 transition-transform flex items-center"
                title="YouTube"
              >
                <YoutubeIcon size={26} className="w-6 h-6" />
              </Link>
            </div>
          </div>

          {/* Column 2: Business Divisions */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              Business Divisions
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Holidays Hub", href: "/holidays" },
                { label: "Domestic & Int'l Tours", href: "/destinations" },
                { label: "Custom Tour Builder", href: "/holidays/custom-tours" },
                { label: "PedneCar (Goa Fleet)", href: "/pednecar" },
                { label: "PedneCar Fare Calculator", href: "/pednecar/fare-calculator" },
                { label: "Hotels & Resorts", href: "/hospitality" },
                { label: "Dining & Restaurants", href: "/restaurants" },
                { label: "Visa Assistance", href: "/visas" },
                { label: "Franchise Apply & Track", href: "/franchise/apply" },
                { label: "Corporate & Global Business", href: "/corporate" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-amber-700 font-medium transition-colors flex items-center"
                  >
                    <span className="mr-2 text-amber-500">→</span> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company & Resources */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              Company &amp; Resources
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "About KonkanArabia", href: "/about" },
                { label: "Our Story", href: "/story" },
                { label: "Mission & Vision", href: "/mission-vision" },
                { label: "Leadership", href: "/leadership" },
                { label: "Our Team", href: "/team" },
                { label: "Board of Directors", href: "/board" },
                { label: "Staff Directory", href: "/directory" },
                { label: "Careers", href: "/careers" },
                { label: "Internships", href: "/careers/internships" },
                { label: "Our Partners", href: "/partners" },
                { label: "Certifications & Licenses", href: "/certifications" },
                { label: "Travel Blog", href: "/blog" },
                { label: "Company Gallery", href: "/gallery" },
                { label: "News & Updates", href: "/news" },
                { label: "Press & Media Kit", href: "/press" },
                { label: "Testimonials & Reviews", href: "/testimonials" },
                { label: "FAQs", href: "/faqs" },
                { label: "Contact Directory", href: "/contact-directory" },
                { label: "Customer Portal", href: "/portal/login" },
                { label: "Partner Onboarding Portal", href: "/partner/register" },
                { label: "Employee Workspace", href: "/employee/login" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-amber-700 font-medium transition-colors flex items-center"
                  >
                    <span className="mr-2 text-amber-500">→</span> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Verified Offices & Direct Lines */}
          <div className="space-y-4">
            <h4 className="text-base md:text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
              Offices &amp; Helpline
            </h4>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-bold text-slate-900">Email:</p>
                <p className="text-slate-600 break-all">{COMPANY_INFO.emails.primary}</p>
                <p className="text-slate-600 break-all">{COMPANY_INFO.emails.secondary}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">Helpline:</p>
                <p className="text-slate-600">India: +91-9370528517 | 9326380922</p>
                <p className="text-slate-600">PedneCar Goa: +91 86258 07465</p>
                <p className="text-slate-600">UAE: +971-555995260 | 0557337618</p>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-[#004e7c] font-bold">Corporate HQ (Navi Mumbai):</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Office No:S-144, 2nd Floor, Haware Fantasia Business Park, Sector 30A, Vashi, Navi Mumbai 400703
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-slate-800 font-bold">Goa Fleet Desk (PedneCar):</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Flat No.203, Magic Marvel, Peddem, Mapusa, Goa 403507
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-[#004e7c] font-bold">Dubai: KonkanArabia Tourism LLC</p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  507, Binshama 2, Al Barsha 1, Opp. Armada Residence, Dubai, UAE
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
                {policy.shortLabel}
              </Link>
            ))}
          </div>
          <p className="text-slate-500 text-xs sm:text-sm font-medium text-center break-words" suppressHydrationWarning>
            &copy; {new Date().getFullYear()} <BrandName className="font-serif font-bold" /> Hospitality &amp; Holiday
            Group. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
