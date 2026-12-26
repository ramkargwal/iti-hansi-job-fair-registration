import { useRef } from 'react';
import {
  AADHAAR_REQUIRED,
  CATEGORY_OPTIONS,
  EXPERIENCE_STATUS_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  FormErrors,
  FormFieldKey,
  GENDER_OPTIONS,
  HARYANA_DISTRICTS,
  INSTITUTION_LABELS,
  INSTITUTION_PLACEHOLDERS,
  ITI_NAME_OPTIONS,
  OTHER_DETAILS_LABELS,
  PASSOUT_YEARS,
  QUALIFICATION_OPTIONS,
  QUALIFICATION_RADIOS,
  QualificationKey,
  RegistrationFormData,
  STATE_OPTIONS,
  getLiveFieldFeedback,
  getTodayISODate,
  LiveValidatedFieldKey,
} from '../utils/registrationLogic';

interface RegistrationFormProps {
  formData: RegistrationFormData;
  errors: FormErrors;
  touched: Partial<Record<FormFieldKey, boolean>>;
  submitting: boolean;
  submitLabel?: string;
  bannerError: string;
  onFieldChange: (field: FormFieldKey, value: string) => void;
  onFieldBlur: (field: FormFieldKey, value: string) => void;
  onStateChange: (state: string) => void;
  onQualificationChange: (qual: QualificationKey) => void;
  onInstitutionChange: (value: string) => void;
  onStreamChange: (stream: string) => void;
  onExperienceStatusChange: (status: string) => void;
  onWebsiteChange: (val: string) => void;
  onSubmit: (firstErrorFocus: (field: FormFieldKey) => void) => void;
}

const INPUT_CLASS_BASE =
  'jobfair-input w-full rounded-lg border-[1.5px] bg-white px-3 py-2.5 text-base text-[#102438] transition focus:border-[#0b4f8a] focus:outline-none focus:ring-[3px] focus:ring-[#0b4f8a]/20';

