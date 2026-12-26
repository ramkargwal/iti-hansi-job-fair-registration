# Standard Operating Procedure (SOP) — Job Fair Registration Portal

यह फ़ाइल इस Registration Portal को चलाने, बंद/चालू करने, नाम-तारीख बदलने और नए Event (जैसे **Mega Job Fair** या **Pradhan Mantri National Apprenticeship Mela**) के लिए सेटअप करने की पूरी मार्गदर्शिका (Operating Procedure) है।

---

## 1. कौन-सी फ़ाइल क्या काम करती है? (Quick Overview)

| फ़ाइल का नाम | उपयोग |
| --- | --- |
| `src/eventConfig.ts` | **मुख्य Control File** — Institute का नाम, Event का नाम, Date, Aadhaar requirement, Registration Open/Close status और Google Sheet का `/exec` URL यहीं से बदलते हैं। |
| `src/deliverables/Code.gs` | **Google Sheets Backend Script** — डेटा Save करने, Registration ID (`R0001`, `R0002`...) बनाने और Form को तुरंत बंद/चालू (`closeRegistration` / `openRegistration`) करने का कोड। |
| `src/deliverables/standalone-index.html` | **Standalone HTML Version** — अगर आप बिना GitHub/React के एक single HTML फ़ाइल चला रहे हैं, तो केवल इसी में `EVENT_CONFIG` बदलें। |
| `index.html` | **Link Preview / Meta Tags** — WhatsApp या Facebook पर लिंक शेयर करने पर जो Title/Description दिखता है, वह यहाँ से बदलता है। |

> **वर्तमान (Active) Live URL संदर्भ:**  
> `https://script.google.com/macros/s/AKfycbwVepcF9W7LYt0ix7MJKw8mcbTUxJrXXnlGif4mLR-g40UNPPu9epsfRD1aDJsShILX/exec`

---

## 2. रजिस्ट्रेशन बंद और दोबारा चालू कैसे करें? (Close / Re-open Form)

जब Job Fair खत्म हो जाए और आप नए इनपुट लेना बंद करना चाहें, तो आपके पास **2 आसान तरीके** हैं:

### तरीका 1: Google Sheet से तुरंत बंद/चालू करें (सबसे आसान — बिना GitHub बदले)

> **पहली बार का One-Time Setup:**  
> अगर आपने अभी तक नया `src/deliverables/Code.gs` अपने Google Sheet के Apps Script में deploy नहीं किया है, तो एक बार नीचे दिए गए स्टेप करें:
> 1. Google Sheet खोलें → **Extensions → Apps Script** पर जाएं।
> 2. पूरा नया `src/deliverables/Code.gs` कॉपी करके पेस्ट करें और **Save** (`Ctrl+S`) करें।
> 3. ऊपर दाईं ओर **Deploy → Manage deployments → Edit (pencil icon)** पर क्लिक करें।
> 4. **Version** में **New version** चुनें → **Deploy** दबाएं।  
> *(ध्यान दें: यह केवल एक बार करना है। इसके बाद बंद/चालू करने के लिए दोबारा Deploy नहीं करना पड़ेगा।)*

**अब जब भी बंद या चालू करना हो:**
- **रजिस्ट्रेशन बंद करने के लिए:**
  1. Google Sheet → **Extensions → Apps Script** खोलें।
  2. ऊपर toolbar में Function dropdown से **`closeRegistration`** चुनें।
  3. **Run** बटन दबाएं।
  4. **तुरंत असर:** कुछ ही सेकंड में लाइव वेबसाइट पर फ़ॉर्म की जगह **Registration Closed** का संदेश दिखने लगेगा और सर्वर भी कोई नई एंट्री स्वीकार नहीं करेगा।
- **रजिस्ट्रेशन दोबारा चालू करने के लिए:**
  1. उसी Function dropdown से **`openRegistration`** चुनें।
  2. **Run** बटन दबाएं।
  3. फ़ॉर्म तुरंत फिर से सबके लिए खुल जाएगा।

