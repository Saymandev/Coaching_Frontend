'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Phone, Smartphone, Trophy } from 'lucide-react';
import styles from './hero-section.module.css';

interface HeroData {
  title: string;
  titleHighlight: string;
  subtitle: string;
  description: string;
  badge: string;
  ctaText: string;
  ctaPhone: string;
  counterAdmission: number;
  counterUniversity: number;
  counterExperience: number;
}

interface StatItem {
  name: string;
  shortName: string;
  count: number;
  icon: string;
  color: string;
  image?: string | null;
  gradient?: string;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Counter({ value, animate, suffix = '' }: { value: number; animate: boolean; suffix?: string }) {
  const [count, setCount] = useState(value);
  useEffect(() => {
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !Number.isFinite(value)) {
      setCount(value);
      return;
    }
    let frame = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / 650);
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, animate]);
  return <><span aria-hidden="true">{count}{suffix}</span><span className="sr-only">{value}{suffix}</span></>;
}

export function HighlightedTitle({ title, highlight }: { title: string; highlight?: string }) {
  const index = highlight ? title.indexOf(highlight) : -1;
  if (index < 0 || !highlight) return <>{title}</>;
  return <>{title.slice(0, index)}<em>{highlight}</em>{title.slice(index + highlight.length)}</>;
}

export function AchievementContent({ data, university, animate }: { data: HeroData; university?: StatItem; animate: boolean }) {
  if (!university) {
    return <div className={styles.summary}>
      {[
        { label: 'ভর্তি সাফল্য', value: data.counterAdmission },
        { label: 'ভার্সিটি/মেডিকেল', value: data.counterUniversity },
        { label: 'বছরের অভিজ্ঞতা', value: data.counterExperience },
      ].map(metric => <div key={metric.label} className={styles.metric}>
        <span>{metric.label}</span><strong><Counter value={metric.value} suffix="+" animate={animate}/></strong>
      </div>)}
    </div>;
  }
  return <div className={styles.university}>
    <h2>{university.name}</h2>
    <div className={styles.number} data-digits={String(university.count).length}><Counter value={university.count} animate={animate}/></div>
    <p className={styles.label}>জন ভর্তি সাফল্য</p>
  </div>;
}

export function HeroSection({ data, statsData }: { data: HeroData; statsData?: StatItem[] }) {
  const slides = Array.isArray(statsData) ? statsData : [];
  const total = 1 + slides.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [failedImage, setFailedImage] = useState('');
  const reduced = useReducedMotion();
  const activeIndex = index >= total ? 0 : index;
  const university = activeIndex === 0 ? undefined : slides[activeIndex - 1];
  const photo = university?.image && university.image !== failedImage ? university.image : undefined;
  const navigate = useCallback((next: number) => {
    setPlaying(false);
    setIndex((next + total) % total);
  }, [total]);
  useEffect(() => {
    if (total < 2 || !playing || reduced || hovered || focusWithin) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % total), activeIndex === 0 ? 7000 : 5000);
    return () => window.clearTimeout(timer);
  }, [total, playing, reduced, hovered, focusWithin, activeIndex]);

  return <section className={styles.hero} aria-label="জাহিদ এডমিশন কেয়ার">
    <div className={styles.layout}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি</p>
        <h1 className={styles.title}><HighlightedTitle title={data.title} highlight={data.titleHighlight}/></h1>
        <p className={styles.tagline}>{data.subtitle}</p>
        <p className={styles.description}>{data.description}</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/register">{data.ctaText}<ArrowRight aria-hidden="true" size={20}/></Link>
          <a className={styles.secondary} href={`tel:+88${data.ctaPhone}`}><Phone aria-hidden="true" size={19}/>কল করুন</a>
        </div>
        <Link className={styles.app} href="/download-app"><Smartphone aria-hidden="true" size={17}/>Student App ডাউনলোড <span aria-hidden="true">↗</span></Link>
      </div>

      <div className={styles.showcase} role="region" aria-label="বিশ্ববিদ্যালয় ভর্তি সাফল্য" aria-roledescription="carousel"
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false); }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            navigate(activeIndex + (event.key === 'ArrowLeft' ? -1 : 1));
          }
        }}>
        <div className={styles.panel} data-photo={photo ? 'yes' : 'no'}>
          {photo && (
            // CMS supplies local and remote images. Load only the selected university image.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={photo} className={styles.photo} src={photo} alt="" aria-hidden="true" onError={() => setFailedImage(photo)}/>
          )}
          <div className={styles.shade} aria-hidden="true"/>
          {!photo && <div className={styles.ring} aria-hidden="true"/>}
          <div className={styles.panelHead}>
            <span><Trophy aria-hidden="true" size={17}/>বিশ্ববিদ্যালয় ভর্তি সাফল্য</span>
            <span className={styles.index}>{String(activeIndex+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</span>
          </div>

          <div className={styles.stage} aria-live={playing && !reduced ? 'off' : 'polite'} aria-atomic="true">
            <div className={styles.slide} key={activeIndex}>
              <AchievementContent data={data} university={university} animate={!reduced}/>
            </div>
          </div>

          <div className={styles.panelFooter}><span>{university ? 'বিশ্ববিদ্যালয়ভিত্তিক ফলাফল' : 'সাফল্যের এক নজর'}</span><strong>জাহিদ এডমিশন কেয়ার</strong></div>
          {total > 1 && <div className={styles.slideNav}>
            <button type="button" className={styles.arrow} aria-label="আগের স্লাইড" onClick={() => navigate(activeIndex-1)}><ChevronLeft aria-hidden="true" size={19}/></button>
            <div className={styles.dots}>
              {Array.from({ length: total }, (_, i) => <button key={i} type="button" className={styles.dot} data-active={i === activeIndex} aria-current={i === activeIndex ? 'true' : undefined} aria-label={i === 0 ? 'সাফল্যের এক নজর' : slides[i-1].name} onClick={() => navigate(i)}><span/></button>)}
            </div>
            <button type="button" className={styles.arrow} aria-label="পরের স্লাইড" onClick={() => navigate(activeIndex+1)}><ChevronRight aria-hidden="true" size={19}/></button>
          </div>}
          {total > 1 && !reduced && <button type="button" className={styles.pause} aria-label={playing ? 'স্লাইড থামান' : 'স্লাইড চালু করুন'} onClick={() => { setPlaying(p => !p); }} >{playing ? <Pause size={15} aria-hidden="true"/> : <Play size={15} aria-hidden="true"/>}</button>}
        </div>
      </div>
    </div>
  </section>;
}
