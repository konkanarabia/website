"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, Phone, Mail, User } from "lucide-react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { BrandName } from "@/components/BrandName";
import { useI18n } from "@/lib/i18n-provider";
import { COMPANY_INFO } from "@/lib/corporate-data";
import type { PublicSiteSettings } from "@/lib/site-settings";
import type { CompanySocialsData } from "@/lib/site-content-defaults";
import { FacebookIcon, InstagramIcon, YoutubeIcon, LinkedInIcon, GoogleIcon } from "./social-icons";
import { ease, spring } from "@/lib/motion";

interface NavSubItem {
  name: string;
  href: string;
  featured?: boolean;
  note?: string;
}

interface NavGroup {
  key: string;
  name: string;
  href: string;
  subItems?: NavSubItem[];
}

function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export default function Header({
  siteSettings,
  socials,
}: {
  siteSettings?: PublicSiteSettings;
  socials?: CompanySocialsData;
}) {
  const socialLinks = socials ?? COMPANY_INFO.socials;
  const indiaPhone = siteSettings?.supportPhoneIndia || COMPANY_INFO.phones.indiaPrimary;
  const goaPhone = siteSettings?.supportPhoneGoa || COMPANY_INFO.phones.pednecarGoa;
  const uaePhone = siteSettings?.supportPhoneUAE || COMPANY_INFO.phones.uaePrimary;
  const primaryEmail = siteSettings?.primaryEmail || COMPANY_INFO.emails.primary;
  const bannerText = siteSettings?.showAnnouncementBanner ? siteSettings.announcementBanner.trim() : "";
  const maintenanceText = siteSettings?.maintenanceNotice?.trim() || "";
  const { t } = useI18n();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navGroups: NavGroup[] = [
    { key: "home", name: t("home"), href: "/" },
    {
      key: "about",
      name: t("nav_about_us"),
      href: "/about",
      subItems: [
        { name: t("nav_about_story"), href: "/about" },
        { name: t("nav_management_team"), href: "/team" },
        { name: t("nav_certifications"), href: "/certifications" },
        { name: t("nav_careers"), href: "/careers" },
      ],
    },
    {
      key: "business",
      name: t("nav_our_business"),
      href: "/holidays",
      subItems: [
        {
          featured: true,
          name: t("nav_holidays_title"),
          note: t("nav_holidays_note"),
          href: "/holidays",
        },
        {
          featured: true,
          name: t("nav_hospitality_title"),
          note: t("nav_hospitality_note"),
          href: "/hospitality",
        },
        {
          featured: true,
          name: t("nav_food_title"),
          note: t("nav_food_note"),
          href: "/restaurants",
        },
        {
          featured: true,
          name: t("nav_vehicle_title"),
          note: t("nav_vehicle_note"),
          href: "/pednecar",
        },
        { name: t("nav_all_packages"), href: "/destinations" },
        { name: t("nav_custom_tour"), href: "/holidays/custom-tours" },
        { name: t("nav_uae_visas"), href: "/visas" },
        { name: t("nav_fare_calc"), href: "/pednecar/fare-calculator" },
      ],
    },
    { key: "partners", name: t("nav_our_partners"), href: "/partners" },
    {
      key: "ventures",
      name: t("nav_joint_ventures"),
      href: "/europe-joint-venture",
      subItems: [
        { name: t("europe_jv"), href: "/europe-joint-venture" },
        { name: t("nav_software_portals"), href: "/digital-solutions" },
        { name: t("franchise_opportunities"), href: "/franchise" },
      ],
    },
    {
      key: "media",
      name: t("nav_resources"),
      href: "/testimonials",
      subItems: [
        { name: t("nav_reviews"), href: "/testimonials" },
        { name: t("nav_blog_news"), href: "/blog" },
        { name: t("nav_gallery"), href: "/gallery" },
        { name: t("nav_faqs"), href: "/faqs" },
      ],
    },
    { key: "finance", name: t("nav_finance"), href: "/finance" },
    { key: "contact", name: t("nav_contact_us"), href: "/contact" },
  ];

  const isGroupActive = (group: NavGroup) => {
    if (group.href === "/") return pathname === "/";
    if (pathname === group.href || pathname.startsWith(`${group.href}/`)) return true;
    return Boolean(
      group.subItems?.some((s) => {
        const cleanHref = s.href.split("?")[0];
        return pathname === cleanHref || (cleanHref !== "/" && pathname.startsWith(`${cleanHref}/`));
      }),
    );
  };

  return (
    <>
      {maintenanceText ? (
        <div className="bg-amber-500 text-slate-950 text-xs font-semibold px-4 py-2 text-center">
          {maintenanceText}
        </div>
      ) : null}
      {bannerText ? (
        <div className="bg-[#0F274A] text-amber-200 text-xs font-semibold px-4 py-2 text-center border-b border-white/10">
          {bannerText}
        </div>
      ) : null}
      {/* Top Concierge & Executive Action Bar */}
      <div className="hidden xl:block bg-[#003b5e] border-b border-white/10 text-white">
        <div className="w-full mx-auto px-4 max-w-[1536px] h-9 flex items-center justify-between gap-4 text-[11px] 2xl:text-[11.5px] whitespace-nowrap">
          {/* Left: Concierge Contact Links */}
          <div className="flex items-center gap-2 2xl:gap-2.5 min-w-0 font-medium text-white/90 shrink-0">
            <a
              href={toTelHref(indiaPhone)}
              dir="ltr"
              className="inline-flex items-center gap-1 hover:text-sky-200 transition-colors shrink-0"
            >
              <Phone className="h-3 w-3 text-sky-300 shrink-0" />
              <span>{indiaPhone}</span>
            </a>
            <span className="h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href={toTelHref(goaPhone)}
              dir="ltr"
              className="hover:text-sky-200 transition-colors shrink-0"
            >
              PedneCar: {goaPhone}
            </a>
            <span className="hidden 2xl:inline-block h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href={toTelHref(uaePhone)}
              dir="ltr"
              className="hidden 2xl:inline hover:text-sky-200 transition-colors shrink-0"
            >
              {uaePhone}
            </a>
            <span className="h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href={`mailto:${primaryEmail}`}
              className="inline-flex items-center gap-1 hover:text-sky-200 transition-colors shrink-0"
              title={primaryEmail}
            >
              <Mail className="h-3 w-3 text-sky-300 shrink-0" />
              <span>{primaryEmail}</span>
            </a>
          </div>

          {/* Right: Editorial Quick Actions, Locale, Socials & Customer Portal */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 2xl:gap-2.5 font-medium">
              <Link
                href="/contact"
                className="text-white/85 hover:text-white transition-colors"
              >
                {t("action_get_quote")}
              </Link>
              <span className="hidden 2xl:inline-block h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/partner/register"
                className="hidden 2xl:inline text-white/85 hover:text-white transition-colors"
              >
                {t("nav_partners_short")}
              </Link>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/franchise"
                className="text-sky-200 hover:text-white font-semibold transition-colors"
              >
                {t("nav_franchise_short")}
              </Link>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/careers"
                className="text-white/85 hover:text-white transition-colors"
              >
                {t("nav_careers")}
              </Link>
            </div>

            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              <LocaleSwitcher className="h-7 w-7 rounded-md text-white/85 hover:text-white hover:bg-white/15" />
              <Link
                href={socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 rounded-md ring-1 ring-white/25 hover:ring-white/80 hover:scale-110 transition-all flex items-center justify-center shadow-xs"
                aria-label="Facebook"
                title="Follow us on Facebook"
              >
                <FacebookIcon size={20} className="w-5 h-5" />
              </Link>
              <Link
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 rounded-md ring-1 ring-white/25 hover:ring-white/80 hover:scale-110 transition-all flex items-center justify-center shadow-xs"
                aria-label="Instagram"
                title="Follow us on Instagram"
              >
                <InstagramIcon size={20} className="w-5 h-5" />
              </Link>
              <Link
                href={socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 rounded-md ring-1 ring-white/25 hover:ring-white/80 hover:scale-110 transition-all flex items-center justify-center shadow-xs"
                aria-label="YouTube"
                title="Subscribe on YouTube"
              >
                <YoutubeIcon size={20} className="w-5 h-5" />
              </Link>
              <Link
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 rounded-md ring-1 ring-white/25 hover:ring-white/80 hover:scale-110 transition-all flex items-center justify-center shadow-xs"
                aria-label="LinkedIn"
                title="Connect on LinkedIn"
              >
                <LinkedInIcon size={20} className="w-5 h-5" />
              </Link>
              <Link
                href={socialLinks.google}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 rounded-md ring-1 ring-white/25 hover:ring-white/80 hover:scale-110 transition-all flex items-center justify-center shadow-xs"
                aria-label="Google Profile"
                title="View our Google Profile"
              >
                <GoogleIcon size={20} className="w-5 h-5" />
              </Link>
            </div>

            <Link
              href="/portal/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-white/12 hover:bg-white text-white hover:text-[#003b5e] border border-white/20 px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors"
            >
              <User className="h-3 w-3" />
              <span>{t("action_customer_portal")}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header
        className={`relative z-50 ${
          isScrolled ? "bg-white/95 backdrop-blur-md shadow-md sticky top-0 py-0.5" : "bg-white py-1.5"
        } transition-all duration-300 border-b border-slate-100`}
      >
        <div
          ref={navContainerRef}
          className="container mx-auto px-2 sm:px-4 flex justify-between items-center relative max-w-[1536px]"
        >
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 group transition-all duration-300 flex-shrink-0 mr-2 xl:mr-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={spring}
              className="relative flex-shrink-0"
            >
              <Image
                src="/logo/KonkanArabia-New-Logo.webp"
                alt="KonkanArabia Logo"
                width={82}
                height={82}
                className="relative z-10 w-[52px] h-[52px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] xl:w-[66px] xl:h-[66px] 2xl:w-20 2xl:h-20 object-contain px-1"
                style={{ height: "auto" }}
              />
            </motion.div>
            <div className="flex flex-col justify-center flex-shrink-0">
              <div className="flex flex-col items-center sm:items-start">
                <div className="flex items-center w-full min-w-0">
                  <div className="h-[1px] hidden xs:block xs:flex-none xs:w-2.5 sm:w-5 bg-[#0F274A]/30" />
                  <span className="px-1 text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] text-[#0F274A] font-serif italic font-bold tracking-wider whitespace-nowrap leading-none uppercase">
                    {t("slogan1")}
                  </span>
                  <div className="h-[1px] hidden xs:block xs:flex-none xs:w-2.5 sm:w-5 bg-[#0F274A]/30" />
                </div>
                <div dir="ltr" className="flex items-center gap-0.5 leading-none mt-1 sm:mt-0.5">
                  <BrandName className="text-[17px] xs:text-xl sm:text-[22px] xl:text-[22px] 2xl:text-[26px] font-serif font-black tracking-tight" />
                  <span className="text-[8px] sm:text-[9px] font-sans font-semibold text-[#856122] self-start mt-0.5">®</span>
                </div>
              </div>
              <div className="flex flex-col mt-0.5 min-w-0">
                <div className="h-[1.5px] w-full bg-gradient-to-r from-brand-konkan/60 via-brand-arabia/60 to-[#0F274A]/60 rounded-full overflow-hidden" />
                <span
                  suppressHydrationWarning
                  className="text-[7px] sm:text-[8px] md:text-[9px] font-sans font-bold text-[#0F274A] tracking-[0.03em] sm:tracking-[0.05em] uppercase mt-0.5 leading-none whitespace-nowrap"
                >
                  &#123; {t("slogan2")} &#125;
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center justify-end flex-shrink-0 min-w-0 gap-1.5 xl:gap-2">
            {/* Desktop 9-Item Navigation */}
            <nav
              aria-label="Primary Navigation"
              className="hidden xl:block flex-shrink-0"
              suppressHydrationWarning
              onMouseLeave={() => {
                setHoveredNav(null);
              }}
            >
              <ul className="flex items-center gap-0.5 xl:gap-1">
                {navGroups.map((group) => {
                  const isActive = isGroupActive(group);
                  const isDropdownOpen = openDropdown === group.key;

                  return (
                    <li
                      key={group.key}
                      className="relative flex-shrink-0"
                      onMouseEnter={() => {
                        setHoveredNav(group.key);
                        if (group.subItems) setOpenDropdown(group.key);
                        else setOpenDropdown(null);
                      }}
                      onMouseLeave={() => {
                        if (openDropdown === group.key) setOpenDropdown(null);
                      }}
                    >
                      {hoveredNav === group.key && (
                        <motion.span
                          layoutId="nav-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 -z-10 rounded-lg bg-[#004e7c]/8"
                        />
                      )}

                      {group.subItems ? (
                        <div className="relative">
                          <Link
                            href={group.href}
                            aria-expanded={isDropdownOpen}
                            aria-haspopup="menu"
                            onClick={() => setOpenDropdown(null)}
                            className={`flex items-center text-[10.5px] xl:text-[11px] 2xl:text-[13px] font-medium px-1 xl:px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                              isActive
                                ? "text-[#0F274A] bg-slate-100/95 font-bold border border-[#004e7c]/25"
                                : "text-[#004e7c] hover:text-[#0F274A]"
                            }`}
                          >
                            <span>{group.name}</span>
                            <ChevronDown
                              className={`ml-0.5 h-3 w-3 transition-transform duration-200 ${
                                isDropdownOpen ? "rotate-180" : ""
                              }`}
                            />
                          </Link>

                          <AnimatePresence>
                            {isDropdownOpen && (
                              <motion.div
                                role="menu"
                                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                                transition={{ duration: 0.18, ease }}
                                className={`absolute top-full right-0 pt-2 z-[100] ${
                                  group.key === "business"
                                    ? "w-[540px] max-w-[calc(100vw-2rem)]"
                                    : "min-w-[15rem] w-max max-w-[20rem]"
                                }`}
                              >
                                {group.key === "business" ? (
                                  <div className="bg-white rounded-2xl shadow-2xl p-3 border border-slate-100 space-y-2.5">
                                    <div className="grid grid-cols-2 gap-2">
                                      {group.subItems
                                        .filter((s) => Boolean(s.featured))
                                        .map((subItem) => (
                                          <Link
                                            key={subItem.href + subItem.name}
                                            href={subItem.href}
                                            role="menuitem"
                                            className="group/item rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-[#004e7c] hover:border-[#004e7c] p-3 transition-colors block"
                                            onClick={() => setOpenDropdown(null)}
                                          >
                                            <p className="text-sm font-bold text-[#004e7c] group-hover/item:text-white leading-snug">
                                              {subItem.name}
                                            </p>
                                            {subItem.note ? (
                                              <p className="text-[11px] text-slate-500 group-hover/item:text-slate-200 mt-1 leading-snug">
                                                {subItem.note}
                                              </p>
                                            ) : null}
                                          </Link>
                                        ))}
                                    </div>
                                    <div className="border-t border-slate-100 pt-2 grid grid-cols-2 gap-1">
                                      {group.subItems
                                        .filter((s) => !s.featured)
                                        .map((subItem) => (
                                          <Link
                                            key={subItem.href + subItem.name}
                                            href={subItem.href}
                                            role="menuitem"
                                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-[#004e7c] hover:text-white transition-colors"
                                            onClick={() => setOpenDropdown(null)}
                                          >
                                            {subItem.name}
                                          </Link>
                                        ))}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="bg-white rounded-2xl shadow-2xl py-2 border border-slate-100 overflow-hidden">
                                    {group.subItems.map((subItem) => (
                                      <Link
                                        key={subItem.href + subItem.name}
                                        href={subItem.href}
                                        role="menuitem"
                                        className="block px-4 py-2.5 text-sm text-[#004e7c] hover:bg-[#00558a] hover:text-white font-medium transition-colors leading-snug"
                                        onClick={() => setOpenDropdown(null)}
                                      >
                                        {subItem.name}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <Link
                          href={group.href}
                          className={`text-[10.5px] xl:text-[11px] 2xl:text-[13px] font-medium px-1 xl:px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition-colors block whitespace-nowrap ${
                            isActive
                              ? "text-[#0F274A] bg-slate-100/95 font-bold border border-[#004e7c]/25"
                              : "text-[#004e7c] hover:text-[#0F274A]"
                          }`}
                        >
                          {group.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Link href="/enquiry" className="hidden sm:block flex-shrink-0 ml-1">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} transition={spring}>
                <Button className="bg-gradient-to-r from-[#0F274A] to-[#00558a] hover:from-[#091b36] hover:to-[#003b5e] text-white font-bold px-2.5 xl:px-3 2xl:px-4 py-2 rounded-xl shadow-md transition-all text-[11px] 2xl:text-sm whitespace-nowrap cursor-pointer">
                  {t("action_book_now")}
                </Button>
              </motion.div>
            </Link>

            <motion.div whileTap={{ scale: 0.9 }} transition={spring}>
              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden ml-1 text-[#004e7c]"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6 text-[#004e7c]" />
                ) : (
                  <Menu className="h-6 w-6 text-[#004e7c]" />
                )}
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Animated Mobile / Tablet Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease }}
              className="xl:hidden overflow-hidden border-t border-slate-100"
            >
              <nav aria-label="Mobile Navigation" className="bg-white px-4 pt-3 pb-6 shadow-2xl max-h-[82vh] overflow-y-auto" suppressHydrationWarning>
                <ul className="space-y-1.5">
                  {navGroups.map((group) => {
                    const isOpen = mobileOpenGroup === group.key;
                    const active = isGroupActive(group);

                    return (
                      <li key={group.key} className="border-b border-slate-100 pb-1.5">
                        {group.subItems ? (
                          <div>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() =>
                                setMobileOpenGroup((prev) => (prev === group.key ? null : group.key))
                              }
                              className={`flex items-center justify-between w-full py-2.5 text-left font-semibold transition-colors ${
                                active ? "text-[#0F274A] font-bold" : "text-[#004e7c]"
                              }`}
                            >
                              <span>{group.name}</span>
                              <ChevronDown
                                className={`ml-1 h-4 w-4 transition-transform ${
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                            <AnimatePresence>
                              {isOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2, ease }}
                                  className="pl-4 mt-1 space-y-1 border-l-2 border-[#004e7c]/25 my-1 overflow-hidden"
                                >
                                  {group.subItems.map((subItem) => (
                                    <Link
                                      key={subItem.href + subItem.name}
                                      href={subItem.href}
                                      className="block py-2 text-sm text-[#004e7c] hover:text-[#0F274A] font-medium"
                                      onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                      {subItem.name}
                                    </Link>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : (
                          <Link
                            href={group.href}
                            className={`block py-2.5 font-semibold transition-colors ${
                              active ? "text-[#0F274A] font-bold" : "text-[#004e7c]"
                            }`}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {group.name}
                          </Link>
                        )}
                      </li>
                    );
                  })}

                  {/* 5 Prominent Action Buttons in Mobile Drawer */}
                  <li className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Link href="/enquiry" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full bg-gradient-to-r from-[#0F274A] to-[#00558a] hover:from-[#091b36] hover:to-[#003b5e] text-white font-bold rounded-xl">
                        {t("action_book_now")}
                      </Button>
                    </Link>
                    <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                        {t("action_get_quote")}
                      </Button>
                    </Link>
                    <Link href="/partner/register" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-[#0066a1]/30 text-[#004e7c] font-semibold rounded-xl">
                        {t("action_become_partner")}
                      </Button>
                    </Link>
                    <Link href="/franchise" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-[#004e7c]/30 text-[#0F274A] bg-slate-50 hover:bg-slate-100 font-semibold rounded-xl">
                        {t("action_franchise_enquiry")}
                      </Button>
                    </Link>
                    <Link href="/careers" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-slate-200 text-slate-700 font-semibold rounded-xl">
                        {t("nav_careers")}
                      </Button>
                    </Link>
                    <Link href="/portal/login" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-[#0066a1]/30 text-[#004e7c] font-bold rounded-xl">
                        {t("action_customer_portal")}
                      </Button>
                    </Link>
                  </li>

                  <li className="pt-4 flex flex-col items-center gap-3 border-t border-slate-100 mt-3">
                    <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                      <LocaleSwitcher
                        label={t("action_lang_currency")}
                        className="h-9 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-[#004e7c] hover:bg-slate-100 hover:text-[#0F274A] font-semibold text-xs gap-2"
                      />
                      <div className="flex items-center gap-3">
                        <Link
                          href={socialLinks.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Facebook"
                        >
                          <FacebookIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href={socialLinks.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Instagram"
                        >
                          <InstagramIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href={socialLinks.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="YouTube"
                        >
                          <YoutubeIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href={socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="LinkedIn"
                        >
                          <LinkedInIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href={socialLinks.google}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Google Profile"
                        >
                          <GoogleIcon size={24} className="w-6 h-6" />
                        </Link>
                      </div>
                    </div>
                    <div className="text-center text-xs text-slate-500 space-y-1 pt-1">
                      <p dir="ltr" className="font-semibold text-slate-700">{indiaPhone} | Goa: {goaPhone} | {uaePhone}</p>
                      <p dir="ltr" className="text-[11px] text-slate-400">{primaryEmail}</p>
                    </div>
                  </li>
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
