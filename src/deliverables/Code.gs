// Government ITI Hansi - Mega Job Fair (28 December 2026)
// Google Apps Script Backend (Code.gs)

const SHEET_NAME = "Sheet1";
const LOG_SHEET_NAME = "Update_Log";
const REG_PREFIX = "REG-";
const SAVE_BACKUP_LOG = true; // Save previous row in Update_Log before overwriting
const ALLOW_UPDATES = true;   // Set to false during verification to lock edits

// Change to true to make Aadhaar Number mandatory
const AADHAAR_REQUIRED = false;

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

const UPDATE_LOG_HEADERS = ["Logged_At"].concat(SHEET_HEADERS);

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

// Run once to initialize headers and plain text columns.
// Never resets the LAST_REG_NO counter in PropertiesService.
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  sheet.getRange(1, 1, 1, SHEET_HEADERS.length).setValues([SHEET_HEADERS]);
  sheet.getRange(1, 1, 1, SHEET_HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#0b4f8a")
    .setFontColor("#ffffff");
  sheet.setFrozenRows(1);

  const maxRows = sheet.getMaxRows();
  sheet.getRange(1, 6, maxRows, 1).setNumberFormat("@");  // F: DOB
  sheet.getRange(1, 9, maxRows, 1).setNumberFormat("@");  // I: Aadhaar_No
  sheet.getRange(1, 10, maxRows, 1).setNumberFormat("@"); // J: Mobile_No

  ensureLogSheet(ss);
}

function ensureLogSheet(ss) {
  let logSheet = ss.getSheetByName(LOG_SHEET_NAME);
  if (!logSheet) logSheet = ss.insertSheet(LOG_SHEET_NAME);
  if (logSheet.getLastRow() === 0) {
    logSheet.getRange(1, 1, 1, UPDATE_LOG_HEADERS.length).setValues([UPDATE_LOG_HEADERS]);
    logSheet.getRange(1, 1, 1, UPDATE_LOG_HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#334155")
      .setFontColor("#ffffff");
    logSheet.setFrozenRows(1);
    const logMaxRows = logSheet.getMaxRows();
    logSheet.getRange(1, 7, logMaxRows, 1).setNumberFormat("@");
    logSheet.getRange(1, 10, logMaxRows, 1).setNumberFormat("@");
    logSheet.getRange(1, 11, logMaxRows, 1).setNumberFormat("@");
  }
  return logSheet;
}

function doGet() {
  return ContentService
    .createTextOutput("Mega Job Fair Registration API is active.")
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
  if (e && e.parameter && Object.keys(e.parameter).length > 0) {
    Object.keys(e.parameter).forEach(function (k) { params[k] = e.parameter[k]; });
    return params;
  }
  if (e && e.postData && e.postData.contents) {
    try {
      const parsed = JSON.parse(e.postData.contents);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (err) {}
  }
  return params;
}

function getTodayISO() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "Asia/Kolkata", "yyyy-MM-dd");
}

function formatRegId(num) {
  return REG_PREFIX + ("0000" + String(num)).slice(-4);
}

function getNextRegNumber(sheet) {
  const props = PropertiesService.getScriptProperties();
  let lastNum = parseInt(props.getProperty("LAST_REG_NO") || "0", 10);
  if (isNaN(lastNum) || lastNum < 0) lastNum = 0;
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const idValues = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    for (let i = 0; i < idValues.length; i++) {
      const rawId = String(idValues[i][0] || "").trim();
      if (rawId.indexOf(REG_PREFIX) === 0) {
        const numericPart = parseInt(rawId.substring(REG_PREFIX.length), 10);
        if (!isNaN(numericPart) && numericPart > lastNum) lastNum = numericPart;
      }
    }
  }
  const nextNum = lastNum + 1;
  props.setProperty("LAST_REG_NO", String(nextNum));
  return nextNum;
}

