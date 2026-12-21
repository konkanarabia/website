import { describe, it, expect } from 'vitest';
import { TRANSLATIONS, lookupStaticTranslation } from '@/lib/translations';
import { SUPPORTED_LOCALES, isRtlLocale, getLanguageCode, getLanguageName } from '@/lib/i18n-config';
import { SOURCE_STRINGS } from '@/lib/i18n/packs/source-strings';
import { loadLanguagePack } from '@/lib/i18n/pack-loader';
import esPack from '@/lib/i18n/packs/es';
import frPack from '@/lib/i18n/packs/fr';
import dePack from '@/lib/i18n/packs/de';
import ptPack from '@/lib/i18n/packs/pt';
import hiPack from '@/lib/i18n/packs/hi';
import arPack from '@/lib/i18n/packs/ar';
import ruPack from '@/lib/i18n/packs/ru';
import hePack from '@/lib/i18n/packs/he';

const PACK_MAP: Record<string, readonly string[]> = {
  es: esPack,
  fr: frPack,
  de: dePack,
  pt: ptPack,
  hi: hiPack,
  ar: arPack,
  ru: ruPack,
  he: hePack,
};

describe('i18n configuration & dictionary integrity', () => {
  const enKeys = Object.keys(TRANSLATIONS.en || {});

  it('defines 9 supported locales with exact RTL flags', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(9);
    expect(isRtlLocale('ar-AE')).toBe(true);
    expect(isRtlLocale('he-IL')).toBe(true);
    expect(isRtlLocale('en-GB')).toBe(false);
    expect(isRtlLocale('hi-IN')).toBe(false);
    expect(isRtlLocale('fr-FR')).toBe(false);
  });

  it('parses language codes and names cleanly', () => {
    expect(getLanguageCode('ar-AE')).toBe('ar');
    expect(getLanguageCode('en-GB')).toBe('en');
    expect(getLanguageName('hi-IN')).toBe('Hindi');
    expect(getLanguageName('xx-YY')).toBe('English');
  });

  it('maintains 100% key parity and non-empty values across all 9 languages', () => {
    for (const loc of SUPPORTED_LOCALES) {
      const dict = TRANSLATIONS[loc.lang];
      expect(dict, `missing dictionary for ${loc.lang}`).toBeDefined();
      const missing = enKeys.filter((k) => !(k in dict));
      const extra = Object.keys(dict).filter((k) => !(k in TRANSLATIONS.en));
      const empty = Object.entries(dict).filter(([, v]) => !v.trim()).map(([k]) => k);
      expect(missing, `${loc.lang} missing keys: ${missing.join(', ')}`).toEqual([]);
      expect(extra, `${loc.lang} extra keys: ${extra.join(', ')}`).toEqual([]);
      expect(empty, `${loc.lang} empty values: ${empty.join(', ')}`).toEqual([]);
    }
  });

  it('resolves shared navigation, footer, and portal strings synchronously via lookupStaticTranslation', () => {
    expect(lookupStaticTranslation('About Us', 'hi')).toBe('हमारे बारे में');
    expect(lookupStaticTranslation('Book Now', 'ar')).toBe('احجز الآن');
    expect(lookupStaticTranslation('Our Business', 'es')).toBe('Nuestros Negocios');
    expect(lookupStaticTranslation('Customer Portal', 'fr')).toBe('Espace Client');
    expect(lookupStaticTranslation('All rights reserved.', 'de')).toBe('Alle Rechte vorbehalten.');
    expect(lookupStaticTranslation('Home', 'he')).toBe('דף הבית');
    expect(lookupStaticTranslation('Something Not In Static Dict', 'es')).toBeNull();
    expect(lookupStaticTranslation('Book Now', 'en')).toBe('Book Now');
  });

  it('loads all 8 lazy language packs with exact SOURCE_STRINGS length and zero empty entries', async () => {
    const nonEnLocales = SUPPORTED_LOCALES.filter((l) => l.lang !== 'en');
    for (const loc of nonEnLocales) {
      const pack = PACK_MAP[loc.lang];
      expect(pack, `missing static import for ${loc.lang}`).toBeDefined();
      expect(pack.length, `${loc.lang} pack length mismatch`).toBe(SOURCE_STRINGS.length);
      const emptyIdx = pack.findIndex((s) => typeof s !== 'string' || !s.trim());
      expect(emptyIdx, `${loc.lang} has empty entry at index ${emptyIdx}`).toBe(-1);

      // Guard against index shifts by verifying structural tokens align with SOURCE_STRINGS.
      for (let i = 0; i < SOURCE_STRINGS.length; i++) {
        const src = SOURCE_STRINGS[i];
        const dst = pack[i];
        if (src.includes('<span')) {
          expect(dst, `${loc.lang}[${i}] missing <span tag`).toContain('<span');
          expect(dst, `${loc.lang}[${i}] missing </span> tag`).toContain('</span>');
        }
        if (src.includes('@example.com') || src.includes('@gmail.com')) {
          expect(dst, `${loc.lang}[${i}] email literal mismatch`).toBe(src);
        }
      }

      const loaded = await loadLanguagePack(loc.lang);
      expect(loaded).toBe(true);
    }

    expect(lookupStaticTranslation('Thank You for Your Enquiry!', 'es')).toBe('¡Gracias por su consulta!');
    expect(lookupStaticTranslation('Admin Login', 'hi')).toBe('एडमिन लॉगिन');
    expect(lookupStaticTranslation('Indicative Estimate Range', 'ar')).toBe('نطاق تقديري استرشادي');
    expect(lookupStaticTranslation('Executive Overview', 'ru')).toBe('Сводка управления');
    expect(lookupStaticTranslation('Partner & Vendor Onboarding', 'he')).toBe('הצטרפות שותפים וספקים');
    expect(lookupStaticTranslation('Talent, CMS & Governance', 'es')).toBe('Talento, CMS y gobernanza');
    expect(lookupStaticTranslation('Team & Leadership', 'fr')).toBe('Équipe et direction');
    expect(lookupStaticTranslation('Users & Roles', 'de')).toBe('Benutzer & Rollen');
    expect(lookupStaticTranslation('Vehicle Rentals', 'pt')).toBe('Aluguel de veículos');
    expect(lookupStaticTranslation('Visa Processing', 'ar')).toBe('معالجة التأشيرات');
    expect(lookupStaticTranslation('Destinations', 'de')).toBe('Reiseziele');
    // Customer Portal (Wave 3) phrases
    expect(lookupStaticTranslation('My Bookings & Trip History', 'es')).toBe('Mis reservas e historial de viajes');
    expect(lookupStaticTranslation('Travel Documents Vault', 'hi')).toBe('यात्रा दस्तावेज़ वॉल्ट');
    expect(lookupStaticTranslation('Invoices & Payment Status', 'ar')).toBe('الفواتير وحالة الدفع');
    expect(lookupStaticTranslation('Create Free Account', 'fr')).toBe('Créer un compte gratuit');
    expect(lookupStaticTranslation('Request Cancellation', 'he')).toBe('בקשת ביטול');
    expect(lookupStaticTranslation('cancellation requested', 'ru')).toBe('запрошена отмена');
    // Partner Portal & Staff/Partner Login (Wave 4) phrases
    expect(lookupStaticTranslation('Partner & Vendor Portal', 'es')).toBe('Portal de socios y proveedores');
    expect(lookupStaticTranslation('Internal Employee Portal', 'hi')).toBe('आंतरिक कर्मचारी पोर्टल');
    expect(lookupStaticTranslation('Compliance & Document Submission', 'fr')).toBe('Conformité et dépôt de documents');
    expect(lookupStaticTranslation('Conversion Rate', 'de')).toBe('Konversionsrate');
    expect(lookupStaticTranslation('Partner Performance Reports', 'ar')).toBe('تقارير أداء الشريك');
    expect(lookupStaticTranslation('Publish Partner Service / Inventory', 'he')).toBe('פרסם שירות / מלאי שותף');
    // Employee Portal (Wave 5) phrases
    expect(lookupStaticTranslation('Attendance Management', 'es')).toBe('Gestión de asistencia');
    expect(lookupStaticTranslation('Leave Management & Approvals', 'hi')).toBe('अवकाश प्रबंधन और स्वीकृतियाँ');
    expect(lookupStaticTranslation('Payroll & Payslips', 'fr')).toBe('Paie & Fiches');
    expect(lookupStaticTranslation('Company Announcements', 'de')).toBe('Unternehmensankündigungen');
    expect(lookupStaticTranslation('Task Management', 'ar')).toBe('إدارة المهام');
    expect(lookupStaticTranslation('Internal Employee Directory', 'ru')).toBe('Внутренний справочник сотрудников');
    // Wave 6: Partner Registration & Admin Core phrases
    expect(lookupStaticTranslation('Executive Control Center', 'es')).toBe('Centro de control ejecutivo');
    expect(lookupStaticTranslation('Security & Administrative Audit Logs', 'hi')).toBe('सुरक्षा और प्रशासनिक ऑडिट लॉग');
    expect(lookupStaticTranslation('Translation & Multi-Language Manager', 'fr')).toBe('Gestionnaire de traductions et langues');
    expect(lookupStaticTranslation('Partner & Vendor Registration', 'de')).toBe('Partner- & Anbieterregistrierung');
    expect(lookupStaticTranslation('Website Settings & Governance', 'ar')).toBe('إعدادات الموقع والحوكمة');
    expect(lookupStaticTranslation('Bookings, Invoices & Refund Management', 'he')).toBe('ניהול הזמנות, חשבוניות והחזרים');
    // Wave 7: Admin Careers, CMS, Partners CRM, Team & Users phrases
    expect(lookupStaticTranslation('Careers & Recruitment', 'es')).toBe('Empleo y reclutamiento');
    expect(lookupStaticTranslation('Broadcast Portal Notification', 'hi')).toBe('पोर्टल सूचना प्रसारित करें');
    expect(lookupStaticTranslation('Partners, KYC Review & Customer Support CRM', 'fr')).toBe('Partenaires, examen KYC et CRM support');
    expect(lookupStaticTranslation('Team, Leadership & Board', 'de')).toBe('Team, Führung & Vorstand');
    expect(lookupStaticTranslation('Create User / Staff Account', 'ar')).toBe('إنشاء حساب مستخدم / موظف');
    expect(lookupStaticTranslation('Board of Directors', 'he')).toBe('דירקטוריון');
    // Wave 8: Admin Dashboard, Catalog CRUD Editors & Translations Manager phrases
    expect(lookupStaticTranslation('Logged in successfully', 'es')).toBe('Inicio de sesión exitoso');
    expect(lookupStaticTranslation('Instant Static Lookup:', 'hi')).toBe('तत्काल स्टैटिक लुकअप:');
    expect(lookupStaticTranslation('Translation cache cleared successfully.', 'fr')).toBe('Cache de traduction vidé avec succès.');
    expect(lookupStaticTranslation('Refresh translation stats', 'de')).toBe('Übersetzungsstatistiken aktualisieren');
    expect(lookupStaticTranslation('MongoDB Cache:', 'ar')).toBe('ذاكرة تخزين MongoDB:');
    expect(lookupStaticTranslation('RTL & Lang Sync:', 'he')).toBe('סנכרון RTL ושפה:');
    // Wave 9: Public interactive forms, FAQ, Gallery, Certificates, Aura Chat & Franchise
    expect(lookupStaticTranslation('Travel Enquiry Form', 'es')).toBe('Formulario de Consulta de Viaje');
    expect(lookupStaticTranslation('5 Station Flavors on One Menu', 'fr')).toBe('5 saveurs de gares sur une seule carte');
    expect(lookupStaticTranslation('Ask Aura anything...', 'hi')).toBe('Aura से कुछ भी पूछें...');
    expect(lookupStaticTranslation('Track Your Franchise Enquiry', 'pt')).toBe('Acompanhar sua consulta de franquia');
    expect(lookupStaticTranslation('Our Official Credentials', 'ar')).toBe('اعتماداتنا الرسمية');
    expect(lookupStaticTranslation('Leave a Review', 'ru')).toBe('Оставить отзыв');
  });
});
