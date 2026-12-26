// =====================================================================
// EVENT CONFIGURATION — Update these lines for a new event
// =====================================================================
const EVENT_NAME = "Mega Job Fair";
const EVENT_DATE = "28 December 2026";
const SHEET_NAME = "Sheet1";
const REG_PREFIX = "R";

// Change to true to make Aadhaar Number mandatory
const AADHAAR_REQUIRED = false;

// Default open/closed state (you can also toggle instantly without redeploying
// by running closeRegistration() or openRegistration() from the Run dropdown).
const REGISTRATION_OPEN = true;
const REGISTRATION_CLOSED_MESSAGE = "Online registration for this event is now closed. Please check back for upcoming events.";

// High-traffic reliability settings (tuned for ~1,000+ registrations/hour bursts)
const REQUEST_CACHE_PREFIX = "REQ_";
const REQUEST_CACHE_TTL_SECONDS = 21600; // 6 hours (Apps Script max)
const REG_OPEN_CACHE_KEY = "REG_OPEN_STATUS";
const REG_OPEN_CACHE_TTL_SECONDS = 60;
const LOCK_WAIT_MS = 9000;
const INITIAL_SHEET_ROWS = 3000;
const ROW_GROWTH_CHUNK = 500;
const EVENT_TIMEZONE = "Asia/Kolkata";

const SHEET_HEADERS = [
  "Serial_No",
  "Registration_ID",
  "Submitted_At",
  "Candidate_Name",
  "Father_Name",
  "DOB",
  "Gender",
  "Category",
  "Aadhaar_No",
  "Mobile_No",
  "Email_ID",
  "Full_Address",
  "State",
  "District",
  "Qualification",
  "Stream_Trade_Degree",
  "Other_Details",
  "Institution_Name",
  "Passout_Year",
  "Experience_Status",
  "Experience_Years",
  "Updated_At",
  "Status"
];

const ALLOWED_GENDER = ["Male", "Female"];
const ALLOWED_CATEGORY = ["General", "OBC", "SC", "ST", "EWS"];
const ALLOWED_EXPERIENCE_STATUS = ["Fresher", "Experienced"];
const ALLOWED_EXPERIENCE_YEARS = [
  "1 Year", "2 Years", "3 Years", "4 Years", "5 Years",
  "6 Years", "7 Years", "8 Years", "9 Years", "10 Years",
  "More than 10 Years"
];
const ALLOWED_STATES = ["Haryana", "Rajasthan", "Punjab", "Uttar Pradesh", "Himachal Pradesh", "Uttarakhand", "Other"];
const HARYANA_DISTRICTS = [
  "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad",
  "Gurugram", "Hansi", "Hisar", "Jhajjar", "Jind",
  "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh",
  "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak",
  "Sirsa", "Sonipat", "Yamunanagar"
];
const ITI_NAME_OPTIONS = [
  "Govt. ITI (Women) Adampur", "Govt. ITI (Women) Hansi", "Govt. ITI (Women) Hisar",
  "Govt. ITI Adampur", "Govt. ITI Baklana", "Govt. ITI Balsamand",
  "Govt. ITI Barwala", "Govt. ITI Hansi", "Govt. ITI Hisar",
  "Govt. ITI Nalwa", "Govt. ITI Piyau Majra", "Govt. ITI Rakhi Shahpur",
  "Govt. ITI Surewala", "Sainik Pariwar Bhawan ITI Hisar", "Shri Ram Pvt. ITI (Hansi)",
  "Other"
];
const ALLOWED_QUALIFICATION_OPTIONS = {
  "10th": ["CBSE", "HBSE", "Other"],
  "12th": ["Arts", "Commerce", "Medical", "Non-Medical", "Other"],
  "ITI": [
    "Arch. Draughtsman", "Attendant Operator", "Basic Cosmetology", "CAED",
    "Carpenter", "CHNM", "COPA", "Dental Lab Technician",
    "Draughtsman (Civil)", "Draughtsman (Mech.)", "Dress Making", "Electrician",
    "Electronics Mechanic", "Fashion Design Tech.", "Fire Tech. & Safety", "Fitter",
    "Food Production (Gen.)", "Forger & Heat Treater", "Foundryman", "HSI",
    "ICTSM", "Instrument Mechanic", "Lab Assistant", "Machinist",
    "Mason", "Mech. Agri. Machinery", "Mech. Auto Elec.", "Mechanic (Diesel)",
    "Mechanic (RAC)", "Mechanic (Tractor)", "MMV", "Painter (Gen.)",
    "Plastic Processing Op.", "Plumber", "Pump Operator cum Mech.", "Sewing Technology",
    "Sheet Metal Worker", "Solar Tech. (Elec.)", "SOT (Embroidery)", "Steno (English)",
    "Steno (Hindi)", "Surveyor", "Tech. Power Electronics", "Tool & Die Maker",
    "Turner", "Welder", "Wireman", "Other"
  ],
  "Diploma": [
    "Automobile Engineering", "Chemical Engineering", "Civil Engineering",
    "Computer Science / IT", "D.Pharma", "Electrical Engineering",
    "Electronics and Communication", "Hotel Management", "Mechanical Engineering",
    "Textile Engineering", "Other"
  ],
  "Graduation": [
    "B.A.", "B.Arch", "B.Com.", "B.Ed.", "B.Lib", "B.P.Ed", "B.Pharm", "B.Sc.",
    "B.Sc. (Agriculture)", "B.Sc. (Nursing)", "B.Tech / B.E.", "B.Voc",
    "BAMS / BMS", "BBA", "BCA", "BDS", "BFA", "BHM", "LLB", "MBBS", "Other"
  ]
};

