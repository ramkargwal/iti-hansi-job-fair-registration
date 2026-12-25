export interface OptionItem {
  label: string;
  value: string;
}

export type QualificationKey = '10th' | '12th' | 'ITI' | 'Diploma' | 'Graduation';

export const REG_PREFIX = 'REG-';

// Set to true to make Aadhaar mandatory
export const AADHAAR_REQUIRED = false;

export const SHEET_HEADERS = [
  'Serial_No',
  'Registration_ID',
  'Submitted_At',
  'Candidate_Name',
  'Father_Name',
  'DOB',
  'Gender',
  'Category',
  'Aadhaar_No',
  'Mobile_No',
  'Email_ID',
  'Full_Address',
  'State',
  'District',
  'Qualification',
  'Stream_Trade_Degree',
  'Other_Details',
  'Institution_Name',
  'Passout_Year',
  'Experience_Status',
  'Experience_Years',
  'Updated_At',
  'Status',
] as const;

export const UPDATE_LOG_HEADERS = ['Logged_At', ...SHEET_HEADERS] as const;

export const GENDER_OPTIONS: OptionItem[] = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
];

export const CATEGORY_OPTIONS: OptionItem[] = [
  { label: 'General', value: 'General' },
  { label: 'OBC', value: 'OBC' },
  { label: 'SC', value: 'SC' },
  { label: 'ST', value: 'ST' },
  { label: 'EWS', value: 'EWS' },
];

