import React from 'react';

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const baseFocus =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] focus-visible:ring-offset-2 font-['Hanken_Grotesk']";

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-sm'
      : 'px-5 py-2.5 text-base md:text-lg';

  const variantClasses = {
    primary: `bg-[#1a3c6e] text-white hover:bg-[#15305a] ${sizeClasses} rounded font-medium shadow-xl motion-safe:transition-colors duration-200 cursor-pointer inline-flex items-center justify-center gap-2`,
    outline: `border-2 border-[#1a3c6e] text-[#1a3c6e] bg-white hover:bg-[#1a3c6e] hover:text-white ${sizeClasses} rounded font-medium shadow-xl motion-safe:transition-colors duration-200 cursor-pointer inline-flex items-center justify-center gap-2`,
    auth: 'w-full h-10 bg-[#0037b3] hover:bg-[#002c84] text-white rounded-lg text-sm font-semibold motion-safe:transition-colors duration-200 cursor-pointer inline-flex items-center justify-center gap-2',
    danger: `bg-[#DC2626] text-white hover:bg-[#b91c1c] ${sizeClasses} rounded font-medium shadow-xl motion-safe:transition-colors duration-200 cursor-pointer inline-flex items-center justify-center gap-2`,
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${variantClasses[variant] || variantClasses.primary} ${baseFocus} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="border-2 border-white border-t-transparent rounded-full motion-safe:animate-spin w-4 h-4 inline-block shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
