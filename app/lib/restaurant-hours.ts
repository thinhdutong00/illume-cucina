// Orari presi dalla scheda Google di Illúme:
// martedì–domenica pranzo 12:00–14:30 e cena 19:00–23:30, lunedì chiuso.
export const lunchHours = { open: "12:00", close: "14:30" };
export const dinnerHours = { open: "19:00", close: "23:30" };

const openDayHours = [
  `${lunchHours.open} – ${lunchHours.close}`,
  `${dinnerHours.open} – ${dinnerHours.close}`,
];

export const openingHours = [
  { day: "Lunedì", hours: ["Chiuso"], closed: true },
  { day: "Martedì", hours: openDayHours, closed: false },
  { day: "Mercoledì", hours: openDayHours, closed: false },
  { day: "Giovedì", hours: openDayHours, closed: false },
  { day: "Venerdì", hours: openDayHours, closed: false },
  { day: "Sabato", hours: openDayHours, closed: false },
  { day: "Domenica", hours: openDayHours, closed: false },
];

// Ultima prenotazione 30 minuti prima della chiusura.
export const lunchSlots = ["12:00", "12:30", "13:00", "13:30", "14:00"];

export const dinnerSlots = [
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
  "23:00",
];

export const reservationSlots = [...lunchSlots, ...dinnerSlots];

export function isClosedDay(date: Date) {
  return date.getDay() === 1;
}

export function getAvailableSlots(date: Date) {
  return isClosedDay(date) ? [] : reservationSlots;
}

export function parseReservationDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function getRestaurantStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  const weekday = part("weekday");
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const isMonday = weekday === "Mon";

  const lunchOpen = toMinutes(lunchHours.open);
  const lunchClose = toMinutes(lunchHours.close);
  const dinnerOpen = toMinutes(dinnerHours.open);
  const dinnerClose = toMinutes(dinnerHours.close);

  const isOpen =
    !isMonday &&
    ((minutes >= lunchOpen && minutes < lunchClose) ||
      (minutes >= dinnerOpen && minutes < dinnerClose));

  let nextOpen = `domani alle ${lunchHours.open}`;
  if (!isMonday && minutes < lunchOpen) {
    nextOpen = `alle ${lunchHours.open}`;
  } else if (!isMonday && minutes >= lunchClose && minutes < dinnerOpen) {
    nextOpen = `alle ${dinnerHours.open}`;
  } else if (weekday === "Sun" && minutes >= dinnerClose) {
    nextOpen = `martedì alle ${lunchHours.open}`;
  }

  return {
    label: isOpen ? "Siamo aperti" : `Chiusi • Riapriamo ${nextOpen}`,
    isOpen,
  };
}