export const STATE_OPTIONS: OptionItem[] = [
  { label: 'Haryana', value: 'Haryana' },
  { label: 'Rajasthan', value: 'Rajasthan' },
  { label: 'Punjab', value: 'Punjab' },
  { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
  { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
  { label: 'Uttarakhand', value: 'Uttarakhand' },
  { label: 'Other', value: 'Other' },
];

export const HARYANA_DISTRICTS: string[] = [
  'Ambala',
  'Bhiwani',
  'Charkhi Dadri',
  'Faridabad',
  'Fatehabad',
  'Gurugram',
  'Hansi',
  'Hisar',
  'Jhajjar',
  'Jind',
  'Kaithal',
  'Karnal',
  'Kurukshetra',
  'Mahendragarh',
  'Nuh',
  'Palwal',
  'Panchkula',
  'Panipat',
  'Rewari',
  'Rohtak',
  'Sirsa',
  'Sonipat',
  'Yamunanagar',
];

export const QUALIFICATION_RADIOS: { label: string; value: QualificationKey }[] = [
  { label: '10th', value: '10th' },
  { label: '12th', value: '12th' },
  { label: 'ITI', value: 'ITI' },
  { label: 'Diploma', value: 'Diploma' },
  { label: 'Graduation', value: 'Graduation' },
];

export const OTHER_DETAILS_LABELS: Record<QualificationKey, string> = {
  '10th': 'Please specify your board',
  '12th': 'Please specify your stream',
  ITI: 'Please specify your trade',
  Diploma: 'Please specify your branch or degree',
  Graduation: 'Please specify your branch or degree',
};

export const INSTITUTION_LABELS: Record<QualificationKey, string> = {
  '10th': 'School Name',
  '12th': 'School Name',
  ITI: 'ITI Name',
  Diploma: 'Institute Name',
  Graduation: 'Institute Name',
};

export const INSTITUTION_PLACEHOLDERS: Record<QualificationKey, string> = {
  '10th': 'Enter your school name',
  '12th': 'Enter your school name',
  ITI: 'Enter your ITI name',
  Diploma: 'Enter your institute name',
  Graduation: 'Enter your institute name',
};

export const ITI_NAME_OPTIONS: string[] = [
  'Govt. ITI (Women) Adampur',
  'Govt. ITI (Women) Hansi',
  'Govt. ITI (Women) Hisar',
  'Govt. ITI Adampur',
  'Govt. ITI Baklana',
  'Govt. ITI Balsamand',
  'Govt. ITI Barwala',
  'Govt. ITI Hansi',
  'Govt. ITI Hisar',
  'Govt. ITI Nalwa',
  'Govt. ITI Piyau Majra',
  'Govt. ITI Rakhi Shahpur',
  'Govt. ITI Surewala',
  'Sainik Pariwar Bhawan ITI Hisar',
  'Shri Ram Pvt. ITI (Hansi)',
  'Other',
];

export const QUALIFICATION_OPTIONS: Record<QualificationKey, OptionItem[]> = {
  '10th': [
    { label: 'CBSE', value: 'CBSE' },
    { label: 'HBSE', value: 'HBSE' },
    { label: 'Other', value: 'Other' },
  ],
  '12th': [
    { label: 'Arts', value: 'Arts' },
    { label: 'Commerce', value: 'Commerce' },
    { label: 'Medical', value: 'Medical' },
    { label: 'Non-Medical', value: 'Non-Medical' },
    { label: 'Other', value: 'Other' },
  ],
  ITI: [
    { label: 'Arch. Draughtsman', value: 'Arch. Draughtsman' },
    { label: 'Attendant Operator', value: 'Attendant Operator' },
    { label: 'Basic Cosmetology', value: 'Basic Cosmetology' },
    { label: 'CAED', value: 'CAED' },
    { label: 'Carpenter', value: 'Carpenter' },
    { label: 'CHNM', value: 'CHNM' },
    { label: 'COPA', value: 'COPA' },
    { label: 'Dental Lab Technician', value: 'Dental Lab Technician' },
    { label: 'Draughtsman (Civil)', value: 'Draughtsman (Civil)' },
    { label: 'Draughtsman (Mech.)', value: 'Draughtsman (Mech.)' },
    { label: 'Dress Making', value: 'Dress Making' },
    { label: 'Electrician', value: 'Electrician' },
    { label: 'Electronics Mechanic', value: 'Electronics Mechanic' },
    { label: 'Fashion Design Tech.', value: 'Fashion Design Tech.' },
    { label: 'Fire Tech. & Safety', value: 'Fire Tech. & Safety' },
    { label: 'Fitter', value: 'Fitter' },
    { label: 'Food Production (Gen.)', value: 'Food Production (Gen.)' },
    { label: 'Forger & Heat Treater', value: 'Forger & Heat Treater' },
    { label: 'Foundryman', value: 'Foundryman' },
    { label: 'HSI', value: 'HSI' },
    { label: 'ICTSM', value: 'ICTSM' },
    { label: 'Instrument Mechanic', value: 'Instrument Mechanic' },
    { label: 'Lab Assistant', value: 'Lab Assistant' },
    { label: 'Machinist', value: 'Machinist' },
    { label: 'Mason', value: 'Mason' },
    { label: 'Mech. Agri. Machinery', value: 'Mech. Agri. Machinery' },
    { label: 'Mech. Auto Elec.', value: 'Mech. Auto Elec.' },
    { label: 'Mechanic (Diesel)', value: 'Mechanic (Diesel)' },
    { label: 'Mechanic (RAC)', value: 'Mechanic (RAC)' },
    { label: 'Mechanic (Tractor)', value: 'Mechanic (Tractor)' },
    { label: 'MMV', value: 'MMV' },
    { label: 'Painter (Gen.)', value: 'Painter (Gen.)' },
    { label: 'Plastic Processing Op.', value: 'Plastic Processing Op.' },
    { label: 'Plumber', value: 'Plumber' },
    { label: 'Pump Operator cum Mech.', value: 'Pump Operator cum Mech.' },
    { label: 'Sewing Technology', value: 'Sewing Technology' },
    { label: 'Sheet Metal Worker', value: 'Sheet Metal Worker' },
    { label: 'Solar Tech. (Elec.)', value: 'Solar Tech. (Elec.)' },
    { label: 'SOT (Embroidery)', value: 'SOT (Embroidery)' },
    { label: 'Steno (English)', value: 'Steno (English)' },
    { label: 'Steno (Hindi)', value: 'Steno (Hindi)' },
    { label: 'Surveyor', value: 'Surveyor' },
    { label: 'Tech. Power Electronics', value: 'Tech. Power Electronics' },
    { label: 'Tool & Die Maker', value: 'Tool & Die Maker' },
    { label: 'Turner', value: 'Turner' },
    { label: 'Welder', value: 'Welder' },
    { label: 'Wireman', value: 'Wireman' },
    { label: 'Other', value: 'Other' },
  ],
  Diploma: [
    { label: 'Automobile Engineering', value: 'Automobile Engineering' },
    { label: 'Chemical Engineering', value: 'Chemical Engineering' },
    { label: 'Civil Engineering', value: 'Civil Engineering' },
    { label: 'Computer Science / IT', value: 'Computer Science / IT' },
    { label: 'D.Pharma', value: 'D.Pharma' },
    { label: 'Electrical Engineering', value: 'Electrical Engineering' },
    { label: 'Electronics and Communication', value: 'Electronics and Communication' },
    { label: 'Hotel Management', value: 'Hotel Management' },
    { label: 'Mechanical Engineering', value: 'Mechanical Engineering' },
    { label: 'Textile Engineering', value: 'Textile Engineering' },
    { label: 'Other', value: 'Other' },
  ],
  Graduation: [
    { label: 'B.A.', value: 'B.A.' },
    { label: 'B.Arch', value: 'B.Arch' },
    { label: 'B.Com.', value: 'B.Com.' },
    { label: 'B.Ed.', value: 'B.Ed.' },
    { label: 'B.Lib', value: 'B.Lib' },
    { label: 'B.P.Ed', value: 'B.P.Ed' },
    { label: 'B.Pharm', value: 'B.Pharm' },
    { label: 'B.Sc.', value: 'B.Sc.' },
    { label: 'B.Sc. (Agriculture)', value: 'B.Sc. (Agriculture)' },
    { label: 'B.Sc. (Nursing)', value: 'B.Sc. (Nursing)' },
    { label: 'B.Tech / B.E.', value: 'B.Tech / B.E.' },
    { label: 'B.Voc', value: 'B.Voc' },
    { label: 'BAMS / BMS', value: 'BAMS / BMS' },
    { label: 'BBA', value: 'BBA' },
    { label: 'BCA', value: 'BCA' },
    { label: 'BDS', value: 'BDS' },
    { label: 'BFA', value: 'BFA' },
    { label: 'BHM', value: 'BHM' },
    { label: 'LLB', value: 'LLB' },
    { label: 'MBBS', value: 'MBBS' },
    { label: 'Other', value: 'Other' },
  ],
};

export const PASSOUT_YEARS: string[] = Array.from({ length: 27 }, (_, idx) =>
  String(2026 - idx),
);

export const EXPERIENCE_STATUS_OPTIONS: OptionItem[] = [
  { label: 'Fresher', value: 'Fresher' },
  { label: 'Experienced', value: 'Experienced' },
];

export const EXPERIENCE_YEARS_OPTIONS: string[] = [
  '1 Year',
  '2 Years',
  '3 Years',
  '4 Years',
  '5 Years',
  '6 Years',
  '7 Years',
  '8 Years',
  '9 Years',
  '10 Years',
  'More than 10 Years',
];

export const VERHOEFF_D: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

export const VERHOEFF_P: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export const VERHOEFF_INV: number[] = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export const MIN_AGE_YEARS = 14;

const ALLOWED_GENDER_SET = new Set(GENDER_OPTIONS.map((o) => o.value));
const ALLOWED_CATEGORY_SET = new Set(CATEGORY_OPTIONS.map((o) => o.value));
const ALLOWED_STATE_SET = new Set(STATE_OPTIONS.map((o) => o.value));
const HARYANA_DISTRICT_SET = new Set(HARYANA_DISTRICTS);
const ITI_NAME_SET = new Set(ITI_NAME_OPTIONS);
const ALLOWED_EXPERIENCE_STATUS_SET = new Set(EXPERIENCE_STATUS_OPTIONS.map((o) => o.value));
const EXPERIENCE_YEARS_SET = new Set(EXPERIENCE_YEARS_OPTIONS);
const ALLOWED_STREAM_SETS: Record<QualificationKey, Set<string>> = {
  '10th': new Set(QUALIFICATION_OPTIONS['10th'].map((o) => o.value)),
  '12th': new Set(QUALIFICATION_OPTIONS['12th'].map((o) => o.value)),
  ITI: new Set(QUALIFICATION_OPTIONS.ITI.map((o) => o.value)),
  Diploma: new Set(QUALIFICATION_OPTIONS.Diploma.map((o) => o.value)),
  Graduation: new Set(QUALIFICATION_OPTIONS.Graduation.map((o) => o.value)),
};

export function toTitleCase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/(^|[\s.'-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function calculateAgeYears(dobISO: string, todayISO: string): number {
  const [by, bm, bd] = dobISO.split('-').map(Number);
  const [ty, tm, td] = todayISO.split('-').map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age -= 1;
  return age;
}

export function validateVerhoeff(num: string): boolean {
  if (!/^[2-9]\d{11}$/.test(num)) return false;
  let c = 0;
  for (let i = 0; i < num.length; i++) {
    const digit = Number(num[num.length - 1 - i]);
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]];
  }
  return c === 0;
}

export function normalizeMobile(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidMobile(mobile: string): boolean {
  return /^[6-9][0-9]{9}$/.test(mobile) && !/^(\d)\1{9}$/.test(mobile);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return !trimmed.includes('..') && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed);
}

export function sanitizeForSheet(val: unknown): string {
  const str = String(val ?? '');
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export interface RegistrationFormData {
  candidateName: string;
  fatherName: string;
  dob: string;
  gender: string;
  category: string;
  aadhaar: string;
  mobile: string;
  email: string;
  address: string;
  state: string;
  district: string;
  qualification: string;
  streamTrade: string;
  otherDetails: string;
  institutionName: string;
  otherInstitutionName: string;
  passoutYear: string;
  experienceStatus: string;
  experienceYears: string;
  website: string;
}

export type FormFieldKey = Exclude<keyof RegistrationFormData, 'website'>;
export type FormErrors = Partial<Record<FormFieldKey, string>>;

export function createEmptyFormData(): RegistrationFormData {
  return {
    candidateName: '',
    fatherName: '',
    dob: '',
    gender: '',
    category: '',
    aadhaar: '',
    mobile: '',
    email: '',
    address: '',
    state: '',
    district: '',
    qualification: '',
    streamTrade: '',
    otherDetails: '',
    institutionName: '',
    otherInstitutionName: '',
    passoutYear: '',
    experienceStatus: '',
    experienceYears: '',
    website: '',
  };
}

export function getTodayISODate(referenceDate: Date = new Date()): string {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const d = String(referenceDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type LiveValidatedFieldKey = 'dob' | 'aadhaar' | 'mobile' | 'email';

export interface FieldFeedback {
  tone: 'valid' | 'error';
  message: string;
}

export function getLiveFieldFeedback(
  field: LiveValidatedFieldKey,
  value: string,
  options: { aadhaarRequired?: boolean; todayISO?: string; isBlur?: boolean } = {},
): FieldFeedback | null {
  const aadhaarRequired = options.aadhaarRequired ?? AADHAAR_REQUIRED;
  const todayISO = options.todayISO ?? getTodayISODate();
  const isBlur = options.isBlur ?? false;
  const trimmed = value.trim();

  if (field === 'dob') {
    if (!trimmed) {
      return isBlur ? { tone: 'error', message: 'Please select your date of birth.' } : null;
    }
    if (!isValidISODate(trimmed)) {
      return isBlur ? { tone: 'error', message: 'Please select a valid date of birth.' } : null;
    }
    if (trimmed > todayISO) {
      return { tone: 'error', message: 'Date of birth cannot be a future date.' };
    }
    const age = calculateAgeYears(trimmed, todayISO);
    if (age < MIN_AGE_YEARS) {
      return { tone: 'error', message: 'Minimum age not qualified (minimum 14 years required).' };
    }
    return { tone: 'valid', message: `Valid age (${age} years).` };
  }

  if (field === 'aadhaar') {
    const digits = value.replace(/\D/g, '');
    if (!digits) {
      return aadhaarRequired && isBlur
        ? { tone: 'error', message: 'Please enter your 12-digit Aadhaar number.' }
        : null;
    }
    if (digits.length === 12) {
      return validateVerhoeff(digits)
        ? { tone: 'valid', message: 'Valid 12-digit Aadhaar number.' }
        : { tone: 'error', message: 'Invalid Aadhaar number. Please check all 12 digits.' };
    }
    if (!/^[2-9]/.test(digits) || isBlur) {
      return {
        tone: 'error',
        message: !/^[2-9]/.test(digits)
          ? 'Invalid Aadhaar number. Please check all 12 digits.'
          : 'Aadhaar number must be exactly 12 digits.',
      };
    }
    return null;
  }

  if (field === 'mobile') {
    const clean = normalizeMobile(value);
    if (!clean) {
      return isBlur ? { tone: 'error', message: 'Please enter your 10-digit mobile number.' } : null;
    }
    if (clean.length === 10) {
      return isValidMobile(clean)
        ? { tone: 'valid', message: 'Valid mobile number.' }
        : { tone: 'error', message: 'Wrong mobile number.' };
    }
    if (!/^[6-9]/.test(clean) || isBlur) {
      return { tone: 'error', message: 'Wrong mobile number.' };
    }
    return null;
  }

  if (field === 'email') {
    if (!trimmed) {
      return isBlur ? { tone: 'error', message: 'Please enter your email address.' } : null;
    }
    if (isValidEmail(trimmed)) {
      return { tone: 'valid', message: 'Valid email ID.' };
    }
    return isBlur ? { tone: 'error', message: 'Wrong email ID.' } : null;
  }

  return null;
}

export function validateFormData(
  data: RegistrationFormData,
  options: { aadhaarRequired?: boolean; todayISO?: string } = {},
): FormErrors {
  const errors: FormErrors = {};
  const aadhaarRequired = options.aadhaarRequired ?? AADHAAR_REQUIRED;
  const todayISO = options.todayISO ?? getTodayISODate();

  if (data.candidateName.trim().length < 2) {
    errors.candidateName = 'Please enter a valid name with at least 2 characters.';
  }

  if (data.fatherName.trim().length < 2) {
    errors.fatherName = "Please enter a valid father's name (at least 2 characters).";
  }

  const dobTrimmed = data.dob.trim();
  if (!dobTrimmed) {
    errors.dob = 'Please select your date of birth.';
  } else if (!isValidISODate(dobTrimmed)) {
    errors.dob = 'Please select a valid date of birth.';
  } else if (dobTrimmed > todayISO) {
    errors.dob = 'Date of birth cannot be a future date.';
  } else if (calculateAgeYears(dobTrimmed, todayISO) < MIN_AGE_YEARS) {
    errors.dob = 'Minimum age not qualified (minimum 14 years required).';
  }

  if (!ALLOWED_GENDER_SET.has(data.gender)) {
    errors.gender = 'Please select your gender.';
  }

  if (!ALLOWED_CATEGORY_SET.has(data.category)) {
    errors.category = 'Please select your category.';
  }

  const aadhaarTrimmed = data.aadhaar.trim();
  const aadhaarClean = aadhaarTrimmed.replace(/\D/g, '');
  if (aadhaarRequired && !aadhaarClean) {
    errors.aadhaar = 'Please enter your 12-digit Aadhaar number.';
  } else if (aadhaarTrimmed !== '') {
    if (!/^\d{12}$/.test(aadhaarTrimmed)) {
      errors.aadhaar = 'Aadhaar number must be exactly 12 digits.';
    } else if (!validateVerhoeff(aadhaarTrimmed)) {
      errors.aadhaar = 'Invalid Aadhaar number. Please check all 12 digits.';
    }
  }

  const cleanMobile = normalizeMobile(data.mobile);
  if (!cleanMobile) {
    errors.mobile = 'Please enter your 10-digit mobile number.';
  } else if (!isValidMobile(cleanMobile)) {
    errors.mobile = 'Wrong mobile number.';
  }

  if (!data.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Wrong email ID.';
  }

  if (!data.address.trim()) {
    errors.address = 'Please enter your full address.';
  }

  if (!data.state || !ALLOWED_STATE_SET.has(data.state)) {
    errors.state = 'Please select your state.';
  } else if (data.state === 'Haryana') {
    if (!data.district || !HARYANA_DISTRICT_SET.has(data.district)) {
      errors.district = 'Please select your district.';
    }
  }

  const streamSet = ALLOWED_STREAM_SETS[data.qualification as QualificationKey];
  if (!streamSet) {
    errors.qualification = 'Please select your qualification.';
  } else {
    const qualKey = data.qualification as QualificationKey;
    if (!data.streamTrade || !streamSet.has(data.streamTrade)) {
      errors.streamTrade = 'Please select your stream / trade / degree.';
    } else if (data.streamTrade === 'Other' && !data.otherDetails.trim()) {
      errors.otherDetails = `${OTHER_DETAILS_LABELS[qualKey]}.`;
    }
    if (qualKey === 'ITI') {
      if (!data.institutionName || !ITI_NAME_SET.has(data.institutionName)) {
        errors.institutionName = 'Please select your ITI name.';
      } else if (data.institutionName === 'Other' && data.otherInstitutionName.trim().length < 2) {
        errors.otherInstitutionName = 'Please enter your ITI name.';
      }
    } else if (data.institutionName.trim().length < 2) {
      const labelText = INSTITUTION_LABELS[qualKey].toLowerCase().replace(/\biti\b/, 'ITI');
      errors.institutionName = `Please enter your ${labelText}.`;
    }
  }

  const yearNum = Number(data.passoutYear);
  if (
    !data.passoutYear ||
    !/^\d{4}$/.test(data.passoutYear) ||
    yearNum < 2000 ||
    yearNum > 2026
  ) {
    errors.passoutYear = 'Please select your passout year.';
  }

  if (!ALLOWED_EXPERIENCE_STATUS_SET.has(data.experienceStatus)) {
    errors.experienceStatus = 'Please select your experience status.';
  } else if (data.experienceStatus === 'Experienced' && !EXPERIENCE_YEARS_SET.has(data.experienceYears)) {
    errors.experienceYears = 'Please select your years of experience.';
  }

  return errors;
}

export function getQualificationLabel(value: string): string {
  const found = QUALIFICATION_RADIOS.find((item) => item.value === value);
  return found ? found.label : '';
}

export function getStreamLabel(qualification: string, streamValue: string): string {
  const options = QUALIFICATION_OPTIONS[qualification as QualificationKey];
  if (!options) return '';
  const found = options.find((item) => item.value === streamValue);
  return found ? found.label : '';
}

export function getGenderLabel(value: string): string {
  const found = GENDER_OPTIONS.find((item) => item.value === value);
  return found ? found.label : '';
}

export function formatDisplayDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatRegistrationId(counter: number): string {
  return `${REG_PREFIX}${String(counter).padStart(4, '0')}`;
}

export interface SubmissionResult {
  status: 'success' | 'updated' | 'locked' | 'duplicate' | 'error';
  registrationId?: string;
  serialNo?: number;
  message: string;
  timestamp?: string;
  busy?: boolean;
  summary?: {
    candidateName: string;
    fatherName: string;
    qualificationLabel: string;
    streamLabel: string;
    otherDetails: string;
    experienceLabel: string;
    timestampLabel: string;
  };
}

export interface DemoStoreRecord {
  serialNo: number;
  registrationId: string;
  submittedAt: string;
  updatedAt: string;
  status: 'New' | 'Updated';
  data: Record<string, string>;
}

export interface DemoStoreState {
  lastRegNo: number;
  records: DemoStoreRecord[];
  updateLog: { loggedAt: string; record: DemoStoreRecord }[];
}

export function createEmptyDemoStore(): DemoStoreState {
  return {
    lastRegNo: 0,
    records: [],
    updateLog: [],
  };
}

export function processRegistrationInStore(
  store: DemoStoreState,
  formData: RegistrationFormData,
  options: {
    allowUpdates?: boolean;
    saveBackupLog?: boolean;
    confirmUpdate?: boolean;
    now?: Date;
  } = {},
): { nextStore: DemoStoreState; result: SubmissionResult } {
  if (formData.website && formData.website.trim() !== '') {
    return {
      nextStore: store,
      result: { status: 'error', message: 'Invalid request.' },
    };
  }

  const allowUpdates = options.allowUpdates ?? true;
  const saveBackupLog = options.saveBackupLog ?? true;
  const confirmUpdate = options.confirmUpdate ?? true;
  const now = options.now ?? new Date();
  const nowISO = now.toISOString();

  const errors = validateFormData(formData, { todayISO: getTodayISODate(now) });
  const firstError = Object.values(errors)[0];
  if (firstError) {
    return {
      nextStore: store,
      result: { status: 'error', message: firstError },
    };
  }

  const mobile = normalizeMobile(formData.mobile);
  const existingIndex = store.records.findIndex((r) => r.data.Mobile_No === mobile);
  const formattedCandidateName = toTitleCase(formData.candidateName.replace(/\s+/g, ' ').trim());
  const formattedFatherName = toTitleCase(formData.fatherName.replace(/\s+/g, ' ').trim());
  const rowPayload: Record<string, string> = {
    Candidate_Name: sanitizeForSheet(formattedCandidateName),
    Father_Name: sanitizeForSheet(formattedFatherName),
    DOB: formData.dob.trim(),
    Gender: formData.gender,
    Category: formData.category,
    Aadhaar_No: formData.aadhaar.trim(),
    Mobile_No: mobile,
    Email_ID: sanitizeForSheet(formData.email.trim()),
    Full_Address: sanitizeForSheet(formData.address.trim()),
    State: formData.state,
    District: formData.state === 'Haryana' ? formData.district : '',
    Qualification: formData.qualification,
    Stream_Trade_Degree: formData.streamTrade,
    Other_Details: formData.streamTrade === 'Other' ? sanitizeForSheet(formData.otherDetails.trim()) : '',
    Institution_Name: sanitizeForSheet(
      formData.qualification === 'ITI' && formData.institutionName === 'Other'
        ? formData.otherInstitutionName.trim()
        : formData.institutionName.trim(),
    ),
    Passout_Year: formData.passoutYear,
    Experience_Status: formData.experienceStatus,
    Experience_Years: formData.experienceStatus === 'Experienced' ? formData.experienceYears : '',
  };

  const experienceLabel =
    formData.experienceStatus === 'Experienced'
      ? `Experienced (${formData.experienceYears})`
      : formData.experienceStatus;

  if (existingIndex >= 0) {
    const existing = store.records[existingIndex];
    if (!allowUpdates) {
      return {
        nextStore: store,
        result: {
          status: 'locked',
          registrationId: existing.registrationId,
          serialNo: existing.serialNo,
          message: 'Updates are closed — your existing Registration ID is shown below.',
        },
      };
    }

    if (!confirmUpdate) {
      return {
        nextStore: store,
        result: {
          status: 'duplicate',
          registrationId: existing.registrationId,
          serialNo: existing.serialNo,
          message: DUPLICATE_MOBILE_PROMPT_HI,
        },
      };
    }

    const updatedRecord: DemoStoreRecord = {
      ...existing,
      updatedAt: nowISO,
      status: 'Updated',
      data: rowPayload,
    };
    const nextRecords = [...store.records];
    nextRecords[existingIndex] = updatedRecord;
    const nextLog = saveBackupLog
      ? [...store.updateLog, { loggedAt: nowISO, record: existing }]
      : store.updateLog;

    return {
      nextStore: {
        ...store,
        records: nextRecords,
        updateLog: nextLog,
      },
      result: {
        status: 'updated',
        registrationId: updatedRecord.registrationId,
        serialNo: updatedRecord.serialNo,
        timestamp: nowISO,
        message: 'Your details have been updated — your existing Registration ID remains the same.',
        summary: {
          candidateName: formattedCandidateName,
          fatherName: formattedFatherName,
          qualificationLabel: getQualificationLabel(formData.qualification),
          streamLabel: getStreamLabel(formData.qualification, formData.streamTrade),
          otherDetails: formData.streamTrade === 'Other' ? formData.otherDetails.trim() : '',
          experienceLabel,
          timestampLabel: formatDisplayDateTime(nowISO),
        },
      },
    };
  }

  const nextCounter = store.lastRegNo + 1;
  const newRecord: DemoStoreRecord = {
    serialNo: store.records.length + 1,
    registrationId: formatRegistrationId(nextCounter),
    submittedAt: nowISO,
    updatedAt: '',
    status: 'New',
    data: rowPayload,
  };

  return {
    nextStore: {
      ...store,
      lastRegNo: nextCounter,
      records: [...store.records, newRecord],
    },
    result: {
      status: 'success',
      registrationId: newRecord.registrationId,
      serialNo: newRecord.serialNo,
      timestamp: nowISO,
      message: 'Registration Successful!',
      summary: {
        candidateName: formattedCandidateName,
        fatherName: formattedFatherName,
        qualificationLabel: getQualificationLabel(formData.qualification),
        streamLabel: getStreamLabel(formData.qualification, formData.streamTrade),
        otherDetails: formData.streamTrade === 'Other' ? formData.otherDetails.trim() : '',
        experienceLabel,
        timestampLabel: formatDisplayDateTime(nowISO),
      },
    },
  };
}

export const DUPLICATE_MOBILE_PROMPT_HI =
  'इस मोबाइल नंबर से पहले ही आपके द्वारा रजिस्ट्रेशन किया जा चुका है। क्या आप उसे अपडेट करना चाहते हैं?';

export const UPDATE_MOBILE_ERROR_HI = 'अपडेट मोबाइल नंबर';

export const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwVepcF9W7LYt0ix7MJKw8mcbTUxJrXXnlGif4mLR-g40UNPPu9epsfRD1aDJsShILX/exec';

export interface AppsScriptApiResponse {
  status?: 'success' | 'updated' | 'locked' | 'duplicate' | 'error';
  registrationId?: string;
  serialNo?: number | string;
  submittedAt?: string;
  updatedAt?: string;
  busy?: boolean;
  message?: string;
}

export function isValidScriptUrl(url: string): boolean {
  const trimmed = String(url || '').trim();
  if (!trimmed || trimmed.includes('PASTE_YOUR_')) return false;
  return /^https:\/\/script\.google\.com\/macros\/s\/[^/\s]+\/exec$/.test(trimmed);
}

export function buildSubmissionPayload(
  formData: RegistrationFormData,
  options: { confirmUpdate?: boolean } = {},
): Record<string, string> {
  const qualification = formData.qualification.trim();
  const state = formData.state.trim();
  const streamTrade = formData.streamTrade.trim();
  const experienceStatus = formData.experienceStatus.trim();
  const institutionName = formData.institutionName.trim();

  return {
    candidateName: toTitleCase(formData.candidateName.replace(/\s+/g, ' ').trim()),
    fatherName: toTitleCase(formData.fatherName.replace(/\s+/g, ' ').trim()),
    dob: formData.dob.trim(),
    gender: formData.gender.trim(),
    category: formData.category.trim(),
    aadhaar: formData.aadhaar.trim(),
    mobile: normalizeMobile(formData.mobile),
    email: formData.email.trim(),
    address: formData.address.trim(),
    state,
    district: state === 'Haryana' ? formData.district.trim() : '',
    qualification,
    streamTrade,
    otherDetails: streamTrade === 'Other' ? formData.otherDetails.trim() : '',
    institutionName,
    otherInstitutionName:
      qualification === 'ITI' && institutionName === 'Other'
        ? formData.otherInstitutionName.trim()
        : '',
    passoutYear: formData.passoutYear.trim(),
    experienceStatus,
    experienceYears: experienceStatus === 'Experienced' ? formData.experienceYears.trim() : '',
    website: formData.website,
    confirmUpdate: options.confirmUpdate ? 'true' : 'false',
  };
}

export function mapApiResponseToSubmissionResult(
  api: AppsScriptApiResponse,
  payload: Record<string, string>,
): SubmissionResult {
  if (api.status === 'duplicate') {
    const parsedSerial = Number(api.serialNo);
    return {
      status: 'duplicate',
      registrationId: String(api.registrationId || ''),
      serialNo: Number.isFinite(parsedSerial) ? parsedSerial : undefined,
      message: api.message || DUPLICATE_MOBILE_PROMPT_HI,
    };
  }

  if (api.status === 'locked') {
    const parsedSerial = Number(api.serialNo);
    return {
      status: 'locked',
      registrationId: String(api.registrationId || ''),
      serialNo: Number.isFinite(parsedSerial) ? parsedSerial : undefined,
      message:
        api.message || 'Updates are closed — your existing Registration ID is shown below.',
    };
  }

  if (api.status === 'success' || api.status === 'updated') {
    const parsedSerial = Number(api.serialNo);
    const timestamp = api.updatedAt || api.submittedAt || new Date().toISOString();
    const experienceLabel =
      payload.experienceStatus === 'Experienced'
        ? `Experienced (${payload.experienceYears})`
        : payload.experienceStatus;

    return {
      status: api.status,
      registrationId: String(api.registrationId || ''),
      serialNo: Number.isFinite(parsedSerial) ? parsedSerial : undefined,
      timestamp,
      message:
        api.message ||
        (api.status === 'updated'
          ? 'Your details have been updated — your existing Registration ID remains the same.'
          : 'Registration Successful!'),
      summary: {
        candidateName: payload.candidateName,
        fatherName: payload.fatherName,
        qualificationLabel: getQualificationLabel(payload.qualification),
        streamLabel: getStreamLabel(payload.qualification, payload.streamTrade),
        otherDetails: payload.streamTrade === 'Other' ? payload.otherDetails : '',
        experienceLabel,
        timestampLabel: formatDisplayDateTime(timestamp),
      },
    };
  }

  return {
    status: 'error',
    busy: Boolean(api.busy),
    message: api.message || 'Unable to submit your registration. Please try again.',
  };
}