> **Note:** अगर कोई उम्मीदवार पहले से फ़ॉर्म खोलकर भर रहा था और उसी बीच आपने `closeRegistration` चला दिया, तो Submit दबाते ही उसे भी **Registration Closed** का संदेश दिख जाएगा और डेटा सेव नहीं होगा।

### तरीका 2: `src/eventConfig.ts` फ़ाइल से बंद/चालू करें

1. `src/eventConfig.ts` खोलें।
2. `registrationOpen: true` को बदलकर **`registrationOpen: false`** कर दें (दोबारा खोलने के लिए फिर से `true` करें)।
3. चाहें तो `registrationClosedMessage` में अपनी पसंद का संदेश लिखें।
4. GitHub पर commit और push करें (1–2 मिनट में वेबसाइट अपडेट हो जाएगी)।
5. यदि `src/deliverables/standalone-index.html` भी उपयोग कर रहे हैं, तो उसमें भी यही बदलाव करें।

---

## 3. Event का नाम, Date और Aadhaar Setting कैसे बदलें?

जब सिर्फ़ नाम, तारीख या संदेश बदलना हो (और **उसी** Google Sheet का उपयोग करना हो), तो नीचे दी गई जगहों पर अपडेट करें:

### (A) `src/eventConfig.ts` (मुख्य React / GitHub Pages ऐप के लिए)

```ts
export const EVENT_CONFIG: EventConfig = {
  instituteName: 'Government ITI Hansi',
  eventName: 'Mega Job Fair',                  // नया Event नाम लिखें
  eventDate: '28 December 2026',               // नई Date लिखें
  regPrefix: 'R',                              // ID prefix (Code.gs जैसा ही रखें)
  scriptUrl: 'https://script.google.com/macros/s/YOUR_EXEC_URL/exec',
  aadhaarRequired: false,                      // Aadhaar अनिवार्य करने के लिए true करें
  registrationOpen: true,                      // बंद करने के लिए false करें
  registrationClosedMessage:
    'Online registration for this event is now closed. Please check back for upcoming events.',
};
```

- **लंबे नाम की सुविधा:** अगर `eventName` 26 characters से लंबा है (जैसे `Pradhan Mantri National Apprenticeship Mela`), तो Header का फ़ॉन्ट साइज़ अपने-आप छोटा होकर सुंदर सेट हो जाता है।

### (B) `src/deliverables/Code.gs` (Google Sheet Script में)

ऊपर की ये लाइनें अपडेट करें:

```javascript
const EVENT_NAME = "Mega Job Fair";
const EVENT_DATE = "28 December 2026";
const SHEET_NAME = "Sheet1";
const REG_PREFIX = "R";
const AADHAAR_REQUIRED = false;
const REGISTRATION_OPEN = true;
const REGISTRATION_CLOSED_MESSAGE = "Online registration for this event is now closed. Please check back for upcoming events.";
```

बदलाव के बाद **Save → Deploy → Manage deployments → Edit → New version → Deploy** ज़रूर करें।

### (C) `src/deliverables/standalone-index.html` (केवल तभी, जब Standalone फ़ाइल उपयोग कर रहे हों)

इस फ़ाइल के `<script>` हिस्से में मौजूद `EVENT_CONFIG` ऑब्जेक्ट में भी यही नाम, Date, URL और settings अपडेट करें।

### (D) `index.html` (Link Share Preview के लिए — वैकल्पिक लेकिन अच्छा है)

ब्राउज़र टैब का title `src/eventConfig.ts` से अपने-आप बदल जाता है, लेकिन WhatsApp / Facebook आदि पर शेयर करते समय सही नाम-तारीख दिखाने के लिए `index.html` में ये लाइनें भी अपडेट कर दें:
- `<title>...</title>`
- `<meta name="description" ... />`
- `<meta property="og:title" ... />`
- `<meta property="og:description" ... />`

---

## 4. नए Job Fair / Event के लिए Complete Step-by-Step Guide

जब कोई **नया Event** आए और आप उसका डेटा एक **नई Google Sheet** में लेना चाहते हों और Registration ID भी फिर से **`R0001`** से शुरू करना चाहते हों, तो क्रम से ये स्टेप करें:

