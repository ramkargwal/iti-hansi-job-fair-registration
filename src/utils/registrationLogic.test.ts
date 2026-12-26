import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { EVENT_CONFIG, formatEventDocumentTitle, isLongEventTitle } from '../eventConfig';
import { buildSlipDetailRows, buildSlipFilename, formatSlipQualification } from './slipImage';
import {
  DEFAULT_SCRIPT_URL,
  EXPERIENCE_STATUS_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  GENDER_OPTIONS,
  HARYANA_DISTRICTS,
  INSTITUTION_LABELS,
  ITI_NAME_OPTIONS,
  QUALIFICATION_OPTIONS,
  SHEET_HEADERS,
  STATE_OPTIONS,
  UPDATE_LOG_HEADERS,
  VERHOEFF_D,
  VERHOEFF_INV,
  VERHOEFF_P,
  buildSubmissionPayload,
  calculateAgeYears,
  computeRetryDelayMs,
  computeSubmissionFingerprint,
  createEmptyDemoStore,
  createEmptyFormData,
  formatRegistrationId,
  generateRequestId,
  getGenderLabel,
  getLiveFieldFeedback,
  getQualificationLabel,
  getStreamLabel,
  isRetryableHttpStatus,
  isValidISODate,
  isValidScriptUrl,
  mapApiResponseToSubmissionResult,
  normalizeMobile,
  processRegistrationInStore,
  sanitizeForSheet,
  shouldRetryApiResponse,
  toTitleCase,
  validateFormData,
  validateVerhoeff,
} from './registrationLogic';

function makeValidVerhoeffString(prefix11: string): string {
  let c = 0;
  const reversed = prefix11.split('').reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][reversed[i]]];
  }
  return prefix11 + String(VERHOEFF_INV[c]);
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

test('Sheet headers match exact 23-column Sheet1 and 24-column Update_Log contracts', () => {
  assert.equal(SHEET_HEADERS.length, 23);
  assert.equal(SHEET_HEADERS[0], 'Serial_No');
  assert.equal(SHEET_HEADERS[1], 'Registration_ID');
  assert.equal(SHEET_HEADERS[5], 'DOB');
  assert.equal(SHEET_HEADERS[8], 'Aadhaar_No');
  assert.equal(SHEET_HEADERS[9], 'Mobile_No');
  assert.equal(SHEET_HEADERS[12], 'State');
  assert.equal(SHEET_HEADERS[13], 'District');
  assert.equal(SHEET_HEADERS[17], 'Institution_Name');
  assert.equal(SHEET_HEADERS[19], 'Experience_Status');
  assert.equal(SHEET_HEADERS[20], 'Experience_Years');
  assert.equal(SHEET_HEADERS[22], 'Status');
  assert.ok(!SHEET_HEADERS.includes('Sheet_Row' as never));
  assert.ok(!SHEET_HEADERS.includes('Percentage' as never));
  assert.equal(UPDATE_LOG_HEADERS.length, 24);
  assert.equal(UPDATE_LOG_HEADERS[0], 'Logged_At');
  assert.deepEqual(UPDATE_LOG_HEADERS.slice(1), [...SHEET_HEADERS]);
  assert.deepEqual(EXPERIENCE_STATUS_OPTIONS, [
    { label: 'Fresher', value: 'Fresher' },
    { label: 'Experienced', value: 'Experienced' },
  ]);
  assert.deepEqual(EXPERIENCE_YEARS_OPTIONS, [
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
  ]);
  assert.deepEqual(GENDER_OPTIONS, [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
  ]);
  assert.deepEqual(
    STATE_OPTIONS.map((s) => s.value),
    ['Haryana', 'Rajasthan', 'Punjab', 'Uttar Pradesh', 'Himachal Pradesh', 'Uttarakhand', 'Other'],
  );
  assert.equal(HARYANA_DISTRICTS.length, 23);
  assert.ok(HARYANA_DISTRICTS.includes('Hansi'));
  assert.ok(HARYANA_DISTRICTS.includes('Hisar'));
  assert.deepEqual(
    HARYANA_DISTRICTS,
    [...HARYANA_DISTRICTS].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })),
  );
  assert.equal(INSTITUTION_LABELS['10th'], 'School Name');
  assert.equal(INSTITUTION_LABELS['12th'], 'School Name');
  assert.equal(INSTITUTION_LABELS.ITI, 'ITI Name');
  assert.equal(INSTITUTION_LABELS.Diploma, 'Institute Name');
  assert.equal(INSTITUTION_LABELS.Graduation, 'Institute Name');
  assert.equal(ITI_NAME_OPTIONS.length, 16);
  assert.equal(ITI_NAME_OPTIONS[ITI_NAME_OPTIONS.length - 1], 'Other');
  assert.ok(ITI_NAME_OPTIONS.includes('Shri Ram Pvt. ITI (Hansi)'));
  assert.ok(ITI_NAME_OPTIONS.includes('Govt. ITI Hansi'));
  assert.deepEqual(
    ITI_NAME_OPTIONS.slice(0, -1),
    [...ITI_NAME_OPTIONS.slice(0, -1)].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })),
  );
});