export function RegistrationForm({
  formData,
  errors,
  touched,
  submitting,
  submitLabel,
  bannerError,
  onFieldChange,
  onFieldBlur,
  onStateChange,
  onQualificationChange,
  onInstitutionChange,
  onStreamChange,
  onExperienceStatusChange,
  onWebsiteChange,
  onSubmit,
}: RegistrationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const selectedQual = formData.qualification as QualificationKey | '';
  const streamOptions = selectedQual ? QUALIFICATION_OPTIONS[selectedQual] : [];
  const otherLabel = selectedQual ? OTHER_DETAILS_LABELS[selectedQual] : 'Please specify details';
  const institutionLabel = selectedQual ? INSTITUTION_LABELS[selectedQual] : 'Institution Name';
  const institutionPlaceholder = selectedQual
    ? INSTITUTION_PLACEHOLDERS[selectedQual]
    : 'Enter institution name';

  const focusField = (field: FormFieldKey) => {
    const root = formRef.current;
    if (!root) return;
    const selector =
      field === 'gender'
        ? 'input[name="gender"]'
        : field === 'qualification'
          ? 'input[name="qualification"]'
          : field === 'experienceStatus'
            ? 'input[name="experienceStatus"]'
            : `#${field}`;
    const el = root.querySelector<HTMLElement>(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => {
        if (el.isConnected) el.focus();
      }, 160);
    }
  };

  const todayISO = getTodayISODate();

  const getFieldFeedback = (field: LiveValidatedFieldKey) =>
    getLiveFieldFeedback(field, formData[field], { todayISO, isBlur: Boolean(touched[field]) });

  const inputBorderClass = (field: FormFieldKey) =>
    errors[field] ? 'border-[#b91c1c] bg-[#fef2f2]' : 'border-[#cbd5e1]';

  const renderLiveFeedback = (field: LiveValidatedFieldKey) => {
    if (errors[field]) {
      return (
        <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
          {errors[field]}
        </p>
      );
    }
    const fb = getFieldFeedback(field);
    if (fb?.tone === 'error') {
      return (
        <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
          {fb.message}
        </p>
      );
    }
    return null;
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(focusField);
      }}
      className="space-y-4"
    >
      {bannerError && (
        <div
          role="alert"
          className="rounded-lg border-[1.5px] border-[#b91c1c] bg-[#fef2f2] px-4 py-3 text-[15px] font-semibold text-[#b91c1c]"
        >
          {bannerError}
        </div>
      )}

      {/* Section 1: Personal Information */}
      <section
        aria-labelledby="sec-personal"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2
          id="sec-personal"
          className="mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold text-[#0b4f8a]"
        >
          Personal Information
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="candidateName" className="text-[15px] font-semibold text-[#102438]">
              Candidate Name <span className="text-[#b91c1c]">*</span>
            </label>
            <input
              id="candidateName"
              name="candidateName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={formData.candidateName}
              aria-invalid={Boolean(errors.candidateName)}
              onChange={(e) => onFieldChange('candidateName', e.target.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('candidateName')}`}
            />
            {errors.candidateName && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.candidateName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="fatherName" className="text-[15px] font-semibold text-[#102438]">
              Father&apos;s Name <span className="text-[#b91c1c]">*</span>
            </label>
            <input
              id="fatherName"
              name="fatherName"
              type="text"
              placeholder="Enter father's full name"
              value={formData.fatherName}
              aria-invalid={Boolean(errors.fatherName)}
              onChange={(e) => onFieldChange('fatherName', e.target.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('fatherName')}`}
            />
            {errors.fatherName && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.fatherName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="dob" className="text-[15px] font-semibold text-[#102438]">
              Date of Birth <span className="text-[#b91c1c]">*</span>
            </label>
            <input
              id="dob"
              name="dob"
              type="date"
              max={todayISO}
              value={formData.dob}
              aria-invalid={Boolean(errors.dob)}
              onChange={(e) => onFieldChange('dob', e.target.value)}
              onBlur={(e) => onFieldBlur('dob', e.currentTarget.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('dob')}`}
            />
            {renderLiveFeedback('dob')}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="category" className="text-[15px] font-semibold text-[#102438]">
              Category <span className="text-[#b91c1c]">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              aria-invalid={Boolean(errors.category)}
              onChange={(e) => onFieldChange('category', e.target.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('category')}`}
            >
              <option value="">-- Select --</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.category}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-[15px] font-semibold text-[#102438]">
              Gender <span className="text-[#b91c1c]">*</span>
            </span>
            <div role="radiogroup" aria-label="Gender" className="flex flex-wrap gap-2.5">
              {GENDER_OPTIONS.map((opt) => {
                const checked = formData.gender === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`jobfair-radio-tile inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border-[1.5px] px-3.5 py-2 text-[15px] transition ${
                      errors.gender
                        ? 'border-[#b91c1c] bg-[#fef2f2]'
                        : checked
                          ? 'border-[#0b4f8a] bg-[#eef5fc] font-semibold text-[#083b68]'
                          : 'border-[#cbd5e1] bg-white font-medium text-[#102438]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={opt.value}
                      checked={checked}
                      onChange={() => onFieldChange('gender', opt.value)}
                      className="h-[18px] w-[18px] accent-[#0b4f8a]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.gender && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.gender}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="aadhaar" className="text-[15px] font-semibold text-[#102438]">
              Aadhaar Number{' '}
              {AADHAAR_REQUIRED ? (
                <span className="text-[#b91c1c]">*</span>
              ) : (
                <span className="text-[13px] font-normal text-[#4b6075]">(Optional)</span>
              )}
            </label>
            <input
              id="aadhaar"
              name="aadhaar"
              type="text"
              inputMode="numeric"
              maxLength={12}
              autoComplete="off"
              placeholder="Enter 12 digits"
              value={formData.aadhaar}
              aria-invalid={Boolean(errors.aadhaar)}
              onChange={(e) => onFieldChange('aadhaar', e.target.value.replace(/\D/g, '').slice(0, 12))}
              onBlur={(e) => onFieldBlur('aadhaar', e.currentTarget.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('aadhaar')}`}
            />
            {renderLiveFeedback('aadhaar')}
          </div>
        </div>
      </section>

      {/* Section 2: Contact and Address */}
      <section
        aria-labelledby="sec-contact"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2
          id="sec-contact"
          className="mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold text-[#0b4f8a]"
        >
          Contact and Address
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="mobile" className="text-[15px] font-semibold text-[#102438]">
              Mobile Number <span className="text-[#b91c1c]">*</span>
            </label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              placeholder="10-digit mobile number"
              value={formData.mobile}
              aria-invalid={Boolean(errors.mobile)}
              onChange={(e) => onFieldChange('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
              onBlur={(e) => onFieldBlur('mobile', e.currentTarget.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('mobile')}`}
            />
            {renderLiveFeedback('mobile')}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[15px] font-semibold text-[#102438]">
              Email ID <span className="text-[#b91c1c]">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email ID"
              value={formData.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => onFieldChange('email', e.target.value)}
              onBlur={(e) => onFieldBlur('email', e.currentTarget.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('email')}`}
            />
            {renderLiveFeedback('email')}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="state" className="text-[15px] font-semibold text-[#102438]">
              State <span className="text-[#b91c1c]">*</span>
            </label>
            <select
              id="state"
              name="state"
              value={formData.state}
              aria-invalid={Boolean(errors.state)}
              onChange={(e) => onStateChange(e.target.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('state')}`}
            >
              <option value="">-- Select --</option>
              {STATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.state && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.state}
              </p>
            )}
          </div>

          {formData.state === 'Haryana' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="district" className="text-[15px] font-semibold text-[#102438]">
                District <span className="text-[#b91c1c]">*</span>
              </label>
              <select
                id="district"
                name="district"
                value={formData.district}
                aria-invalid={Boolean(errors.district)}
                onChange={(e) => onFieldChange('district', e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('district')}`}
              >
                <option value="">-- Select --</option>
                {HARYANA_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.district}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="address" className="text-[15px] font-semibold text-[#102438]">
              Full Address <span className="text-[#b91c1c]">*</span>
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              placeholder="House number, street, village or city address"
              value={formData.address}
              aria-invalid={Boolean(errors.address)}
              onChange={(e) => onFieldChange('address', e.target.value)}
              className={`${INPUT_CLASS_BASE} min-h-[92px] resize-y ${inputBorderClass('address')}`}
            />
            {errors.address && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.address}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Educational Qualification */}
      <section
        aria-labelledby="sec-education"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2
          id="sec-education"
          className="mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold text-[#0b4f8a]"
        >
          Educational Qualification
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-[15px] font-semibold text-[#102438]">
              Qualification <span className="text-[#b91c1c]">*</span>
            </span>
            <div role="radiogroup" aria-label="Qualification" className="flex flex-wrap gap-2.5">
              {QUALIFICATION_RADIOS.map((opt) => {
                const checked = formData.qualification === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`jobfair-radio-tile inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border-[1.5px] px-3.5 py-2 text-[15px] transition ${
                      errors.qualification
                        ? 'border-[#b91c1c] bg-[#fef2f2]'
                        : checked
                          ? 'border-[#0b4f8a] bg-[#eef5fc] font-semibold text-[#083b68]'
                          : 'border-[#cbd5e1] bg-white font-medium text-[#102438]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="qualification"
                      value={opt.value}
                      checked={checked}
                      onChange={() => onQualificationChange(opt.value)}
                      className="h-[18px] w-[18px] accent-[#0b4f8a]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.qualification && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.qualification}
              </p>
            )}
          </div>

          {selectedQual && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="streamTrade" className="text-[15px] font-semibold text-[#102438]">
                Stream / Trade / Degree <span className="text-[#b91c1c]">*</span>
              </label>
              <select
                id="streamTrade"
                name="streamTrade"
                value={formData.streamTrade}
                aria-invalid={Boolean(errors.streamTrade)}
                onChange={(e) => onStreamChange(e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('streamTrade')}`}
              >
                <option value="">-- Select --</option>
                {streamOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.streamTrade && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.streamTrade}
                </p>
              )}
            </div>
          )}

          {selectedQual && formData.streamTrade === 'Other' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="otherDetails" className="text-[15px] font-semibold text-[#102438]">
                {otherLabel} <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="otherDetails"
                name="otherDetails"
                type="text"
                placeholder="Enter details here"
                value={formData.otherDetails}
                aria-invalid={Boolean(errors.otherDetails)}
                onChange={(e) => onFieldChange('otherDetails', e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('otherDetails')}`}
              />
              {errors.otherDetails && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.otherDetails}
                </p>
              )}
            </div>
          )}

          {selectedQual === 'ITI' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="institutionName" className="text-[15px] font-semibold text-[#102438]">
                {institutionLabel} <span className="text-[#b91c1c]">*</span>
              </label>
              <select
                id="institutionName"
                name="institutionName"
                value={formData.institutionName}
                aria-invalid={Boolean(errors.institutionName)}
                onChange={(e) => onInstitutionChange(e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('institutionName')}`}
              >
                <option value="">-- Select --</option>
                {ITI_NAME_OPTIONS.map((iti) => (
                  <option key={iti} value={iti}>
                    {iti}
                  </option>
                ))}
              </select>
              {errors.institutionName && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.institutionName}
                </p>
              )}
            </div>
          )}

          {selectedQual === 'ITI' && formData.institutionName === 'Other' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="otherInstitutionName" className="text-[15px] font-semibold text-[#102438]">
                Please specify your ITI name <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="otherInstitutionName"
                name="otherInstitutionName"
                type="text"
                placeholder="Enter your ITI name"
                value={formData.otherInstitutionName}
                aria-invalid={Boolean(errors.otherInstitutionName)}
                onChange={(e) => onFieldChange('otherInstitutionName', e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('otherInstitutionName')}`}
              />
              {errors.otherInstitutionName && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.otherInstitutionName}
                </p>
              )}
            </div>
          )}

          {selectedQual && selectedQual !== 'ITI' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="institutionName" className="text-[15px] font-semibold text-[#102438]">
                {institutionLabel} <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="institutionName"
                name="institutionName"
                type="text"
                placeholder={institutionPlaceholder}
                value={formData.institutionName}
                aria-invalid={Boolean(errors.institutionName)}
                onChange={(e) => onFieldChange('institutionName', e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('institutionName')}`}
              />
              {errors.institutionName && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.institutionName}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="passoutYear" className="text-[15px] font-semibold text-[#102438]">
              Passout Year <span className="text-[#b91c1c]">*</span>
            </label>
            <select
              id="passoutYear"
              name="passoutYear"
              value={formData.passoutYear}
              aria-invalid={Boolean(errors.passoutYear)}
              onChange={(e) => onFieldChange('passoutYear', e.target.value)}
              className={`${INPUT_CLASS_BASE} ${inputBorderClass('passoutYear')}`}
            >
              <option value="">-- Select --</option>
              {PASSOUT_YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            {errors.passoutYear && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.passoutYear}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Work Experience */}
      <section
        aria-labelledby="sec-experience"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2
          id="sec-experience"
          className="mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold text-[#0b4f8a]"
        >
          Work Experience
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-[15px] font-semibold text-[#102438]">
              Experience Status <span className="text-[#b91c1c]">*</span>
            </span>
            <div role="radiogroup" aria-label="Experience Status" className="flex flex-wrap gap-2.5">
              {EXPERIENCE_STATUS_OPTIONS.map((opt) => {
                const checked = formData.experienceStatus === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`jobfair-radio-tile inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border-[1.5px] px-3.5 py-2 text-[15px] transition ${
                      errors.experienceStatus
                        ? 'border-[#b91c1c] bg-[#fef2f2]'
                        : checked
                          ? 'border-[#0b4f8a] bg-[#eef5fc] font-semibold text-[#083b68]'
                          : 'border-[#cbd5e1] bg-white font-medium text-[#102438]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="experienceStatus"
                      value={opt.value}
                      checked={checked}
                      onChange={() => onExperienceStatusChange(opt.value)}
                      className="h-[18px] w-[18px] accent-[#0b4f8a]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.experienceStatus && (
              <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                {errors.experienceStatus}
              </p>
            )}
          </div>

          {formData.experienceStatus === 'Experienced' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="experienceYears" className="text-[15px] font-semibold text-[#102438]">
                Years of Experience <span className="text-[#b91c1c]">*</span>
              </label>
              <select
                id="experienceYears"
                name="experienceYears"
                value={formData.experienceYears}
                aria-invalid={Boolean(errors.experienceYears)}
                onChange={(e) => onFieldChange('experienceYears', e.target.value)}
                className={`${INPUT_CLASS_BASE} ${inputBorderClass('experienceYears')}`}
              >
                <option value="">-- Select --</option>
                {EXPERIENCE_YEARS_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
              {errors.experienceYears && (
                <p role="alert" className="m-0 text-[13.5px] font-medium text-[#b91c1c]">
                  {errors.experienceYears}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Honeypot field */}
      <input
        type="text"
        name="website"
        id="website"
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={formData.website}
        onChange={(e) => onWebsiteChange(e.target.value)}
      />

      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] w-full cursor-pointer rounded-xl bg-[#0b4f8a] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#083b68] disabled:cursor-not-allowed disabled:opacity-75"
        >
          {submitting ? submitLabel || 'कृपया प्रतीक्षा करें...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}