### Step 1: नई Google Sheet बनाएं
1. Google Drive / Google Sheets में जाएं और एक **Blank Spreadsheet** बनाएं।
2. उसे स्पष्ट नाम दें, जैसे: `ITI Hansi - Apprenticeship Mela - Jan 2027`।  
   *(इससे पुराने Event का डेटा सुरक्षित बना रहता है।)*

### Step 2: नया Apps Script सेटअप करें
1. नई Sheet में **Extensions → Apps Script** खोलें।
2. पहले से लिखा थोड़ा-सा कोड (`function myFunction()...`) हटा दें।
3. इस रिपॉजिटरी की **`src/deliverables/Code.gs`** फ़ाइल का पूरा कोड कॉपी करके पेस्ट करें।
4. सबसे ऊपर दी गई `EVENT_NAME`, `EVENT_DATE`, `REG_PREFIX`, `AADHAAR_REQUIRED` और `REGISTRATION_CLOSED_MESSAGE` की values नए Event के हिसाब से बदलें।
5. **Save** (`Ctrl+S`) पर क्लिक करें।
6. ऊपर Function dropdown से **`setupSheet`** चुनें और **Run** दबाएं।
7. पहली बार Google permission मांगेगा → **Review permissions → अपना Gmail चुनें → Advanced → Go to ... (unsafe) → Allow** करें।
8. वापस Google Sheet में देखें — `Row 1` में नीले रंग की 23 column headings (`Serial_No`, `Registration_ID`, ..., `Status`) बन गई होंगी।

### Step 3: Web App Deploy करें और नया `/exec` URL लें
1. Apps Script में दाईं ओर ऊपर **Deploy → New deployment** पर क्लिक करें।
2. **Select type** के पास gear icon पर क्लिक करके **Web app** चुनें।
3. ये settings भरें:
   - **Description:** नए Event का नाम (जैसे `Apprenticeship Mela Jan 2027`)
   - **Execute as:** **`Me`** (आपका Google account)
   - **Who has access:** **`Anyone`** *(बहुत ज़रूरी!)*
4. **Deploy** दबाएं।
5. जो **Web app URL** मिले (जो **`/exec`** पर खत्म होता है), उसे **Copy** कर लें।

### Step 4: Portal की फ़ाइलें अपडेट करें
1. **`src/eventConfig.ts`** खोलें और बदलें:
   - `instituteName` (यदि बदलना हो)
   - `eventName` (नया नाम)
   - `eventDate` (नई तारीख)
   - `regPrefix` (`'R'` या जैसा `Code.gs` में रखा हो)
   - `scriptUrl` (Step 3 से कॉपी किया गया नया `/exec` URL)
   - `aadhaarRequired` (`false` या `true`)
   - `registrationOpen` (`true`)
2. **`index.html`** में `<title>` और `<meta>` tags अपडेट करें (ताकि WhatsApp preview सही दिखे)।
3. यदि **`src/deliverables/standalone-index.html`** अलग से होस्ट कर रहे हैं, तो उसमें भी `EVENT_CONFIG` अपडेट करें।

### Step 5: GitHub पर Publish करें
1. अपने बदलाव `main` branch में **Commit & Push** करें।
2. GitHub Actions अपने-आप साइट build करके GitHub Pages पर live कर देगा (लगभग 1–2 मिनट लगेंगे)।
3. GitHub के **Actions** tab में हरा टिक (✓) दिखते ही वेबसाइट तैयार है।

### Step 6: Live होने से पहले Final Test Checklist
- [ ] वेबसाइट खोलें और `Ctrl+Shift+R` (Hard Refresh) करके नया नाम और Date जांचें।
- [ ] मोबाइल (छोटी स्क्रीन) पर Header और फ़ॉर्म की alignment देख लें।
- [ ] एक **Test Registration** भरकर Submit करें।
- [ ] Confirm करें कि Confirmation Slip पर केवल **`R0001`** दिखा और वही row नई Google Sheet में आ गई है।
- [ ] Google Sheet से वह **Test Row** (Row 2) delete करें।
- [ ] Apps Script में **`resetRegistrationCounter`** चलाएं ताकि पहले असली उम्मीदवार को **`R0001`** मिले।
- [ ] एक बार **`closeRegistration`** चलाकर देखें कि बंद हो रहा है, फिर **`openRegistration`** चलाकर फ़ॉर्म दोबारा चालू छोड़ दें।