test('QUALIFICATION_OPTIONS is 100% English, alphabetically sorted, no duplicates, and ends with Other', () => {
  for (const [key, list] of Object.entries(QUALIFICATION_OPTIONS)) {
    const values = list.map((item) => item.value);
    const labels = list.map((item) => item.label);
    assert.equal(new Set(values).size, values.length, `Duplicate value in ${key}`);
    assert.equal(new Set(labels).size, labels.length, `Duplicate label in ${key}`);
    assert.deepEqual(list[list.length - 1], { label: 'Other', value: 'Other' });
    const withoutOther = labels.slice(0, -1);
    const sorted = [...withoutOther].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    assert.deepEqual(withoutOther, sorted, `${key} options must be sorted alphabetically`);
    for (const label of labels) {
      assert.ok(!DEVANAGARI_RE.test(label), `Unexpected Devanagari in ${key}: ${label}`);
    }
  }
  assert.equal(QUALIFICATION_OPTIONS.ITI.length, 48);
  assert.equal(QUALIFICATION_OPTIONS.Graduation.length, 21);
  const itiValues = QUALIFICATION_OPTIONS.ITI.map((o) => o.value);
  for (const requiredTrade of [
    'Arch. Draughtsman',
    'Basic Cosmetology',
    'CAED',
    'CHNM',
    'COPA',
    'HSI',
    'Mechanic (RAC)',
    'MMV',
    'Plastic Processing Op.',
    'SOT (Embroidery)',
    'Steno (English)',
    'Steno (Hindi)',
    'Tech. Power Electronics',
  ]) {
    assert.ok(itiValues.includes(requiredTrade), `Missing trade: ${requiredTrade}`);
  }
  for (const trade of itiValues) {
    assert.ok(trade.length <= 25, `Trade name too long: ${trade} (${trade.length})`);
  }
});

test('Verhoeff checksum accepts valid 12-digit input starting 2-9 and rejects leading 0/1 or tampered digit', () => {
  const valid = makeValidVerhoeffString('23456789012');
  const lastDigit = Number(valid[11]);
  const tampered = valid.slice(0, 11) + String((lastDigit + 1) % 10);
  const leadingZero = makeValidVerhoeffString('00000000001');
  assert.equal(validateVerhoeff(valid), true);
  assert.equal(validateVerhoeff(tampered), false);
  assert.equal(validateVerhoeff(leadingZero), false);
  assert.equal(validateVerhoeff('12345'), false);
});

test('toTitleCase and calculateAgeYears behave accurately', () => {
  assert.equal(toTitleCase('amit kumar sharma'), 'Amit Kumar Sharma');
  assert.equal(toTitleCase('RAJESH '), 'Rajesh ');
  assert.equal(toTitleCase('s.k. verma'), 'S.K. Verma');
  assert.equal(calculateAgeYears('2012-12-25', '2026-12-25'), 14);
  assert.equal(calculateAgeYears('2012-12-26', '2026-12-25'), 13);
  assert.equal(isValidISODate('2004-02-29'), true);
  assert.equal(isValidISODate('2005-02-29'), false);
  assert.equal(isValidISODate('2025-02-31'), false);
  assert.equal(isValidISODate('2025-13-01'), false);
  assert.equal(isValidISODate('bad-date'), false);
});

test('getLiveFieldFeedback gives immediate valid/error status on typing and blur', () => {
  // DOB
  assert.equal(getLiveFieldFeedback('dob', '', { todayISO: '2026-12-25', isBlur: false }), null);
  assert.deepEqual(getLiveFieldFeedback('dob', '', { todayISO: '2026-12-25', isBlur: true }), {
    tone: 'error',
    message: 'Please select your date of birth.',
  });
  assert.deepEqual(getLiveFieldFeedback('dob', '2015-01-01', { todayISO: '2026-12-25' }), {
    tone: 'error',
    message: 'Minimum age not qualified (minimum 14 years required).',
  });
  assert.deepEqual(getLiveFieldFeedback('dob', '2004-05-15', { todayISO: '2026-12-25' }), {
    tone: 'valid',
    message: 'Valid age (22 years).',
  });

  // Mobile
  assert.equal(getLiveFieldFeedback('mobile', '98765', { isBlur: false }), null);
  assert.deepEqual(getLiveFieldFeedback('mobile', '98765', { isBlur: true }), {
    tone: 'error',
    message: 'Wrong mobile number.',
  });
  assert.deepEqual(getLiveFieldFeedback('mobile', '1234', { isBlur: false }), {
    tone: 'error',
    message: 'Wrong mobile number.',
  });
  assert.deepEqual(getLiveFieldFeedback('mobile', '9999999999', { isBlur: false }), {
    tone: 'error',
    message: 'Wrong mobile number.',
  });
  assert.deepEqual(getLiveFieldFeedback('mobile', '9876543210', { isBlur: false }), {
    tone: 'valid',
    message: 'Valid mobile number.',
  });

  // Email
  assert.equal(getLiveFieldFeedback('email', 'amit@', { isBlur: false }), null);
  assert.deepEqual(getLiveFieldFeedback('email', 'amit@', { isBlur: true }), {
    tone: 'error',
    message: 'Wrong email ID.',
  });
  assert.deepEqual(getLiveFieldFeedback('email', 'amit@example.com', { isBlur: false }), {
    tone: 'valid',
    message: 'Valid email ID.',
  });

  // Aadhaar
  assert.equal(getLiveFieldFeedback('aadhaar', '', { isBlur: true }), null);
  assert.equal(getLiveFieldFeedback('aadhaar', '23456', { isBlur: false }), null);
  assert.deepEqual(getLiveFieldFeedback('aadhaar', '23456', { isBlur: true }), {
    tone: 'error',
    message: 'Aadhaar number must be exactly 12 digits.',
  });
  assert.deepEqual(getLiveFieldFeedback('aadhaar', '0123', { isBlur: false }), {
    tone: 'error',
    message: 'Invalid Aadhaar number. Please check all 12 digits.',
  });
  const validAadhaar = makeValidVerhoeffString('23456789012');
  assert.deepEqual(getLiveFieldFeedback('aadhaar', validAadhaar, { isBlur: false }), {
    tone: 'valid',
    message: 'Valid 12-digit Aadhaar number.',
  });
  const tampered = validAadhaar.slice(0, 11) + String((Number(validAadhaar[11]) + 1) % 10);
  assert.deepEqual(getLiveFieldFeedback('aadhaar', tampered, { isBlur: false }), {
    tone: 'error',
    message: 'Invalid Aadhaar number. Please check all 12 digits.',
  });
});

