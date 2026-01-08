
import { ChecklistItem } from "../types";

/**
 * Generates an iCalendar (.ics) string for the current week's tasks.
 * This allows users to import their checklist into Google Calendar, Apple Calendar, or Outlook.
 */
export const exportToICS = (items: ChecklistItem[]) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  
  const stamp = `${year}${month}${day}T090000Z`;
  
  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//One Anti-Chaos//NONSGML Weekly Checklist//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  const daysMap = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

  items.forEach((item) => {
    const activeDays = item.activeDays
      .map((active, idx) => active ? daysMap[idx] : null)
      .filter(Boolean);

    if (activeDays.length === 0) return;

    // Create a recurring event for the week
    icsContent.push('BEGIN:VEVENT');
    icsContent.push(`UID:${item.id}@oneantichaos.app`);
    icsContent.push(`DTSTAMP:${stamp}`);
    icsContent.push(`DTSTART:${year}${month}${day}T090000`);
    icsContent.push(`SUMMARY:[Anti-Chaos] ${item.title}`);
    icsContent.push(`DESCRIPTION:Kategori: ${item.category}. Selesaikan tugas ini sesuai jadwal mingguan Anda di aplikasi One Anti-Chaos.`);
    icsContent.push(`RRULE:FREQ=WEEKLY;BYDAY=${activeDays.join(',')};UNTIL=${year + 1}${month}${day}T000000Z`);
    icsContent.push('END:VEVENT');
  });

  icsContent.push('END:VCALENDAR');

  const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `One-Anti-Chaos-Schedule.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
