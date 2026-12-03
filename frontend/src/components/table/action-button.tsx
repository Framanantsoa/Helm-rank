import type { IconType } from 'react-icons';
import { FiEdit2, FiEye, FiTrash2 } from 'react-icons/fi';

export type ActionType = 'view' | 'edit' | 'delete';

interface ActionConfig {
    label: string;
    Icon: IconType;
    baseStyles: string;
}

const ACTION_CONFIG: Record<ActionType, ActionConfig> = {
    view: {
        label: 'View',
        Icon: FiEye,
        baseStyles:
         'border-cyan-800/20 bg-cyan-50/90 text-cyan-950 hover:bg-cyan-600 hover:text-stone-50 focus-visible:ring-cyan-400',
    },
    edit: {
        label: 'Edit',
        Icon: FiEdit2,
        baseStyles:
         'border-teal-800/20 bg-[#e6f5f7] text-teal-950 hover:bg-teal-600 hover:text-stone-50 focus-visible:ring-teal-400',
    },
    delete: {
        label: 'Delete',
        Icon: FiTrash2,
        baseStyles:
         'border-rose-800/20 bg-rose-50/90 text-rose-950 hover:bg-rose-600 hover:text-stone-50 focus-visible:ring-rose-400',
    },
};

interface ActionButtonProps {
    itemName: string;
    onClick: () => void;
    actionType: ActionType;
    variant?: 'icon' | 'labeled';
}

export default function ActionButton({
 itemName,
 onClick,
 actionType,
 variant = 'icon',
}: ActionButtonProps) {
    const { label, Icon, baseStyles } = ACTION_CONFIG[actionType];
    const accessibleLabel = `${label} ${itemName}`;

    const sizeStyles = variant === 'labeled'
     ? 'gap-1.5 px-3.5 py-2' : 'h-9 w-9 justify-center';

    return (
        <button type="button" onClick={onClick} aria-label={accessibleLabel}
         title={variant === 'icon' ? accessibleLabel : undefined}
         className={`inline-flex items-center rounded-xl border text-xs font-semibold transition focus:outline-none focus-visible:ring-2 ${sizeStyles} ${baseStyles}`}
        >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {variant === 'labeled' && <span>{label}</span>}
        </button>
    );
}
