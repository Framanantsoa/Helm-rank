import { Link } from 'react-router';
import { FiCheck } from 'react-icons/fi';
import Button from '@/components/ui/button';

interface FormActionsProps {
  cancelTo: string;
  cancelLabel?: string;
  submitLabel: string;
  submitting?: boolean;
  disabled?: boolean;
}

export default function FormActions({
  cancelTo,
  cancelLabel = 'Cancel',
  submitLabel,
  submitting = false,
  disabled = false,
}: FormActionsProps) {
  return (
    <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-cyan-900/10 pt-5">
      <Link
        to={cancelTo}
        className="inline-flex items-center justify-center rounded-xl border border-cyan-800/20 bg-cyan-50/90 px-4 py-2 text-xs font-semibold text-cyan-950 transition hover:bg-cyan-100/80"
      >
        {cancelLabel}
      </Link>
      <Button
        type="submit"
        variant="primary"
        icon={FiCheck}
        label={submitLabel}
        disabled={submitting || disabled}
      />
    </div>
  );
}
