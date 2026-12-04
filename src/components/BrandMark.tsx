import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-1.5 min-[375px]:gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 drop-shadow-[0_2px_8px_rgba(16,3,7,0.55)] ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-6 h-6 min-[375px]:w-7 min-[375px]:h-7 sm:w-8 sm:h-8 shrink-0"
      >
        <circle cx="18" cy="18" r="16.5" fill="#B81D38" stroke="#F0CF88" strokeWidth="1.35" />
        <circle cx="18" cy="18" r="13.5" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="0.8" />
        <path
          d="M18 8.5L23.5 25.5H20.8L19.55 21.3H16.45L15.2 25.5H12.5L18 8.5ZM18 13.4L17 19.1H19L18 13.4Z"
          fill="#FFFFFF"
        />
        <path
          d="M11 27.5C13.8 29.2 22.2 29.2 25 27.5"
          stroke="#F0CF88"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className="text-[13.5px] min-[375px]:text-[15px] min-[390px]:text-[16px] sm:text-[18px] lg:text-[20px] font-bold tracking-[0.09em] min-[375px]:tracking-[0.11em] sm:tracking-[0.12em] text-[#FFFFFF] uppercase"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Appetite
        </span>
        <span className="text-[7px] min-[375px]:text-[7.5px] min-[390px]:text-[8px] sm:text-[9px] font-semibold tracking-[0.24em] min-[375px]:tracking-[0.28em] sm:tracking-[0.32em] text-[#F0CF88] uppercase mt-0.5">
          Restaurant
        </span>
      </span>
    </span>
  );
};
