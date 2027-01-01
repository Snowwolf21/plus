export function saveNotice(message: string, refreshed: boolean): string {
  return refreshed
    ? message
    : `${message} The workspace could not be refreshed. Check your connection and try again.`;
}
