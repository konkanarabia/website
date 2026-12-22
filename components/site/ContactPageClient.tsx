'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import TranslatedText from "@/components/TranslatedText"
import useTranslatedString from "@/hooks/use-translated-string"
import { contactFormSchema, formatZodErrors, nameSchema, emailSchema } from "@/lib/validations"
import { cn } from "@/lib/utils"
import { PhoneInput } from "@/components/ui/phone-input"
import { FacebookIcon, InstagramIcon, YoutubeIcon, WhatsAppIcon, LinkedInIcon, GoogleIcon } from "@/app/components/social-icons"
import { COMPANY_INFO } from "@/lib/corporate-data"
import { DEFAULT_OFFICES, type CompanySocialsData, type OfficeLocationData } from "@/lib/site-content-defaults"


export default function ContactPageClient({
  offices,
  socials,
}: {
  offices?: OfficeLocationData[];
  socials?: CompanySocialsData;
}) {
  const officeList: OfficeLocationData[] = offices && offices.length > 0 ? offices : DEFAULT_OFFICES;
  const hqOffice = officeList.find((o) => o.id === "vashi-hq") ?? officeList[0];
  const goaOffice = officeList.find((o) => o.id === "goa-pednecar") ?? officeList[2] ?? officeList[0];
  const dubaiOffice = officeList.find((o) => o.id === "dubai-uae") ?? officeList[3] ?? officeList[0];
  const socialLinks = socials ?? COMPANY_INFO.socials;
  const hqWaDigits = (hqOffice.phones[0] || COMPANY_INFO.phones.indiaPrimary).replace(/\D/g, "");
  const [formLoadedAt] = useState(() => Date.now())
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    website_hp: '', // Honeypot field for bot protection
    business_url: '', // Decoy honeypot for bot crawlers
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const namePlaceholder = useTranslatedString("Enter your name")
  const emailPlaceholder = useTranslatedString("name@example.com")
  const phonePlaceholder = useTranslatedString("+44 / +971 phone number")
  const messagePlaceholder = useTranslatedString("Tell us about your travel plans...")


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prevState => ({ ...prevState, [name]: value }))
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleBlur = (field: 'name' | 'email') => {
    if (field === 'name' && formData.name) {
      const res = nameSchema.safeParse(formData.name);
      if (!res.success) {
        setErrors(prev => ({ ...prev, name: res.error.issues[0]?.message || 'Invalid name' }));
      }
    } else if (field === 'email' && formData.email) {
      const res = emailSchema.safeParse(formData.email);
      if (!res.success) {
        setErrors(prev => ({ ...prev, email: res.error.issues[0]?.message || 'Invalid email address' }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Client-side schema validation
    const validation = contactFormSchema.safeParse(formData)
    if (!validation.success) {
      const errMap = formatZodErrors(validation.error)
      setErrors(errMap)
      toast({
        title: "Please check your inputs",
        description: Object.values(errMap)[0] || "Some fields require your attention.",
        variant: "destructive",
      })
      return
    }

    setErrors({})
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          _form_loaded_at: formLoadedAt,
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit the form')
      }
      
      toast({
        title: "Message Sent Successfully!",
        description: "One of our travel experts will contact you shortly.",
        variant: "default",
      })
      
      setFormData({ name: '', email: '', phone: '', message: '', website_hp: '', business_url: '' })
    } catch (error) {
      toast({
        title: "Error Sending Message",
        description: error instanceof Error ? error.message : "Please try again later or call us directly.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen">
       {/* Small Hero Header */}
       <section className="bg-slate-100 text-slate-900 py-20 px-4 text-center border-b border-slate-200">
          <div className="container mx-auto">
            <h1 className="text-4xl md:text-6xl font-serif font-black mb-6 tracking-tight text-slate-900">
              <TranslatedText text="Contact Us" />
            </h1>
            <p className="text-slate-600 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-medium">
              <TranslatedText text="Have questions or ready to plan your next adventure? Our global team is here to help you every step of the way." />
            </p>
          </div>
       </section>

      <div className="container mx-auto px-4 lg:px-20 pt-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Info Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white text-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200">
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 text-slate-900">
                <span className="p-2 bg-amber-50 rounded-lg">🇮🇳</span>
                <TranslatedText text="India Office" />
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-[#004e7c]">{hqOffice.title}</h3>
                    <p className="text-amber-800 text-xs font-bold uppercase tracking-wider mb-1">
                      <TranslatedText text="Company Registered & Corporate office:" />
                    </p>
                    <p className="text-slate-700 leading-relaxed text-sm font-medium">
                      <TranslatedText text={hqOffice.address} />
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-slate-900">
                      <TranslatedText text="Phone" />
                    </h3>
                    {hqOffice.phones.map((phone) => (
                      <p key={phone} className="text-slate-700 font-medium">{phone}</p>
                    ))}
                  </div>
                </div>
                {hqOffice.mapUrl && (
                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={hqOffice.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004e7c] hover:text-[#D9411A] transition-colors"
                    >
                      <span>📍 <TranslatedText text="View Vashi HQ Google Location" /> ↗</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 text-slate-900">
                <span className="p-2 bg-slate-100 rounded-lg">🇦🇪</span>
                <TranslatedText text="Dubai UAE Office" />
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4 text-slate-900">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 text-[#0066a1]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-[#004e7c]">{dubaiOffice.title}</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                      <TranslatedText text="Address:" />
                    </p>
                    <p className="text-slate-600">
                      <TranslatedText text={dubaiOffice.address} />
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 text-[#0066a1]">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-slate-900">
                      <TranslatedText text="Phone" />
                    </h3>
                    {dubaiOffice.phones.map((phone) => (
                      <p key={phone} className="text-slate-600">{phone}</p>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 text-[#0066a1]">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-slate-900">
                      <TranslatedText text="Email" />
                    </h3>
                    <p className="text-slate-600 text-sm break-all">{hqOffice.email}</p>
                    {dubaiOffice.email !== hqOffice.email && (
                      <p className="text-slate-600 text-sm break-all pt-1 font-medium">{dubaiOffice.email}</p>
                    )}
                  </div>
                </div>
                {dubaiOffice.mapUrl && (
                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={dubaiOffice.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004e7c] hover:text-[#D9411A] transition-colors"
                    >
                      <span>📍 <TranslatedText text="View Dubai Desk Google Location" /> ↗</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/40 to-white">
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 text-slate-900">
                <span className="p-2 bg-amber-100 rounded-lg">🚗</span>
                <TranslatedText text="PedneCar • Goa Branch" />
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4 text-slate-900">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-slate-900">{goaOffice.title}</h3>
                    <p className="text-amber-800 text-xs font-bold uppercase tracking-wider mb-1">
                      <TranslatedText text="Goa Head Office & Booking Desk:" />
                    </p>
                    <p className="text-slate-700 leading-relaxed text-sm font-medium">
                      <TranslatedText text={goaOffice.address} />
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-slate-900">
                      <TranslatedText text="Phone & WhatsApp" />
                    </h3>
                    {goaOffice.phones[0] && (
                      <p className="text-slate-950 font-bold">
                        <a href={`tel:${goaOffice.phones[0].replace(/[^+\d]/g, '')}`} className="hover:text-amber-600 transition-colors underline">{goaOffice.phones[0]}</a>
                      </p>
                    )}
                    {goaOffice.phones.length > 1 && (
                      <p className="text-slate-600 text-sm">
                        {goaOffice.phones.slice(1).join(' • ')}
                      </p>
                    )}
                  </div>
                </div>
                {goaOffice.mapUrl && (
                  <div className="pt-2 border-t border-amber-200/70">
                    <a
                      href={goaOffice.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-[#D9411A] transition-colors"
                    >
                      <span>📍 <TranslatedText text="View Goa Head Office on Google" /> ↗</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 space-y-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0066a1]">
                  <TranslatedText text="Social Media Channels" />
                </p>
                <h2 className="text-xl font-bold text-slate-900">
                  <TranslatedText text="Follow & Message Us" />
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-[#1877F2]/60 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <FacebookIcon size={20} className="w-5 h-5" />
                  <span>Facebook</span>
                </a>
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-pink-400/60 hover:bg-pink-50/40 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <InstagramIcon size={20} className="w-5 h-5" />
                  <span>Instagram</span>
                </a>
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-red-400/60 hover:bg-red-50/40 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <YoutubeIcon size={20} className="w-5 h-5" />
                  <span>YouTube</span>
                </a>
                <a
                  href={`https://wa.me/${hqWaDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-emerald-400/60 hover:bg-emerald-50/40 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <WhatsAppIcon size={20} className="w-5 h-5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-[#0A66C2]/60 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <LinkedInIcon size={20} className="w-5 h-5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={socialLinks.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 hover:border-[#4285F4]/60 hover:bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition-all"
                >
                  <GoogleIcon size={20} className="w-5 h-5" />
                  <span><TranslatedText text="Google Profile" /></span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-slate-100">
              <h2 className="text-3xl font-bold mb-8 text-slate-900">
                <TranslatedText text="Send us a Message" />
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Decoy bot honeypots - completely invisible to humans, attracts automated bot crawlers */}
                <div 
                  aria-hidden="true" 
                  style={{
                    position: 'absolute',
                    opacity: 0,
                    zIndex: -1,
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    left: '-9999px',
                    top: 0
                  }}
                >
                  <label htmlFor="contact_website_hp">Website</label>
                  <input
                    id="contact_website_hp"
                    type="text"
                    name="website_hp"
                    value={formData.website_hp}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                  <label htmlFor="contact_business_url">Company URL</label>
                  <input
                    id="contact_business_url"
                    type="text"
                    name="business_url"
                    value={formData.business_url}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="contact_name" className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                      <TranslatedText text="Full Name" />
                    </label>
                    <Input
                      id="contact_name"
                      name="name"
                      autoComplete="name"
                      placeholder={namePlaceholder}
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={() => handleBlur('name')}
                      required
                      disabled={isSubmitting}
                      className={cn(
                        "py-6 rounded-xl border-slate-200 focus:border-[#0066a1] focus:ring-[#0066a1]/20 transition-all font-medium",
                        errors.name && "border-red-400 focus:border-red-500"
                      )}
                    />
                    {errors.name && <p className="text-xs font-semibold text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact_email" className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                      <TranslatedText text="Email Address" />
                    </label>
                    <Input
                      id="contact_email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder={emailPlaceholder}
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={() => handleBlur('email')}
                      required
                      disabled={isSubmitting}
                      className={cn(
                        "py-6 rounded-xl border-slate-200 focus:border-[#0066a1] focus:ring-[#0066a1]/20 transition-all font-medium",
                        errors.email && "border-red-400 focus:border-red-500"
                      )}
                    />
                    {errors.email && <p className="text-xs font-semibold text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    <TranslatedText text="Phone Number" />
                  </label>
                  <PhoneInput
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    error={Boolean(errors.phone)}
                    className="min-h-[50px] rounded-xl border-slate-200"
                  />
                  {errors.phone && <p className="text-xs font-semibold text-red-500 mt-1">{errors.phone}</p>}
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact_message" className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    <TranslatedText text="Message" />
                  </label>
                  <Textarea
                    id="contact_message"
                    name="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder={messagePlaceholder}
                    disabled={isSubmitting}
                    className={cn(
                      "rounded-xl border-slate-200 focus:border-[#0066a1] focus:ring-[#0066a1]/20 transition-all font-medium resize-none p-4",
                      errors.message && "border-red-400 focus:border-red-500"
                    )}
                  />
                  {errors.message && <p className="text-xs font-semibold text-red-500 mt-1">{errors.message}</p>}
                </div>
                <Button 
                  type="submit" 
                  className="w-full py-8 text-lg font-bold rounded-xl shadow-lg shadow-amber-500/20 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 transition-all hover:scale-[1.01] active:scale-[0.99]" 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      <TranslatedText text="Sending..." />
                    </>
                  ) : (
                    <TranslatedText text="Contact Our Travel Experts" />
                  )}
                </Button>
              </form>
            </div>
          </div>

        </div>

        {/* Map Section */}
        <div className="mt-12">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0066a1]/10 flex items-center justify-center text-[#0066a1] shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    <TranslatedText text="Find Our Vashi Office on Google" />
                  </h2>
                  <p className="text-slate-500 text-sm">
                    <TranslatedText text="Haware Fantasia Business Park, Sector 30A, Vashi, Navi Mumbai – 400703" />
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                <TranslatedText text="Verified Google Business Location" />
              </span>
            </div>
            <div className="w-full h-[420px]">
              <iframe
                title="KonkanArabia Vashi Office Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1749.5!2d73.0028629!3d19.0660381!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c1473a43e2dd%3A0xc79fbfcddecb1320!2sKonkanArabia+Hospitality+%26+Holidays+Management+Group%2CMumbai!5e0!3m2!1sen!2sin!4v1715800000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="p-4 bg-slate-50 flex flex-wrap gap-3 justify-between items-center">
              <p className="text-slate-500 text-sm">
                <TranslatedText text="📍 Near Inorbit Mall, Behind Vashi Railway Station" />
              </p>
              <a
                href="https://www.google.com/maps/place/KonkanArabia+Hospitality+%26+Holidays+Management+Group,Mumbai/@19.0660381,73.0028629,17z/data=!3m1!4b1!4m6!3m5!1s0x3be7c1473a43e2dd:0xc79fbfcddecb1320!8m2!3d19.0660381!4d73.0028629!16s%2Fg%2F11z65q1wt9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0066a1] text-white text-sm font-semibold rounded-xl hover:bg-[#00558a] transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                <TranslatedText text="Open in Google Maps" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

