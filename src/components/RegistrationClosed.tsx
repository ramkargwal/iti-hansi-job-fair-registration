import { CalendarOff } from 'lucide-react';
import { EVENT_CONFIG } from '../eventConfig';

interface RegistrationClosedProps {
  message: string;
}

export function RegistrationClosed({ message }: RegistrationClosedProps) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12"
      aria-live="polite"
      data-testid="registration-closed"
    >
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef4fa] text-[#0b4f8a]">
        <CalendarOff className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="font-display m-0 text-[22px] font-bold tracking-[-0.015em] text-[#102438] sm:text-[26px]">
        Registration Closed
      </h2>

      <p className="mx-auto mt-3 mb-0 max-w-[460px] text-[15.5px] leading-relaxed text-[#4b6075]">
        {message}
      </p>

      <div className="mx-auto mt-7 max-w-[320px] border-t border-slate-200 pt-4 text-[13.5px] font-medium text-[#64748b]">
        {EVENT_CONFIG.instituteName} &middot; {EVENT_CONFIG.eventDate}
      </div>
    </section>
  );
}
