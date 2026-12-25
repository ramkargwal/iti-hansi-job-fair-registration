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

  const qualDisplay = result.summary
    ? result.summary.otherDetails
      ? `${result.summary.qualificationLabel} - ${result.summary.streamLabel} (${result.summary.otherDetails})`
      : result.summary.streamLabel
        ? `${result.summary.qualificationLabel} - ${result.summary.streamLabel}`
        : result.summary.qualificationLabel
    : '';

  return (
    <section
      className="print-only-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      aria-live="polite"
      data-testid="confirmation-slip"
    >
      <div className={`mb-5 rounded-lg border-[1.5px] px-4 py-3.5 text-[17px] font-bold ${bannerClasses}`}>
        {bannerText}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border-[1.5px] border-slate-300 bg-slate-50 p-3.5 text-center">
          <div className="mb-1 text-sm font-semibold text-[#4b6075]">Registration ID</div>
          <div className="break-words text-[26px] font-extrabold tracking-wide text-[#0b4f8a]" data-testid="slip-reg-id">
            {result.registrationId}
          </div>
        </div>
        <div className="rounded-lg border-[1.5px] border-slate-300 bg-slate-50 p-3.5 text-center">
          <div className="mb-1 text-sm font-semibold text-[#4b6075]">Serial Number</div>
          <div className="break-words text-[26px] font-extrabold text-[#0b4f8a]" data-testid="slip-serial-no">
            {result.serialNo}
          </div>
        </div>
      </div>

      {(result.status === 'success' || result.status === 'updated') && result.summary && (
        <table className="mb-5 w-full border-collapse text-[15px]">
          <tbody>
            <tr className="border-b border-slate-200">
              <th className="w-[40%] px-3 py-2.5 text-left font-semibold text-[#4b6075]">Candidate Name</th>
              <td className="break-words px-3 py-2.5 font-semibold text-[#102438]">
                {result.summary.candidateName}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="w-[40%] px-3 py-2.5 text-left font-semibold text-[#4b6075]">Father&apos;s Name</th>
              <td className="break-words px-3 py-2.5 font-semibold text-[#102438]">
                {result.summary.fatherName}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="w-[40%] px-3 py-2.5 text-left font-semibold text-[#4b6075]">Educational Qualification</th>
              <td className="break-words px-3 py-2.5 font-semibold text-[#102438]">{qualDisplay}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="w-[40%] px-3 py-2.5 text-left font-semibold text-[#4b6075]">Experience</th>
              <td className="break-words px-3 py-2.5 font-semibold text-[#102438]">
                {result.summary.experienceLabel}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="w-[40%] px-3 py-2.5 text-left font-semibold text-[#4b6075]">
                {result.status === 'updated' ? 'Updated At' : 'Submitted At'}
              </th>
              <td className="break-words px-3 py-2.5 font-semibold text-[#102438]">
                {result.summary.timestampLabel}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      <p className="mb-5 rounded-lg bg-slate-100 px-3 py-2.5 text-center text-sm text-[#102438]">
        Please take a screenshot or keep a printout of this slip for verification.
      </p>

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
