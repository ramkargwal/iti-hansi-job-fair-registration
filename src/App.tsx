import { useEffect, useState } from 'react';
import { ConfirmationSlip } from './components/ConfirmationSlip';
import { RegistrationClosed } from './components/RegistrationClosed';
import { RegistrationForm } from './components/RegistrationForm';
import { EVENT_CONFIG, formatEventDocumentTitle, isLongEventTitle } from './eventConfig';
import {
  AppsScriptApiResponse,
  FormErrors,
  FormFieldKey,
  LiveValidatedFieldKey,
  QualificationKey,
  RegistrationFormData,
  SubmissionResult,
  buildSubmissionPayload,
  createEmptyFormData,
  getLiveFieldFeedback,
  isValidScriptUrl,
  mapApiResponseToSubmissionResult,
  toTitleCase,
  validateFormData,
} from './utils/registrationLogic';

const LIVE_FIELDS: LiveValidatedFieldKey[] = ['dob', 'aadhaar', 'mobile', 'email'];

const SCRIPT_URL = String(import.meta.env.VITE_SCRIPT_URL || EVENT_CONFIG.scriptUrl).trim();

function isLiveField(field: FormFieldKey): field is LiveValidatedFieldKey {
  return LIVE_FIELDS.includes(field as LiveValidatedFieldKey);
}

