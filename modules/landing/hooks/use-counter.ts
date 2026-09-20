'use client';

import { useEffect, useState } from 'react';

export function useCounter(end: number, duration: number = 2000, start: number = 0, shouldStart: boolean = true) {
  const [count, setCount] = useState(start);

  useEffect(() => {
    if (!shouldStart) {
      setCount(start);
      return;
    }

    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Ease out cubic for satisfying deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * (end - start) + start));
      
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }, [end, duration, start, shouldStart]);

  return count;
}
