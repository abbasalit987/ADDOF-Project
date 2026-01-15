import { useEffect, useState } from "react";

export function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const interval = 16; // ~60fps
    const step = (target / duration) * interval;

    const counter = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(counter);
      } else {
        setValue(Math.floor(start));
      }
    }, interval);

    return () => clearInterval(counter);
  }, [target, duration]);

  return value;
}
