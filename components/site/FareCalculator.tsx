'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Calculator, Car, PhoneCall, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Price } from '@/components/ui/price';
import { useTranslate } from '@/hooks/use-translated-string';
import TranslatedText from '@/components/TranslatedText';

const VEHICLES = [
  { id: 'sedan', label: 'A/C Compact Sedan (4 Guests)', baseAirport: 1200, perKm: 18, perHour: 350 },
  { id: 'rumion', label: 'Toyota Rumion 7-Seater MUV (6–7 Guests)', baseAirport: 1800, perKm: 24, perHour: 480 },
  { id: 'innova', label: 'Executive Innova Crysta / SUV (6–7 Guests)', baseAirport: 2200, perKm: 28, perHour: 580 },
  { id: 'tempo', label: '17-Seater Luxury Tempo Traveler (Group)', baseAirport: 4200, perKm: 42, perHour: 950 },
] as const;

type TripMode = 'airport' | 'one-way' | 'round-trip' | 'outstation' | 'hourly';

export default function FareCalculator() {
  const tr = useTranslate();
  const [tripMode, setTripMode] = useState<TripMode>('airport');
  const [vehicleId, setVehicleId] = useState<string>('rumion');
  const [distanceKm, setDistanceKm] = useState<number>(45);
  const [hours, setHours] = useState<number>(8);
  const [days, setDays] = useState<number>(2);

  const selectedVehicle = useMemo(
    () => VEHICLES.find((v) => v.id === vehicleId) || VEHICLES[1],
    [vehicleId],
  );

  const estimate = useMemo(() => {
    const safeKm = Math.max(10, Math.min(2500, distanceKm || 10));
    const safeHours = Math.max(2, Math.min(24, hours || 4));
    const safeDays = Math.max(1, Math.min(30, days || 1));

    let low = 0;
    if (tripMode === 'airport') {
      low = selectedVehicle.baseAirport + Math.max(0, safeKm - 25) * selectedVehicle.perKm;
    } else if (tripMode === 'one-way') {
      low = Math.max(selectedVehicle.baseAirport, safeKm * selectedVehicle.perKm * 1.15);
    } else if (tripMode === 'round-trip') {
      low = Math.max(selectedVehicle.baseAirport * 1.4, safeKm * 2 * selectedVehicle.perKm);
    } else if (tripMode === 'outstation') {
      const billedKm = Math.max(safeKm, safeDays * 250);
      low = billedKm * selectedVehicle.perKm + safeDays * 500;
    } else {
      low = safeHours * selectedVehicle.perHour;
    }

    const roundedLow = Math.round(low / 50) * 50;
    const roundedHigh = Math.round((roundedLow * 1.18) / 50) * 50;
    return { low: roundedLow, high: roundedHigh };
  }, [tripMode, selectedVehicle, distanceKm, hours, days]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6">
      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
        <TranslatedText text="Estimated PedneCar planning ranges—actual fares vary by pickup zone (North vs South Goa, MOPA vs Dabolim), night hours, permits, tolls, and season. Confirm exact rates with Goa dispatch (+91 86258 07465)." />
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. <TranslatedText text="Trip Category" />
            </p>
            <div role="group" aria-label="Trip Category" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'airport', label: 'Airport Transfer' },
                { id: 'one-way', label: 'One-Way Taxi' },
                { id: 'round-trip', label: 'Round-Trip' },
                { id: 'outstation', label: 'Outstation' },
                { id: 'hourly', label: 'Hourly Rental' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTripMode(opt.id as TripMode)}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    tripMode === opt.id
                      ? 'bg-[#004e7c] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <TranslatedText text={opt.label} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="fare-vehicle" className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. <TranslatedText text="Select Vehicle Tier" />
            </label>
            <select
              id="fare-vehicle"
              name="vehicleId"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full h-12 rounded-xl border border-slate-200 px-3 text-sm font-medium bg-white"
            >
              {VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {tr(v.label)}
                </option>
              ))}
            </select>
          </div>

          {tripMode === 'hourly' ? (
            <div className="space-y-2">
              <label htmlFor="fare-hours" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. <TranslatedText text="Rental Duration (Hours)" />
              </label>
              <Input
                id="fare-hours"
                name="hours"
                type="number"
                min={2}
                max={24}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value) || 4)}
                className="h-12 rounded-xl border-slate-200"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="fare-km" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  3. <TranslatedText text="Estimated Distance (km)" />
                </label>
                <Input
                  id="fare-km"
                  name="distanceKm"
                  type="number"
                  min={10}
                  max={2500}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Number(e.target.value) || 10)}
                  className="h-12 rounded-xl border-slate-200"
                />
              </div>
              {tripMode === 'outstation' && (
                <div className="space-y-2">
                  <label htmlFor="fare-days" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    <TranslatedText text="Trip Duration (Days)" />
                  </label>
                  <Input
                    id="fare-days"
                    name="days"
                    type="number"
                    min={1}
                    max={30}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value) || 1)}
                    className="h-12 rounded-xl border-slate-200"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Indicative Estimate Summary */}
        <div className="lg:col-span-5 bg-[#004e7c] text-white rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-widest">
            <Calculator className="h-4 w-4" />
            <TranslatedText text="Indicative Estimate Range" />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-200 uppercase font-semibold">
              <TranslatedText text={selectedVehicle.label} />
            </p>
            <div className="text-2xl sm:text-3xl font-black text-white flex flex-wrap items-baseline gap-2" dir="ltr">
              <Price amount={estimate.low} sourceCurrency="INR" showConversion={true} />
              <span className="text-amber-300 text-lg">–</span>
              <Price amount={estimate.high} sourceCurrency="INR" showConversion={true} />
            </div>
            <p className="text-xs text-slate-200/90 pt-1">
              <TranslatedText text="Excludes applicable state entry taxes, parking & expressway tolls unless specified in quote." />
            </p>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-white/15">
            <Link
              href={`/enquiry/vehicle-rental?vehicle=${encodeURIComponent(selectedVehicle.label)}`}
              className="block"
            >
              <Button className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold h-12 rounded-xl">
                <Car className="h-4 w-4 mr-2" />
                <TranslatedText text="Request Confirmed Quote" />
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
            <a href="tel:+918625807465" dir="ltr" className="block">
              <Button
                variant="secondary"
                className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold h-11 rounded-xl"
              >
                <PhoneCall className="h-4 w-4 mr-2" />
                <TranslatedText text="Call Goa Desk" />: <span dir="ltr">+91 86258 07465</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
