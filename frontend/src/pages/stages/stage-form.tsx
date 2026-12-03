import { useEffect, useState, type FormEvent } from 'react';
import { FiCompass } from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router';
import FormActions from '@/components/form/form-actions';
import FormAlerts from '@/components/form/form-alerts';
import FormField from '@/components/form/form-field';
import FormPageShell from '@/components/form/form-page-shell';
import PortSelect, {
  FORM_INPUT_BASE,
  FORM_INPUT_ERROR,
  FORM_INPUT_NORMAL,
} from '@/components/form/port-select';
import { usePorts } from '@/hooks/usePorts';
import {
  useStages,
  type StageCategory,
  type StageFieldErrors,
  type StageFieldName,
} from '@/hooks/useStages';

interface StageFormValues {
    name: string;
    scheduledLocal: string;
    startingPortId: string;
    finishingPortId: string;
    stageType: StageCategory;
}

const STAGE_CATEGORIES: StageCategory[] = ['Heat', 'Semifinal', 'Final'];

const INITIAL_VALUES: StageFormValues = {
    name: '',
    scheduledLocal: '',
    startingPortId: '',
    finishingPortId: '',
    stageType: 'Heat',
};

function localInputToIsoWithOffset(localValue: string): string {
    const trimmed = localValue.trim();
    if(!trimmed) return '';

    const parsed = new Date(trimmed);
    if(Number.isNaN(parsed.getTime())) {
        return trimmed;
    }

    const offsetMinutes = -parsed.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const absMinutes = Math.abs(offsetMinutes);
    const offsetHours = String(Math.floor(absMinutes / 60)).padStart(2, '0');
    const offsetMins = String(absMinutes % 60).padStart(2, '0');

    const hasSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(trimmed);
    const normalizedBase = hasSeconds ? trimmed.slice(0, 19) : `${trimmed}:00`;

    return `${normalizedBase}${sign}${offsetHours}:${offsetMins}`;
}