test('normalizeMobile and sanitizeForSheet behave accurately', () => {
  assert.equal(normalizeMobile('+91 98765-43210'), '9876543210');
  assert.equal(normalizeMobile('09876543210'), '9876543210');
  assert.equal(sanitizeForSheet('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(sanitizeForSheet('Amit Sharma'), 'Amit Sharma');
});

test('validateFormData enforces English error messages and all rules', () => {
  const emptyErrors = validateFormData(createEmptyFormData(), { todayISO: '2026-12-25' });
  for (const msg of Object.values(emptyErrors)) {
    assert.ok(msg && !DEVANAGARI_RE.test(msg), `Non-English error: ${msg}`);
  }
  assert.ok(emptyErrors.candidateName);
  assert.ok(emptyErrors.category);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.mobile);
  assert.equal(emptyErrors.aadhaar, undefined);

  const valid = createEmptyFormData();
  valid.candidateName = 'Amit Sharma';
  valid.fatherName = 'Rajesh Sharma';
  valid.dob = '2004-05-15';
  valid.gender = 'Male';
  valid.category = 'General';
  valid.mobile = '9876543210';
  valid.email = 'amit.sharma@example.com';
  valid.address = 'Street 2, Hansi';
  valid.state = 'Haryana';
  valid.district = 'Hansi';
  valid.qualification = 'ITI';
  valid.streamTrade = 'Welder';
  valid.institutionName = 'Govt. ITI Hansi';
  valid.passoutYear = '2025';
  valid.experienceStatus = 'Fresher';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});

  valid.experienceStatus = '';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).experienceStatus,
    'Please select your experience status.',
  );
  valid.experienceStatus = 'Experienced';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).experienceYears,
    'Please select your years of experience.',
  );
  valid.experienceYears = 'More than 10 Years';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});
  valid.experienceYears = '3 Years';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});
  valid.experienceStatus = 'Fresher';
  valid.experienceYears = '';

  valid.district = '';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).district, 'Please select your district.');

  valid.state = 'Rajasthan';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});

  valid.state = 'Other';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});

  valid.state = '';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).state, 'Please select your state.');

  valid.state = 'Haryana';
  valid.district = 'Hisar';

  valid.institutionName = '';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).institutionName,
    'Please select your ITI name.',
  );
  valid.institutionName = 'Other';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).otherInstitutionName,
    'Please enter your ITI name.',
  );
  valid.otherInstitutionName = 'Custom Pvt. ITI';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});
  valid.institutionName = 'Govt. ITI Hansi';
  valid.otherInstitutionName = '';

  valid.dob = '2026-12-26';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).dob,
    'Date of birth cannot be a future date.',
  );
  valid.dob = '2012-12-26';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).dob,
    'Minimum age not qualified (minimum 14 years required).',
  );
  valid.dob = '2012-12-25';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).dob, undefined);
  valid.dob = '2004-05-15';

  valid.mobile = '9999999999';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).mobile, 'Wrong mobile number.');
  valid.mobile = '1234567890';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).mobile, 'Wrong mobile number.');
  valid.mobile = '9876543210';

  valid.email = 'bad..email@example.com';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).email, 'Wrong email ID.');
  valid.email = 'not-an-email';
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).email, 'Wrong email ID.');
  valid.email = 'amit.sharma@example.com';

  valid.aadhaar = '12345';
  assert.equal(
    validateFormData(valid, { todayISO: '2026-12-25' }).aadhaar,
    'Aadhaar number must be exactly 12 digits.',
  );
  valid.aadhaar = makeValidVerhoeffString('23456789012');
  assert.equal(validateFormData(valid, { todayISO: '2026-12-25' }).aadhaar, undefined);
  valid.aadhaar = '';

  valid.gender = 'Other';
  assert.ok(validateFormData(valid, { todayISO: '2026-12-25' }).gender);
  valid.gender = 'Female';

  valid.streamTrade = 'Other';
  assert.ok(validateFormData(valid, { todayISO: '2026-12-25' }).otherDetails);
  valid.otherDetails = 'Special Trade';
  assert.deepEqual(validateFormData(valid, { todayISO: '2026-12-25' }), {});
});

