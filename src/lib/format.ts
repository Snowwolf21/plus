const dueDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const timestamp = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const fullTimestamp = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

/** A calendar date such as "2027-01-05". Noon keeps it on the same day in every time zone. */
export function formatDueDate(value: string): string {
  return dueDate.format(new Date(`${value}T12:00:00`));
}

export function formatTimestamp(value: string): string {
  return timestamp.format(new Date(value));
}

const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

/** The day something happened, with the year, such as "Dec 28, 2026". */
export function formatDate(value: string): string {
  return fullDate.format(new Date(value));
}

export function formatDateTime(value: string): string {
  return fullTimestamp.format(new Date(value));
}

export function getInitials(name: string): string {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2);
}
