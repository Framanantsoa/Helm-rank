import { format, isValid } from 'date-fns';
import { enGB } from 'date-fns/locale';

export function formatENDate(raw?: string | Date | null): string {
    if (!raw) return '—';
    const parsed = raw instanceof Date ? raw : new Date(raw);
    if (!isValid(parsed)) {
        return String(raw);
    }
    return format(parsed, 'dd MMM yyyy', { locale: enGB });
}

export function formatENDateTime(raw?: string | Date | null): string {
  if (!raw) return '—';
  const parsed = raw instanceof Date ? raw : new Date(raw);
  if (!isValid(parsed)) {
    return String(raw);
  }
  return format(parsed, "dd MMM yyyy '•' HH:mm '(UTC'xxx')'", { locale: enGB });
}