test('processRegistrationInStore mirrors Code.gs new, update with backup log, locked privacy, and honeypot', () => {
  const form = createEmptyFormData();
  form.candidateName = 'Sumit Verma';
  form.fatherName = 'Suresh Verma';
  form.dob = '2003-08-20';
  form.gender = 'Male';
  form.category = 'OBC';
  form.mobile = '9812345678';
  form.email = 'sumit.verma@example.com';
  form.address = 'Ward 4, Hansi';
  form.state = 'Haryana';
  form.district = 'Hansi';
  form.qualification = 'ITI';
  form.streamTrade = 'Electrician';
  form.institutionName = 'Govt. ITI Hansi';
  form.passoutYear = '2024';
  form.experienceStatus = 'Experienced';
  form.experienceYears = '4 Years';

  const first = processRegistrationInStore(createEmptyDemoStore(), form, {
    now: new Date('2026-12-25T10:00:00.000Z'),
  });
  assert.equal(first.nextStore.records[0].data.State, 'Haryana');
  assert.equal(first.nextStore.records[0].data.District, 'Hansi');
  assert.equal(first.nextStore.records[0].data.Experience_Status, 'Experienced');
  assert.equal(first.nextStore.records[0].data.Experience_Years, '4 Years');
  assert.equal(first.result.status, 'success');
  assert.equal(first.result.registrationId, 'R0001');
  assert.equal(first.result.message, 'Registration Successful!');
  assert.equal(first.result.summary?.qualificationLabel, 'ITI');
  assert.equal(first.result.summary?.streamLabel, 'Electrician');
  assert.equal(first.result.summary?.experienceLabel, 'Experienced (4 Years)');

  const second = processRegistrationInStore(
    first.nextStore,
    { ...form, streamTrade: 'Fitter' },
    { now: new Date('2026-12-25T11:00:00.000Z') },
  );
  assert.equal(second.result.status, 'success');
  assert.equal(second.result.registrationId, 'R0002');
  assert.equal(second.result.serialNo, 2);
  assert.equal(second.nextStore.records.length, 2);
  assert.equal(second.nextStore.records[0].data.Stream_Trade_Degree, 'Electrician');
  assert.equal(second.nextStore.records[1].data.Stream_Trade_Degree, 'Fitter');
  assert.equal(second.nextStore.records[0].data.Mobile_No, second.nextStore.records[1].data.Mobile_No);

  const spam = processRegistrationInStore(second.nextStore, { ...form, website: 'http://spam.example' });
  assert.equal(spam.result.status, 'error');

  const nonHaryana = processRegistrationInStore(
    createEmptyDemoStore(),
    { ...form, state: 'Punjab', district: 'Hansi' },
    { now: new Date('2026-12-25T13:00:00.000Z') },
  );
  assert.equal(nonHaryana.result.status, 'success');
  assert.equal(nonHaryana.nextStore.records[0].data.State, 'Punjab');
  assert.equal(nonHaryana.nextStore.records[0].data.District, '');

  const customIti = processRegistrationInStore(
    createEmptyDemoStore(),
    { ...form, institutionName: 'Other', otherInstitutionName: 'My Local ITI' },
    { now: new Date('2026-12-25T14:00:00.000Z') },
  );
  assert.equal(customIti.result.status, 'success');
  assert.equal(customIti.nextStore.records[0].data.Institution_Name, 'My Local ITI');
});

test('English label lookups return clean English text', () => {
  assert.equal(getGenderLabel('Male'), 'Male');
  assert.equal(getQualificationLabel('ITI'), 'ITI');
  assert.equal(getStreamLabel('ITI', 'Welder'), 'Welder');
  assert.equal(getStreamLabel('Graduation', 'B.Tech / B.E.'), 'B.Tech / B.E.');
});

test('Deliverable standalone-index.html and Code.gs parse cleanly with zero duplicate mobile matching', () => {
  const html = fs.readFileSync('src/deliverables/standalone-index.html', 'utf8');
  assert.ok(html.includes('कृपया प्रतीक्षा करें...'));
  assert.ok(html.includes('आगे की प्रक्रिया के लिए कृपया नीचे से अपनी रजिस्ट्रेशन स्लिप डाउनलोड कर लें।'));
  assert.ok(html.includes('कृपया एक ही बार रजिस्ट्रेशन करें।'));
  assert.ok(html.includes('id="downloadSlipBtn"'));
  assert.ok(html.includes('id="downloadNotice"'));
  assert.ok(html.includes('Downloads या Gallery में चेक करें'));
  assert.ok(html.includes('CANDIDATE DETAILS'));
  assert.ok(html.includes('lastSlipDetails'));
  assert.ok(!html.includes('duplicateModal'));
  assert.ok(!html.includes('confirmUpdate'));
  assert.ok(!html.includes('status === "duplicate"'));
  assert.ok(!html.includes('slipSerialNo'));
  assert.ok(!html.includes('slipSummaryTable'));
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'standalone-index.html must contain inline script');
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1], { filename: 'standalone-index.js' }));
  assert.ok(!html.includes('no-cors'));
  assert.ok(!html.includes('TKT-'));
  assert.ok(!html.includes('id="percentage"'));
  assert.ok(!html.includes('name="gender" value="Other"'));
  const scriptUrlMatch = html.match(/scriptUrl:\s*"([^"]+)"/);
  assert.ok(scriptUrlMatch, 'standalone-index.html must declare EVENT_CONFIG.scriptUrl');
  const scriptUrlValue = scriptUrlMatch[1];
  assert.ok(
    scriptUrlValue === 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_EXEC_URL_HERE' || isValidScriptUrl(scriptUrlValue),
    'EVENT_CONFIG.scriptUrl must be the placeholder or a valid Google Apps Script /exec URL',
  );
  assert.ok(html.includes('const EVENT_CONFIG = {'));
  assert.ok(html.includes('id="headerInstitute"'));
  assert.ok(html.includes('id="headerEvent"'));
  assert.ok(html.includes('id="headerDate"'));

  const gs = fs.readFileSync('src/deliverables/Code.gs', 'utf8');
  assert.ok(!DEVANAGARI_RE.test(gs), 'Code.gs must be 100% English');
  assert.ok(!gs.includes('existingRowIndex'));
  assert.ok(!gs.includes('confirmUpdate'));
  assert.ok(!gs.includes('status: "duplicate"'));
  assert.ok(!gs.includes('ALLOW_UPDATES'));
  assert.doesNotThrow(() => new vm.Script(gs, { filename: 'Code.gs' }));
  assert.ok(gs.includes('const EVENT_NAME = "Mega Job Fair";'));
  assert.ok(gs.includes('const REG_PREFIX = "R";'));
  assert.ok(gs.includes('if (lastRow <= 1)'));
  assert.ok(gs.includes('const REGISTRATION_OPEN = true;'));
  assert.ok(gs.includes('function isRegistrationOpen()'));
  assert.ok(gs.includes('function closeRegistration()'));
  assert.ok(gs.includes('function openRegistration()'));
  assert.ok(gs.includes('function resetRegistrationCounter()'));
  assert.ok(html.includes('id="registrationClosedCard"'));
  assert.ok(!gs.includes('Sheet_Row'));
  assert.ok(!gs.includes('"Percentage"'));
  assert.ok(gs.includes('const ALLOWED_GENDER = ["Male", "Female"];'));
  assert.ok(gs.includes('const ALLOWED_CATEGORY = ["General", "OBC", "SC", "ST", "EWS"];'));
  assert.ok(html.includes('id="state"'));
  assert.ok(html.includes('id="districtWrap"'));
  assert.ok(html.includes('"Hansi"'));
  assert.ok(html.includes('id="itiName"'));
  assert.ok(html.includes('id="otherInstitutionName"'));
  assert.ok(html.includes('Shri Ram Pvt. ITI (Hansi)'));
  assert.ok(gs.includes('ITI_NAME_OPTIONS'));
  assert.ok(gs.includes('Shri Ram Pvt. ITI (Hansi)'));
  assert.ok(html.includes('id="institutionName"'));
  assert.ok(gs.includes('"State"'));
  assert.ok(gs.includes('"Institution_Name"'));
  assert.ok(gs.includes('ALLOWED_STATES'));
  assert.ok(gs.includes('HARYANA_DISTRICTS'));
  assert.ok(html.includes('<label for="category">Category <span class="req">*</span></label>'));
  assert.ok(html.includes('<label for="email">Email ID <span class="req">*</span></label>'));
  assert.ok(!html.includes('VERHOEFF_INV'));
  assert.ok(!html.includes('input[type="number"]'));
  assert.ok(!gs.includes('VERHOEFF_INV'));
  assert.ok(html.includes('isValidISODate'));
  assert.ok(gs.includes('isValidISODate'));
  assert.ok(html.includes('id="experienceYears"'));
  assert.ok(html.includes('More than 10 Years'));
  assert.ok(gs.includes('"Experience_Status"'));
  assert.ok(gs.includes('"Experience_Years"'));
  assert.ok(gs.includes('More than 10 Years'));
});