---

## 5. Registration Number (`R0001`, `R0002`...) कैसे काम करता है?

- हर नई सबमिशन पर सीधे नई row जुड़ती है और अगला नंबर (`R0001`, `R0002`, ...) मिलता है।
- **नई या खाली Sheet पर:** अगर Sheet में सिर्फ़ Header row (`Row 1`) है और नीचे कोई डेटा नहीं है, तो `Code.gs` अपने-आप गिनती **`R0001`** से शुरू करता है।
- **अगर आप पुरानी Sheet से डेटा मिटाकर उसी को फिर से इस्तेमाल करें:** तो डेटा row delete करने के बाद Apps Script में **`resetRegistrationCounter`** function एक बार **Run** कर दें।

---

## 6. महत्वपूर्ण सावधानियां (Important Precautions)

1. **Row 1 (Headers) को कभी न छेड़ें:**  
   Google Sheet के `Row 1` के नाम (`Serial_No`, `Registration_ID`, `Mobile_No` आदि) या columns का क्रम न बदलें और न बीच का कोई column delete करें—वरना डेटा गलत column में जाएगा।
2. **Deploy Access हमेशा `Anyone` रखें:**  
   Web App deploy करते समय **Execute as: `Me`** और **Who has access: `Anyone`** ही चुनें। अगर `Only myself` रहा तो उम्मीदवारों का फ़ॉर्म Submit नहीं होगा।
3. **`Code.gs` में बदलाव के बाद `New version` Deploy ज़रूर करें:**  
   Apps Script में केवल **Save** करने से लाइव Web App अपडेट नहीं होता। कोड बदलने पर हमेशा **Deploy → Manage deployments → Edit → New version → Deploy** करें।  
   *(अपवाद: `closeRegistration()`, `openRegistration()`, `setupSheet()` और `resetRegistrationCounter()` चलाने के लिए redeploy की ज़रूरत नहीं होती।)*
4. **हमेशा `/exec` वाला URL लगाएं:**  
   `scriptUrl` में केवल वही URL डालें जो `/exec` पर खत्म होता है। `/dev` या Apps Script editor का URL काम नहीं करेगा।
5. **दोनों जगह Settings Match रखें:**  
   - `src/eventConfig.ts` का `regPrefix` और `Code.gs` का `REG_PREFIX` एक जैसा रखें।
   - `src/eventConfig.ts` का `aadhaarRequired` और `Code.gs` का `AADHAAR_REQUIRED` एक जैसा रखें।
   - `registrationClosedMessage` भी चाहें तो दोनों जगह एक जैसा रखें।
6. **`VITE_SCRIPT_URL` का ध्यान रखें:**  
   `src/App.tsx` में पहले `VITE_SCRIPT_URL` environment variable चेक होता है और उसके न होने पर `src/eventConfig.ts` का `scriptUrl` उपयोग होता है। अगर GitHub या hosting में कहीं पुराना `VITE_SCRIPT_URL` सेट किया हुआ है, तो उसे हटा दें या अपडेट करें—वरना नया `scriptUrl` काम नहीं करेगा।
7. **चल रहे Event के दौरान `resetRegistrationCounter()` न चलाएं:**  
   अगर Sheet में पहले से उम्मीदवार दर्ज हैं और आपने `resetRegistrationCounter()` चला दिया, तो दोबारा **`R0001`** से नंबर बनने लगेंगे और duplicate IDs हो जाएंगी।
8. **Duplicate Mobile Number Check जानबूझकर हटाया गया है:**  
   तेज़ और सरल सबमिशन के लिए यह पोर्टल append-only तरीके से काम करता है। यदि कोई एक ही मोबाइल नंबर से दोबारा फ़ॉर्म भरता है, तो उसका पुराना डेटा overwrite नहीं होता बल्कि उसे एक नया Registration ID मिल जाता है।
