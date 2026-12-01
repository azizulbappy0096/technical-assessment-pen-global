const REGISTRY_TIME_ZONE = "Asia/Dhaka";

const deadlineFields = new Intl.DateTimeFormat("sv-SE", {
  timeZone: REGISTRY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const calendarDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "code",
});

export function formatDeadlineFields(deadline: Date) {
  const local = deadlineFields.format(deadline);
  return { deadlineDate: local.slice(0, 10), deadlineTime: local.slice(11, 16) };
}

export function registryToday(now = new Date()) {
  const { deadlineDate } = formatDeadlineFields(now);
  return new Date(deadlineDate + "T00:00:00Z");
}

export function formatCurrency(value: number | string | { toNumber(): number }) {
  return currency.format(typeof value === "object" ? value.toNumber() : Number(value));
}

export function formatCalendarDate(date: Date) {
  return calendarDate.format(date);
}

export function parseRegistryDeadline(date: string, time: string) {
  return new Date(date + "T" + time + ":00+06:00");
}