test('Apps Script URL validator, payload builder, and response mapper match Code.gs contract', () => {
  assert.equal(isValidScriptUrl(DEFAULT_SCRIPT_URL), true);
  assert.equal(isValidScriptUrl('PASTE_YOUR_GOOGLE_APPS_SCRIPT_EXEC_URL_HERE'), false);
  assert.equal(isValidScriptUrl('https://example.com/exec'), false);

  const form = {
    ...createEmptyFormData(),
    candidateName: 'ravi kumar',
    fatherName: 'suresh kumar',
    dob: '2002-05-10',
    gender: 'Male',
    category: 'OBC',
    mobile: '+91 9876543210',
    email: 'ravi@example.com',
    address: 'Main Bazaar, Hansi',
    state: 'Haryana',
    district: 'Hansi',
    qualification: 'ITI',
    streamTrade: 'Other',
    otherDetails: 'CNC Operator',
    institutionName: 'Other',
    otherInstitutionName: 'Model ITI Hansi',
    passoutYear: '2024',
    experienceStatus: 'Experienced',
    experienceYears: '2 Years',
  };

  const payload = buildSubmissionPayload(form);
  assert.equal(payload.candidateName, 'Ravi Kumar');
  assert.equal(payload.fatherName, 'Suresh Kumar');
  assert.equal(payload.mobile, '9876543210');
  assert.equal(payload.district, 'Hansi');
  assert.equal(payload.institutionName, 'Other');
  assert.equal(payload.otherInstitutionName, 'Model ITI Hansi');
  assert.equal(payload.otherDetails, 'CNC Operator');
  assert.equal(payload.experienceYears, '2 Years');

  const outsidePayload = buildSubmissionPayload({
    ...form,
    state: 'Rajasthan',
    district: 'Hansi',
    experienceStatus: 'Fresher',
  });
  assert.equal(outsidePayload.district, '');
  assert.equal(outsidePayload.experienceYears, '');

  const successResult = mapApiResponseToSubmissionResult(
    {
      status: 'success',
      registrationId: 'R0001',
      serialNo: 1,
      submittedAt: '2026-12-25T08:00:00.000Z',
    },
    payload,
  );
  assert.equal(successResult.status, 'success');
  assert.equal(successResult.registrationId, 'R0001');
  assert.equal(successResult.serialNo, 1);
  assert.equal(successResult.summary?.experienceLabel, 'Experienced (2 Years)');

  const lockedResult = mapApiResponseToSubmissionResult(
    { status: 'locked', registrationId: 'R0001', serialNo: '1' },
    payload,
  );
  assert.equal(lockedResult.status, 'locked');
  assert.equal(lockedResult.serialNo, 1);
  assert.equal(lockedResult.summary, undefined);

  assert.equal('confirmUpdate' in payload, false);

  const errorResult = mapApiResponseToSubmissionResult(
    { status: 'error', busy: true, message: 'Server is busy' },
    payload,
  );
  assert.equal(errorResult.status, 'error');
  assert.equal(errorResult.busy, true);
  assert.equal(errorResult.message, 'Server is busy');
});

test('EVENT_CONFIG supports switching events cleanly with title sizing and document title helpers', () => {
  assert.equal(EVENT_CONFIG.instituteName, 'Government ITI Hansi');
  assert.equal(isValidScriptUrl(EVENT_CONFIG.scriptUrl), true);
  assert.equal(isLongEventTitle('Mega Job Fair'), false);
  assert.equal(isLongEventTitle('Pradhan Mantri National Apprenticeship Mela'), true);
  assert.equal(
    formatEventDocumentTitle({
      instituteName: 'Government ITI Hansi',
      eventName: 'Pradhan Mantri National Apprenticeship Mela',
    }),
    'Government ITI Hansi — Pradhan Mantri National Apprenticeship Mela',
  );
  assert.equal(
    formatEventDocumentTitle({ instituteName: '', eventName: 'Job Fair' }),
    'Job Fair',
  );
  assert.equal(typeof EVENT_CONFIG.registrationOpen, 'boolean');
  assert.ok(EVENT_CONFIG.registrationClosedMessage.length > 0);
  const closedMapped = mapApiResponseToSubmissionResult(
    { status: 'closed', message: 'Event ended.' },
    createEmptyFormData() as unknown as Record<string, string>,
  );
  assert.equal(closedMapped.status, 'closed');
  assert.equal(closedMapped.message, 'Event ended.');
});

