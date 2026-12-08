import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { MaskedHeading } from './motion';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Cabecera fotográfica de página interior (la cabecera del sitio se superpone en estas rutas) */
export function PageHero({
  eyebrow,
  title,
  text,
  image,
  imageClassName = 'object-center',
  credit,
  children,
}: {
  eyebrow: string;
  title: string[];
  text?: string;
  image: string;
  imageClassName?: string;
  credit?: string;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  return (
    <section ref={ref} className="relative isolate flex min-h-[78svh] flex-col overflow-hidden bg-ink text-white">
      <motion.div className="absolute inset-0 -z-10" style={reduce ? undefined : { y }}>
        <motion.img
          src={image}
          alt=""
          fetchPriority="high"
          className={`h-full w-full object-cover ${imageClassName}`}
          initial={reduce ? false : { scale: 1.1 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 2.2, ease: EASE }}
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.45)_0%,rgb(0_0_0/0.2)_40%,rgb(0_0_0/0.62)_100%)]" />
      <div className="container-x flex flex-1 flex-col justify-end pb-14 pt-32 sm:pb-20">
        <motion.p
          className="eyebrow text-white/85"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        >
          {eyebrow}
        </motion.p>
        <MaskedHeading
          as="h1"
          inView={false}
          delay={0.2}
          lines={title}
          className="font-display mt-5 max-w-[18ch] text-[clamp(2.15rem,6.4vw,6rem)] leading-[0.95] sm:text-[clamp(2.6rem,6.4vw,6rem)] font-semibold tracking-[-0.03em]"
        />
        {(text || children) && (
          <motion.div
            className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
          >
            {text && <p className="max-w-xl text-[1.06rem] leading-relaxed text-white/85 sm:text-[1.12rem]">{text}</p>}
            {children && <div className="flex flex-wrap gap-3">{children}</div>}
          </motion.div>
        )}
        {credit && <p className="mt-10 text-[0.72rem] text-white/55">{credit}</p>}
      </div>
    </section>
  );
}

/** Cabecera sobria para páginas sin fotografía de portada */
export function PlainHeader({ eyebrow, title, text, children }: { eyebrow: string; title: string[]; text?: string; children?: ReactNode }) {
  return (
    <header className="border-b border-line pb-12 pt-12 sm:pt-16 lg:pb-16 lg:pt-20">
      <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow text-muted">{eyebrow}</p>
          <MaskedHeading
            as="h1"
            inView={false}
            lines={title}
            className="font-display mt-3 text-[clamp(2.4rem,5.6vw,4.8rem)] leading-[0.97] font-semibold tracking-[-0.03em]"
          />
        </div>
        {(text || children) && (
          <div className="lg:col-span-4">
            {text && <p className="max-w-md text-[1.02rem] leading-relaxed text-ink-2/80 lg:ml-auto">{text}</p>}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
