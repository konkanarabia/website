import { AlertCircle } from 'lucide-react';

interface PlaceholderNoticeProps {
  title?: string;
  message: string;
  tag?: string;
  variant?: 'info' | 'legal';
}

export default function PlaceholderNotice({
  title = 'Editable Company Content Notice',
  message,
  tag = 'EDITABLE PLACEHOLDER — COMPANY INPUT REQUIRED',
  variant = 'info',
}: PlaceholderNoticeProps) {
  const isLegal = variant === 'legal';

  return (
    <div
      role="note"
      className={`rounded-2xl border p-5 sm:p-6 ${
        isLegal
          ? 'bg-amber-50/90 border-amber-300 text-amber-950'
          : 'bg-sky-50/80 border-sky-200 text-slate-800'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <AlertCircle
          className={`h-5 w-5 shrink-0 mt-0.5 ${
            isLegal ? 'text-amber-700' : 'text-[#0066a1]'
          }`}
          aria-hidden="true"
        />
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                isLegal
                  ? 'bg-amber-200/80 text-amber-900'
                  : 'bg-[#004e7c]/10 text-[#004e7c]'
              }`}
            >
              {tag}
            </span>
            <h3 className="text-sm sm:text-base font-bold">{title}</h3>
          </div>
          <p className="text-sm leading-relaxed opacity-90">{message}</p>
        </div>
      </div>
    </div>
  );
}
