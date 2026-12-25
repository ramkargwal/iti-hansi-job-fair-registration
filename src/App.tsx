import { useRef, useState } from 'react';
import { ConfirmationSlip } from './components/ConfirmationSlip';
import { DuplicateConfirmModal } from './components/DuplicateConfirmModal';
import { RegistrationForm } from './components/RegistrationForm';
import {
  AppsScriptApiResponse,
  DEFAULT_SCRIPT_URL,
  DUPLICATE_MOBILE_PROMPT_HI,
  FormErrors,
  FormFieldKey,
  LiveValidatedFieldKey,
  QualificationKey,
  RegistrationFormData,
  SubmissionResult,
  UPDATE_MOBILE_ERROR_HI,
  buildSubmissionPayload,
  createEmptyFormData,
  getLiveFieldFeedback,
  isValidScriptUrl,
  mapApiResponseToSubmissionResult,
  toTitleCase,
  validateFormData,
} from './utils/registrationLogic';

const LIVE_FIELDS: LiveValidatedFieldKey[] = ['dob', 'aadhaar', 'mobile', 'email'];

const SCRIPT_URL = String(import.meta.env.VITE_SCRIPT_URL || DEFAULT_SCRIPT_URL).trim();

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
      await wait(2500);
    }

    try {
      const res = await fetch(url, { method: 'POST', body: params });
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
  const [duplicatePrompt, setDuplicatePrompt] = useState<{ open: boolean; message: string }>({
    open: false,
    message: DUPLICATE_MOBILE_PROMPT_HI,
  });
  const pendingFocusFieldRef = useRef<((field: FormFieldKey) => void) | null>(null);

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

  const submitPayload = async (
    payload: Record<string, string>,
    options: { fromConfirmModal?: boolean } = {},
  ) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(payload)) {
      params.append(key, value);
    }

    setErrors({});
    setBannerError('');
    setSubmitting(true);
    setSubmitLabel(options.fromConfirmModal ? 'Updating...' : 'Submitting...');

    try {
      const apiResponse = await sendToAppsScriptWithRetry(SCRIPT_URL, params, setSubmitLabel);
      const result = mapApiResponseToSubmissionResult(apiResponse || {}, payload);

      if (result.status === 'duplicate') {
        setDuplicatePrompt({
          open: true,
          message: result.message || DUPLICATE_MOBILE_PROMPT_HI,
        });
        return;
      }

      if (result.status === 'error') {
        setDuplicatePrompt((prev) => (prev.open ? { ...prev, open: false } : prev));
        setBannerError(result.message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setDuplicatePrompt((prev) => (prev.open ? { ...prev, open: false } : prev));
      setSlipResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setDuplicatePrompt((prev) => (prev.open ? { ...prev, open: false } : prev));
      setBannerError('Unable to reach the server. Please check your connection and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
      setSubmitLabel('Submitting...');
    }
  };

  const handleSubmit = async (focusField: (field: FormFieldKey) => void) => {
    pendingFocusFieldRef.current = focusField;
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

    const payload = buildSubmissionPayload(formData, { confirmUpdate: false });
    await submitPayload(payload);
  };

  const handleDuplicateConfirm = async () => {
    const payload = buildSubmissionPayload(formData, { confirmUpdate: true });
    await submitPayload(payload, { fromConfirmModal: true });
  };

  const handleDuplicateCancel = () => {
    setDuplicatePrompt((prev) => ({ ...prev, open: false }));
    setBannerError('');
    setTouched((prev) => ({ ...prev, mobile: true }));
    setErrors((prev) => ({ ...prev, mobile: UPDATE_MOBILE_ERROR_HI }));
    if (pendingFocusFieldRef.current) {
      pendingFocusFieldRef.current('mobile');
    } else {
      const mobileEl = document.getElementById('mobile');
      if (mobileEl) {
        mobileEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => mobileEl.focus(), 160);
      }
    }
  };

  const handleNewForm = () => {
    setFormData(createEmptyFormData());
    setErrors({});
    setTouched({});
    setBannerError('');
    setSubmitting(false);
    setSubmitLabel('Submitting...');
    setDuplicatePrompt({ open: false, message: DUPLICATE_MOBILE_PROMPT_HI });
    setSlipResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f3f6fb] px-3 py-4 pb-10 sm:px-4 sm:py-7">
      <main className="mx-auto w-full max-w-[780px]">
        <header className="print-header-card mb-5 rounded-xl bg-gradient-to-br from-[#0b4f8a] to-[#0d5da3] px-4 py-6 text-center text-white shadow-md sm:px-6 sm:py-7">
          <p className="m-0 text-2xl font-bold leading-snug sm:text-[28px]">Government ITI Hansi</p>
          <p className="mt-1.5 mb-1 text-xl font-semibold leading-snug sm:text-[22px]">Mega Job Fair</p>
          <p className="m-0 text-base font-medium opacity-95">28 December 2026</p>
        </header>

        {slipResult ? (
          <ConfirmationSlip result={slipResult} onNewForm={handleNewForm} />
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
      <DuplicateConfirmModal
        open={duplicatePrompt.open}
        message={duplicatePrompt.message}
        submitting={submitting}
        onConfirm={handleDuplicateConfirm}
        onCancel={handleDuplicateCancel}
      />
    </div>
  );
}
