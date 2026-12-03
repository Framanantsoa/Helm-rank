import ActionButton from './action-button';

interface RowActionsProps {
    itemName: string;
    onView: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    variant?: 'icon' | 'labeled';
}

export default function RowActions({
 itemName,
 onView,
 onEdit,
 onDelete,
 variant = 'icon',
}: RowActionsProps) {
    return (
        <div className={`flex items-center justify-end gap-2 ${
         variant === 'labeled' ? 'flex' : 'inline-flex'
        }`}>
            <ActionButton actionType="view" itemName={itemName}
             onClick={onView}
             variant={variant}
            />

            <ActionButton actionType="edit" itemName={itemName}
             onClick={onEdit}
             variant={variant}
            />

            {onDelete && (
                <ActionButton actionType="delete" itemName={itemName}
                 onClick={onDelete}
                 variant={variant}
                />
            )}
        </div>
    );
}