const VERHOEFF_D = [
  [0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],
  [3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],
  [6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],
  [9,8,7,6,5,4,3,2,1,0]
];
const VERHOEFF_P = [
  [0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],
  [8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],
  [2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]
];

function applyPlainTextFormats(sheet, startRow, numRows) {
  if (numRows <= 0) return;
  sheet.getRange(startRow, 6, numRows, 1).setNumberFormat("@");  // F: DOB
  sheet.getRange(startRow, 9, numRows, 1).setNumberFormat("@");  // I: Aadhaar_No
  sheet.getRange(startRow, 10, numRows, 1).setNumberFormat("@"); // J: Mobile_No
}

// Run once to initialize headers, pre-create 3,000 rows, and set plain-text columns.
// Never resets the LAST_REG_NO counter in PropertiesService.
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  const currentMaxRows = sheet.getMaxRows();
  if (currentMaxRows < INITIAL_SHEET_ROWS) {
    sheet.insertRowsAfter(currentMaxRows, INITIAL_SHEET_ROWS - currentMaxRows);
  }

  sheet.getRange(1, 1, 1, SHEET_HEADERS.length).setValues([SHEET_HEADERS]);
  sheet.getRange(1, 1, 1, SHEET_HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#0b4f8a")
    .setFontColor("#ffffff");
  sheet.setFrozenRows(1);

  applyPlainTextFormats(sheet, 1, sheet.getMaxRows());
}

// Optional: Run this manually ONLY if you want to restart IDs from R0001
// on the same Apps Script project after clearing old data rows.
function resetRegistrationCounter() {
  PropertiesService.getScriptProperties().setProperty("LAST_REG_NO", "0");
}

function getScriptCacheSafe() {
  try {
    return typeof CacheService !== "undefined" ? CacheService.getScriptCache() : null;
  } catch (err) {
    return null;
  }
}

function sanitizeRequestId(raw) {
  const id = String(raw || "").trim();
  return /^[A-Za-z0-9_-]{8,80}$/.test(id) ? id : "";
}

function getCachedSubmission(cache, requestId) {
  if (!cache || !requestId) return null;
  try {
    const raw = cache.get(REQUEST_CACHE_PREFIX + requestId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.registrationId) return parsed;
  } catch (err) {}
  return null;
}

function putCachedSubmission(cache, requestId, record) {
  if (!cache || !requestId || !record) return;
  try {
    cache.put(REQUEST_CACHE_PREFIX + requestId, JSON.stringify(record), REQUEST_CACHE_TTL_SECONDS);
  } catch (err) {}
}

function isRegistrationOpen() {
  const cache = getScriptCacheSafe();
  if (cache) {
    try {
      const cached = cache.get(REG_OPEN_CACHE_KEY);
      if (cached === "false") return false;
      if (cached === "true") return true;
    } catch (err) {}
  }

  const override = PropertiesService.getScriptProperties().getProperty("REGISTRATION_OPEN");
  const open = override === "false" ? false : (override === "true" ? true : REGISTRATION_OPEN);
  if (cache) {
    try {
      cache.put(REG_OPEN_CACHE_KEY, open ? "true" : "false", REG_OPEN_CACHE_TTL_SECONDS);
    } catch (err) {}
  }
  return open;
}

// Run this function from the Apps Script toolbar to close registrations immediately (no redeploy needed).
function closeRegistration() {
  PropertiesService.getScriptProperties().setProperty("REGISTRATION_OPEN", "false");
  const cache = getScriptCacheSafe();
  if (cache) {
    try { cache.put(REG_OPEN_CACHE_KEY, "false", REG_OPEN_CACHE_TTL_SECONDS); } catch (err) {}
  }
}

