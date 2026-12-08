import type { ReactNode } from 'react';
import { Reveal } from './motion';

/** Cabecera de sección: antetítulo discreto opcional, titular y entradilla o acción a la derecha. */
export function SectionIntro({
  eyebrow,
  title,
  text,
  id,
  dark = false,
  aside,
  className = '',
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: string | string[];
  text?: ReactNode;
  id?: string;
  dark?: boolean;
  aside?: ReactNode;
  className?: string;
  as?: 'h1' | 'h2';
}) {
  const heading = Array.isArray(title) ? title.join(' ') : title;
  return (
    <Reveal className={`grid gap-6 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className="lg:col-span-7">
        {eyebrow && <p className={`eyebrow mb-3 ${dark ? 'text-white/55' : 'text-muted'}`}>{eyebrow}</p>}
        <Tag
          id={id}
          className={`font-display max-w-[20ch] font-semibold leading-[1.02] tracking-[-0.02em] ${
            Tag === 'h1' ? 'text-[clamp(2.4rem,5vw,4.4rem)]' : 'text-[clamp(2rem,3.6vw,3.1rem)]'
          }`}
        >
          {heading}
        </Tag>
      </div>
      {(text || aside) && (
        <div className="lg:col-span-5">
          {text && <div className={`max-w-md text-[1rem] leading-relaxed lg:ml-auto ${dark ? 'text-white/70' : 'text-ink-2/75'}`}>{text}</div>}
          {aside && <div className={`${text ? 'mt-6' : ''} lg:flex lg:justify-end`}>{aside}</div>}
        </div>
      )}
    </Reveal>
  );
}
