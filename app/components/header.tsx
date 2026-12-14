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
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./social-icons";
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

export default function Header() {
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
      name: "About Us",
      href: "/about",
      subItems: [
        { name: "About Us & Our Story", href: "/about" },
        { name: "Our Management Team", href: "/team" },
        { name: "Certifications & Licenses", href: "/certifications" },
        { name: "Careers", href: "/careers" },
      ],
    },
    {
      key: "business",
      name: "Our Business",
      href: "/holidays",
      subItems: [
        {
          featured: true,
          name: "Holidays, Travel & Tourism",
          note: "Tour packages, custom itineraries & UAE visas",
          href: "/holidays",
        },
        {
          featured: true,
          name: "Hospitality & Hotel Stays",
          note: "Resorts, heritage villas & coastal retreats",
          href: "/hospitality",
        },
        {
          featured: true,
          name: "Food, Theme Dining, Bar & Events",
          note: "Konkan Swad, theme bars, weddings & MICE",
          href: "/restaurants",
        },
        {
          featured: true,
          name: "Vehicle Rental & Transports",
          note: "PedneCar Goa fleet, airport & fare calculator",
          href: "/pednecar",
        },
        { name: "All Tour Packages", href: "/destinations" },
        { name: "Custom Tour Builder", href: "/holidays/custom-tours" },
        { name: "UAE Visa Services", href: "/visas" },
        { name: "PedneCar Fare Calculator", href: "/pednecar/fare-calculator" },
      ],
    },
    { key: "partners", name: "Our Partners", href: "/partners" },
    {
      key: "ventures",
      name: "Joint Ventures",
      href: "/europe-joint-venture",
      subItems: [
        { name: "Europe Joint Venture", href: "/europe-joint-venture" },
        { name: "Software Design, App & Portals", href: "/digital-solutions" },
        { name: t("franchise_opportunities"), href: "/franchise" },
      ],
    },
    {
      key: "media",
      name: "Resources",
      href: "/testimonials",
      subItems: [
        { name: "Customer Reviews", href: "/testimonials" },
        { name: "Travel Blog & News", href: "/blog" },
        { name: "Company Gallery", href: "/gallery" },
        { name: "FAQs", href: "/faqs" },
      ],
    },
    { key: "finance", name: "Finance", href: "/finance" },
    { key: "contact", name: "Contact Us", href: "/contact" },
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
      {/* Top Concierge & Executive Action Bar */}
      <div className="hidden lg:block bg-[#003b5e] border-b border-white/10 text-white">
        <div className="container mx-auto px-4 max-w-[1536px] h-9 flex items-center justify-between gap-4 text-[11.5px] whitespace-nowrap">
          {/* Left: Concierge Contact Links */}
          <div className="flex items-center gap-3 min-w-0 font-medium text-white/90">
            <a
              href="tel:+919370528517"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors shrink-0"
            >
              <Phone className="h-3 w-3 text-amber-400 shrink-0" />
              <span>+91 93705 28517</span>
            </a>
            <span className="h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href="tel:+918625807465"
              className="hover:text-amber-300 transition-colors shrink-0"
            >
              PedneCar Goa: +91 86258 07465
            </a>
            <span className="hidden 2xl:inline-block h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href="tel:+971555995260"
              className="hidden 2xl:inline hover:text-amber-300 transition-colors shrink-0"
            >
              Dubai: +971 55599 5260
            </a>
            <span className="hidden xl:inline-block h-3 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <a
              href="mailto:bookings@konkanarabiahospitalitygroup.com"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors min-w-0"
              title="bookings@konkanarabiahospitalitygroup.com"
            >
              <Mail className="h-3 w-3 text-amber-400 shrink-0" />
              <span className="hidden xl:inline truncate max-w-[260px]">
                bookings@konkanarabiahospitalitygroup.com
              </span>
              <span className="xl:hidden">Concierge Desk</span>
            </a>
          </div>

          {/* Right: Editorial Quick Actions, Locale, Socials & Customer Portal */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-3 font-medium">
              <Link
                href="/contact"
                className="text-white/85 hover:text-white transition-colors"
              >
                Get a Quote
              </Link>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/partner/register"
                className="text-white/85 hover:text-white transition-colors"
              >
                Become a Partner
              </Link>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/franchise"
                className="text-amber-300 hover:text-amber-200 font-semibold transition-colors"
              >
                Franchise Enquiry
              </Link>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <Link
                href="/careers"
                className="text-white/85 hover:text-white transition-colors"
              >
                Careers
              </Link>
            </div>

            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

            <div className="flex items-center gap-1">
              <LocaleSwitcher className="h-7 w-7 rounded-md text-white/85 hover:text-white hover:bg-white/15" />
              <Link
                href="https://www.facebook.com/konkanarabiahospitalitygroup"
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 w-7 rounded-md flex items-center justify-center text-white/75 hover:text-white hover:bg-white/15 transition-colors"
                aria-label="Facebook"
                title="Facebook"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.7V22h3.4z" />
                </svg>
              </Link>
              <Link
                href="https://www.instagram.com/konkanarabiaholidays"
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 w-7 rounded-md flex items-center justify-center text-white/75 hover:text-white hover:bg-white/15 transition-colors"
                aria-label="Instagram"
                title="Instagram"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
                </svg>
              </Link>
              <Link
                href="https://www.youtube.com/@KonkanArabiaholiday"
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 w-7 rounded-md flex items-center justify-center text-white/75 hover:text-white hover:bg-white/15 transition-colors"
                aria-label="YouTube"
                title="YouTube"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.7 12 4.7 12 4.7s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2A29.4 29.4 0 0 0 1 12a29.4 29.4 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.7.5 8.5.5 8.5.5s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2A29.4 29.4 0 0 0 23 12a29.4 29.4 0 0 0-.5-4.8zM9.8 15.1V8.9l5.5 3.1-5.5 3.1z" />
                </svg>
              </Link>
            </div>

            <Link
              href="/portal/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-white/12 hover:bg-white text-white hover:text-[#003b5e] border border-white/20 px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors"
            >
              <User className="h-3 w-3" />
              <span>Customer Portal</span>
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
                className="relative z-10 w-[52px] h-[52px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] xl:w-20 xl:h-20 object-contain px-1"
                style={{ height: "auto" }}
              />
            </motion.div>
            <div className="flex flex-col justify-center flex-shrink-0">
              <div className="flex flex-col items-center sm:items-start">
                <div className="flex items-center w-full min-w-0">
                  <div className="h-[1px] hidden xs:block xs:flex-none xs:w-2.5 sm:w-5 bg-[#00558a]/30" />
                  <span className="px-1 text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] text-[#00558a] font-serif italic font-bold tracking-wider whitespace-nowrap leading-none uppercase">
                    {t("slogan1")}
                  </span>
                  <div className="h-[1px] hidden xs:block xs:flex-none xs:w-2.5 sm:w-5 bg-[#00558a]/30" />
                </div>
                <div className="flex items-center gap-0.5 leading-none mt-1 sm:mt-0.5">
                  <BrandName className="text-[17px] xs:text-xl sm:text-[22px] xl:text-[26px] font-serif font-black tracking-tight" />
                  <span className="text-[8px] sm:text-[9px] font-sans font-semibold text-brand-arabia self-start mt-0.5">®</span>
                </div>
              </div>
              <div className="flex flex-col mt-0.5 min-w-0">
                <div className="h-[1.5px] w-full bg-gradient-to-r from-brand-konkan/60 via-brand-arabia/60 to-[#00558a]/60 rounded-full overflow-hidden" />
                <span
                  suppressHydrationWarning
                  className="text-[7px] sm:text-[8px] md:text-[9px] font-sans font-bold text-[#004e7c] tracking-[0.03em] sm:tracking-[0.05em] uppercase mt-0.5 leading-none whitespace-nowrap"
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
                          className="absolute inset-0 -z-10 rounded-lg bg-amber-500/10"
                        />
                      )}

                      {group.subItems ? (
                        <div className="relative">
                          <Link
                            href={group.href}
                            aria-expanded={isDropdownOpen}
                            aria-haspopup="menu"
                            onClick={() => setOpenDropdown(null)}
                            className={`flex items-center text-[11px] xl:text-[12.5px] 2xl:text-[13.5px] font-medium px-1.5 xl:px-2 2xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                              isActive
                                ? "text-[#D9411A] bg-amber-50/90 font-bold border border-amber-300/70"
                                : "text-[#004e7c] hover:text-[#D9411A]"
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
                                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-amber-50 hover:text-[#D9411A] transition-colors"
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
                          className={`text-[11px] xl:text-[12.5px] 2xl:text-[13.5px] font-medium px-1.5 xl:px-2 2xl:px-2.5 py-1.5 rounded-lg transition-colors block whitespace-nowrap ${
                            isActive
                              ? "text-[#D9411A] bg-amber-50/90 font-bold border border-amber-300/70"
                              : "text-[#004e7c] hover:text-[#D9411A]"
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
                <Button className="bg-gradient-to-r from-[#D9411A] to-[#BF840E] hover:from-[#b93514] hover:to-[#9c6a0b] text-white font-bold px-3 xl:px-4 py-2 rounded-xl shadow-md transition-all text-xs 2xl:text-sm whitespace-nowrap cursor-pointer">
                  Book Now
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
                                active ? "text-[#D9411A]" : "text-[#004e7c]"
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
                                  className="pl-4 mt-1 space-y-1 border-l-2 border-amber-400/50 my-1 overflow-hidden"
                                >
                                  {group.subItems.map((subItem) => (
                                    <Link
                                      key={subItem.href + subItem.name}
                                      href={subItem.href}
                                      className="block py-2 text-sm text-[#004e7c] hover:text-[#D9411A] font-medium"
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
                              active ? "text-[#D9411A]" : "text-[#004e7c]"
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
                      <Button className="w-full bg-gradient-to-r from-[#D9411A] to-[#BF840E] text-white font-bold rounded-xl">
                        Book Now
                      </Button>
                    </Link>
                    <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                        Get a Quote
                      </Button>
                    </Link>
                    <Link href="/partner/register" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-[#0066a1]/30 text-[#004e7c] font-semibold rounded-xl">
                        Become a Partner
                      </Button>
                    </Link>
                    <Link href="/franchise" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-amber-400 text-amber-800 bg-amber-50 font-semibold rounded-xl">
                        Franchise Enquiry
                      </Button>
                    </Link>
                    <Link href="/careers" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-slate-200 text-slate-700 font-semibold rounded-xl">
                        Careers
                      </Button>
                    </Link>
                    <Link href="/portal/login" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-[#0066a1]/30 text-[#004e7c] font-bold rounded-xl">
                        Customer Portal
                      </Button>
                    </Link>
                  </li>

                  <li className="pt-4 flex flex-col items-center gap-3 border-t border-slate-100 mt-3">
                    <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                      <LocaleSwitcher
                        label="Language & Currency"
                        className="h-9 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-[#004e7c] hover:bg-amber-50 hover:text-[#D9411A] font-semibold text-xs gap-2"
                      />
                      <div className="flex items-center gap-3">
                        <Link
                          href="https://www.facebook.com/konkanarabiahospitalitygroup"
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Facebook"
                        >
                          <FacebookIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href="https://www.instagram.com/konkanarabiaholidays"
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Instagram"
                        >
                          <InstagramIcon size={24} className="w-6 h-6" />
                        </Link>
                        <Link
                          href="https://www.youtube.com/@KonkanArabiaholiday"
                          target="_blank"
                          rel="noopener noreferrer"
                          title="YouTube"
                        >
                          <YoutubeIcon size={24} className="w-6 h-6" />
                        </Link>
                      </div>
                    </div>
                    <div className="text-center text-xs text-slate-500 space-y-1 pt-1">
                      <p className="font-semibold text-slate-700">+91-9370528517 | Goa: +91 86258 07465 | +971-555995260</p>
                      <p className="text-[11px] text-slate-400">bookings@konkanarabiahospitalitygroup.com</p>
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
