"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Loader2, Hotel, Utensils, Calendar, Pin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
import TranslatedText from "@/components/TranslatedText";
import useTranslatedString from "@/hooks/use-translated-string";
import { hospitalityEnquirySchema, formatZodErrors, nameSchema, emailSchema } from "@/lib/validations";
import { PhoneInput } from "@/components/ui/phone-input";


import { useSearchParams } from "next/navigation";

const DEFAULT_HOSPITALITY_OPTIONS = [
  "Siddhivinayak Devbag Beach Resort",
  "La Casa Royale, Devbag (Malvan)",
  "Resort SuvarnKonkan Palace, Amboli (Upcoming 2027)",
  "Siddhivinayak Beach Resort Karul",
  "Siddhivinayak Homestay Malvan",
];

const RESTAURANT_OPTIONS = [
  "01) Konkan Swad - The Taste Of Konkan",
  "02) Arabian Courtyard Dubai (Partner)",
];

function mergeStayOptions(dynamicStays: string[] = []) {
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const name of [...dynamicStays, ...DEFAULT_HOSPITALITY_OPTIONS]) {
    const clean = name.trim();
    if (!clean) continue;
    const key = clean.toLowerCase().replace(/[^a-z0-9]/g, "");
    // Avoid duplicates like "La Casa Royale" vs "La Casa Royale, Devbag (Malvan)"
    const alreadyExists = Array.from(seen).some(
      (existing) => existing.includes(key) || key.includes(existing)
    );
    if (!alreadyExists) {
      seen.add(key);
      merged.push(clean);
    }
  }

  return merged;
}

const EMPTY_STAYS: string[] = [];

