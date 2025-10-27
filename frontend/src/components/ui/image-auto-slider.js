import React, { useMemo } from 'react';

// Image Auto Slider component (shadcn-inspired), adapted for CRA
// Usage: <Component images={["/url1.jpg", "/url2.jpg"]} height={380} />
export const Component = ({
  images = [],
  height = 380,
  gap = 16,
  duration = 60, // seconds for one full loop
}) => {
  // duplicate images to create seamless loop
  const loopImages = useMemo(() => {
    const list = images && images.length ? images : [];
    // Ensure at least 4 items for better loop feel
    const base = list.length < 4 ? [...list, ...list, ...list] : list;
    return [...base, ...base];
  }, [images]);

  const styleVars = {
    ['--slider-gap']: `${gap}px`,
    ['--slider-height']: `${height}px`,
    ['--slider-duration']: `${duration}s`,
  };

  return (
    <div className="image-slider-viewport" style={styleVars}>
      <div className="image-slider-track">
        {loopImages.map((src, idx) => (
          <div className="image-slider-item" key={`${idx}-${src}`}>
            <img src={src} alt={`slide-${idx}`} loading="lazy" />
          </div>
        ))}
      </div>
    </div>
  );
};