export default function StageForm() {
    const { id } = useParams<{ id: string }>();
    const isEditMode = Boolean(id);

    const navigate = useNavigate();
    const { createStage, creating, updateStage, updating, fetchStageById } = useStages();
    const { error: portsError } = usePorts();

    const [loadingInitial, setLoadingInitial] = useState<boolean>(isEditMode);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [values, setValues] = useState<StageFormValues>(INITIAL_VALUES);
    const [fieldErrors, setFieldErrors] = useState<StageFieldErrors>({});
    const [formErrors, setFormErrors] = useState<string[]>([]);

    const handleChange = <K extends keyof StageFormValues>(
     field: K,
     value: StageFormValues[K],
    ) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        if(field in fieldErrors) {
            setFieldErrors((prev) => {
                const next = { ...prev };
                delete next[field as StageFieldName];
                return next;
            });
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFieldErrors({});
        setFormErrors([]);

        const payload = {
            name: values.name.trim(),
            scheduledAt: localInputToIsoWithOffset(values.scheduledLocal),
            startingPortId: values.startingPortId,
            finishingPortId: values.finishingPortId,
            stageType: values.stageType,
        };

        const result = isEditMode && id 
         ? await updateStage(id, payload) : await createStage(payload);

        if(result.ok) {
            navigate('/stages', { replace: true });
            return;
        }

        setFieldErrors(result.fieldErrors ?? {});
        setFormErrors(result.formErrors ?? []);
    };

    const getFieldError = (field: StageFieldName): string | undefined =>
     fieldErrors[field]?.[0];


    useEffect(() => {
        setFieldErrors({});
        setFormErrors([]);
        setLoadError(null);

        if(!id) {
            setValues(INITIAL_VALUES);
            setLoadingInitial(false);
            return;
        }

        const controller = new AbortController();
        setLoadingInitial(true);

        void fetchStageById(id, controller.signal).then((result) => {
            if(controller.signal.aborted) return;

            if(!result.ok || !result.stage) {
                setLoadError(result.error ?? 'Stage not found.');
                setLoadingInitial(false);
                return;
            }

            setValues({
                name: result.stage.name,
                scheduledLocal: isoToLocalInput(result.stage.scheduledAt),
                startingPortId: result.stage.startingId
                    ? String(result.stage.startingId) : '',
                finishingPortId: result.stage.finishingId
                    ? String(result.stage.finishingId) : '',
                stageType: result.stage.category,
            });
            setLoadingInitial(false);
        });

        return () => controller.abort();
    }, [id, fetchStageById]);


    function isoToLocalInput(isoValue: string): string {
        const parsed = new Date(isoValue);
        if(Number.isNaN(parsed.getTime())) return '';

        const year = parsed.getFullYear();
        const month = String(parsed.getMonth() + 1).padStart(2, '0');
        const day = String(parsed.getDate()).padStart(2, '0');
        const hours = String(parsed.getHours()).padStart(2, '0');
        const minutes = String(parsed.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    const isBusy = creating || updating;

    return (
        <FormPageShell
         headingId="stage-form-heading"
         badge={isEditMode ? 'Regatta Schedule • Edit Stage' : 'Regatta Schedule • New Stage'}
         title={isEditMode ? 'Edit Race Stage' : 'Create Race Stage'}
         icon={FiCompass}
         backTo="/stages"
         backLabel="Back to Stages"
        >
            {loadingInitial ? (
                <div className="py-10 text-center text-sm font-medium text-cyan-900">
                    Loading stage details...
                </div>
            ) : loadError ? (
                <FormAlerts formTitle="Unable to load stage" formErrors={[loadError]} />
            ) : (
                <form noValidate onSubmit={(e) => void handleSubmit(e)}>
                    <FormAlerts
                     formTitle="Unable to save stage"
                     formErrors={formErrors}
                     notices={[portsError]}
                    />

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <FormField
                         htmlFor="stage-name"
                         label="Stage Name"
                         required
                         error={getFieldError('name')}
                         errorId={getFieldError('name') ? 'err-name' : undefined}
                         hint="Required, up to 50 characters."
                         counter={`${values.name.length}/50`}
                         className="md:col-span-2"
                        >
                            <input
                             id="stage-name"
                             name="name"
                             type="text"
                             maxLength={50}
                             placeholder="e.g., Offshore Sprint Leg 1"
                             value={values.name}
                             onChange={(e) => handleChange('name', e.target.value)}
                             aria-invalid={Boolean(getFieldError('name'))}
                             aria-describedby={getFieldError('name') ? 'err-name' : undefined}
                             className={`${FORM_INPUT_BASE} ${
                                getFieldError('name') ? FORM_INPUT_ERROR : FORM_INPUT_NORMAL
                             }`}
                            />
                        </FormField>

                        <FormField
                         htmlFor="stage-scheduled-at"
                         label="Scheduled Start (Local Time)"
                         required
                         error={getFieldError('scheduledAt')}
                         errorId={
                            getFieldError('scheduledAt') ? 'err-scheduledAt' : undefined
                         }
                         hint="Sent with your browser's UTC offset."
                        >
                            <input
                             id="stage-scheduled-at"
                             name="scheduledAt"
                             type="datetime-local"
                             value={values.scheduledLocal}
                             onChange={(e) => handleChange('scheduledLocal', e.target.value)}
                             aria-invalid={Boolean(getFieldError('scheduledAt'))}
                             aria-describedby={
                                getFieldError('scheduledAt') ? 'err-scheduledAt' : undefined
                            }
                             className={`${FORM_INPUT_BASE} tabular-nums ${
                                getFieldError('scheduledAt')
                                 ? FORM_INPUT_ERROR : FORM_INPUT_NORMAL
                            }`}
                            />
                        </FormField>

                        <FormField
                         htmlFor="stage-type"
                         label="Stage Type"
                         error={getFieldError('stageType')}
                         errorId={getFieldError('stageType') ? 'err-stageType' : undefined}
                        >
                            <select id="stage-type" name="stageType"
                             value={values.stageType}
                             onChange={(e) =>
                                handleChange('stageType', e.target.value as StageCategory)
                             }
                             aria-invalid={Boolean(getFieldError('stageType'))}
                             className={`${FORM_INPUT_BASE} ${
                                getFieldError('stageType') ? FORM_INPUT_ERROR : FORM_INPUT_NORMAL
                             }`}
                            >
                            {STAGE_CATEGORIES.map((category) => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                            </select>
                        </FormField>

                        <PortSelect
                         id="starting-port-id"
                         name="startingPortId"
                         label="Starting Port"
                         placeholder="Select starting port"
                         required
                         value={values.startingPortId}
                         error={getFieldError('startingPortId')}
                         onChange={(val) => handleChange('startingPortId', val)}
                        />

                        <PortSelect
                         id="finishing-port-id"
                         name="finishingPortId"
                         label="Finishing Port"
                         placeholder="Select finishing port"
                         required
                         value={values.finishingPortId}
                         error={getFieldError('finishingPortId')}
                         onChange={(val) => handleChange('finishingPortId', val)}
                        />
                    </div>

                    <FormActions cancelTo="/stages" submitLabel={isBusy
                     ? isEditMode ? 'Updating Stage...'
                     : 'Saving Stage...'
                     : isEditMode
                     ? 'Save Changes'
                     : 'Create Stage'
                     }
                     submitting={isBusy}
                    />
                </form>
            )}
        </FormPageShell>
    );
}
