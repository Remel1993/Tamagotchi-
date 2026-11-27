import React from 'react';
import { motion } from 'motion/react';

interface BathDuckSweepProps {
  isLcd?: boolean;
  isPixel?: boolean;
  strokeColor?: string;
  darkDetail?: string;
}

/**
 * Cute Yellow Rubber Ducky ("Patito de Hule") swimming right-to-left across the LCD
 * while sweeping away poop piles with soap bubbles and water splashes.
 */
export const BathDuckSweep: React.FC<BathDuckSweepProps> = ({
  isLcd = false,
  isPixel = false,
  strokeColor = '#3f2212',
  darkDetail = '#1e1b18'
}) => {
  const duckBody = isLcd ? '#1b3b22' : isPixel ? '#eab308' : '#facc15';
  const duckHighlight = isLcd ? '#73986a' : isPixel ? '#fef08a' : '#fef08a';
  const duckWing = isLcd ? '#2d5a37' : isPixel ? '#ca8a04' : '#eab308';
  const duckBeak = isLcd ? '#142c19' : isPixel ? '#ea580c' : '#fb923c';
  const duckBeakDark = isLcd ? '#0f2414' : isPixel ? '#c2410c' : '#ea580c';
  const waterWave = isLcd ? '#73986a' : '#38bdf8';
  const waterFoam = isLcd ? '#9bbc0f' : '#e0f2fe';
  const blushColor = isLcd ? '#73986a' : '#fda4af';

  return (
    <g id="bath-duck-sweep" transform="translate(0, 96)">
      <motion.g
        initial={{ x: 205 }}
        animate={{ x: -85 }}
        transition={{ duration: 1.55, ease: 'linear' }}
      >
        <motion.g
          animate={{ y: [0, -4, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 0.42, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Water ripple base under the duck */}
          <ellipse
            cx="40"
            cy="55"
            rx="38"
            ry="8"
            fill={waterWave}
            opacity={isLcd ? 0.45 : 0.72}
          />
          <path
            d="M 4 54 Q 18 49 32 54 Q 46 59 60 54 Q 72 49 82 54"
            fill="none"
            stroke={waterFoam}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Trailing soap bubbles on the right */}
          <circle cx="76" cy="36" r="4.5" fill={waterFoam} stroke={waterWave} strokeWidth="1.2" opacity={0.9} />
          <circle cx="85" cy="26" r="3" fill={waterFoam} stroke={waterWave} strokeWidth="1" opacity={0.8} />
          <circle cx="88" cy="43" r="3.5" fill={waterFoam} stroke={waterWave} strokeWidth="1" opacity={0.85} />
          <circle cx="8" cy="42" r="2.5" fill={waterFoam} stroke={waterWave} strokeWidth="1" opacity={0.85} />

          {/* Sculpted Rubber Ducky Body with upturned tail (facing LEFT) */}
          <path
            d="M 18 38 C 12 40 12 52 24 53 L 58 53 C 68 53 73 43 74 34 C 75 29 70 28 65 31 C 61 33 56 32 51 31 C 42 29 28 29 18 38 Z"
            fill={duckBody}
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Belly & chest highlight */}
          {!isLcd && (
            <path
              d="M 19 42 C 18 47 22 50 32 50"
              fill="none"
              stroke={duckHighlight}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Folded side wing */}
          <path
            d="M 34 36 C 44 33 57 37 58 43 C 58 48 45 49 35 46 C 31 44 30 38 34 36 Z"
            fill={duckWing}
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {!isLcd && (
            <path
              d="M 38 39 C 44 38 50 39 53 42"
              fill="none"
              stroke={duckHighlight}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          )}

          {/* Cute round duck head (on LEFT, facing direction of movement) */}
          <circle
            cx="28"
            cy="22"
            r="14.5"
            fill={duckBody}
            stroke={strokeColor}
            strokeWidth="2.6"
          />

          {/* Tiny head tuft */}
          <path
            d="M 27 8 C 25 3 30 2 31 7 C 33 4 36 5 34 9"
            fill={duckBody}
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Head top highlight */}
          {!isLcd && (
            <path
              d="M 22 12 C 26 9 32 9 36 12"
              fill="none"
              stroke={duckHighlight}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Classic two-part orange duck bill pointing LEFT */}
          <path
            d="M 16 20 C 7 18 2 22 4 25 C 7 27 12 26 16 25 Z"
            fill={duckBeak}
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 16 25 C 10 25 6 26 7 28 C 10 30 14 29 17 27 Z"
            fill={duckBeakDark}
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Bright glossy eye */}
          <circle cx="22" cy="19" r="3" fill={darkDetail} />
          <circle cx="21" cy="17.8" r="1.1" fill={isLcd ? '#9bbc0f' : '#ffffff'} />

          {/* Rosy rubber ducky cheek */}
          {!isLcd && (
            <ellipse cx="28" cy="25" rx="3.4" ry="2.2" fill={blushColor} opacity={0.8} />
          )}
        </motion.g>
      </motion.g>
    </g>
  );
};

/**
 * Crisp mini Yellow Rubber Ducky icon for the Limpieza menu button & badges.
 */
export const BathDuckIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    {/* Water ripple */}
    <ellipse cx="16" cy="27" rx="12" ry="2.5" fill="#38bdf8" opacity="0.75" />
    {/* Body + upturned tail */}
    <path
      d="M 7 19 C 5 20 5 26 11 26 L 23 26 C 27 26 29 21 29 17 C 29 15 27 15 25 16 C 23 17 20 17 17 16 Z"
      fill="#facc15"
      stroke="#451a03"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Wing */}
    <path
      d="M 13 18 C 17 17 22 19 22 22 C 22 24 17 24 13 23 Z"
      fill="#eab308"
      stroke="#451a03"
      strokeWidth="1.3"
    />
    {/* Head */}
    <circle cx="12" cy="11" r="6" fill="#facc15" stroke="#451a03" strokeWidth="1.8" />
    {/* Bill pointing left */}
    <path
      d="M 7 10 C 3 9 1 11 2 13 C 4 14 6 13 7 13 Z"
      fill="#fb923c"
      stroke="#451a03"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Eye */}
    <circle cx="10" cy="10" r="1.4" fill="#1c1917" />
    <circle cx="9.5" cy="9.4" r="0.5" fill="#ffffff" />
  </svg>
);
