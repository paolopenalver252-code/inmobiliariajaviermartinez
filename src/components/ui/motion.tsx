import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Aparición progresiva al entrar en pantalla */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'p';
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

/** Titular con revelado por líneas enmascaradas */
export function MaskedHeading({
  lines,
  className,
  lineClassName,
  delay = 0,
  as = 'h2',
  inView = true,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3';
  /** false: anima al montar (hero); true: al entrar en pantalla */
  inView?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  // Se observa el titular completo: las líneas desplazadas quedan recortadas por su máscara y,
  // si ocupan varios renglones, no llegarían a cruzarse nunca con la ventana.
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const show = !inView || seen;
  const Tag = as as 'h2';
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block ${lineClassName ?? ''}`}
            initial={reduce ? false : { y: '105%' }}
            animate={show ? { y: '0%' } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Fotografía con revelado suave (clip-path) y parallax opcional */
export function RevealImage({
  src,
  alt,
  className,
  imgClassName,
  parallax = 0,
  sizes,
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Desplazamiento máximo en % (p. ej. 8) */
  parallax?: number;
  sizes?: string;
  loading?: 'lazy' | 'eager';
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${parallax}%`, `${parallax}%`]);
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className ?? ''}`}
      initial={reduce ? false : { clipPath: 'inset(8% 8% 8% 8%)', opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        sizes={sizes}
        style={parallax && !reduce ? { y, scale: 1 + parallax / 50 } : undefined}
        className={`h-full w-full object-cover ${imgClassName ?? ''}`}
      />
    </motion.div>
  );
}
