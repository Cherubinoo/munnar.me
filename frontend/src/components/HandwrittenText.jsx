import React from "react";

export const HandwrittenText = ({ text, className = "" }) => {
  return (
    <div className={`hero-title-wrapper ${className}`}>
      <h1 className="handwritten-title">
        {text}
      </h1>
    </div>
  );
};
