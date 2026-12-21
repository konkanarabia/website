"use client";

import { useState, useEffect } from "react";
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
import { format, addDays, isBefore, parse, isValid } from "date-fns";
import { Loader2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";

import { useI18n } from "@/lib/i18n-provider";
import { travelEnquirySchema, formatZodErrors, nameSchema, emailSchema } from "@/lib/validations";
import { PhoneInput } from "@/components/ui/phone-input";
import { TranslatedText } from "@/components/TranslatedText";
import { useTranslate } from "@/hooks/use-translated-string";
 
export default function EnquiryForm() {
  const { t } = useI18n();
  const tr = useTranslate();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [today, setToday] = useState<string>("");

  const [formLoadedAt] = useState(() => Date.now());
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    preferredContact: "email", // Default preferred contact method
    travelType: "",
    destination: "",
    departureDate: "", // String format YYYY-MM-DD
    returnDate: "", // String format YYYY-MM-DD
    travelers: 2, // Default number of travelers
    budgetMin: 10000, // Default minimum budget
    budgetMax: 200000, // Default maximum budget
    budgetCurrency: "INR", // Default currency for budget
    message: "",
    subscribe: false, // Newsletter subscription
    website_hp: "", // Honeypot field for bot protection
    business_url: "", // Decoy bot honeypot
  });

  useEffect(() => {
    setToday(format(new Date(), "yyyy-MM-dd"));
    
    // Handle query parameters
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    const destinationParam = params.get("destination");
    if (service || destinationParam) {
      setFormData(prev => ({
        ...prev,
        ...(service ? { travelType: service } : {}),
        ...(destinationParam
          ? { destination: destinationParam }
          : service === "hospitality"
            ? { destination: "Siddhivinayak Devbag Beach Resort" }
            : service === "food-beverages"
              ? { destination: "Konkan Swad Restaurant" }
              : {}),
      }));
    }
  }, []);
  // Helper function to parse date strings to Date objects
  const parseDate = (dateString: string): Date | null => {
    if (!dateString) return null;
    const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
    return isValid(parsedDate) ? parsedDate : null;
  };

  // Update return date if departure date is after return date
  useEffect(() => {
    const departureDate = parseDate(formData.departureDate);
    const returnDate = parseDate(formData.returnDate);

    if (departureDate && returnDate) {
      if (isBefore(returnDate, departureDate)) {
        const nextDay = addDays(departureDate, 1);
        setFormData((prev) => ({
          ...prev,
          returnDate: format(nextDay, "yyyy-MM-dd"),
        }));
      }
    }
  }, [formData.departureDate, formData.returnDate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user types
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

    // Clear error when user selects
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numValue = parseInt(value) || 0;

    setFormData((prevState) => ({
      ...prevState,
      [name]: numValue,
    }));

    // Ensure minimum budget is not greater than maximum
    if (name === "budgetMin" && numValue > formData.budgetMax) {
      setFormData((prev) => ({ ...prev, budgetMax: numValue }));
    }

    // Ensure maximum budget is not less than minimum
    if (name === "budgetMax" && numValue < formData.budgetMin) {
      setFormData((prev) => ({ ...prev, budgetMin: numValue }));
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
    const validation = travelEnquirySchema.safeParse(formData);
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

    if (!validateForm()) {
      toast({
        title: tr("Please fix the errors"),
        description: tr("There are some issues with your form submission."),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Make an API call to the enquiry endpoint
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          _form_loaded_at: formLoadedAt,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error("API Error:", responseData);
        throw new Error(responseData.error || "Failed to submit enquiry");
      }
      toast({
        title: tr("Enquiry Submitted!"),
        description: tr("Thank you for your enquiry. We'll be in touch soon."),
      });
      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        preferredContact: "email",
        travelType: "",
        destination: "",
        departureDate: "",
        returnDate: "",
        travelers: 2,
        budgetMin: 10000,
        budgetMax: 200000,
        budgetCurrency: "INR",
        message: "",
        subscribe: false,
        website_hp: "",
        business_url: "",
      });

      // Redirect user to thank you page
      router.push("/thank-you");
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: tr("Submission Failed"),
        description: tr("There was an error submitting your enquiry. Please try again."),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  // JSX form implementation
  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Decoy bot honeypots - completely invisible to humans, attracts automated bot crawlers */}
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
        <label htmlFor="enquiry_website_hp">Website</label>
        <input
          id="enquiry_website_hp"
          type="text"
          name="website_hp"
          value={formData.website_hp}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
        <label htmlFor="enquiry_business_url">Company URL</label>
        <input
          id="enquiry_business_url"
          type="text"
          name="business_url"
          value={formData.business_url}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="w-full max-w-4xl mx-auto p-6 bg-card rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          <TranslatedText text="Travel Enquiry Form" />
        </h2>

        {/* Personal Information */}
        <div className="space-y-4 mb-8">
          <h3 className="text-lg font-semibold"><TranslatedText text="Personal Information" /></h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="name">{t('full_name')} *</Label>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={() => handleBlur('name')}
                placeholder={tr("Your full name")}
                className={cn(errors.name && "border-destructive")}
                disabled={isSubmitting}
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">{t('email_address')} *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={() => handleBlur('email')}
                placeholder="your.email@example.com"
                className={cn(errors.email && "border-destructive")}
                disabled={isSubmitting}
              />
              {errors.email && (
                <p className="text-sm text-destructive mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="phone">{t('phone_number')}</Label>
            <PhoneInput
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={isSubmitting}
              error={Boolean(errors.phone)}
              className="mt-1"
            />
            {errors.phone && (
              <p className="text-sm text-destructive mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <p className="text-sm font-medium leading-none mb-2">{t('preferred_contact')}</p>
            <RadioGroup
              name="preferredContact"
              aria-label={tr("Preferred contact method")}
              value={formData.preferredContact}
              onValueChange={handleSelectChange("preferredContact")}
              className="flex gap-4"
              disabled={isSubmitting}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="contact-email" />
                <Label htmlFor="contact-email"><TranslatedText text="Email" /></Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="phone" id="contact-phone" />
                <Label htmlFor="contact-phone"><TranslatedText text="Phone" /></Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="whatsapp" id="contact-whatsapp" />
                <Label htmlFor="contact-whatsapp">WhatsApp</Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Trip Details */}
        <div className="space-y-4 mb-8">
          <h3 className="text-lg font-semibold"><TranslatedText text="Trip Details" /></h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="travelType">{t('travel_type')} *</Label>
              <Select
                name="travelType"
                value={formData.travelType}
                onValueChange={handleSelectChange("travelType")}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="travelType"
                  className={cn(errors.travelType && "border-destructive")}
                >
                  <SelectValue placeholder={tr("Select travel type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="leisure">{tr("Leisure / Holiday")}</SelectItem>
                  <SelectItem value="family">{tr("Family Vacation")}</SelectItem>
                  <SelectItem value="hospitality">{tr("Hospitality / Hotel Stay")}</SelectItem>
                  <SelectItem value="food-beverages">{tr("Food & Beverages")}</SelectItem>
                  <SelectItem value="honeymoon">{tr("Honeymoon")}</SelectItem>
                  <SelectItem value="religious">{tr("Religious Tour")}</SelectItem>
                  <SelectItem value="adventure">{tr("Adventure")}</SelectItem>
                  <SelectItem value="business">{tr("Business")}</SelectItem>
                  <SelectItem value="educational">{tr("Educational")}</SelectItem>
                  <SelectItem value="medical">{tr("Medical Tourism")}</SelectItem>
                  <SelectItem value="other">{tr("Other")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.travelType && (
                <p className="text-sm text-destructive mt-1">
                  {errors.travelType}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="destination">{t('destination')} *</Label>
              <Input
                id="destination"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder={tr("Where do you want to go?")}
                className={cn(errors.destination && "border-destructive")}
                disabled={isSubmitting}
              />
              {errors.destination && (
                <p className="text-sm text-destructive mt-1">
                  {errors.destination}
                </p>
              )}
            </div>
          </div>{" "}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="departureDate">{t('departure_date')}</Label>
              <div className="relative">
                <Input
                  id="departureDate"
                  name="departureDate"
                  type="date"
                  value={formData.departureDate}
                  onChange={handleChange}
                  min={today}
                  className={cn(
                    errors.departureDate && "border-destructive",
                    "appearance-none pr-10 focus:ring-2 focus:ring-ring focus:ring-offset-2",
                    "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2",
                    "[&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5",
                    "[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:hover:cursor-pointer",
                    "[&::-webkit-calendar-picker-indicator]:hover:text-primary [&::-webkit-calendar-picker-indicator]:text-muted-foreground"
                  )}
                  disabled={isSubmitting}
                />
              </div>
              {errors.departureDate && (
                <p className="text-sm text-destructive mt-1">
                  {errors.departureDate}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="returnDate">{t('return_date')}</Label>
              <div className="relative">
                <Input
                  id="returnDate"
                  name="returnDate"
                  type="date"
                  value={formData.returnDate}
                  onChange={handleChange}
                  min={
                    formData.departureDate
                      ? format(
                          addDays(
                            parseDate(formData.departureDate) || new Date(),
                            1
                          ),
                          "yyyy-MM-dd"
                        )
                      : today
                  }
                  className={cn(
                    errors.returnDate && "border-destructive",
                    "appearance-none pr-10 focus:ring-2 focus:ring-ring focus:ring-offset-2",
                    "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2",
                    "[&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5",
                    "[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:hover:cursor-pointer",
                    "[&::-webkit-calendar-picker-indicator]:hover:text-primary [&::-webkit-calendar-picker-indicator]:text-muted-foreground"
                  )}
                  disabled={isSubmitting || !formData.departureDate}
                />
              </div>
              {errors.returnDate && (
                <p className="text-sm text-destructive mt-1">
                  {errors.returnDate}
                </p>
              )}
              {!formData.departureDate && (
                <p className="text-xs text-muted-foreground mt-1">
                  <Info className="inline-block h-3 w-3 mr-1" />
                  <TranslatedText text="Please select a departure date first" />
                </p>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="travelersCount">{t('travelers')}</Label>
            <Select
              name="travelersCount"
              value={
                formData.travelers === 11
                  ? "morethan10"
                  : formData.travelers.toString()
              }
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  travelers: value === "morethan10" ? 11 : parseInt(value),
                }))
              }
              disabled={isSubmitting}
            >
              <SelectTrigger id="travelersCount">
                <SelectValue placeholder={tr("Select number of travelers")} />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num} {tr(num === 1 ? "Person" : "People")}
                  </SelectItem>
                ))}
                <SelectItem value="morethan10">{tr("More than 10")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-medium leading-none">{t('budget_range')}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label
                  htmlFor="budgetMin"
                  className="text-sm text-muted-foreground"
                >
                  <TranslatedText text="Minimum Budget" />
                </Label>
                <Input
                  id="budgetMin"
                  name="budgetMin"
                  type="number"
                  min={5000}
                  step={1000}
                  value={formData.budgetMin}
                  onChange={handleBudgetChange}
                  className={cn(errors.budgetMin && "border-destructive")}
                  disabled={isSubmitting}
                />
                {errors.budgetMin && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.budgetMin}
                  </p>
                )}
              </div>
              <div>
                <Label
                  htmlFor="budgetMax"
                  className="text-sm text-muted-foreground"
                >
                  <TranslatedText text="Maximum Budget" />
                </Label>
                <Input
                  id="budgetMax"
                  name="budgetMax"
                  type="number"
                  min={formData.budgetMin}
                  step={1000}
                  value={formData.budgetMax}
                  onChange={handleBudgetChange}
                  className={cn(errors.budgetMax && "border-destructive")}
                  disabled={isSubmitting}
                />
                {errors.budgetMax && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.budgetMax}
                  </p>
                )}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 mb-4">
              <div>
                <Label htmlFor="budgetCurrency"><TranslatedText text="Budget Currency" /></Label>
                <Select
                  name="budgetCurrency"
                  value={formData.budgetCurrency}
                  onValueChange={handleSelectChange("budgetCurrency")}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="budgetCurrency">
                    <SelectValue placeholder={tr("Select currency")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GBP">{tr("British Pound (£)")}</SelectItem>
                    <SelectItem value="EUR">{tr("Euro (€)")}</SelectItem>
                    <SelectItem value="AED">{tr("UAE Dirham (د.إ)")}</SelectItem>
                    <SelectItem value="INR">{tr("Indian Rupee (₹)")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <Badge variant="outline" className="text-xs">
                Min:{" "}
                <Price
                  amount={formData.budgetMin}
                  sourceCurrency={formData.budgetCurrency || "USD"}
                  showConversion={true}
                  showOriginal={false}
                />
              </Badge>
              <Badge variant="outline" className="text-xs">
                Max:{" "}
                <Price
                  amount={formData.budgetMax}
                  sourceCurrency={formData.budgetCurrency || "USD"}
                  showConversion={true}
                  showOriginal={false}
                />
              </Badge>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="space-y-4 mb-8">
          <h3 className="text-lg font-semibold"><TranslatedText text="Additional Information" /></h3>

          <div>
            <Label htmlFor="message">{t('message')}</Label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder={tr("Tell us more about your travel plans, preferences, or any special requirements...")}
              className="min-h-[120px]"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('submitting')}
            </>
          ) : (
            t('submit_enquiry')
          )}
        </Button>
      </div>
    </form>
  );
}