test('Retry, backoff, idempotency fingerprint, and 5-digit ID helpers behave accurately', () => {
  // ID formatting never wraps past 9999
  assert.equal(formatRegistrationId(1), 'R0001');
  assert.equal(formatRegistrationId(9999), 'R9999');
  assert.equal(formatRegistrationId(10000), 'R10000');
  assert.equal(formatRegistrationId(12345), 'R12345');

  // Unique request IDs match Code.gs sanitizer constraints
  const idA = generateRequestId();
  const idB = generateRequestId();
  assert.notEqual(idA, idB);
  assert.match(idA, /^[A-Za-z0-9_-]{8,80}$/);
  assert.match(idB, /^[A-Za-z0-9_-]{8,80}$/);

  // Fingerprint ignores requestId and website honeypot, and detects real edits
  const basePayload = { candidateName: 'Amit', mobile: '9876543210', qualification: 'ITI' };
  assert.equal(
    computeSubmissionFingerprint({ ...basePayload, requestId: 'req-1', website: '' }),
    computeSubmissionFingerprint({ ...basePayload, requestId: 'req-2', website: 'bot' }),
  );
  assert.notEqual(
    computeSubmissionFingerprint(basePayload),
    computeSubmissionFingerprint({ ...basePayload, mobile: '9876543211' }),
  );

  // Exponential backoff with jitter prevents thundering-herd spikes
  assert.equal(computeRetryDelayMs(1, () => 0), 1500);
  assert.equal(computeRetryDelayMs(1, () => 1), 2500);
  assert.equal(computeRetryDelayMs(2, () => 0), 3000);
  assert.equal(computeRetryDelayMs(2, () => 1), 4500);
  assert.equal(computeRetryDelayMs(3, () => 0), 6000);
  assert.equal(computeRetryDelayMs(3, () => 1), 8000);

  // Only transient HTTP errors and busy flags are retryable
  assert.equal(isRetryableHttpStatus(408), true);
  assert.equal(isRetryableHttpStatus(429), true);
  assert.equal(isRetryableHttpStatus(500), true);
  assert.equal(isRetryableHttpStatus(503), true);
  assert.equal(isRetryableHttpStatus(400), false);
  assert.equal(isRetryableHttpStatus(403), false);
  assert.equal(isRetryableHttpStatus(404), false);

  assert.equal(shouldRetryApiResponse({ status: 'error', busy: true }), true);
  assert.equal(shouldRetryApiResponse({ status: 'error', busy: false }), false);
  assert.equal(shouldRetryApiResponse({ status: 'closed' }), false);
  assert.equal(shouldRetryApiResponse({ status: 'success', registrationId: 'R0001' }), false);
});

