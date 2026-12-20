"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck, Clock, Shield, Sparkles, MapPin, Phone, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { FALLBACK_IMAGE, imageOrFallback } from "@/lib/images";
import { useI18n } from "@/lib/i18n-provider";
import TranslatedText from "@/components/TranslatedText";

const getIcon = (iconName: string, className: string) => {
	switch (iconName) {
		case "ShieldCheck": return <ShieldCheck className={className} />;
		case "Clock": return <Clock className={className} />;
		case "Shield": return <Shield className={className} />;
		case "Sparkles":
		default:
			return <Sparkles className={className} />;
	}
};

interface DetailClientProps {
  item: any;
  allItems: any[];
  category: 'vehicles' | 'visas' | 'events' | 'hospitality' | 'restaurants';
  categoryTitle: string;
}

const SINGULAR_CATEGORY_LABELS: Record<DetailClientProps['category'], string> = {
	vehicles: 'Vehicle',
	visas: 'Visa',
	events: 'Event',
	hospitality: 'Stay',
	restaurants: 'Restaurant',
};

export default function DetailClient({ item, allItems, category, categoryTitle }: DetailClientProps) {
	const router = useRouter();
	const { t } = useI18n();
	const singularLabel = SINGULAR_CATEGORY_LABELS[category];
	const [thumbPick, setThumbPick] = useState<{
		sid: number;
		url: string;
	} | null>(null);
	const [imageError, setImageError] = useState(false);

	const handleImageError = () => {
		setImageError(true);
	};

	const galleryImages = Array.from(
		new Set(
			[item?.image, ...(Array.isArray(item?.images) ? item.images : [])].filter(
				(src): src is string => typeof src === "string" && src.trim().length > 0,
			),
		),
	);

	const activeImage =
		item &&
		thumbPick &&
		thumbPick.sid === item.id &&
		thumbPick.url
			? thumbPick.url
			: galleryImages[0] || item?.image || "";

	const activeIndex = Math.max(0, galleryImages.indexOf(activeImage));

	const cyclePhoto = (delta: number) => {
		if (galleryImages.length <= 1) return;
		const nextIdx = (activeIndex + delta + galleryImages.length) % galleryImages.length;
		setThumbPick({ sid: item.id, url: galleryImages[nextIdx] });
		setImageError(false);
	};

	const enquiryHref =
		item?.enquiryLink && item.enquiryLink !== "/enquiry/hospitality"
			? item.enquiryLink
			: category === "vehicles"
				? "/enquiry/vehicle-rental"
				: category === "visas"
					? "/enquiry/visa-services"
					: category === "events"
						? "/enquiry/event-management"
						: category === "hospitality"
							? `/enquiry/hospitality?service=hospitality&property=${encodeURIComponent(item?.name || "")}`
							: "/enquiry/hospitality";

	useEffect(() => {
		window.scrollTo(0, 0);
		setImageError(false);
	}, [item.id]);

	const handlePrev = () => {
        const currentIndex = allItems.findIndex((s) => s.id === item.id);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : allItems.length - 1;
		router.push(`/${category}/${allItems[prevIndex].id}`);
	};

	const handleNext = () => {
        const currentIndex = allItems.findIndex((s) => s.id === item.id);
        const nextIndex = currentIndex < allItems.length - 1 ? currentIndex + 1 : 0;
		router.push(`/${category}/${allItems[nextIndex].id}`);
	};

	return (
		<div className="container mx-auto px-4 py-12">
			<div className="text-sm breadcrumbs mb-6">
				<ul className="flex items-center gap-2 text-slate-500">
					<li><Link href="/" className="hover:text-primary transition-colors">{t("home")}</Link></li>
					<li className="flex items-center gap-2">
						<span className="text-slate-300">/</span>
						<Link href={`/${category}`} className="hover:text-primary transition-colors uppercase font-bold text-[10px] tracking-widest"><TranslatedText text={categoryTitle} /></Link>
					</li>
					<li className="flex items-center gap-2">
						<span className="text-slate-300">/</span>
						<span className="font-medium text-slate-900">{item.name}</span>
					</li>
				</ul>
			</div>

			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
				<div>
					{item.badge && (
						<span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/70 text-xs font-bold uppercase tracking-wider mb-3">
							<Sparkles className="w-3.5 h-3.5 text-amber-600" />
							{item.badge}
						</span>
					)}
					<h1 className="text-4xl font-bold text-slate-900">{item.name}</h1>
					{(item.location || item.checkInTime || item.checkOutTime) && (
						<div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-600">
							{item.location && (
								<span className="inline-flex items-center gap-1.5 font-medium">
									<MapPin className="w-4 h-4 text-amber-600" />
									{item.location}
								</span>
							)}
							{(item.checkInTime || item.checkOutTime) && (
								<span className="inline-flex items-center gap-1.5 font-medium">
									<Clock className="w-4 h-4 text-amber-600" />
									{item.checkInTime ? `Check-in: ${item.checkInTime}` : ""}
									{item.checkInTime && item.checkOutTime ? " • " : ""}
									{item.checkOutTime ? `Check-out: ${item.checkOutTime}` : ""}
								</span>
							)}
						</div>
					)}
				</div>
				<Badge variant="outline" className="text-base md:text-lg py-1.5 px-4 whitespace-normal text-left max-w-xl">{item.description}</Badge>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
				<div className="space-y-4">
					<div className="relative aspect-video lg:aspect-[4/3] overflow-hidden rounded-2xl shadow-xl border border-slate-200 group">
						<Image
							src={imageError ? FALLBACK_IMAGE : imageOrFallback(activeImage)}
							alt={item.name}
							fill
							className="object-cover transition-all duration-700 group-hover:scale-105"
							priority
							onError={handleImageError}
						/>
						{galleryImages.length > 1 && (
							<>
								<button
									type="button"
									onClick={() => cyclePhoto(-1)}
									aria-label="Previous photo"
									className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center backdrop-blur-sm transition-all"
								>
									<ChevronLeft className="w-5 h-5" />
								</button>
								<button
									type="button"
									onClick={() => cyclePhoto(1)}
									aria-label="Next photo"
									className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center backdrop-blur-sm transition-all"
								>
									<ChevronRight className="w-5 h-5" />
								</button>
								<div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-900/70 text-white text-xs font-semibold backdrop-blur-sm">
									{activeIndex + 1} / {galleryImages.length}
								</div>
							</>
						)}
					</div>
					
					{galleryImages.length > 1 && (
						<div className="flex gap-3 overflow-x-auto pb-4 pt-1">
							{galleryImages.map((img: string, idx: number) => (
								<button
									key={img}
									type="button"
									onClick={() => {
										setThumbPick({ sid: item.id, url: img });
										setImageError(false);
									}}
									className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
										activeImage === img ? "border-primary scale-95 ring-2 ring-amber-500/40" : "border-transparent opacity-70 hover:opacity-100"
									}`}
								>
									<Image src={imageOrFallback(img)} alt={`${item.name} ${idx + 1}`} fill className="object-cover" />
								</button>
							))}
						</div>
					)}
				</div>

				<div>
					<Tabs defaultValue="details" className="w-full">
						<TabsList className="mb-6 grid grid-cols-2">
							<TabsTrigger value="details">{t("details")}</TabsTrigger>
							<TabsTrigger value="pricing"><TranslatedText text="Pricing" /></TabsTrigger>
						</TabsList>

						<TabsContent value="details" className="space-y-6 pt-2">
							<div className="prose max-w-none text-slate-600 leading-relaxed">
								<TranslatedText isHtml text={item.details || ""} />
							</div>

							{item.features && item.features.length > 0 && (
								<div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
									<h3 className="text-lg font-bold mb-4 flex items-center">
										<Sparkles className="w-5 h-5 mr-2 text-primary" />
										<TranslatedText text="Key Features" />
									</h3>
									<ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
										{item.features.map((feature: string, i: number) => (
											<li key={i} className="flex items-start text-sm text-slate-600">
												<CheckCircle2 className="w-4 h-4 text-primary mr-2 mt-0.5 flex-shrink-0" />
												<span>{feature}</span>
											</li>
										))}
									</ul>
								</div>
							)}
						</TabsContent>

						<TabsContent value="pricing" className="space-y-4">
							<div className="space-y-2">
								{item.pricing && item.pricing.map((p: any, i: number) => (
									<div key={i} className="flex justify-between items-center border-b py-3">
										<span className="font-medium">{p.type}</span>
										<span className="text-lg font-bold text-slate-900">{p.price}</span>
									</div>
								))}
							</div>
							{item.availabilityNotes && (
								<div className="p-4 rounded-xl bg-amber-50 border border-amber-200/80 text-sm text-amber-950 leading-relaxed">
									{item.availabilityNotes}
								</div>
							)}
						</TabsContent>
					</Tabs>

					<div className="mt-8">
						<Link href={enquiryHref} className="block w-full">
							<Button size="lg" className="w-full py-7 font-bold rounded-xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]">
								{t("enquire_now")} — <TranslatedText text={singularLabel} />
							</Button>
						</Link>
					</div>
				</div>
			</div>

			{item.whyChooseUs && item.whyChooseUs.length > 0 && (
				<div className="mb-12">
					<h2 className="text-2xl font-bold text-slate-900 mb-6"><TranslatedText text={`Why Choose ${item.name}`} /></h2>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
						{item.whyChooseUs.map((reason: any, idx: number) => (
							<div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
								<div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
									{getIcon(reason.iconType, "w-5 h-5")}
								</div>
								<h3 className="font-bold text-slate-900">{reason.title}</h3>
								<p className="text-sm text-slate-600 leading-relaxed">{reason.description}</p>
							</div>
						))}
					</div>
				</div>
			)}

			{(item.mapEmbedUrl || item.mapUrl || item.address) && (
				<div className="mb-12 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
					<div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
						<div className="flex items-start gap-3">
							<div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
								<MapPin className="w-5 h-5" />
							</div>
							<div>
								<h2 className="text-xl font-bold text-slate-900"><TranslatedText text="Location & Directions" /></h2>
								{item.address && <p className="text-slate-600 text-sm mt-0.5">{item.address}</p>}
								{item.phone && (
									<p className="text-slate-500 text-xs mt-1 flex items-center gap-1.5">
										<Phone className="w-3.5 h-3.5 text-amber-600" />
										Property Contact: {item.phone}
									</p>
								)}
							</div>
						</div>
						{item.mapUrl && (
							<a
								href={item.mapUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-amber-600 transition-colors shrink-0 w-fit"
							>
								<ExternalLink className="w-4 h-4" />
								<TranslatedText text={category === 'restaurants' ? 'View on Google' : 'Open in Google Maps'} />
							</a>
						)}
					</div>
					{item.mapEmbedUrl && (
						<div className="w-full h-[360px]">
							<iframe
								title={`${item.name} Location Map`}
								src={item.mapEmbedUrl}
								width="100%"
								height="100%"
								style={{ border: 0 }}
								allowFullScreen
								loading="lazy"
								referrerPolicy="no-referrer-when-downgrade"
							/>
						</div>
					)}
				</div>
			)}

			<div className="flex justify-between items-center mt-16 gap-4 border-t pt-8">
				<Button variant="outline" onClick={handlePrev} className="flex-1 sm:flex-none">{t("common_previous")} {t("common_view_details")}</Button>
				<Button variant="outline" onClick={handleNext} className="flex-1 sm:flex-none">{t("common_next")} {t("common_view_details")}</Button>
			</div>
		</div>
	);
}
