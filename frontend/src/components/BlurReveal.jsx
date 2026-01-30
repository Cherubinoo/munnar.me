import React, { useState, useEffect } from "react";

export const BlurReveal = ({ children }) => {
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isInHero, setIsInHero] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const heroSection = document.querySelector('.hero-full');
      if (heroSection) {
        const rect = heroSection.getBoundingClientRect();
        const isInside = 
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        
        setIsInHero(isInside);
        
        if (isInside) {
          setCursorPos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="blur-reveal-container">
      {children}
      {isInHero && (
        <div
          className="blur-reveal-mask"
          style={{
            background: `radial-gradient(circle 200px at ${cursorPos.x}px ${cursorPos.y}px, transparent 0%, transparent 40%, rgba(0,0,0,0.8) 70%, rgba(0,0,0,0.95) 100%)`,
          }}
        />
      )}
    </div>
  );
};
