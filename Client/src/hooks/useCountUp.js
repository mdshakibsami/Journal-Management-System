import { useState, useEffect } from "react";

const useCountUp = (endValue, duration = 2000, shouldStart = true) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    let startTime;
    let animationFrameId;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Parse the end value (remove commas and plus signs)
      const numericEnd = parseInt(
        endValue.toString().replace(/,/g, "").replace(/\+/g, ""),
        10
      );

      const currentCount = Math.floor(progress * numericEnd);
      setCount(currentCount);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setCount(numericEnd);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [endValue, duration, shouldStart]);

  return count;
};

export default useCountUp;