// Run this function from the Apps Script toolbar to re-open registrations immediately (no redeploy needed).
function openRegistration() {
  PropertiesService.getScriptProperties().setProperty("REGISTRATION_OPEN", "true");
  const cache = getScriptCacheSafe();
  if (cache) {
    try { cache.put(REG_OPEN_CACHE_KEY, "true", REG_OPEN_CACHE_TTL_SECONDS); } catch (err) {}
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === "status") {
    return jsonResponse({
      status: "ok",
      registrationOpen: isRegistrationOpen(),
      message: REGISTRATION_CLOSED_MESSAGE
    });
  }
  return ContentService
    .createTextOutput(EVENT_NAME + " (" + EVENT_DATE + ") Registration API is active.")
    .setMimeType(ContentService.MimeType.TEXT);
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeMobile(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.substring(2);
  else if (digits.length === 11 && digits.indexOf("0") === 0) digits = digits.substring(1);
  return digits;
}

function toTitleCase(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/(^|[\s.'-])([a-z])/g, function (_, sep, ch) { return sep + ch.toUpperCase(); });
}

function isValidISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const parts = iso.split("-").map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return d.getUTCFullYear() === parts[0] && d.getUTCMonth() === parts[1] - 1 && d.getUTCDate() === parts[2];
}

function calculateAgeYears(dobISO, todayISO) {
  const b = dobISO.split("-").map(Number);
  const t = todayISO.split("-").map(Number);
  let age = t[0] - b[0];
  if (t[1] < b[1] || (t[1] === b[1] && t[2] < b[2])) age -= 1;
  return age;
}

function isValidMobile(mobile) {
  return /^[6-9][0-9]{9}$/.test(mobile) && !/^(\d)\1{9}$/.test(mobile);
}

function isValidEmail(email) {
  const trimmed = String(email || "").trim();
  return trimmed.indexOf("..") === -1 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed);
}

function validateVerhoeff(num) {
  if (!/^[2-9]\d{11}$/.test(num)) return false;
  let c = 0;
  for (let i = 0; i < num.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][parseInt(num.charAt(num.length - 1 - i), 10)]];
  }
  return c === 0;
}

function sanitizeForSheet(val) {
  const str = String(val === undefined || val === null ? "" : val).trim();
  if (!str) return "";
  return /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
}

function parsePayload(e) {
  const params = {};
  if (e && e.parameter) {
    Object.keys(e.parameter).forEach(function (k) {
      params[k] = e.parameter[k];
    });
  }
  if (e && e.postData && e.postData.contents) {
    const contentType = String(e.postData.type || "").toLowerCase();
    const raw = String(e.postData.contents || "").trim();
    if (contentType.indexOf("application/json") !== -1 || raw.charAt(0) === "{") {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          Object.keys(parsed).forEach(function (k) {
            params[k] = parsed[k];
          });
        }
      } catch (err) {
        console.error("parsePayload JSON parse error: " + String(err));
      }
    }
  }
  return params;
}

function getTodayISO() {
  return Utilities.formatDate(new Date(), EVENT_TIMEZONE, "yyyy-MM-dd");
}

function formatSubmittedAtIST(date) {
  return Utilities.formatDate(date || new Date(), EVENT_TIMEZONE, "yyyy-MM-dd HH:mm:ss");
}

function formatRegId(num) {
  const n = String(num);
  return REG_PREFIX + (num < 10000 ? ("0000" + n).slice(-4) : n);
}

// Computes the next registration number WITHOUT committing to PropertiesService.
// Caller must persist LAST_REG_NO only AFTER the sheet write and flush() succeed.
function computeNextRegNumber(sheet, lastRow, props) {
  // If the sheet has no candidate rows yet (fresh or cleared sheet),
  // automatically restart numbering from R0001.
  if (lastRow <= 1) {
    return 1;
  }

  let lastNum = parseInt(props.getProperty("LAST_REG_NO") || "0", 10);
  if (isNaN(lastNum) || lastNum < 0) lastNum = 0;

  // Only read existing IDs if counter is not yet initialized in PropertiesService
  if (lastNum === 0 && lastRow > 1) {
    const idValues = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    for (let i = 0; i < idValues.length; i++) {
      const rawId = String(idValues[i][0] || "").trim();
      const match = rawId.match(/^(?:[A-Z]+-?)(\d+)$/);
      if (match) {
        const numericPart = parseInt(match[1], 10);
        if (!isNaN(numericPart) && numericPart > lastNum) lastNum = numericPart;
      }
    }
  }

  return lastNum + 1;
}

