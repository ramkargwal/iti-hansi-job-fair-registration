# Government ITI Hansi — Mega Job Fair Registration Portal

A mobile-first online candidate registration portal built for the **Government ITI Hansi Mega Job Fair (28 December 2026)**. It ships both as a standalone React + Vite web application (ready for GitHub Pages deployment) and as a production **Google Apps Script + Google Sheets** deliverable package.

> **हिंदी Operating Guide (SOP):** नए Event के सेटअप, नाम/Date बदलने, रजिस्ट्रेशन बंद/चालू करने और सावधानियों की पूरी जानकारी के लिए [`OPERATING_PROCEDURE.md`](./OPERATING_PROCEDURE.md) देखें।

## Features

### Candidate Registration Form
- **Personal Information**: Candidate Name and Father's Name (auto-formatted to Title Case), Date of Birth (minimum age 14 years enforced), Category (`General`, `OBC`, `SC`, `ST`, `EWS`), Gender (`Male`, `Female`), and optional 12-digit Aadhaar Number.
- **Contact & Address**: 10-digit Indian Mobile Number, Email ID, State selector (`Haryana`, `Rajasthan`, `Punjab`, `Uttar Pradesh`, `Himachal Pradesh`, `Uttarakhand`, `Other`), conditional **District** dropdown containing all 23 Haryana districts (including `Hansi` and `Hisar`), and Full Address.
- **Educational Qualification**: Dynamic conditional flows for `10th`, `12th`, `ITI`, `Diploma`, and `Graduation`:
  - Alphabetically sorted board, stream, trade (47 ITI trades), branch, and degree lists, each ending with an `Other` free-text option.
  - Dynamic institution label (`School Name`, `ITI Name`, or `Institute Name`).
  - Curated dropdown of 15 local ITIs (plus `Other` text input) when `ITI` is selected.
  - Passout Year selector (`2000`–`2026`).
- **Work Experience**: `Fresher` / `Experienced` selection with a conditional `Years of Experience` dropdown (`1 Year` through `10 Years`, plus `More than 10 Years`).

### Real-Time Validation & Security
- **Live field feedback** (on input/blur) for Date of Birth, Aadhaar, Mobile, and Email without cluttering valid fields.
- **Verhoeff checksum validation** for optional 12-digit Aadhaar numbers (configurable to mandatory via `AADHAAR_REQUIRED`).
- **Mobile number normalization** (strips `+91`/`0` prefixes, validates Indian `[6-9]` 10-digit pattern, rejects repeated-digit numbers).
- **Email format validation** blocking malformed addresses and consecutive dots.
- **Accessibility & UX**: Native semantic HTML controls, clear `role="alert"` inline error messages, auto-scroll and focus to the first invalid field on submit, and 44px+ touch-friendly controls.
- **Spam & Sheet Safety**: Hidden honeypot field (`website`) and formula-injection sanitization (`=`, `+`, `-`, `@`, tab, CR) before storing values.

### Registration & Printable Confirmation Slip
- **Fast Append-Only Registration**: Every valid submission is appended immediately with a new sequential Registration ID (`R0001`, `R0002`, ...)—no duplicate mobile cross-check or overwriting.
- **A4 Print-Ready Slip**: Clean confirmation slip displaying only the candidate's Registration ID with `Print / Save` and `Fill New Form` actions and `@media print` styling.

### Persistence & Google Apps Script Deliverables
- **Live Google Sheets Integration**: Both the React/Vite app (`src/App.tsx`, configurable via `VITE_SCRIPT_URL`) and `src/deliverables/standalone-index.html` submit directly to the deployed Google Apps Script `/exec` endpoint with retry handling for busy responses.
- **Production Backend (`src/deliverables/`)**:
  - `src/deliverables/Code.gs`: Lightweight Google Apps Script backend appending rows to the 23-column `Sheet1` schema with server-side validation, `LockService` concurrency protection, and O(1) `PropertiesService` counter tracking.
  - `src/deliverables/standalone-index.html`: Self-contained HTML/CSS/JS frontend with the `/exec` URL configured.

## Tech Stack
- **React 19** + **TypeScript**
- **Vite 8** (configured with `base: './'` for subpath hosting)
- **Tailwind CSS 4**
- **Node built-in test runner** (`node:test` + `tsx`)

## Project Structure
```text
├── .github/workflows/deploy.yml       # GitHub Pages CI/CD workflow
├── index.html                         # HTML entry point
├── vite.config.ts                     # Vite config (base: './')
├── src/
│   ├── eventConfig.ts                 # Single place to edit event name, date & Sheet URL
│   ├── App.tsx                        # Main state & Google Apps Script submission flow
│   ├── index.css                      # Tailwind & print styles
│   ├── components/
│   │   ├── RegistrationForm.tsx       # Responsive multi-section form
│   │   └── ConfirmationSlip.tsx       # Print-ready confirmation slip
│   ├── utils/
│   │   ├── registrationLogic.ts       # Pure validation, formatting & store logic
│   │   └── registrationLogic.test.ts  # Unit tests
│   └── deliverables/
│       ├── Code.gs                    # Google Apps Script backend
│       └── standalone-index.html      # Standalone Apps Script frontend
```

## Switching to a New Event (e.g., Apprenticeship Mela)

1. **Create a new Google Sheet**: Open **Extensions → Apps Script**, paste `src/deliverables/Code.gs`, update `EVENT_NAME` and `EVENT_DATE` at the top, run `setupSheet()`, and deploy as a Web App (`Execute as: Me`, `Who has access: Anyone`). Copy the new `/exec` URL. Registration IDs automatically start fresh from `R0001` on every empty/new sheet (or call `resetRegistrationCounter()` if you reuse a cleared sheet).
2. **Update `src/eventConfig.ts`** (for React / GitHub Pages): edit `instituteName`, `eventName`, `eventDate`, and `scriptUrl`. Long event titles like *Pradhan Mantri National Apprenticeship Mela* scale automatically in the header.
3. **Update `src/deliverables/standalone-index.html`** (if hosting the standalone file): edit the matching `EVENT_CONFIG` block at the top of `<script>`.
4. Push to `main` to publish automatically on GitHub Pages.

## Closing / Re-opening Registrations

- **Instant (no redeploy needed)**: In your Google Sheet, go to **Extensions → Apps Script**, select **`closeRegistration`** from the function dropdown, and click **Run** to immediately close registrations on both server and portal. Select **`openRegistration`** and click **Run** to re-open.
- **Via config file**: Set `registrationOpen: false` (or `true`) in `src/eventConfig.ts` (and `standalone-index.html` if used) and customize `registrationClosedMessage`.

## Local Development

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev

# Run unit tests
npx --yes tsx --test src/utils/registrationLogic.test.ts

# Type-check
npm run lint

# Build for production (outputs to dist/)
npm run build
```

## Deploying to GitHub Pages

1. Push this repository to GitHub with `main` as your default branch.
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` (or manual trigger via **Actions → Deploy to GitHub Pages → Run workflow**) builds `./dist` using `npm install --legacy-peer-deps` and deploys it via `actions/deploy-pages@v4`.
