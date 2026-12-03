/** 时间展示统一为 YYYY-MM-DD HH:mm，源数据为带时区的 ISO 字符串。 */
export function formatDateTime(iso: string): string {
  if (!iso) return '';
  const text = iso.replace('T', ' ');
  return text.slice(0, 16);
}

export function formatDay(iso: string): string {
  return iso.slice(0, 10);
}

export function charLength(value: string): number {
  return Array.from(value).length;
}
