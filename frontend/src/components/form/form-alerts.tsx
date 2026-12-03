interface FormAlertsProps {
  formTitle?: string;
  formErrors?: string[];
  notices?: (string | null | undefined)[];
}

export default function FormAlerts({
  formTitle = 'Unable to save changes',
  formErrors = [],
  notices = [],
}: FormAlertsProps) {
  const activeNotices = notices.filter((item): item is string => Boolean(item));

  return (
    <>
      {formErrors.length > 0 && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <p className="font-semibold">{formTitle}</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs sm:text-sm">
            {formErrors.map((msg, idx) => (
              <li key={`${idx}-${msg}`}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {activeNotices.map((notice, idx) => (
        <div
          key={`${idx}-${notice}`}
          role="alert"
          className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:text-sm"
        >
          {notice}
        </div>
      ))}
    </>
  );
}
