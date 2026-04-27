'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const BrandingSlider = () => {
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        // Added cache: 'no-store' and a timestamp to force fresh institutional data
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/settings/public-slider?t=${Date.now()}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (data?.value && Array.isArray(data.value)) {
          setSlides(data.value);
        }
      } catch (error) {
        console.error('Failed to fetch institutional slides:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides]);

  if (loading || slides.length === 0) {
    return (
      <div className="w-full h-[400px] rounded-3xl bg-white/[0.02] border border-white/5 animate-pulse flex items-center justify-center">
        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/20">Initializing Branding Terminal...</div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[300px] md:h-[400px] lg:h-[450px] rounded-2xl md:rounded-[2.5rem] overflow-hidden group shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url("${slides[current].image}")` }}
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          
          <div className="absolute bottom-0 left-0 p-6 md:p-8 space-y-2 md:space-y-3 w-full">
            <motion.h3 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-lg md:text-2xl font-black uppercase tracking-widest text-emerald-500 drop-shadow-md"
            >
              {slides[current].title}
            </motion.h3>
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-[9px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-white/70 max-w-[280px] md:max-w-[350px] leading-relaxed"
            >
              {slides[current].description}
            </motion.p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute top-6 right-6 md:top-8 md:right-8 flex gap-2">
        {slides.map((_, i) => (
          <div 
            key={i} 
            className={`h-1 transition-all duration-500 rounded-full ${
              i === current ? 'w-8 bg-emerald-500' : 'w-2 bg-white/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
