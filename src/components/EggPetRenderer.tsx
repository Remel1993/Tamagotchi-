import React from 'react';
import { motion } from 'motion/react';
import { EvolutionStage, DisplayMode, ActiveScreen, PetSpecies } from '../types/tamagotchi';
import { DogPetRenderer } from './DogPetRenderer';
import { BathDuckSweep } from './BathDuckSprite';

interface EggPetRendererProps {
  stage: EvolutionStage;
  species?: PetSpecies;
  displayMode?: DisplayMode;
  isSleeping?: boolean;
  lightsOn?: boolean;
  isSick?: boolean;
  poopCount?: number;
  hungryHearts?: number;
  happyHearts?: number;
  disciplinePercent?: number;
  activeScreen?: ActiveScreen;
  foodType?: 'meal' | 'snack';
  gameStep?: 'idle' | 'guess' | 'reveal';
  petDirection?: 'left' | 'right';
  playerDirection?: 'left' | 'right';
  gameResult?: 'win' | 'lose' | null;
  healthPercent?: number;
  onPetClick?: () => void;
  scale?: number;
  eggCrackLevel?: number;
  mood?: string;
  isMiniGameMultiplePets?: boolean;
  ageDays?: number;
}

export const EggPetRenderer: React.FC<EggPetRendererProps> = ({
  stage,
  species = 'chick',
  displayMode = 'lcd-green',
  isSleeping = false,
  lightsOn = true,
  isSick = false,
  poopCount = 0,
  hungryHearts = 4,
  happyHearts = 4,
  disciplinePercent = 0,
  activeScreen = 'main',
  foodType = 'meal',
  gameStep = 'idle',
  petDirection = 'left',
  playerDirection = 'left',
  gameResult = null,
  healthPercent = 100,
  onPetClick,
  scale = 1.0,
  isMiniGameMultiplePets = false,
  ageDays
}) => {
  if (species === 'dog') {
    return (
      <DogPetRenderer
        stage={stage}
        displayMode={displayMode}
        isSleeping={isSleeping}
        lightsOn={lightsOn}
        isSick={isSick}
        poopCount={poopCount}
        hungryHearts={hungryHearts}
        happyHearts={happyHearts}
        disciplinePercent={disciplinePercent}
        activeScreen={activeScreen}
        foodType={foodType}
        gameStep={gameStep}
        petDirection={petDirection}
        playerDirection={playerDirection}
        gameResult={gameResult}
        healthPercent={healthPercent}
        onPetClick={onPetClick}
        scale={scale}
        isMiniGameMultiplePets={isMiniGameMultiplePets}
        ageDays={ageDays}
      />
    );
  }

  const isPixel = displayMode === 'pixel-retro';
  const isLcd = displayMode === 'lcd-green';
  const isDarkSleep = isSleeping || !lightsOn;
  const isLowHealth = healthPercent <= 40;
  const isCriticalHealth = healthPercent <= 20;

  // Palette colors based on display mode & matching the uploaded reference image
  const eggColor = isLcd ? '#24482c' : isPixel ? '#fef3c7' : '#ffffff';
  const eggShadow = isLcd ? '#1b3b22' : isPixel ? '#f3e8b0' : '#f4ede4';
  const chickColor = isLcd ? '#1b3b22' : isPixel ? '#eab308' : '#fee66d';
  const chickShadow = isLcd ? '#142c19' : isPixel ? '#ca8a04' : '#fcd34d';
  const beakColor = isLcd ? '#112716' : isPixel ? '#c2410c' : '#fa7e1e';
  const beakInside = isLcd ? '#0b1b0f' : isPixel ? '#9a3412' : '#d95208';
  const strokeColor = isLcd ? '#0f2414' : isPixel ? '#292524' : '#3c2213';
  const darkDetail = isLcd ? '#0f2414' : isPixel ? '#1c1917' : '#2b1810';
  const blushColor = isLcd ? '#73986a' : isPixel ? '#fb7185' : '#fba882';
  const poopColor = isLcd ? '#112716' : isPixel ? '#92400e' : '#b45309';
  const combColor = isLcd ? '#142c19' : isPixel ? '#dc2626' : '#ef4444';
  const combHighlight = isLcd ? '#2d5a37' : '#fca5a5';
  const nestColor = isLcd ? '#2d5a37' : isPixel ? '#b45309' : '#d97706';
  const nestStraw = isLcd ? '#73986a' : isPixel ? '#eab308' : '#fbbf24';
  const chestCream = isLcd ? '#73986a' : isPixel ? '#fef08a' : '#fffbeb';
  const resolvedAgeDays = ageDays ?? (stage === EvolutionStage.BABY_CHICK ? 5 : stage);

  // --- STAGE: DEAD (Ghost Chick with Angel Halo and Tombstone) ---
  const renderDeadScreen = () => (
    <g id="dead-memorial">
      {/* Stone Tombstone with Cross */}
      <g transform="translate(40, 85)">
        <path d="M -10 75 Q 30 60 70 75 Z" fill={isLcd ? '#2d5a37' : '#cbd5e1'} />
        <path
          d="M 10 75 L 10 20 C 10 0 50 0 50 20 L 50 75 Z"
          fill={isLcd ? '#1b3b22' : isPixel ? '#94a3b8' : '#e2e8f0'}
          stroke={strokeColor}
          strokeWidth="4"
        />
        <line x1="30" y1="18" x2="30" y2="48" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" />
        <line x1="18" y1="30" x2="42" y2="30" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" />
        <text x="30" y="62" fontSize="9" fontWeight="900" textAnchor="middle" fill={strokeColor} fontFamily="monospace">
          R.I.P
        </text>
      </g>

      {/* Floating Angel Chick Ghost */}
      <motion.g
        animate={{ y: [-4, 6, -4], x: [-2, 2, -2] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        transform="translate(110, 50)"
      >
        {/* Golden Halo */}
        <ellipse
          cx="30"
          cy="8"
          rx="15"
          ry="4.5"
          fill="none"
          stroke={isLcd ? '#73986a' : '#f59e0b'}
          strokeWidth="3.5"
        />

        {/* Ghost Chick Head & Body Sheet */}
        <path
          d="M 12 38 C 12 16 48 16 48 38 C 48 58 43 66 38 60 C 33 54 30 66 26 60 C 22 54 17 66 12 58 Z"
          fill={isLcd ? '#2d5a37' : '#ffffff'}
          stroke={strokeColor}
          strokeWidth="3.5"
        />

        {/* Head Sprout Tuft */}
        <path
          d="M 27 18 C 24 10 30 8 30 14 C 31 8 37 10 33 18 Z"
          fill={isLcd ? '#2d5a37' : '#fee66d'}
          stroke={strokeColor}
          strokeWidth="2.5"
        />

        {/* Angel Wings */}
        <path d="M 12 36 C 2 28 4 46 14 42 Z" fill={isLcd ? '#73986a' : '#f1f5f9'} stroke={strokeColor} strokeWidth="2.5" />
        <path d="M 48 36 C 58 28 56 46 46 42 Z" fill={isLcd ? '#73986a' : '#f1f5f9'} stroke={strokeColor} strokeWidth="2.5" />

        {/* Ghost Eyes */}
        <circle cx="24" cy="32" r="3" fill={darkDetail} />
        <circle cx="36" cy="32" r="3" fill={darkDetail} />
        <polygon points="27,37 33,37 30,42" fill={beakColor} stroke={strokeColor} strokeWidth="1.5" />
      </motion.g>
    </g>
  );

  // --- STAGE 1: INCUBATING EGG IN WARM STRAW NEST (Day 1) ---
  const renderEggIncubating = () => {
    const isPlaying = activeScreen === 'game';
    const tiltAngle = isPlaying ? (petDirection === 'left' ? -16 : 16) : 0;

    return (
      <g id="egg-day1-nest">
        {/* Cozy Woven Straw Nest Base */}
        <ellipse
          cx="100"
          cy="168"
          rx="62"
          ry="18"
          fill={nestColor}
          stroke={strokeColor}
          strokeWidth="3.5"
        />
        <path
          d="M 46 164 Q 72 178 100 176 Q 128 178 154 164"
          fill="none"
          stroke={nestStraw}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 56 172 Q 100 184 144 172"
          fill="none"
          stroke={nestStraw}
          strokeWidth="3"
          strokeLinecap="round"
        />

        <motion.g
          animate={
            isPlaying
              ? { rotate: [tiltAngle - 3, tiltAngle + 3, tiltAngle - 3], scale: [1.05, 1.1, 1.05] }
              : { scale: [1, 1.025, 1], y: [0, -2.5, 0] }
          }
          transition={{ duration: isPlaying ? 0.35 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '140px' }}
        >
          {/* Compact Speckled Egg tucked inside nest */}
          <path
            d="M 100 44 C 142 44 156 88 156 126 C 156 156 134 172 100 172 C 66 172 44 156 44 126 C 44 88 58 44 100 44 Z"
            fill={eggColor}
            stroke={strokeColor}
            strokeWidth={isPixel || isLcd ? 5 : 4}
          />

          {/* Subtle Speckle Pattern */}
          {!isLcd && (
            <g opacity={0.45}>
              <circle cx="72" cy="74" r="4.5" fill={eggShadow} />
              <circle cx="128" cy="82" r="5.5" fill={eggShadow} />
              <circle cx="62" cy="138" r="4" fill={eggShadow} />
              <circle cx="136" cy="142" r="4" fill={eggShadow} />
            </g>
          )}

          {/* Egg Base Shadow */}
          {!isLcd && (
            <path
              d="M 55 144 C 66 162 82 169 100 169 C 118 169 134 162 145 144 C 134 157 118 163 100 163 C 82 163 66 157 55 144 Z"
              fill={eggShadow}
            />
          )}

          {/* Soft Sleepy / Playful Eyes */}
          <g id="egg-sleep-face">
            {isPlaying ? (
              <>
                <circle cx="82" cy="114" r="5" fill={darkDetail} />
                <circle cx="118" cy="114" r="5" fill={darkDetail} />
                {!isLcd && (
                  <>
                    <circle cx="80" cy="112" r="1.8" fill="#fff" />
                    <circle cx="116" cy="112" r="1.8" fill="#fff" />
                  </>
                )}
              </>
            ) : (
              <>
                <path d="M 78 114 Q 88 122 98 114" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M 102 114 Q 112 122 122 114" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" fill="none" />
              </>
            )}
            <polygon points="96,122 104,122 100,129" fill={beakColor} stroke={strokeColor} strokeWidth="1.5" />
            {!isLcd && (
              <>
                <ellipse cx="72" cy="120" rx="7" ry="5" fill={blushColor} opacity={0.7} />
                <ellipse cx="128" cy="120" rx="7" ry="5" fill={blushColor} opacity={0.7} />
              </>
            )}
          </g>

          {/* Zzz animations if not playing */}
          {!isPlaying && (
            <>
              <motion.text
                x="136"
                y="66"
                fontSize="15"
                fontWeight="900"
                fill={strokeColor}
                animate={{ y: [66, 48, 66], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                z
              </motion.text>
              <motion.text
                x="150"
                y="48"
                fontSize="19"
                fontWeight="900"
                fill={strokeColor}
                animate={{ y: [48, 26, 48], opacity: [0.2, 0.9, 0.2] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
              >
                Z
              </motion.text>
            </>
          )}
        </motion.g>

        {/* Front Rim of Straw Nest overlapping egg bottom */}
        <path
          d="M 42 162 Q 100 184 158 162 Q 144 177 100 179 Q 56 177 42 162 Z"
          fill={nestStraw}
          stroke={strokeColor}
          strokeWidth="3"
        />
      </g>
    );
  };

  // --- STAGE 2: WIGGLING EGG WITH FIRST HAIRLINE CRACK & WARMTH SPOTS (Day 2) ---
  const renderEggWiggling = () => (
    <motion.g
      animate={{
        rotate: [-14, 14, -14],
        y: [0, -10, 0],
        x: [-5, 5, -5]
      }}
      transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '100px', originY: '170px' }}
    >
      <path
        d="M 100 36 C 146 36 162 84 162 126 C 162 162 138 178 100 178 C 62 178 38 162 38 126 C 38 84 54 36 100 36 Z"
        fill={eggColor}
        stroke={strokeColor}
        strokeWidth={isPixel || isLcd ? 5 : 4}
      />

      {/* Warm Amber Incubation Spots */}
      {!isLcd && (
        <g opacity={0.65}>
          <circle cx="66" cy="82" r="7" fill="#fde68a" />
          <circle cx="136" cy="96" r="8" fill="#fde68a" />
          <circle cx="72" cy="148" r="6" fill="#fde68a" />
        </g>
      )}

      {/* First Starter Hairline Crack near top right */}
      <path
        d="M 122 46 L 114 62 L 126 74 L 116 86"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Cute Winking / Happy Expression */}
      <g id="egg-wiggling-face">
        <path d="M 74 114 L 86 121 L 74 128" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 126 114 L 114 121 L 126 128" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <polygon points="94,120 106,120 100,132" fill={beakColor} stroke={strokeColor} strokeWidth="2" />
        <polygon points="97,124 103,124 100,129" fill={beakInside} />
        {!isLcd && (
          <>
            <circle cx="68" cy="126" r="6" fill={blushColor} opacity={0.8} />
            <circle cx="132" cy="126" r="6" fill={blushColor} opacity={0.8} />
          </>
        )}
      </g>

      {/* Motion sparks */}
      <line x1="26" y1="118" x2="12" y2="124" stroke={strokeColor} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="28" y1="138" x2="16" y2="146" stroke={strokeColor} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="174" y1="118" x2="188" y2="124" stroke={strokeColor} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="172" y1="138" x2="184" y2="146" stroke={strokeColor} strokeWidth="3.2" strokeLinecap="round" />
    </motion.g>
  );

  // --- STAGE 3: CRACKING EGG WITH PEEKING EYE WINDOW (Day 3) ---
  const renderEggCracking = () => (
    <motion.g
      animate={{ rotate: [-6, 6, -6], y: [0, -5, 0] }}
      transition={{ duration: 0.45, repeat: Infinity }}
      style={{ originX: '100px', originY: '170px' }}
    >
      <path
        d="M 100 34 C 148 34 164 82 164 126 C 164 164 138 180 100 180 C 62 180 36 164 36 126 C 36 82 52 34 100 34 Z"
        fill={eggColor}
        stroke={strokeColor}
        strokeWidth={isPixel || isLcd ? 5 : 4}
      />

      {/* Open Triangular Peek Window showing yellow chick feathers & 1 bright eye */}
      <g id="egg-peek-window">
        <polygon
          points="72,96 128,92 114,124 84,122"
          fill={chickColor}
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Peeking Bright Chick Eyes inside crack! */}
        <circle cx="89" cy="108" r="5.5" fill={darkDetail} />
        <circle cx="111" cy="108" r="5.5" fill={darkDetail} />
        {!isLcd && (
          <>
            <circle cx="87" cy="106" r="2" fill="#ffffff" />
            <circle cx="109" cy="106" r="2" fill="#ffffff" />
          </>
        )}
        <polygon points="96,112 104,112 100,119" fill={beakColor} />
      </g>

      {/* Deep Jagged Fractures spreading from the window */}
      <path
        d="M 38 124 L 62 108 L 72 96 M 128 92 L 142 112 L 162 124"
        stroke={strokeColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M 94 94 L 88 64 L 106 46 L 100 34"
        stroke={strokeColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M 102 124 L 94 148 L 110 166"
        stroke={strokeColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Falling tiny shell chip */}
      <motion.polygon
        points="154,146 164,140 166,152"
        fill={eggColor}
        stroke={strokeColor}
        strokeWidth="2.5"
        animate={{ y: [0, 14, 0], opacity: [1, 0.3, 1] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      />
    </motion.g>
  );

  // --- STAGE 4: HATCHING EGG - CHICK HEAD + FLAPPING WINGS BURSTING OUT (Day 4) ---
  const renderEggHatching = () => (
    <g id="egg-hatching-split">
      <motion.g
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Chick Head */}
        <circle cx="100" cy="112" r="46" fill={chickColor} stroke={strokeColor} strokeWidth="4" />

        {/* Big Fluffy Double Tuft */}
        <path
          d="M 92 68 C 86 50 97 46 100 58 C 103 46 114 50 108 68 Z"
          fill={chickColor}
          stroke={strokeColor}
          strokeWidth="3.5"
        />

        {/* Sparkling Eyes */}
        <circle cx="82" cy="108" r="7.5" fill={darkDetail} />
        <circle cx="118" cy="108" r="7.5" fill={darkDetail} />
        {!isLcd && (
          <>
            <circle cx="79.5" cy="105" r="2.8" fill="#ffffff" />
            <circle cx="115.5" cy="105" r="2.8" fill="#ffffff" />
            <circle cx="69" cy="120" r="7" fill={blushColor} opacity={0.75} />
            <circle cx="131" cy="120" r="7" fill={blushColor} opacity={0.75} />
          </>
        )}

        {/* Happy Open Beak */}
        <polygon points="90,114 110,114 100,128" fill={beakColor} stroke={strokeColor} strokeWidth="2.5" />
        <polygon points="94,120 106,120 100,126" fill={beakInside} />

        {/* Little Wings bursting out prominently on both sides */}
        <g transform="translate(54, 118)">
          <motion.path
            d="M 0 -4 C -24 -14 -28 8 -6 14 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        </g>
        <g transform="translate(146, 118)">
          <motion.path
            d="M 0 -4 C 24 -14 28 8 6 14 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{ rotate: [8, -12, 8] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        </g>
      </motion.g>

      {/* Bottom Cracked Shell */}
      <path
        d="M 38 128 L 62 114 L 84 132 L 100 110 L 122 134 L 140 116 L 162 128 C 162 164 138 180 100 180 C 62 180 38 164 38 128 Z"
        fill={eggColor}
        stroke={strokeColor}
        strokeWidth="4"
      />

      {/* Top Shell Cap Tilted High Off */}
      <motion.g
        animate={{ y: [-12, -26, -12], rotate: [-14, 12, -14] }}
        transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '100px', originY: '56px' }}
      >
        <path
          d="M 100 32 C 142 32 154 60 152 86 L 136 74 L 118 94 L 100 72 L 82 94 L 64 74 L 48 86 C 46 60 58 32 100 32 Z"
          fill={eggColor}
          stroke={strokeColor}
          strokeWidth="4"
        />
      </motion.g>
    </g>
  );

  // --- UNIFIED AUTHENTIC FACE EXPRESSION RENDERER ---
  const renderPetFace = (lookX: number = 0) => {
    const isEating = activeScreen === 'animating_eating';
    const isDiscipline = activeScreen === 'animating_discipline';
    const isHungry = (hungryHearts ?? 4) <= 1;
    const isSad = (happyHearts ?? 4) <= 1 || isLowHealth;
    const hasPoopDiscomfort = poopCount > 0;

    // 1. SLEEPING FACE (Peaceful curves + floating Zzz)
    if (isDarkSleep) {
      return (
        <g id="face-sleeping" transform={`translate(${lookX}, 0)`}>
          <path d="M 76 96 Q 84 104 92 96" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M 108 96 Q 116 104 124 96" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <polygon points="94,106 106,106 100,113" fill={beakColor} stroke={strokeColor} strokeWidth="2" strokeLinejoin="round" />
          <motion.text
            x="128"
            y="76"
            fontSize="12"
            fontWeight="bold"
            fontFamily="monospace"
            fill={isLcd ? '#2d5a37' : '#94a3b8'}
            animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            z
          </motion.text>
          <motion.text
            x="140"
            y="64"
            fontSize="16"
            fontWeight="bold"
            fontFamily="monospace"
            fill={isLcd ? '#2d5a37' : '#64748b'}
            animate={{ y: [0, -8, 0], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: 0.4, ease: 'easeInOut' }}
          >
            Z
          </motion.text>
        </g>
      );
    }

    // 2. SICK FACE (Dizzy cross eyes, thermometer in beak, fever towel)
    if (isSick) {
      return (
        <g id="face-sick" transform={`translate(${lookX}, 0)`}>
          <line x1="74" y1="92" x2="88" y2="104" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="88" y1="92" x2="74" y2="104" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="112" y1="92" x2="126" y2="104" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="126" y1="92" x2="112" y2="104" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />

          {!isLcd && (
            <rect x="80" y="66" width="40" height="10" rx="4" fill="#67e8f9" stroke={strokeColor} strokeWidth="2" />
          )}

          <path d="M 90 115 Q 100 108 110 115" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <polygon points="94,114 106,114 100,119" fill={beakColor} stroke={strokeColor} strokeWidth="1.5" />
          
          <g transform="translate(102, 110) rotate(-25)">
            <rect x="0" y="0" width="22" height="5" rx="2" fill={isLcd ? '#73986a' : '#ffffff'} stroke={strokeColor} strokeWidth="1.5" />
            <rect x="14" y="1" width="6" height="3" fill="#ef4444" />
            <circle cx="21" cy="2.5" r="3.5" fill="#ef4444" stroke={strokeColor} strokeWidth="1.2" />
          </g>
        </g>
      );
    }

    // 3. POOP DISCOMFORT FACE (Squinted disgusted side-eyes, wavy mouth, sweat drop)
    if (hasPoopDiscomfort) {
      return (
        <g id="face-poop-discomfort" transform={`translate(${lookX}, 0)`}>
          <path d="M 74 94 L 88 100" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="86" cy="100" r="4.5" fill={darkDetail} />
          
          <path d="M 112 100 L 126 94" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="122" cy="100" r="4.5" fill={darkDetail} />

          {!isLcd && (
            <motion.path
              d="M 132 80 C 132 76 138 72 138 72 C 138 72 144 76 144 80 C 144 84 141 86 138 86 C 135 86 132 84 132 80 Z"
              fill="#38bdf8"
              stroke={strokeColor}
              strokeWidth="1.5"
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
          )}

          <path
            d="M 88 114 Q 94 108 100 114 Q 106 120 112 114"
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <polygon points="96,112 104,112 100,117" fill={beakColor} />
        </g>
      );
    }

    // 4. HUNGRY FACE (Wide open begging beak, teary pleading eyes, tummy rumble)
    if (isHungry) {
      return (
        <g id="face-hungry" transform={`translate(${lookX}, 0)`}>
          <circle cx="82" cy="96" r="8.5" fill={darkDetail} />
          <circle cx="118" cy="96" r="8.5" fill={darkDetail} />
          {!isLcd && (
            <>
              <circle cx="80" cy="93" r="3.5" fill="#ffffff" />
              <circle cx="84" cy="98" r="1.5" fill="#ffffff" />
              <circle cx="116" cy="93" r="3.5" fill="#ffffff" />
              <circle cx="120" cy="98" r="1.5" fill="#ffffff" />
              <ellipse cx="66" cy="92" rx="2.5" ry="4" fill="#38bdf8" />
            </>
          )}

          <ellipse
            cx="100"
            cy="114"
            rx="12"
            ry="10"
            fill={beakColor}
            stroke={strokeColor}
            strokeWidth="3"
          />
          <ellipse cx="100" cy="114" rx="8" ry="6" fill={beakInside} />
          <circle cx="100" cy="116" r="3" fill="#f43f5e" />

          {!isLcd && (
            <motion.path
              d="M 90 142 Q 100 136 110 142"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              animate={{ opacity: [0.3, 0.9, 0.3] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </g>
      );
    }

    // 5. EATING ANIMATION FACE
    if (isEating) {
      return (
        <g id="face-eating" transform={`translate(${lookX}, 0)`}>
          <path d="M 76 96 Q 84 88 92 96" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M 108 96 Q 116 88 124 96" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {!isLcd && (
            <>
              <ellipse cx="68" cy="106" rx="8" ry="6" fill={blushColor} opacity={0.8} />
              <ellipse cx="132" cy="106" rx="8" ry="6" fill={blushColor} opacity={0.8} />
            </>
          )}
          <motion.ellipse
            cx="100"
            cy="110"
            rx="11"
            ry="8"
            fill={beakColor}
            stroke={strokeColor}
            strokeWidth="2.5"
            animate={{ scaleY: [0.6, 1.2, 0.6] }}
            transition={{ duration: 0.25, repeat: Infinity }}
          />
          <circle cx="100" cy="110" r="4" fill={beakInside} />
        </g>
      );
    }

    // 6. DISCIPLINED / SCOLDED ANIMATION FACE
    if (isDiscipline) {
      return (
        <g id="face-disciplined" transform={`translate(${lookX}, 0)`}>
          <circle cx="82" cy="98" r="6" fill={darkDetail} />
          <circle cx="118" cy="98" r="6" fill={darkDetail} />
          <circle cx="80" cy="96" r="2" fill="#ffffff" />
          <circle cx="116" cy="96" r="2" fill="#ffffff" />
          <line x1="92" y1="112" x2="108" y2="112" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          <polygon points="96,111 104,111 100,116" fill={beakColor} />
        </g>
      );
    }

    // 7. SAD / LOW HAPPINESS / LOW HEALTH FACE
    if (isSad) {
      return (
        <g id="face-sad" transform={`translate(${lookX}, 0)`}>
          <path d="M 74 92 L 90 98" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="82" cy="101" r="5.5" fill={darkDetail} />
          <path d="M 126 92 L 110 98" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="118" cy="101" r="5.5" fill={darkDetail} />

          {!isLcd && (
            <ellipse cx="73" cy="108" rx="2.5" ry="4" fill="#38bdf8" />
          )}

          <path
            d="M 90 116 Q 100 108 110 116"
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <polygon points="95,114 105,114 100,118" fill={beakColor} />
        </g>
      );
    }

    // 8. DEFAULT: HAPPY & HEALTHY FACE
    return (
      <g id="face-happy-radiant" transform={`translate(${lookX}, 0)`}>
        <circle cx="82" cy="98" r="8" fill={darkDetail} />
        <circle cx="118" cy="98" r="8" fill={darkDetail} />
        {!isLcd && (
          <>
            <circle cx="79.5" cy="95" r="3" fill="#ffffff" />
            <circle cx="83.5" cy="100" r="1.2" fill="#ffffff" />
            <circle cx="115.5" cy="95" r="3" fill="#ffffff" />
            <circle cx="119.5" cy="100" r="1.2" fill="#ffffff" />
            <ellipse cx="68" cy="108" rx="8" ry="6" fill={blushColor} opacity={0.75} />
            <ellipse cx="132" cy="108" rx="8" ry="6" fill={blushColor} opacity={0.75} />
          </>
        )}
        <g id="chick-beak">
          <path
            d="M 88 102 Q 100 96 112 102 L 100 118 Z"
            fill={beakColor}
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M 92 105 Q 100 102 108 105 L 100 114 Z" fill={beakInside} />
        </g>
      </g>
    );
  };

  // --- STAGE 5 (Day 5: Baby in Shell) & DAY 6 (Young Chick Out of Shell with Budding Comb) ---
  const renderBabyChick = () => {
    const isEating = activeScreen === 'animating_eating';
    const isPlaying = activeScreen === 'game';
    const isDay6Teen = resolvedAgeDays >= 6;
    const lookX = isPlaying ? (petDirection === 'left' ? -6 : 6) : 0;

    const bodyAnimation = isDarkSleep
      ? { y: 0, rotate: 0 }
      : isEating
      ? { y: [0, -3, 0], rotate: 0 }
      : isLowHealth
      ? { y: [0, -2, 0], rotate: [-1, 1, -1] }
      : { y: [0, -5, 0], rotate: 0 };

    const bodyDuration = isDarkSleep ? 0 : isEating ? 0.25 : isLowHealth ? 2.0 : 1.2;

    if (isDay6Teen) {
      // DAY 6: Young Chick standing OUT of broken shell pieces, budding mini red comb, taller body, tail tuft
      return (
        <motion.g
          id="chick-day6-teen"
          animate={bodyAnimation}
          transition={{ duration: bodyDuration, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '170px' }}
        >
          {/* Discarded Shell Fragments beside feet */}
          <polygon points="30,174 48,164 56,178" fill={eggColor} stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="150,176 164,162 174,174" fill={eggColor} stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />

          {/* Emerging Orange Legs & Feet */}
          <path d="M 85 154 L 85 174 M 76 174 L 94 174" stroke={beakColor} strokeWidth="4" strokeLinecap="round" />
          <path d="M 115 154 L 115 174 M 106 174 L 124 174" stroke={beakColor} strokeWidth="4" strokeLinecap="round" />

          {/* Small Budding Tail Feather */}
          <path
            d="M 48 128 C 32 122 32 138 46 144 Z"
            fill={chickShadow}
            stroke={strokeColor}
            strokeWidth="3"
          />

          {/* Taller Pear-Shaped Young Chick Body */}
          <path
            d="M 100 48 C 140 48 156 84 156 126 C 156 154 134 162 100 162 C 66 162 44 154 44 126 C 44 84 60 48 100 48 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="4"
          />

          {/* Budding Small 2-Bump Red Comb on Head */}
          <path
            d="M 90 50 C 86 35 97 32 100 42 C 103 32 114 35 110 50 Z"
            fill={combColor}
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Cream Baby Chest Bib */}
          {!isLcd && (
            <ellipse cx="100" cy="138" rx="28" ry="18" fill={chestCream} opacity={0.85} />
          )}

          {/* Longer Articulated Feathered Wings */}
          <motion.path
            d="M 46 106 C 18 98 16 128 38 138 C 44 140 48 130 46 106 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{ rotate: isDarkSleep ? 0 : [-8, 10, -8] }}
            transition={{ duration: 1.5, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ originX: '46px', originY: '116px' }}
          />
          <motion.path
            d="M 154 106 C 182 98 184 128 162 138 C 156 140 152 130 154 106 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{ rotate: isDarkSleep ? 0 : [8, -10, 8] }}
            transition={{ duration: 1.5, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ originX: '154px', originY: '116px' }}
          />

          {renderPetFace(lookX)}
        </motion.g>
      );
    }

    // DAY 5: Cute Small Baby Chick tucked snugly inside bottom eggshell
    return (
      <motion.g
        id="chick-day5-baby"
        animate={bodyAnimation}
        transition={{ duration: bodyDuration, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ originX: '100px', originY: '170px' }}
      >
        <g id="chick-character">
          <path
            d="M 100 54 C 138 54 154 88 154 126 C 154 144 142 158 100 158 C 58 158 46 144 46 126 C 46 88 62 54 100 54 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="4"
          />

          {/* Tiny 2-feather baby sprout */}
          <path
            d="M 94 56 C 90 40 99 36 100 46 C 102 36 111 40 106 56 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Stubby Baby Wings */}
          <motion.path
            d="M 48 114 C 28 106 26 128 42 136 C 48 138 50 130 48 114 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{
              rotate: isDarkSleep ? 0 : isLowHealth ? [12, 16, 12] : [-6, 8, -6]
            }}
            transition={{ duration: isDarkSleep ? 0 : 1.8, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ originX: '48px', originY: '120px' }}
          />
          <motion.path
            d="M 152 114 C 172 106 174 128 158 136 C 152 138 150 130 152 114 Z"
            fill={chickColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            animate={{
              rotate: isDarkSleep ? 0 : isLowHealth ? [-12, -16, -12] : [6, -8, 6]
            }}
            transition={{ duration: isDarkSleep ? 0 : 1.8, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ originX: '152px', originY: '120px' }}
          />

          {renderPetFace(lookX)}
        </g>

        {/* Deep Intact Cracked Bottom Eggshell */}
        <g id="bottom-eggshell">
          <path
            d="M 38 130 L 62 116 L 84 134 L 100 112 L 122 136 L 140 118 L 162 130 C 162 168 138 184 100 184 C 62 184 38 168 38 130 Z"
            fill={eggColor}
            stroke={strokeColor}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {!isLcd && (
            <path
              d="M 48 150 C 60 172 78 180 100 180 C 122 180 140 172 152 150 C 140 168 122 174 100 174 C 78 174 60 168 48 150 Z"
              fill={eggShadow}
            />
          )}
        </g>
      </motion.g>
    );
  };

  // --- STAGE 6 (Day 7+): MAJESTIC ADULT CHICKEN / ROOSTER (Comb, Wattle, Layered Wings & Plumed Tail) ---
  const renderAdultChick = () => {
    const isEating = activeScreen === 'animating_eating';
    const isPlaying = activeScreen === 'game';
    const lookX = isPlaying ? (petDirection === 'left' ? -6 : 6) : 0;

    const bodyAnimation = isDarkSleep
      ? { y: 0, rotate: 0 }
      : isEating
      ? { y: [0, -3, 0], rotate: 0 }
      : isLowHealth
      ? { y: [0, -2, 0], rotate: [-1, 1, -1] }
      : { y: [0, -5, 0], rotate: [-1.5, 1.5, -1.5] };

    const bodyDuration = isDarkSleep ? 0 : isEating ? 0.25 : isLowHealth ? 2.2 : 1.4;

    return (
      <motion.g
        id="chick-day7-adult"
        animate={bodyAnimation}
        transition={{ duration: bodyDuration, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ originX: '100px', originY: '170px' }}
      >
        {/* Grand Multi-Feather Sweeping Tail Plume (Left/Back) */}
        <g id="adult-tail-plume">
          <path
            d="M 46 122 C 16 94 12 118 28 132 C 12 128 14 146 34 148 C 22 152 28 164 48 156 Z"
            fill={chickShadow}
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {!isLcd && (
            <path
              d="M 24 114 C 30 120 38 126 44 132"
              fill="none"
              stroke={combColor}
              strokeWidth="3"
              strokeLinecap="round"
              opacity={0.75}
            />
          )}
        </g>

        {/* Sturdy Three-Toed Orange Chicken Legs & Claws */}
        <g id="adult-chicken-legs">
          <path d="M 80 156 L 80 179 M 80 179 L 68 182 M 80 179 L 80 184 M 80 179 L 92 182" stroke={beakColor} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 120 156 L 120 179 M 120 179 L 108 182 M 120 179 L 120 184 M 120 179 L 132 182" stroke={beakColor} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Full Broad Adult Chicken Body */}
        <path
          d="M 100 44 C 148 44 166 84 166 130 C 166 164 140 168 100 168 C 60 168 34 164 34 130 C 34 84 52 44 100 44 Z"
          fill={chickColor}
          stroke={strokeColor}
          strokeWidth="4.2"
        />

        {/* Prominent 3-Lobed Crimson Red Rooster Comb (Cresta) */}
        <g id="adult-crimson-comb">
          <path
            d="M 78 52 C 72 30 88 26 92 38 C 94 20 110 20 110 36 C 116 24 130 30 122 52 Z"
            fill={combColor}
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {!isLcd && (
            <path d="M 84 40 C 90 34 98 34 102 38" fill="none" stroke={combHighlight} strokeWidth="2.5" strokeLinecap="round" />
          )}
        </g>

        {/* Broad Cream Chest Plume / Bib */}
        {!isLcd && (
          <path
            d="M 64 128 C 64 158 84 165 100 165 C 116 165 136 158 136 128 C 122 134 112 126 100 132 C 88 126 78 134 64 128 Z"
            fill={chestCream}
            opacity={0.9}
          />
        )}

        {/* Sculpted Multi-Feather Layered Wings anchored cleanly at shoulder joints */}
        <g transform="translate(40, 114)">
          <motion.g
            animate={{
              rotate: isDarkSleep ? 0 : isLowHealth ? [14, 18, 14] : [-8, 10, -8]
            }}
            transition={{ duration: isDarkSleep ? 0 : 1.7, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 2 -10 C -28 -20 -32 16 -12 28 C -4 32 4 26 4 14 Z"
              fill={chickShadow}
              stroke={strokeColor}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M -18 10 L -4 14 M -16 20 L -2 21"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.g>
        </g>
        <g transform="translate(160, 114)">
          <motion.g
            animate={{
              rotate: isDarkSleep ? 0 : isLowHealth ? [-14, -18, -14] : [8, -10, 8]
            }}
            transition={{ duration: isDarkSleep ? 0 : 1.7, repeat: isDarkSleep ? 0 : Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M -2 -10 C 28 -20 32 16 12 28 C 4 32 -4 26 -4 14 Z"
              fill={chickShadow}
              stroke={strokeColor}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M 18 10 L 4 14 M 16 20 L 2 21"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.g>
        </g>

        {/* Cute Red Wattle (Barba) hanging under beak */}
        {!isDarkSleep && (
          <path
            d="M 94 114 C 90 124 96 129 100 124 C 104 129 110 124 106 114 Z"
            fill={combColor}
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}

        {/* Face Elements */}
        {renderPetFace(lookX)}
      </motion.g>
    );
  };

  // --- INTERACTIVE PROPS: POOP, SICKNESS, FEEDING, BATH, MEDICINE ---
  const renderPoopPiles = () => {
    if (poopCount <= 0) return null;
    const positions = [
      { x: 158, y: 152, rot: -6 },
      { x: 18, y: 148, rot: 7 },
      { x: 158, y: 26, rot: 8 },
      { x: 18, y: 28, rot: -8 }
    ];

    return (
      <g id="poop-layer">
        {positions.slice(0, poopCount).map((pos, idx) => (
          <g
            key={idx}
            data-poop-pile={idx}
            transform={`translate(${pos.x}, ${pos.y})`}
          >
            <motion.g
              animate={{ scale: [1, 1.08, 1], y: [0, -1.5, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: idx * 0.2 }}
            >
              <g transform={`rotate(${pos.rot}, 11, 13)`}>
                {/* Subtle stink waves */}
                <path
                  d="M 7 -5 Q 5 -8 7 -11 M 14 -6 Q 16 -9 14 -12"
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity={0.55}
                />
                <path
                  d="M 10 0 C 14 0 16 6 12 8 C 18 8 20 16 14 18 C 22 18 22 26 12 26 C 2 26 2 18 8 18 C 2 16 4 8 10 8 C 6 6 6 0 10 0 Z"
                  fill={poopColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <circle cx="9" cy="18" r="1.5" fill={isLcd ? '#9bbc0f' : '#ffffff'} />
                <circle cx="13" cy="18" r="1.5" fill={isLcd ? '#9bbc0f' : '#ffffff'} />
                <circle cx="9.5" cy="18" r="0.8" fill={darkDetail} />
                <circle cx="13.5" cy="18" r="0.8" fill={darkDetail} />
              </g>
            </motion.g>
          </g>
        ))}
      </g>
    );
  };

  const renderSicknessSkull = () => {
    if (!isSick) return null;
    return (
      <g transform="translate(20, 78)">
        <motion.g
          animate={{ y: [-4, 4, -4], rotate: [-5, 5, -5] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="16" cy="16" r="14" fill={isLcd ? '#1b3b22' : '#f87171'} stroke={strokeColor} strokeWidth="2.5" />
          <rect x="10" y="24" width="12" height="7" rx="2" fill={isLcd ? '#1b3b22' : '#f87171'} stroke={strokeColor} strokeWidth="2" />
          <circle cx="11" cy="15" r="3.5" fill={isLcd ? '#9bbc0f' : '#0f172a'} />
          <circle cx="21" cy="15" r="3.5" fill={isLcd ? '#9bbc0f' : '#0f172a'} />
          <line x1="14" y1="25" x2="14" y2="30" stroke={darkDetail} strokeWidth="1.5" />
          <line x1="18" y1="25" x2="18" y2="30" stroke={darkDetail} strokeWidth="1.5" />
        </motion.g>
      </g>
    );
  };

  const renderEatingAnimation = () => {
    if (activeScreen !== 'animating_eating') return null;
    return (
      <g transform="translate(135, 95)">
        <motion.g
          animate={{ x: [10, -5, 10], opacity: [1, 0.7, 1] }}
          transition={{ duration: 0.4, repeat: 3 }}
        >
          {foodType === 'meal' ? (
            <g>
              <path d="M 0 15 Q 15 30 30 15 Z" fill={isLcd ? '#1b3b22' : '#e2e8f0'} stroke={strokeColor} strokeWidth="2" />
              <path d="M 2 15 Q 15 2 28 15 Z" fill={isLcd ? '#73986a' : '#ffffff'} stroke={strokeColor} strokeWidth="1.5" />
              <text x="15" y="16" fontSize="9" fontWeight="bold" textAnchor="middle" fill={darkDetail}>
                🍚
              </text>
            </g>
          ) : (
            <g>
              <polygon points="0,20 25,20 30,5 5,5" fill={isLcd ? '#1b3b22' : '#f472b6'} stroke={strokeColor} strokeWidth="2" />
              <circle cx="15" cy="5" r="4" fill={isLcd ? '#73986a' : '#ef4444'} />
              <text x="15" y="18" fontSize="9" fontWeight="bold" textAnchor="middle" fill={darkDetail}>
                🍰
              </text>
            </g>
          )}
        </motion.g>
      </g>
    );
  };

  const renderBathAnimation = () => {
    if (activeScreen !== 'animating_bath') return null;
    return (
      <BathDuckSweep
        isLcd={isLcd}
        isPixel={isPixel}
        strokeColor={strokeColor}
        darkDetail={darkDetail}
      />
    );
  };

  const renderMedicineAnimation = () => {
    if (activeScreen !== 'animating_medicine') return null;
    return (
      <motion.g
        initial={{ x: 180, y: 50, rotate: -35 }}
        animate={{ x: 120, y: 90, rotate: -35 }}
        transition={{ duration: 0.6, repeat: 2, repeatType: 'reverse' }}
      >
        <rect x="0" y="0" width="36" height="14" rx="2" fill={isLcd ? '#2d5a37' : '#ffffff'} stroke={strokeColor} strokeWidth="2" />
        <rect x="4" y="2" width="16" height="10" fill={isLcd ? '#1b3b22' : '#ec4899'} />
        <line x1="-12" y1="7" x2="0" y2="7" stroke={darkDetail} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="36" y1="7" x2="48" y2="7" stroke={darkDetail} strokeWidth="3" />
        <line x1="48" y1="0" x2="48" y2="14" stroke={darkDetail} strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    );
  };

  const renderSleepDarkness = () => {
    if (!isSleeping || lightsOn) return null;
    return (
      <rect
        x="0"
        y="0"
        width="200"
        height="200"
        fill={isLcd ? '#1b3b22' : '#090d16'}
        opacity={isLcd ? 0.75 : 0.88}
        className="pointer-events-none"
      />
    );
  };

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none cursor-pointer transition-transform active:scale-95"
      onClick={onPetClick}
      title="Tamagotchi Pet LCD"
      style={{ transform: `scale(${scale})` }}
    >
      <svg
        viewBox="0 0 200 200"
        preserveAspectRatio="xMidYMid meet"
        className={`w-[210px] h-[210px] sm:w-[244px] sm:h-[244px] md:w-[260px] md:h-[260px] max-w-full max-h-full ${isPixel ? 'rendering-pixelated' : ''}`}
        style={{
          imageRendering: isPixel ? 'pixelated' : 'auto'
        }}
      >
        {/* Soft Warm Ground Shadow matching reference image */}
        <ellipse
          cx="100"
          cy={stage < EvolutionStage.BABY_CHICK ? '172' : '186'}
          rx={stage < EvolutionStage.BABY_CHICK ? '42' : '52'}
          ry={stage < EvolutionStage.BABY_CHICK ? '8' : '10'}
          fill={isLcd ? '#73986a' : isPixel ? '#44403c' : '#f3e8de'}
          opacity={isLcd ? 0.35 : 0.9}
        />

        {/* Main Character / Stage Render */}
        {stage === EvolutionStage.DEAD ? (
          renderDeadScreen()
        ) : (
          <>
            {stage === EvolutionStage.EGG_INCUBATING && (
              <g transform="translate(100, 115) scale(0.8) translate(-100, -115)">
                {renderEggIncubating()}
              </g>
            )}
            {stage === EvolutionStage.EGG_WIGGLING && (
              <g transform="translate(100, 115) scale(0.8) translate(-100, -115)">
                {renderEggWiggling()}
              </g>
            )}
            {stage === EvolutionStage.EGG_CRACKING && (
              <g transform="translate(100, 115) scale(0.8) translate(-100, -115)">
                {renderEggCracking()}
              </g>
            )}
            {stage === EvolutionStage.EGG_HATCHING && (
              <g transform="translate(100, 115) scale(0.8) translate(-100, -115)">
                {renderEggHatching()}
              </g>
            )}
            {stage === EvolutionStage.BABY_CHICK && renderBabyChick()}
            {stage === EvolutionStage.ADULT_CHICK && renderAdultChick()}
          </>
        )}

        {/* Interactive Layers */}
        {stage !== EvolutionStage.DEAD && (
          <>
            {renderPoopPiles()}
            {renderSicknessSkull()}
            {renderEatingAnimation()}
            {renderBathAnimation()}
            {renderMedicineAnimation()}
            {renderSleepDarkness()}
          </>
        )}
      </svg>
    </div>
  );
};