test('Code.gs VM simulation handles 1,000+ append-only submissions, row expansion, no skipped IDs, IST timestamps, JSON+query payload, and flush-before-unlock', () => {
  const gs = fs.readFileSync('src/deliverables/Code.gs', 'utf8');
  const rows: string[][] = [];
  const propsMap = new Map<string, string>();
  const cacheMap = new Map<string, string>();
  const formattedRanges: Array<{ startRow: number; col: number; numRows: number; format: string }> = [];
  const insertRowsCalls: Array<{ afterPosition: number; howMany: number }> = [];
  const errorLogs: string[] = [];
  let maxRowsCount = 1000; // Default new Google Sheet size!
  let lockHeld = false;
  let lockAttempts = 0;
  let lastLockWaitMs = 0;
  let lockBusyMode = false;
  let cacheFailMode = false;
  let writeFailOnce = false;
  let flushCallsWhileLocked = 0;
  let totalFlushCalls = 0;
  let pendingRowBuffer: { row: number; values: string[][] } | null = null;

  const mockSheet = {
    getLastRow: () => rows.length,
    getMaxRows: () => maxRowsCount,
    insertRowsAfter: (afterPosition: number, howMany: number) => {
      insertRowsCalls.push({ afterPosition, howMany });
      maxRowsCount += howMany;
    },
    insertSheet: () => mockSheet,
    setFrozenRows: () => {},
    getRange: (row: number, col: number, numRows: number, numCols: number) => ({
      setValues: (vals: string[][]) => {
        if (row > maxRowsCount) {
          throw new Error(`Cell reference out of bounds: row ${row} > maxRows ${maxRowsCount}`);
        }
        if (writeFailOnce) {
          writeFailOnce = false;
          throw new Error('Simulated transient Sheets write failure');
        }
        if (row === 1 && numRows === 1 && rows.length === 0) {
          rows[0] = vals[0].slice();
        } else {
          // Simulate Sheets buffering until flush()
          pendingRowBuffer = { row, values: vals.map((r) => r.slice()) };
        }
      },
      getValues: () => {
        const out: string[][] = [];
        for (let i = 0; i < numRows; i++) {
          const r = rows[row - 1 + i] || [];
          out.push(r.slice(col - 1, col - 1 + numCols));
        }
        return out;
      },
      setFontWeight: function () { return this; },
      setBackground: function () { return this; },
      setFontColor: function () { return this; },
      setNumberFormat: function (format: string) {
        formattedRanges.push({ startRow: row, col, numRows, format });
        return this;
      },
    }),
  };

  const sandbox = {
    console: {
      error: (...args: unknown[]) => { errorLogs.push(args.map(String).join(' ')); },
      log: () => {},
    },
    Date,
    Math,
    JSON,
    Object,
    String,
    Number,
    Array,
    RegExp,
    parseInt,
    isNaN,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name: string) => (name === 'Sheet1' ? mockSheet : null),
        insertSheet: () => mockSheet,
      }),
      flush: () => {
        totalFlushCalls++;
        if (lockHeld) flushCallsWhileLocked++;
        if (pendingRowBuffer) {
          rows[pendingRowBuffer.row - 1] = pendingRowBuffer.values[0];
          pendingRowBuffer = null;
        }
      },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => propsMap.get(k) ?? null,
        setProperty: (k: string, v: string) => { propsMap.set(k, v); },
      }),
    },
    CacheService: {
      getScriptCache: () => {
        if (cacheFailMode) throw new Error('Cache outage');
        return {
          get: (k: string) => cacheMap.get(k) ?? null,
          put: (k: string, v: string) => { cacheMap.set(k, v); },
        };
      },
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: (ms: number) => {
          lockAttempts++;
          lastLockWaitMs = ms;
          if (lockBusyMode) return false;
          lockHeld = true;
          return true;
        },
        releaseLock: () => {
          lockHeld = false;
        },
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON', TEXT: 'TEXT' },
      createTextOutput: (text: string) => ({
        text,
        setMimeType: function () { return this; },
        getContent: function () { return text; },
      }),
    },
    Session: { getScriptTimeZone: () => 'UTC' },
    Utilities: {
      formatDate: (_date: Date, tz: string, pattern: string) => {
        assert.equal(tz, 'Asia/Kolkata');
        return pattern === 'yyyy-MM-dd' ? '2026-12-25' : '2026-12-25 14:35:20';
      },
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(gs, sandbox);

  const post = (parameter: Record<string, string>) => {
    const out = (sandbox as unknown as { doPost: (e: { parameter: Record<string, string> }) => { getContent: () => string } }).doPost({ parameter });
    return JSON.parse(out.getContent()) as {
      status: string;
      registrationId?: string;
      serialNo?: number;
      submittedAt?: string;
      busy?: boolean;
      deduplicated?: boolean;
      message?: string;
    };
  };

  const baseParam = {
    candidateName: 'Amit Sharma',
    fatherName: 'Rajesh Sharma',
    dob: '2004-05-15',
    gender: 'Male',
    category: 'General',
    aadhaar: '',
    mobile: '9876543210',
    email: 'amit@example.com',
    address: 'Street 1, Hansi',
    state: 'Haryana',
    district: 'Hansi',
    qualification: 'ITI',
    streamTrade: 'Electrician',
    otherDetails: '',
    institutionName: 'Govt. ITI Hansi',
    otherInstitutionName: '',
    passoutYear: '2024',
    experienceStatus: 'Fresher',
    experienceYears: '',
    website: '',
  };

  // 0. parsePayload merges query params with JSON postData body properly
  const parsePayloadFn = (sandbox as unknown as { parsePayload: (e: unknown) => Record<string, string> }).parsePayload;
  const mergedPayload = parsePayloadFn({
    parameter: { source: 'web', mobile: '9999999999' },
    postData: {
      type: 'application/json',
      contents: JSON.stringify({ candidateName: 'Json Candidate', mobile: '9876543210' }),
    },
  });
  assert.equal(mergedPayload.source, 'web');
  assert.equal(mergedPayload.candidateName, 'Json Candidate');
  assert.equal(mergedPayload.mobile, '9876543210');

  // 1. Invalid submission is rejected BEFORE acquiring the lock
  const lockBeforeInvalid = lockAttempts;
  const badRes = post({ ...baseParam, mobile: '12345', requestId: 'bad-req-0001' });
  assert.equal(badRes.status, 'error');
  assert.equal(lockAttempts, lockBeforeInvalid, 'Invalid request must not acquire script lock');

  // 2. First valid submission auto-runs setupSheet(): expands 1,000 -> 3,000 rows,
  // formats DOB/Aadhaar/Mobile as "@", uses 8-10s lock wait, writes IST Submitted_At, and flushes inside lock
  const r1 = post({ ...baseParam, requestId: 'req-candidate-0001' });
  assert.equal(r1.status, 'success');
  assert.equal(r1.registrationId, 'R0001');
  assert.equal(r1.serialNo, 1);
  assert.equal(r1.submittedAt, '2026-12-25 14:35:20');
  assert.equal(rows[1][2], '2026-12-25 14:35:20');
  assert.ok(lastLockWaitMs >= 8000 && lastLockWaitMs <= 10000, `Unexpected LOCK_WAIT_MS: ${lastLockWaitMs}`);
  assert.equal(maxRowsCount, 3000);
  assert.equal(insertRowsCalls[0].afterPosition, 1000);
  assert.equal(insertRowsCalls[0].howMany, 2000);
  assert.deepEqual(
    formattedRanges.slice(0, 3),
    [
      { startRow: 1, col: 6, numRows: 3000, format: '@' },
      { startRow: 1, col: 9, numRows: 3000, format: '@' },
      { startRow: 1, col: 10, numRows: 3000, format: '@' },
    ],
  );
  assert.equal(flushCallsWhileLocked, 1);
  assert.equal(rows.length, 2); // header + 1 row

  // 3. Accidental double-submit / retry with SAME requestId returns R0001 without adding a row
  const r1Retry = post({ ...baseParam, requestId: 'req-candidate-0001' });
  assert.equal(r1Retry.status, 'success');
  assert.equal(r1Retry.registrationId, 'R0001');
  assert.equal(r1Retry.deduplicated, true);
  assert.equal(rows.length, 2);

  // 4. Simulated sheet write failure logs console.error and does NOT skip R0002
  writeFailOnce = true;
  const failedWrite = post({ ...baseParam, requestId: 'req-candidate-0002' });
  assert.equal(failedWrite.status, 'error');
  assert.equal(failedWrite.busy, true);
  assert.equal(propsMap.get('LAST_REG_NO'), '1');
  assert.equal(errorLogs.length, 1);
  assert.match(errorLogs[0], /Simulated transient Sheets write failure/);

  // 5. Retry after failed write receives R0002 (no skipped ID!)
  const r2 = post({ ...baseParam, requestId: 'req-candidate-0002' });
  assert.equal(r2.status, 'success');
  assert.equal(r2.registrationId, 'R0002');
  assert.equal(r2.serialNo, 2);
  assert.equal(rows.length, 3);

  // 6. Simulate CacheService outage — submission still succeeds cleanly
  cacheFailMode = true;
  const r3 = post({ ...baseParam, requestId: 'req-candidate-0003' });
  assert.equal(r3.status, 'success');
  assert.equal(r3.registrationId, 'R0003');
  cacheFailMode = false;

  // 7. Simulate lock busy — returns busy: true so client retries with backoff
  lockBusyMode = true;
  const busyRes = post({ ...baseParam, requestId: 'req-candidate-0004' });
  assert.equal(busyRes.status, 'error');
  assert.equal(busyRes.busy, true);
  lockBusyMode = false;

  // 8. Run to 1,000 total unique candidate rows (997 more), mixing duplicate retries
  const seenIds = new Set<string>(['R0001', 'R0002', 'R0003']);
  for (let i = 4; i <= 1000; i++) {
    const reqId = `burst-req-${String(i).padStart(4, '0')}`;
    const res = post({ ...baseParam, requestId: reqId });
    assert.equal(res.status, 'success');
    assert.ok(res.registrationId);
    assert.equal(seenIds.has(res.registrationId!), false, `Duplicate ID generated: ${res.registrationId}`);
    seenIds.add(res.registrationId!);

    // Every 25th submission, simulate a timeout-triggered duplicate retry
    if (i % 25 === 0) {
      const retry = post({ ...baseParam, requestId: reqId });
      assert.equal(retry.status, 'success');
      assert.equal(retry.registrationId, res.registrationId);
      assert.equal(retry.deduplicated, true);
    }
  }
  assert.equal(seenIds.size, 1000);
  assert.equal(rows.length, 1001); // 1 header + 1,000 rows
  assert.equal(seenIds.has('R1000'), true);
  assert.equal(flushCallsWhileLocked, totalFlushCalls);

  // 9. Verify auto row expansion (+500 rows with "@" plain-text formatting) when lastRow + 1 > maxRows
  maxRowsCount = 1001; // force exact boundary at next submission (targetRow 1002 > 1001)
  const formatCountBeforeGrow = formattedRanges.length;
  const r1001 = post({ ...baseParam, requestId: 'burst-grow-1001' });
  assert.equal(r1001.status, 'success');
  assert.equal(r1001.registrationId, 'R1001');
  assert.equal(maxRowsCount, 1501);
  assert.deepEqual(
    formattedRanges.slice(formatCountBeforeGrow),
    [
      { startRow: 1002, col: 6, numRows: 500, format: '@' },
      { startRow: 1002, col: 9, numRows: 500, format: '@' },
      { startRow: 1002, col: 10, numRows: 500, format: '@' },
    ],
  );

  // 10. formatRegId stays collision-free past 9999
  const fmt = (sandbox as unknown as { formatRegId: (n: number) => string }).formatRegId;
  assert.equal(fmt(9999), 'R9999');
  assert.equal(fmt(10000), 'R10000');

  // 11. closeRegistration / openRegistration update cache instantly
  (sandbox as unknown as { closeRegistration: () => void }).closeRegistration();
  assert.equal(post({ ...baseParam, requestId: 'after-close-0001' }).status, 'closed');
  assert.equal(rows.length, 1002);
  (sandbox as unknown as { openRegistration: () => void }).openRegistration();
  assert.equal(post({ ...baseParam, requestId: 'after-open-0001' }).registrationId, 'R1002');
});

