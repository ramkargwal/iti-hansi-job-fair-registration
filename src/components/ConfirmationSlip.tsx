import { useState } from 'react';
import { Download } from 'lucide-react';
import { EVENT_CONFIG } from '../eventConfig';
import { SubmissionResult } from '../utils/registrationLogic';
import { downloadRegistrationSlipPng } from '../utils/slipImage';

interface ConfirmationSlipProps {
  result: SubmissionResult;
  onNewForm: () => void;
}

export function ConfirmationSlip({ result, onNewForm }: ConfirmationSlipProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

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

  const handleDownloadSlip = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadRegistrationSlipPng({
        instituteName: EVENT_CONFIG.instituteName,
        eventName: EVENT_CONFIG.eventName,
        eventDate: EVENT_CONFIG.eventDate,
        registrationId: result.registrationId || '',
        status: result.status,
        details: result.summary,
      });
      setDownloadNotice({
        tone: 'success',
        message: 'स्लिप डाउनलोड हो गई है — कृपया अपने फ़ोन के Downloads या Gallery में चेक करें।',
      });
    } catch {
      setDownloadNotice({
        tone: 'error',
        message: 'स्लिप डाउनलोड नहीं हो सकी — कृपया इस पेज का स्क्रीनशॉट ले लें।',
      });
    } finally {
      setDownloading(false);
    }
  };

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
            आगे की प्रक्रिया के लिए कृपया नीचे से अपनी रजिस्ट्रेशन स्लिप डाउनलोड कर लें।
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
          onClick={handleDownloadSlip}
          disabled={downloading}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0b4f8a] px-4 py-3 text-base font-bold text-white transition hover:bg-[#083b68] disabled:cursor-not-allowed disabled:opacity-75"
        >
          <Download className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span>{downloading ? 'कृपया प्रतीक्षा करें...' : 'Download Slip'}</span>
        </button>
        <button
          type="button"
          onClick={onNewForm}
          className="min-h-[48px] w-full cursor-pointer rounded-lg border-[1.5px] border-[#0b4f8a] bg-white px-4 py-3 text-base font-bold text-[#0b4f8a] transition hover:bg-[#eef5fc]"
        >
          Fill New Form
        </button>
      </div>

      {downloadNotice && (
        <p
          role="status"
          aria-live="polite"
          data-testid="download-notice"
          className={`no-print mt-3 mb-0 rounded-lg border px-3.5 py-2.5 text-center text-[14px] font-medium leading-relaxed ${
            downloadNotice.tone === 'success'
              ? 'border-[#15803d]/35 bg-[#ecfdf5] text-[#14532d]'
              : 'border-[#b45309]/40 bg-[#fffbeb] text-[#78350f]'
          }`}
        >
          {downloadNotice.message}
        </p>
      )}

      <p
        data-testid="single-registration-note"
        className="no-print mt-3.5 mb-0 text-center text-[14px] font-semibold leading-relaxed text-[#4b6075]"
      >
        कृपया एक ही बार रजिस्ट्रेशन करें।
      </p>
    </section>
  );
}
