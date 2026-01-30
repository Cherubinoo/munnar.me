import React from "react";

// Simple reusable card component for showing a place / item.
export const DestinationCard = ({ title, description }) => {
  return (
    <article className="destination-card">
      <h3 className="destination-title">{title}</h3>
      <p className="destination-description">{description}</p>
    </article>
  );
};

