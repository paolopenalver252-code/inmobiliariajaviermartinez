import { ArrowRight } from 'lucide-react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'dark' | 'outline' | 'light' | 'ghost-light' | 'text';
type Size = 'md' | 'lg' | 'sm';

const base =
  'group/btn relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[3px] font-semibold tracking-[-0.005em] transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-out-quart)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-600',
  dark: 'bg-ink text-white hover:bg-ink-2',
  outline: 'border border-ink/20 text-ink hover:border-ink',
  light: 'bg-white text-ink hover:bg-bone',
  'ghost-light': 'border border-white/40 text-white hover:border-white hover:bg-white/10',
  text: 'text-ink hover:text-brand px-0!',
};
const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[0.85rem]',
  md: 'h-12 px-6 text-[0.92rem]',
  lg: 'h-14 px-7 text-[0.98rem]',
};

export function btnClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

interface Common {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

function Inner({ children, arrow, icon }: Pick<Common, 'children' | 'arrow' | 'icon'>) {
  return (
    <>
      {icon}
      <span>{children}</span>
      {arrow && (
        <ArrowRight aria-hidden className="size-4 transition-transform duration-300 ease-[var(--ease-out-quart)] group-hover/btn:translate-x-0.5" />
      )}
    </>
  );
}

export function ButtonLink({ to, variant, size, arrow, icon, className, children, ...rest }: Common & { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const cls = btnClass(variant, size, className);
  if (/^(https?:|tel:|mailto:)/.test(to)) {
    const external = to.startsWith('http');
    return (
      <a href={to} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        <Inner arrow={arrow} icon={icon}>
          {children}
        </Inner>
      </a>
    );
  }
  return (
    <Link to={to} className={cls} {...rest}>
      <Inner arrow={arrow} icon={icon}>
        {children}
      </Inner>
    </Link>
  );
}

export function Button({ variant, size, arrow, icon, className, children, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={btnClass(variant, size, className)} {...rest}>
      <Inner arrow={arrow} icon={icon}>
        {children}
      </Inner>
    </button>
  );
}

/** Logotipo de WhatsApp (marca), para los enlaces de contacto */
export function WhatsappIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.46 9.48-9.46a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46m8.06-17.52A11.32 11.32 0 0 0 12.04.65C5.76.65.65 5.75.65 12.03c0 2 .52 3.96 1.52 5.69L.55 23.65l6.07-1.59a11.36 11.36 0 0 0 5.42 1.38h.01c6.28 0 11.39-5.1 11.39-11.38 0-3.04-1.18-5.9-3.34-8.05" />
    </svg>
  );
}
