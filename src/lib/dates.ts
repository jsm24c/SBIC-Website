import type { Event } from "@prisma/client";

// All formatting pinned to the club's timezone so the server (UTC on Vercel)
// and visitors' browsers render identical dates — avoids hydration mismatches.
export const CLUB_TIMEZONE = "America/New_York";

export function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: CLUB_TIMEZONE,
  }).format(date);
}

export function formatEventTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: CLUB_TIMEZONE,
  }).format(date);
}

export function formatFullDateTime(date: Date): string {
  return `${formatEventDate(date)} · ${formatEventTime(date)}`;
}

// "Add to Google Calendar" deep link. Google expects UTC timestamps in
// basic ISO format (YYYYMMDDTHHMMSSZ); we assume events run ~1.5h.
export function googleCalendarUrl(event: Event): string {
  const toBasic = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(event.startsAt.getTime() + 90 * 60 * 1000);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toBasic(event.startsAt)}/${toBasic(end)}`,
    details: event.description,
    ...(event.location ? { location: event.location } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// Minimal RFC 5545 .ics file — opens in Apple/Outlook/etc.
export function buildIcs(event: Event): string {
  const toBasic = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(event.startsAt.getTime() + 90 * 60 * 1000);
  const escape = (s: string) => s.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SBIC FSU//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@sbic-fsu`,
    `DTSTAMP:${toBasic(new Date())}`,
    `DTSTART:${toBasic(event.startsAt)}`,
    `DTEND:${toBasic(end)}`,
    `SUMMARY:${escape(event.title)}`,
    `DESCRIPTION:${escape(event.description)}`,
    ...(event.location ? [`LOCATION:${escape(event.location)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