test('buildSlipFilename and buildSlipDetailRows format downloaded slip details cleanly', () => {
  assert.equal(buildSlipFilename('R0001', 'Mega Job Fair'), 'Mega-Job-Fair-R0001.png');
  assert.equal(
    buildSlipFilename('R1234', 'Pradhan Mantri National Apprenticeship Mela'),
    'Pradhan-Mantri-National-Apprenticeship-Mela-R1234.png',
  );
  assert.equal(buildSlipFilename('R0005', '  !!!  '), 'Registration-Slip-R0005.png');
  assert.equal(buildSlipFilename('', 'Job Fair'), 'Job-Fair-SLIP.png');

  assert.equal(
    formatSlipQualification({ qualificationLabel: 'ITI', streamLabel: 'Electrician' }),
    'ITI — Electrician',
  );
  assert.equal(
    formatSlipQualification({
      qualificationLabel: 'ITI',
      streamLabel: 'Other',
      otherDetails: 'CNC Operator',
    }),
    'ITI — Other (CNC Operator)',
  );
  assert.deepEqual(
    buildSlipDetailRows({
      candidateName: 'Amit Kumar',
      fatherName: 'Rajesh Kumar',
      qualificationLabel: 'ITI',
      streamLabel: 'Electrician',
      experienceLabel: 'Experienced (4 Years)',
    }),
    [
      { label: 'Candidate Name', value: 'Amit Kumar' },
      { label: "Father's Name", value: 'Rajesh Kumar' },
      { label: 'Qualification', value: 'ITI — Electrician' },
      { label: 'Experience', value: 'Experienced (4 Years)' },
    ],
  );
  assert.deepEqual(buildSlipDetailRows(undefined), []);
});


