import Link from 'next/link';
import { Compass, Home, PhoneCall, MapPin, Car, Hotel, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const quickDestinations = [
    { label: 'Holiday Packages', href: '/destinations', icon: Sparkles },
    { label: 'PedneCar Fleet (Goa)', href: '/pednecar', icon: Car },
    { label: 'Hotels & Resorts', href: '/hospitality', icon: Hotel },
    { label: 'Contact Directory', href: '/contact-directory', icon: MapPin },
  ];

  return (
    <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-20">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-12 text-center space-y-8">
        <div className="mx-auto w-20 h-20 rounded-full bg-[#004e7c]/10 flex items-center justify-center text-[#004e7c]">
          <Compass className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-700">
            Error 404 • Route Not Found
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-slate-900 tracking-tight">
            We couldn&apos;t chart that route
          </h1>
          <p className="text-slate-600 text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
            The page you requested may have been relocated or does not exist. Explore our hospitality divisions below or return to the homepage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {quickDestinations.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-4 hover:border-[#0066a1] hover:bg-sky-50/40 transition-colors"
            >
              <div className="h-10 w-10 rounded-xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <span className="font-semibold text-sm text-slate-800">
                {item.label}
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6 h-11">
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Link href="/contact">
            <Button
              variant="outline"
              className="border-slate-300 text-slate-800 hover:bg-slate-100 font-semibold rounded-xl px-6 h-11"
            >
              <PhoneCall className="h-4 w-4 mr-2" />
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
