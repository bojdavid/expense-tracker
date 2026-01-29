import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    icon?: React.ReactNode;
    isLoading?: boolean;
    mode?: string;
}

const Button: React.FC<ButtonProps> = ({
    text,
    variant = 'primary',
    className = '',
    disabled,
    icon,
    isLoading,
    type = 'button',
    ...props
}) => {
    const baseStyles = "px-p4 py-p5 rounded-xl font-semibold transition-all duration-300 ease-out transform active:scale-95 text-b2 cursor-pointer flex items-center justify-center gap-2";

    const variantStyles = {
        primary: "bg-primary text-secondary hover:brightness-110 shadow-lg shadow-primary/20",
        secondary: "bg-white/10 text-text-main hover:bg-white/20 border border-white/10",
        outline: "bg-transparent border-2 border-primary text-primary hover:bg-primary/10",
        danger: "bg-error/10 text-error border border-error/20 hover:bg-error/20"
    };

    const disabledStyles = (disabled || isLoading) ? "opacity-50 cursor-not-allowed transform-none scale-100" : "";

    return (
        <button
            type={type}
            className={`${baseStyles} ${variantStyles[variant]} ${disabledStyles} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
                <>
                    {icon && <span className="flex-shrink-0">{icon}</span>}
                    <span>{text}</span>
                </>
            )}
        </button>
    );
};

export default Button;