const FIELD_ORDER: FormFieldKey[] = [
  'candidateName',
  'fatherName',
  'dob',
  'category',
  'gender',
  'aadhaar',
  'mobile',
  'email',
  'state',
  'district',
  'address',
  'qualification',
  'streamTrade',
  'otherDetails',
  'institutionName',
  'otherInstitutionName',
  'passoutYear',
  'experienceStatus',
  'experienceYears',
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function sendToAppsScriptWithRetry(
  url: string,
  params: URLSearchParams,
  onStatusLabel: (label: string) => void,
): Promise<AppsScriptApiResponse> {
  for (let attempt = 0; attempt <= 2; attempt++) {
    if (attempt === 0) {
      onStatusLabel('Submitting...');
    } else {
      onStatusLabel(`Server is busy, retrying... (${attempt}/2)`);
      await wait(2000);
    }

    try {
      const res = await fetch(url, { method: 'POST', body: params });
      if (!res.ok) {
        if (attempt < 2) continue;
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const data = (await res.json()) as AppsScriptApiResponse;
      if (data && data.busy === true && attempt < 2) {
        continue;
      }
      return data;
    } catch (err) {
      if (attempt < 2) {
        continue;
      }
      throw err;
    }
  }
  throw new Error('Unable to reach server');
}

export default function App() {
  const [formData, setFormData] = useState<RegistrationFormData>(createEmptyFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FormFieldKey, boolean>>>({});
  const [bannerError, setBannerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitLabel, setSubmitLabel] = useState('Submitting...');
  const [slipResult, setSlipResult] = useState<SubmissionResult | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(EVENT_CONFIG.registrationOpen);
  const [closedMessage, setClosedMessage] = useState<string>(EVENT_CONFIG.registrationClosedMessage);
  const longTitle = isLongEventTitle(EVENT_CONFIG.eventName);

  useEffect(() => {
    const title = formatEventDocumentTitle(EVENT_CONFIG);
    document.title = title;
    const desc = `${title} (${EVENT_CONFIG.eventDate}) online registration form.`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', `${EVENT_CONFIG.eventDate} ${EVENT_CONFIG.eventName} online registration.`);
  }, []);

  useEffect(() => {
    if (!EVENT_CONFIG.registrationOpen || !isValidScriptUrl(SCRIPT_URL)) return;
    const controller = new AbortController();
    fetch(`${SCRIPT_URL}?action=status`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { registrationOpen?: boolean; message?: string } | null) => {
        if (data && data.registrationOpen === false) {
          setIsOpen(false);
          if (data.message) setClosedMessage(data.message);
        }
      })
      .catch(() => {
        // Older Apps Script deployments return plain text or offline users stay unaffected.
      });
    return () => controller.abort();
  }, []);

  const clearErrorKeys = (keys: FormFieldKey[]) => {
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const key of keys) {
        if (next[key]) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const applyLiveError = (field: LiveValidatedFieldKey, value: string, isBlur: boolean) => {
    const feedback = getLiveFieldFeedback(field, value, { isBlur });
    setErrors((prev) => {
      if (feedback?.tone === 'error') {
        if (prev[field] === feedback.message) return prev;
        return { ...prev, [field]: feedback.message };
      }
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field: FormFieldKey, value: string) => {
    const nextValue =
      field === 'candidateName' || field === 'fatherName' ? toTitleCase(value) : value;
    setFormData((prev) => ({ ...prev, [field]: nextValue }));
    if (isLiveField(field)) {
      applyLiveError(field, nextValue, Boolean(touched[field]));
    } else {
      clearErrorKeys([field]);
    }
    setBannerError('');
  };

  const handleFieldBlur = (field: FormFieldKey, value: string) => {
    if (!isLiveField(field)) return;
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
    applyLiveError(field, value, true);
  };

  const handleStateChange = (state: string) => {
    setFormData((prev) => ({
      ...prev,
      state,
      district: state === 'Haryana' ? prev.district : '',
    }));
    clearErrorKeys(state !== 'Haryana' ? ['state', 'district'] : ['state']);
    setBannerError('');
  };

  const handleQualificationChange = (qual: QualificationKey) => {
    setFormData((prev) => ({
      ...prev,
      qualification: qual,
      streamTrade: '',
      otherDetails: '',
      institutionName: '',
      otherInstitutionName: '',
    }));
    clearErrorKeys([
      'qualification',
      'streamTrade',
      'otherDetails',
      'institutionName',
      'otherInstitutionName',
    ]);
    setBannerError('');
  };

  const handleInstitutionChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      institutionName: value,
      otherInstitutionName: value === 'Other' ? prev.otherInstitutionName : '',
    }));
    clearErrorKeys(
      value !== 'Other' ? ['institutionName', 'otherInstitutionName'] : ['institutionName'],
    );
    setBannerError('');
  };

  const handleStreamChange = (stream: string) => {
    setFormData((prev) => ({
      ...prev,
      streamTrade: stream,
      otherDetails: stream === 'Other' ? prev.otherDetails : '',
    }));
    clearErrorKeys(stream !== 'Other' ? ['streamTrade', 'otherDetails'] : ['streamTrade']);
    setBannerError('');
  };

  const handleExperienceStatusChange = (status: string) => {
    setFormData((prev) => ({
      ...prev,
      experienceStatus: status,
      experienceYears: status === 'Experienced' ? prev.experienceYears : '',
    }));
    clearErrorKeys(
      status !== 'Experienced' ? ['experienceStatus', 'experienceYears'] : ['experienceStatus'],
    );
    setBannerError('');
  };

  const handleSubmit = async (focusField: (field: FormFieldKey) => void) => {
    if (!isValidScriptUrl(SCRIPT_URL)) {
      setBannerError(
        'Warning: This form is not connected to the server yet. Please ask the administrator to configure SCRIPT_URL.',
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const validationErrors = validateFormData(formData);
    const firstInvalid = FIELD_ORDER.find((key) => validationErrors[key]);
    if (firstInvalid) {
      setErrors(validationErrors);
      setTouched({
        dob: true,
        aadhaar: true,
        mobile: true,
        email: true,
      });
      focusField(firstInvalid);
      return;
    }

    const payload = buildSubmissionPayload(formData);
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(payload)) {
      params.append(key, value);
    }

    setErrors({});
    setBannerError('');
    setSubmitting(true);
    setSubmitLabel('Submitting...');

    try {
      const apiResponse = await sendToAppsScriptWithRetry(SCRIPT_URL, params, setSubmitLabel);
      const result = mapApiResponseToSubmissionResult(apiResponse || {}, payload);

      if (result.status === 'closed') {
        setIsOpen(false);
        setClosedMessage(result.message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (result.status === 'error') {
        setBannerError(result.message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setSlipResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setBannerError('Unable to reach the server. Please check your connection and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
      setSubmitLabel('Submitting...');
    }
  };

  const handleNewForm = () => {
    setFormData(createEmptyFormData());
    setErrors({});
    setTouched({});
    setBannerError('');
    setSubmitting(false);
    setSubmitLabel('Submitting...');
    setSlipResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f3f6fb] px-3 py-4 pb-10 sm:px-4 sm:py-7">
      <main className="mx-auto w-full max-w-[780px]">
        <header className="print-header-card mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#072c56] via-[#0c467e] to-[#093664] text-center text-white shadow-[0_12px_32px_rgba(7,44,86,0.22)]">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#b88935] via-[#e6c373] to-[#b88935]" aria-hidden="true" />
          <div className="px-5 py-7 sm:px-8 sm:py-9">
            <p className="header-inst font-display m-0 text-[12.5px] font-semibold uppercase tracking-[0.18em] text-[#dce8f5] sm:text-[14.5px]">
              {EVENT_CONFIG.instituteName}
            </p>
            <h1
              className={`header-title font-display mt-2 mb-0 font-extrabold leading-[1.14] tracking-[-0.025em] text-balance text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.18)] sm:mt-2.5 ${
                longTitle ? 'text-[26px] sm:text-[36px]' : 'text-[34px] sm:text-[46px]'
              }`}
            >
              {EVENT_CONFIG.eventName}
            </h1>
            <div className="mt-4 flex items-center justify-center gap-3 sm:mt-5 sm:gap-4">
              <span className="h-px w-8 bg-[#d4a64a]/60 sm:w-12" aria-hidden="true" />
              <p className="header-date font-display m-0 text-[15px] font-semibold tracking-[0.08em] text-[#f6dfa4] tabular-nums sm:text-[17.5px]">
                {EVENT_CONFIG.eventDate}
              </p>
              <span className="h-px w-8 bg-[#d4a64a]/60 sm:w-12" aria-hidden="true" />
            </div>
          </div>
        </header>

        {slipResult ? (
          <ConfirmationSlip result={slipResult} onNewForm={handleNewForm} />
        ) : !isOpen ? (
          <RegistrationClosed message={closedMessage} />
        ) : (
          <RegistrationForm
            formData={formData}
            errors={errors}
            touched={touched}
            submitting={submitting}
            submitLabel={submitLabel}
            bannerError={bannerError}
            onFieldChange={handleFieldChange}
            onFieldBlur={handleFieldBlur}
            onStateChange={handleStateChange}
            onQualificationChange={handleQualificationChange}
            onInstitutionChange={handleInstitutionChange}
            onStreamChange={handleStreamChange}
            onExperienceStatusChange={handleExperienceStatusChange}
            onWebsiteChange={(val) => setFormData((prev) => ({ ...prev, website: val }))}
            onSubmit={handleSubmit}
          />
        )}
      </main>
    </div>
  );
}