export default function SpecializedEnquiryForm({ stays = EMPTY_STAYS }: { stays?: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [today, setToday] = useState<string>("");

  const hospitalityOptions = useMemo(() => mergeStayOptions(stays), [stays]);

  const namePlaceholder = useTranslatedString("Enter your name");
  const emailPlaceholder = useTranslatedString("example@gmail.com");
  const detailsPlaceholder = useTranslatedString("Tell us more about your requirements (e.g., room preference, dietary needs, special events)...");

  const [formLoadedAt] = useState(() => Date.now());
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    serviceType: "hospitality", 
    destination: hospitalityOptions[0] || DEFAULT_HOSPITALITY_OPTIONS[0],
    checkInDate: "",
    checkOutDate: "",
    guests: "2",
    message: "",
    website_hp: "",
    business_url: "",
  });

  useEffect(() => {
    setToday(format(new Date(), "yyyy-MM-dd"));
  }, []);

  useEffect(() => {
    const service = searchParams.get("service");
    const property = searchParams.get("property")?.trim() || "";
    if (service === "food-beverages") {
      setFormData(prev => ({ 
        ...prev, 
        serviceType: "food-beverages",
        destination: RESTAURANT_OPTIONS[0]
      }));
    } else if (service === "hospitality" || property) {
      const normalizedProp = property.toLowerCase();
      const matchedStay = property
        ? hospitalityOptions.find(
            (opt) =>
              opt.toLowerCase() === normalizedProp ||
              opt.toLowerCase().includes(normalizedProp) ||
              normalizedProp.includes(opt.toLowerCase())
          )
        : undefined;
      setFormData(prev => ({ 
        ...prev, 
        serviceType: "hospitality",
        destination: matchedStay || hospitalityOptions[0] || DEFAULT_HOSPITALITY_OPTIONS[0]
      }));
    }
  }, [searchParams, hospitalityOptions]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSelectChange = (name: string) => (value: string) => {
    setFormData((prevState) => ({ ...prevState, [name]: value }));
    
    if (name === "serviceType") {
      if (value === "hospitality") {
        setFormData(prev => ({ ...prev, destination: hospitalityOptions[0] || DEFAULT_HOSPITALITY_OPTIONS[0] }));
      } else {
        setFormData(prev => ({ ...prev, destination: RESTAURANT_OPTIONS[0] }));
      }
    }

    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleBlur = (field: 'name' | 'email') => {
    if (field === 'name' && formData.name) {
      const res = nameSchema.safeParse(formData.name);
      if (!res.success) {
        setErrors((prev) => ({ ...prev, name: res.error.issues[0]?.message || 'Invalid name' }));
      }
    } else if (field === 'email' && formData.email) {
      const res = emailSchema.safeParse(formData.email);
      if (!res.success) {
        setErrors((prev) => ({ ...prev, email: res.error.issues[0]?.message || 'Invalid email address' }));
      }
    }
  };

  const validateForm = () => {
    const validation = hospitalityEnquirySchema.safeParse(formData);
    if (!validation.success) {
      const newErrors = formatZodErrors(validation.error);
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          _form_loaded_at: formLoadedAt,
          travelType: formData.serviceType === "hospitality" ? "Hospitality Stay" : "Dining Enquiry",
          departureDate: formData.checkInDate,
          returnDate: formData.checkOutDate,
          travelers: parseInt(formData.guests) || 1,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit");
      
      toast({
        title: "Enquiry Received",
        description: "We will contact you shortly regarding your request.",
      });
      router.push("/thank-you");
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          opacity: 0,
          zIndex: -1,
          width: "1px",
          height: "1px",
          overflow: "hidden",
          pointerEvents: "none",
          left: "-9999px",
          top: 0
        }}
      >
        <label htmlFor="hosp_website_hp">Website</label>
        <input id="hosp_website_hp" type="text" name="website_hp" value={formData.website_hp} onChange={handleChange} tabIndex={-1} autoComplete="off" />
        <label htmlFor="hosp_business_url">Company URL</label>
        <input id="hosp_business_url" type="text" name="business_url" value={formData.business_url} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-2">
            <Label htmlFor="serviceType" className="text-slate-700 font-semibold">
              <TranslatedText text="I'm interested in" />
            </Label>
            <Select value={formData.serviceType} onValueChange={handleSelectChange("serviceType")}>
              <SelectTrigger className="h-12 rounded-xl border-slate-200 focus:ring-[#0066a1]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hospitality">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Hotel className="w-4 h-4 text-[#0066a1]" /> <TranslatedText text="Hospitality Stay" />
                  </div>
                </SelectItem>
                <SelectItem value="food-beverages">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Utensils className="w-4 h-4 text-[#0066a1]" /> <TranslatedText text="Food & Beverages" />
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="destination" className="text-slate-700 font-semibold">
              <TranslatedText text="Select Resort / Restaurant" />
            </Label>
            <div className="relative">
              <Pin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Select value={formData.destination} onValueChange={handleSelectChange("destination")}>
                <SelectTrigger className="h-12 pl-12 rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {formData.serviceType === "hospitality" ? (
                    <>
                      {hospitalityOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          <TranslatedText text={option} />
                        </SelectItem>
                      ))}
                    </>
                  ) : (
                    <>
                      {RESTAURANT_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          <TranslatedText text={option} />
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-700 font-semibold">
              <TranslatedText text="Full Name" />
            </Label>
            <Input
              id="name"
              name="name"
              placeholder={namePlaceholder}
              value={formData.name}
              onChange={handleChange}
              onBlur={() => handleBlur('name')}
              className={cn("h-12 rounded-xl border-slate-200", errors.name && "border-red-500")}
            />
            {errors.name && <p className="text-xs text-red-500 font-medium mt-1">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700 font-semibold">
              <TranslatedText text="Email Address" />
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={emailPlaceholder}
              value={formData.email}
              onChange={handleChange}
              onBlur={() => handleBlur('email')}
              className={cn("h-12 rounded-xl border-slate-200", errors.email && "border-red-500")}
            />
            {errors.email && <p className="text-xs text-red-500 font-medium mt-1">{errors.email}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-slate-700 font-semibold">
              <TranslatedText text="Phone Number" />
            </Label>
            <PhoneInput
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              error={Boolean(errors.phone)}
              className="rounded-xl border-slate-200"
            />
            {errors.phone && <p className="text-xs text-red-500 font-medium mt-1">{errors.phone}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="guests" className="text-slate-700 font-semibold">
              <TranslatedText text="No. of Guests" />
            </Label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Select value={formData.guests} onValueChange={handleSelectChange("guests")}>
                <SelectTrigger className="h-12 pl-12 rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, "7+"].map(n => (
                    <SelectItem key={n} value={n.toString()}>
                      {n} <TranslatedText text="Guests" />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {formData.serviceType === "hospitality" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-2">
              <Label htmlFor="checkInDate" className="text-slate-700 font-semibold">
                <TranslatedText text="Check-in Date" />
              </Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="checkInDate"
                  name="checkInDate"
                  type="date"
                  min={today}
                  value={formData.checkInDate}
                  onChange={handleChange}
                  className="h-12 pl-12 rounded-xl border-slate-200"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOutDate" className="text-slate-700 font-semibold">
                <TranslatedText text="Check-out Date" />
              </Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="checkOutDate"
                  name="checkOutDate"
                  type="date"
                  min={formData.checkInDate || today}
                  value={formData.checkOutDate}
                  onChange={handleChange}
                  className="h-12 pl-12 rounded-xl border-slate-200"
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2 mb-8">
          <Label htmlFor="message" className="text-slate-700 font-semibold">
            <TranslatedText text="Additional Details" />
          </Label>
          <Textarea
            id="message"
            name="message"
            placeholder={detailsPlaceholder}
            value={formData.message}
            onChange={handleChange}
            className="min-h-[120px] rounded-xl border-slate-200"
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#0066a1] hover:bg-[#00558a] text-white py-6 rounded-xl text-lg font-bold shadow-lg shadow-blue-900/20 transition-all duration-300 transform hover:scale-[1.01]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> <TranslatedText text="Submitting..." />
            </div>
          ) : (
            <TranslatedText text="Send Enquiry" />
          )}
        </Button>
      </div>
    </form>
  );
}