9. **Passout Year की अधिकतम सीमा (अभी `2026`):**  
   अभी `2000` से `2026` तक के Passout Year मान्य हैं। जब **2027 या उसके बाद** का Event हो, तो `src/deliverables/Code.gs` (लाइन 347) और `src/utils/registrationLogic.ts` (`PASSOUT_YEARS` और `yearNum > 2026`) में अधिकतम साल अपडेट करना न भूलें।
10. **Plain Text Format (`@`) बचाकर रखें:**  
    `setupSheet()` फ़ंक्शन Column F (`DOB`), Column I (`Aadhaar_No`) और Column J (`Mobile_No`) को Plain Text रखता है ताकि मोबाइल/आधार नंबर scientific format (`9.8E+09`) या Date format में खराब न हों। `setupSheet()` चलाने से `LAST_REG_NO` counter reset नहीं होता।
11. **पुराने Event का डेटा Backup रखें:**  
    हर Event के बाद उसकी Google Sheet का Excel/CSV download करके सुरक्षित रख लें और उसे हटाने के बजाय अगले Event के लिए हमेशा नई Sheet बनाएं।
12. **WhatsApp/Browser Cache:**  
    GitHub Pages पर push करने के 1–2 मिनट बाद टेस्ट करें। पुराना पेज दिखे तो **`Ctrl+Shift+R`** (मोबाइल पर Incognito/Private tab) से चेक करें।

---

## 7. आम समस्याएं और समाधान (Quick Troubleshooting)

| समस्या | संभावित कारण | समाधान |
| --- | --- | --- |
| फ़ॉर्म Submit नहीं हो रहा / Error आ रहा है | Apps Script URL गलत है या access `Anyone` नहीं है | `/exec` URL जाँचें और Apps Script deployment में **Who has access: Anyone** करके Deploy करें। |
| `closeRegistration` चलाने पर वेबसाइट बंद नहीं हो रही | पुराना `Code.gs` अभी live है (redeploy नहीं हुआ) | एक बार **Deploy → Manage deployments → Edit → New version → Deploy** करें, फिर `closeRegistration` चलाएं। |
| नए Event में भी डेटा पुरानी Sheet में जा रहा है | `src/eventConfig.ts` अपडेट नहीं हुई या पुराना `VITE_SCRIPT_URL` सेट है | नया `/exec` URL `src/eventConfig.ts` में डालें, `VITE_SCRIPT_URL` जाँचें और GitHub पर push करें। |
| Registration ID `R0001` के बजाय पुराने नंबर से शुरू हो रही है | पुरानी Sheet की `PropertiesService` counter में पुराना नंबर सेव है | Test/old rows हटाने के बाद Apps Script में **`resetRegistrationCounter`** चलाएं (या नई Sheet बनाएं)। |
| WhatsApp पर लिंक भेजने पर पुराना नाम दिख रहा है | `index.html` के meta tags पुराने हैं | `index.html` में `<title>`, `description`, `og:title` और `og:description` अपडेट करके push करें। |
| Mobile/Aadhaar डालने पर भी Submit रोक रहा है | दोनों जगह `aadhaarRequired` अलग है | `src/eventConfig.ts` और `Code.gs` में `aadhaarRequired` / `AADHAAR_REQUIRED` एक जैसा रखें। |
| Website पर Header का नाम/Date नहीं बदला | GitHub Pages build अभी चल रहा है या browser cache है | GitHub **Actions** में हरा टिक देखें और `Ctrl+Shift+R` करें। |

---

## 8. त्वरित चेकलिस्ट (One-Minute Summary)

- **तुरंत बंद करें:** Apps Script → `closeRegistration` → **Run**
- **तुरंत चालू करें:** Apps Script → `openRegistration` → **Run**
- **सिर्फ़ नाम/Date बदलें:** `src/eventConfig.ts` + `Code.gs` (+ `index.html` / `standalone-index.html`) अपडेट करें
- **नया Event शुरू करें:** नई Google Sheet → नया `Code.gs` → `setupSheet` → Web App Deploy (`Me` + `Anyone`) → नया `/exec` URL `src/eventConfig.ts` में डालें → GitHub push → 1 Test Entry → Delete Test Row → `resetRegistrationCounter`
