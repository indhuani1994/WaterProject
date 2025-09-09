import React, { useState } from "react";

const StarRating = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);

  return (
    <>
      {/* Internal CSS */}
      <style>{`
        .star-rating {
          display: flex;
          gap: 6px;
          font-size: 2rem;
          cursor: pointer;
        }
        .star {
          color: #ccc; /* Default grey */
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .star.filled {
          color: gold; /* Golden when selected or hovered */
        }
        .star:hover {
          transform: scale(1.2);
        }
      `}</style>

      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={star <= (hover || value) ? "star filled" : "star"}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            ★
          </span>
        ))}
      </div>
    </>
  );
};

export default StarRating;
