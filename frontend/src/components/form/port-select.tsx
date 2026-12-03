import FormField from '@/components/form/form-field';
import { usePorts } from '@/hooks/usePorts';

export const FORM_INPUT_BASE =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-cyan-950 shadow-2xs transition focus:outline-none focus:ring-2';
export const FORM_INPUT_NORMAL =
  'border-cyan-900/15 focus:border-teal-600 focus:ring-teal-600/20';
export const FORM_INPUT_ERROR =
  'border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/20';

interface PortSelectProps {
  id: string;
  name: string;
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  excludePortId?: string;
  onChange: (value: string) => void;
}

export default function PortSelect({
  id,
  name,
  label,
  value,
  placeholder = 'Select port',
  required = false,
  error,
  disabled = false,
  excludePortId,
  onChange,
}: PortSelectProps) {
  const { ports, loading } = usePorts();
  const errorId = error ? `err-${name}` : undefined;
  const availablePorts = excludePortId
    ? ports.filter((port) => String(port.id) !== excludePortId)
    : ports;

  return (
    <FormField
      htmlFor={id}
      label={label}
      required={required}
      error={error}
      errorId={errorId}
    >
      <select
        id={id}
        name={name}
        value={value}
        disabled={disabled || (loading && ports.length === 0)}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`${FORM_INPUT_BASE} ${
          error ? FORM_INPUT_ERROR : FORM_INPUT_NORMAL
        }`}
      >
        <option value="">{loading ? 'Loading ports...' : placeholder}</option>
        {availablePorts.map((port) => (
          <option key={port.id} value={String(port.id)}>
            {port.name}
          </option>
        ))}
      </select>
    </FormField>
  );
}
