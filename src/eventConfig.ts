/**
 * =====================================================================
 * EVENT CONFIGURATION — Edit ONLY this file when switching to a new event
 * =====================================================================
 *
 * Example for another event:
 *   instituteName: 'Government ITI Hansi',
 *   eventName: 'Pradhan Mantri National Apprenticeship Mela',
 *   eventDate: '15 January 2027',
 *   regPrefix: 'R',
 *   scriptUrl: 'https://script.google.com/macros/s/YOUR_NEW_EXEC_URL/exec',
 *   aadhaarRequired: false,
 *   registrationOpen: true,
 *   registrationClosedMessage: 'Online registration for this event is now closed. Please check back for upcoming events.',
 */

export interface EventConfig {
  /** Name of the institute shown above the event title */
  instituteName: string;
  /** Main event headline shown large in the header */
  eventName: string;
  /** Event date displayed below the headline */
  eventDate: string;
  /** Prefix for generated Registration IDs (must match REG_PREFIX in Code.gs) */
  regPrefix: string;
  /** Google Apps Script Web App /exec URL for this event's Google Sheet */
  scriptUrl: string;
  /** Set to true to make the 12-digit Aadhaar field mandatory */
  aadhaarRequired: boolean;
  /** Set to false to close registrations and hide the form immediately */
  registrationOpen: boolean;
  /** Message shown to candidates when registrations are closed */
  registrationClosedMessage: string;
}

export const EVENT_CONFIG: EventConfig = {
  instituteName: 'Government ITI Hansi',
  eventName: 'Mega Job Fair',
  eventDate: '28 December 2026',
  regPrefix: 'R',
  scriptUrl:
    'https://script.google.com/macros/s/AKfycbwVepcF9W7LYt0ix7MJKw8mcbTUxJrXXnlGif4mLR-g40UNPPu9epsfRD1aDJsShILX/exec',
  aadhaarRequired: false,
  registrationOpen: true,
  registrationClosedMessage:
    'Online registration for this event is now closed. Please check back for upcoming events.',
};

export function isLongEventTitle(eventName: string): boolean {
  return eventName.trim().length > 26;
}

export function formatEventDocumentTitle(config: Pick<EventConfig, 'instituteName' | 'eventName'>): string {
  const inst = config.instituteName.trim();
  const ev = config.eventName.trim();
  if (inst && ev) return `${inst} — ${ev}`;
  return ev || inst || 'Registration Form';
}
