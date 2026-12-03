import type { ButtonHTMLAttributes, ComponentType, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    label: string;
    icon?: IconComponent | ReactNode;
    iconPosition?: 'left' | 'right';
    variant?: ButtonVariant;
    size?: ButtonSize;
    to?: LinkProps['to'];
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
     'border border-teal-700/20 bg-teal-700 text-white shadow-sm hover:bg-teal-800 focus-visible:ring-teal-600/40',
    secondary:
     'border border-cyan-800/20 bg-cyan-50/90 text-cyan-950 hover:bg-cyan-100/80 focus-visible:ring-cyan-700/30',
    ghost:
     'border border-transparent bg-transparent text-cyan-900 hover:bg-cyan-100/60 focus-visible:ring-cyan-700/30',
    danger:
     'border border-rose-700/20 bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-600/40',
};

const ICON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: 'text-white',
    secondary: 'text-cyan-700',
    ghost: 'text-cyan-700',
    danger: 'text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-xl',
    md: 'px-4 py-2 text-xs gap-1.5 rounded-xl',
};

function renderIcon(icon: IconComponent | ReactNode, variant: ButtonVariant) {
    if (!icon) return null;

    if (typeof icon === 'function') {
        const Icon = icon;
        return (
            <Icon
            className={`h-3.5 w-3.5 shrink-0 ${ICON_VARIANT_CLASSES[variant]}`}
            aria-hidden={true}
            />
        );
    }

    return (
        <span className={`inline-flex shrink-0 ${ICON_VARIANT_CLASSES[variant]}`} aria-hidden="true">
            {icon}
        </span>
    );
}

export default function Button({
  label,
  icon,
  iconPosition = 'left',
  variant = 'primary',
  size = 'md',
  to,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
    const classes = [
     'inline-flex items-center justify-center font-semibold transition cursor-pointer',
     'focus:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50',
     VARIANT_CLASSES[variant],
     SIZE_CLASSES[size],
     className,
    ]
    .filter(Boolean).join(' ');

    const content = (<>
        {iconPosition === 'left' && renderIcon(icon, variant)}
        
        <span>{label}</span>
        
        {iconPosition === 'right' && renderIcon(icon, variant)}
        
    </>);

    if (to !== undefined) {
        return (
        <Link to={to} className={classes}>
            {content}
        </Link>
        );
    }

    return (
        <button type={type} className={classes} {...rest}>
            {content}
        </button>
    );
}