function doPost(e) {
  if (!isRegistrationOpen()) {
    return jsonResponse({ status: "closed", message: REGISTRATION_CLOSED_MESSAGE });
  }
  const data = parsePayload(e);
  if (String(data.website || "").trim() !== "") {
    return jsonResponse({ status: "error", message: "Invalid request." });
  }

  // Validate and normalize BEFORE acquiring the lock so invalid requests
  // never slow down or block valid candidates during burst traffic.
  const requestId = sanitizeRequestId(data.requestId);
  const candidateName = toTitleCase(String(data.candidateName || "").replace(/\s+/g, " ").trim());
  const fatherName = toTitleCase(String(data.fatherName || "").replace(/\s+/g, " ").trim());
  const dob = String(data.dob || "").trim();
  const gender = String(data.gender || "").trim();
  const category = String(data.category || "").trim();
  const aadhaar = String(data.aadhaar || "").trim();
  const mobile = normalizeMobile(data.mobile);
  const email = String(data.email || "").trim();
  const address = String(data.address || "").trim();
  const state = String(data.state || "").trim();
  const district = state === "Haryana" ? String(data.district || "").trim() : "";
  const qualification = String(data.qualification || "").trim();
  const streamTrade = String(data.streamTrade || "").trim();
  const otherDetails = String(data.otherDetails || "").trim();
  const rawInstitutionName = String(data.institutionName || "").trim();
  const otherInstitutionName = String(data.otherInstitutionName || "").trim();
  const passoutYear = String(data.passoutYear || "").trim();
  const experienceStatus = String(data.experienceStatus || "").trim();
  const experienceYears = experienceStatus === "Experienced" ? String(data.experienceYears || "").trim() : "";
  const todayISO = getTodayISO();

  if (candidateName.length < 2) return jsonResponse({ status: "error", message: "Please enter a valid name with at least 2 characters." });
  if (fatherName.length < 2) return jsonResponse({ status: "error", message: "Please enter a valid father's name (at least 2 characters)." });
  if (!isValidISODate(dob) || dob > todayISO) return jsonResponse({ status: "error", message: "Please select a valid date of birth. Future dates are not allowed." });
  if (calculateAgeYears(dob, todayISO) < 14) return jsonResponse({ status: "error", message: "Minimum age not qualified (minimum 14 years required)." });
  if (ALLOWED_GENDER.indexOf(gender) === -1) return jsonResponse({ status: "error", message: "Please select a valid gender." });
  if (ALLOWED_CATEGORY.indexOf(category) === -1) return jsonResponse({ status: "error", message: "Please select your category." });
  if (AADHAAR_REQUIRED && !aadhaar) return jsonResponse({ status: "error", message: "Please enter your 12-digit Aadhaar number." });
  if (aadhaar !== "" && (!/^\d{12}$/.test(aadhaar) || !validateVerhoeff(aadhaar))) return jsonResponse({ status: "error", message: "Invalid Aadhaar number. Please check all 12 digits." });
  if (!isValidMobile(mobile)) return jsonResponse({ status: "error", message: "Wrong mobile number." });
  if (!email || !isValidEmail(email)) return jsonResponse({ status: "error", message: "Wrong email ID." });
  if (!address) return jsonResponse({ status: "error", message: "Please enter your full address." });
  if (ALLOWED_STATES.indexOf(state) === -1) return jsonResponse({ status: "error", message: "Please select your state." });
  if (state === "Haryana" && HARYANA_DISTRICTS.indexOf(district) === -1) return jsonResponse({ status: "error", message: "Please select your district." });

  const allowedStreams = ALLOWED_QUALIFICATION_OPTIONS[qualification];
  if (!allowedStreams) return jsonResponse({ status: "error", message: "Please select a valid qualification." });
  if (!streamTrade || allowedStreams.indexOf(streamTrade) === -1) return jsonResponse({ status: "error", message: "Please select a valid stream / trade / degree." });
  if (streamTrade === "Other" && !otherDetails) return jsonResponse({ status: "error", message: "Please specify other details." });
  let institutionName = rawInstitutionName;
  if (qualification === "ITI") {
    if (ITI_NAME_OPTIONS.indexOf(rawInstitutionName) === -1) return jsonResponse({ status: "error", message: "Please select your ITI name." });
    if (rawInstitutionName === "Other") {
      if (otherInstitutionName.length < 2) return jsonResponse({ status: "error", message: "Please enter your ITI name." });
      institutionName = otherInstitutionName;
    }
  } else if (rawInstitutionName.length < 2) {
    return jsonResponse({ status: "error", message: "Please enter your school / institute name." });
  }

  const yearNum = parseInt(passoutYear, 10);
  if (!/^\d{4}$/.test(passoutYear) || isNaN(yearNum) || yearNum < 2000 || yearNum > 2026) return jsonResponse({ status: "error", message: "Please select a valid passout year." });
  if (ALLOWED_EXPERIENCE_STATUS.indexOf(experienceStatus) === -1) return jsonResponse({ status: "error", message: "Please select your experience status." });
  if (experienceStatus === "Experienced" && ALLOWED_EXPERIENCE_YEARS.indexOf(experienceYears) === -1) return jsonResponse({ status: "error", message: "Please select your years of experience." });

  // Fast-path idempotency check: if this exact retry already completed,
  // return the original Registration ID without acquiring the write lock.
  const cache = getScriptCacheSafe();
  const earlyCached = getCachedSubmission(cache, requestId);
  if (earlyCached) {
    return jsonResponse({
      status: "success",
      registrationId: earlyCached.registrationId,
      serialNo: earlyCached.serialNo,
      submittedAt: earlyCached.submittedAt,
      deduplicated: true,
      message: "Registration Successful!"
    });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LOCK_WAIT_MS)) {
    return jsonResponse({
      status: "error",
      busy: true,
      message: "Server is busy, please try again in a few seconds."
    });
  }

  try {
    // Re-check open status and idempotency cache inside the lock to prevent races.
    if (!isRegistrationOpen()) {
      return jsonResponse({ status: "closed", message: REGISTRATION_CLOSED_MESSAGE });
    }
    const lockedCached = getCachedSubmission(cache, requestId);
    if (lockedCached) {
      return jsonResponse({
        status: "success",
        registrationId: lockedCached.registrationId,
        serialNo: lockedCached.serialNo,
        submittedAt: lockedCached.submittedAt,
        deduplicated: true,
        message: "Registration Successful!"
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    let lastRow = sheet ? sheet.getLastRow() : 0;
    if (!sheet || lastRow === 0) {
      setupSheet();
      sheet = ss.getSheetByName(SHEET_NAME);
      lastRow = 1;
    }

    // Prevent Google Sheets 1,000-row "out of bounds" crash during bursts
    const targetRow = lastRow + 1;
    const maxRows = sheet.getMaxRows();
    if (targetRow > maxRows) {
      const rowsToAdd = Math.max(ROW_GROWTH_CHUNK, targetRow - maxRows);
      sheet.insertRowsAfter(maxRows, rowsToAdd);
      applyPlainTextFormats(sheet, maxRows + 1, rowsToAdd);
    }

    const props = PropertiesService.getScriptProperties();
    const submittedAt = formatSubmittedAtIST(new Date());
    const serialNo = lastRow;
    const nextRegNum = computeNextRegNumber(sheet, lastRow, props);
    const registrationId = formatRegId(nextRegNum);

    const newRow = [
      serialNo, registrationId, submittedAt, sanitizeForSheet(candidateName),
      sanitizeForSheet(fatherName), dob, gender, category, aadhaar, mobile,
      sanitizeForSheet(email), sanitizeForSheet(address), state, district,
      qualification, streamTrade, streamTrade === "Other" ? sanitizeForSheet(otherDetails) : "",
      sanitizeForSheet(institutionName), passoutYear, experienceStatus, experienceYears, "", "New"
    ];

    sheet.getRange(targetRow, 1, 1, SHEET_HEADERS.length).setValues([newRow]);
    // Flush BEFORE releasing the lock so the next request's getLastRow() always
    // sees this row and never overwrites it during burst traffic.
    SpreadsheetApp.flush();

    // Persist LAST_REG_NO ONLY after sheet write + flush() succeed
    // so a failed write never permanently skips a Registration ID.
    props.setProperty("LAST_REG_NO", String(nextRegNum));

    putCachedSubmission(cache, requestId, {
      registrationId: registrationId,
      serialNo: serialNo,
      submittedAt: submittedAt
    });

    return jsonResponse({
      status: "success",
      registrationId: registrationId,
      serialNo: serialNo,
      submittedAt: submittedAt,
      message: "Registration Successful!"
    });
  } catch (err) {
    console.error(
      "doPost error [requestId=" + (requestId || "none") + "]: " +
      (err && err.stack ? err.stack : String(err))
    );
    return jsonResponse({
      status: "error",
      busy: true,
      message: "Server is busy, please try again in a few seconds."
    });
  } finally {
    lock.releaseLock();
  }
}
