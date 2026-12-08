import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nProvider';
import { HomeSearch } from '../search/HomeSearch';
import { MaskedHeading } from '../ui/motion';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Portada a pantalla completa con el buscador anclado en la parte inferior */
export function Hero() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white" aria-label="Javier Marín Inmobiliaria">
      <motion.div className="absolute inset-0 -z-10" style={reduce ? undefined : { y }}>
        <motion.img
          src="/images/inmuebles/143-jm/hero.webp"
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-[60%_40%]"
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 2.4, ease: EASE }}
        />
      </motion.div>
      {/* Overlay: oscurece la parte superior para la cabecera y la inferior para el texto */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.42)_0%,rgb(0_0_0/0.1)_32%,rgb(0_0_0/0.45)_62%,rgb(0_0_0/0.7)_100%)]" />

      <div className="container-x flex flex-1 flex-col justify-end pb-[5.25rem] pt-28 sm:pb-8">
        <motion.p className="text-[0.92rem] font-medium text-white/80" {...fade(0.15)}>
          {t.hero.eyebrow}
        </motion.p>
        <MaskedHeading
          as="h1"
          inView={false}
          delay={0.2}
          lines={t.hero.title}
          className="font-display mt-3 max-w-[15ch] text-[clamp(2.45rem,5.6vw,5.4rem)] leading-[0.95] font-semibold tracking-[-0.03em]"
        />
        <motion.div className="mt-5 flex flex-col gap-4 sm:mt-6 lg:flex-row lg:items-end lg:justify-between" {...fade(0.6)}>
          <p className="max-w-lg text-[1.02rem] leading-relaxed text-white/85 sm:text-[1.1rem]">{t.hero.subtitle}</p>
          <div className="flex flex-wrap gap-x-7 gap-y-2 text-[0.92rem] font-semibold">
            {[
              { to: '/inmuebles', label: t.hero.ctaPrimary },
              { to: '/vender', label: t.hero.ctaSecondary },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="group inline-flex items-center gap-2 border-b border-white/35 pb-1 transition-colors hover:border-white">
                {l.label}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </motion.div>

        <motion.div className="mt-7 sm:mt-9" {...fade(0.8)}>
          <HomeSearch />
        </motion.div>
        <p className="mt-2.5 text-right text-[0.7rem] text-white/50">{t.hero.photoCredit}</p>
      </div>
    </section>
  );
}