function doPost(e) {
  const data = parsePayload(e);
  if (String(data.website || "").trim() !== "") {
    return jsonResponse({ status: "error", message: "Invalid request." });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonResponse({
      status: "error",
      busy: true,
      message: "Server is busy, please try again in a few seconds."
    });
  }

  try {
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

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() === 0) { setupSheet(); sheet = ss.getSheetByName(SHEET_NAME); }

    const nowISO = new Date().toISOString();
    const lastRow = sheet.getLastRow();
    let existingRowIndex = -1;
    if (lastRow > 1) {
      const mobileValues = sheet.getRange(2, 10, lastRow - 1, 1).getValues();
      for (let i = 0; i < mobileValues.length; i++) {
        if (normalizeMobile(mobileValues[i][0]) === mobile) { existingRowIndex = i + 2; break; }
      }
    }

    if (existingRowIndex !== -1) {
      const oldRow = sheet.getRange(existingRowIndex, 1, 1, SHEET_HEADERS.length).getValues()[0];
      if (!ALLOW_UPDATES) {
        return jsonResponse({
          status: "locked",
          registrationId: String(oldRow[1] || ""),
          serialNo: oldRow[0],
          message: "Updates are closed — your existing Registration ID is shown below."
        });
      }
      const confirmUpdate = String(data.confirmUpdate || "").trim().toLowerCase() === "true";
      if (!confirmUpdate) {
        return jsonResponse({
          status: "duplicate",
          registrationId: String(oldRow[1] || ""),
          serialNo: oldRow[0],
          message: "इस मोबाइल नंबर से पहले ही आपके द्वारा रजिस्ट्रेशन किया जा चुका है। क्या आप उसे अपडेट करना चाहते हैं?"
        });
      }
      if (SAVE_BACKUP_LOG) {
        const logSheet = ensureLogSheet(ss);
        logSheet.getRange(logSheet.getLastRow() + 1, 1, 1, UPDATE_LOG_HEADERS.length).setValues([[nowISO].concat(oldRow)]);
      }
      const updatedRow = [
        oldRow[0], String(oldRow[1] || ""), oldRow[2], sanitizeForSheet(candidateName),
        sanitizeForSheet(fatherName), dob, gender, category, aadhaar, mobile,
        sanitizeForSheet(email), sanitizeForSheet(address), state, district,
        qualification, streamTrade, streamTrade === "Other" ? sanitizeForSheet(otherDetails) : "",
        sanitizeForSheet(institutionName), passoutYear, experienceStatus, experienceYears, nowISO, "Updated"
      ];
      sheet.getRange(existingRowIndex, 1, 1, SHEET_HEADERS.length).setValues([updatedRow]);
      return jsonResponse({
        status: "updated",
        registrationId: String(oldRow[1] || ""),
        serialNo: oldRow[0],
        updatedAt: nowISO,
        message: "Your details have been updated — your existing Registration ID remains the same."
      });
    }

    const registrationId = formatRegId(getNextRegNumber(sheet));
    const serialNo = lastRow;
    const newRow = [
      serialNo, registrationId, nowISO, sanitizeForSheet(candidateName),
      sanitizeForSheet(fatherName), dob, gender, category, aadhaar, mobile,
      sanitizeForSheet(email), sanitizeForSheet(address), state, district,
      qualification, streamTrade, streamTrade === "Other" ? sanitizeForSheet(otherDetails) : "",
      sanitizeForSheet(institutionName), passoutYear, experienceStatus, experienceYears, "", "New"
    ];
    sheet.getRange(lastRow + 1, 1, 1, SHEET_HEADERS.length).setValues([newRow]);
    return jsonResponse({
      status: "success",
      registrationId: registrationId,
      serialNo: serialNo,
      submittedAt: nowISO,
      message: "Registration Successful!"
    });
  } catch (err) {
    return jsonResponse({ status: "error", message: "A server error occurred. Please try again shortly." });
  } finally {
    lock.releaseLock();
  }
}
