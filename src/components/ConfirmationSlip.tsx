import { SubmissionResult } from '../utils/registrationLogic';

interface ConfirmationSlipProps {
  result: SubmissionResult;
  onNewForm: () => void;
}

export function ConfirmationSlip({ result, onNewForm }: ConfirmationSlipProps) {
  const bannerClasses =
    result.status === 'success'
      ? 'bg-[#ecfdf5] border-[#15803d] text-[#14532d]'
      : result.status === 'updated'
        ? 'bg-[#eff6ff] border-[#1d4ed8] text-[#1e3a8a]'
        : 'bg-[#fffbeb] border-[#b45309] text-[#78350f]';

  const bannerText =
    result.status === 'success'
      ? 'Registration Successful!'
      : result.status === 'updated'
        ? 'Your details have been updated — your existing Registration ID remains the same.'
        : 'Updates are closed — your existing Registration ID is shown below.';

  return (
    <section
      className="print-only-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      aria-live="polite"
      data-testid="confirmation-slip"
    >
      <div className={`mb-5 rounded-lg border-[1.5px] px-4 py-3.5 text-center ${bannerClasses}`}>
        <div className="text-[17px] font-bold">{bannerText}</div>
        {result.status === 'success' && (
          <p className="mt-1.5 mb-0 text-[14.5px] font-medium leading-relaxed text-[#14532d]/90">
            कृपया आप रजिस्ट्रेशन आईडी को नोट कर लें और इस पेज का स्क्रीनशॉट ले लें।
          </p>
        )}
      </div>

      <div className="mb-5 rounded-xl border-[1.5px] border-[#0b4f8a]/30 bg-slate-50 px-4 py-6 text-center">
        <div className="mb-1.5 text-sm font-semibold text-[#4b6075]">Registration ID</div>
        <div
          className="break-words text-4xl font-extrabold tracking-wider text-[#0b4f8a]"
          data-testid="slip-reg-id"
        >
          {result.registrationId}
        </div>
      </div>

      <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[48px] w-full cursor-pointer rounded-lg bg-[#0b4f8a] px-4 py-3 text-base font-bold text-white transition hover:bg-[#083b68]"
        >
          Print / Save
        </button>
        <button
          type="button"
          onClick={onNewForm}
          className="min-h-[48px] w-full cursor-pointer rounded-lg border-[1.5px] border-[#0b4f8a] bg-white px-4 py-3 text-base font-bold text-[#0b4f8a] transition hover:bg-[#eef5fc]"
        >
          Fill New Form
        </button>
      </div>
    </section>
  );
}
