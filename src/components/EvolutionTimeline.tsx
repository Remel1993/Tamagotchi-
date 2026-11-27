import React from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Clock,
  Sparkles,
  ChevronRight,
  Flame,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { EvolutionStage, TamagotchiState } from '../types/tamagotchi';
import { STAGES_CONFIG, getTimeUntilNextStage } from '../services/storage';

interface EvolutionTimelineProps {
  state: TamagotchiState;
  onOpenZumba: () => void;
}

const TIMELINE_DAYS = [
  {
    day: 1,
    title: 'Día 1: Incubación',
    icon: '🥚',
    stage: EvolutionStage.EGG_INCUBATING,
    desc: 'Huevo dormido en su nido de paja'
  },
  {
    day: 2,
    title: 'Día 2: Moviéndose',
    icon: '🐣',
    stage: EvolutionStage.EGG_WIGGLING,
    desc: 'Se agita con su primera fisura'
  },
  {
    day: 3,
    title: 'Día 3: Grietas',
    icon: '⚡',
    stage: EvolutionStage.EGG_CRACKING,
    desc: 'Ventana rota: ¡asoman sus ojitos!'
  },
  {
    day: 4,
    title: 'Día 4: Descascarado',
    icon: '✨',
    stage: EvolutionStage.EGG_HATCHING,
    desc: 'Cabeza y alitas salen del cascarón'
  },
  {
    day: 5,
    title: 'Día 5: Pollito Bebé',
    icon: '🐥',
    stage: EvolutionStage.BABY_CHICK,
    desc: 'Pollito pequeño en medio cascarón'
  },
  {
    day: 6,
    title: 'Día 6: Pollito Joven',
    icon: '💛',
    stage: EvolutionStage.BABY_CHICK,
    desc: 'Sale de pie con crestita y colita'
  },
  {
    day: 7,
    title: 'Día 7+: Pollo Adulto',
    icon: '👑',
    stage: EvolutionStage.ADULT_CHICK,
    desc: 'Cresta roja, barba y gran plumaje'
  }
];

const DOG_TIMELINE_DAYS = [
  {
    day: 1,
    title: 'Día 1: Recién Nacido',
    icon: '🐶',
    stage: EvolutionStage.EGG_INCUBATING,
    desc: 'Bebé chiquito en su cojín y lazo'
  },
  {
    day: 2,
    title: 'Día 2: Juguetón',
    icon: '🐾',
    stage: EvolutionStage.EGG_WIGGLING,
    desc: 'Crece con pechera crema y collar'
  },
  {
    day: 3,
    title: 'Día 3: Curioso',
    icon: '👃',
    stage: EvolutionStage.EGG_CRACKING,
    desc: 'Oreja levantada y mancha en frente'
  },
  {
    day: 4,
    title: 'Día 4: Aventurero',
    icon: '⚡',
    stage: EvolutionStage.EGG_HATCHING,
    desc: 'Pañuelo naranja, copete y cola'
  },
  {
    day: 5,
    title: 'Día 5: Perrito Joven',
    icon: '🐕',
    stage: EvolutionStage.BABY_CHICK,
    desc: 'Orejas paradas y melena en pecho'
  },
  {
    day: 6,
    title: 'Día 6: Atleta',
    icon: '💪',
    stage: EvolutionStage.BABY_CHICK,
    desc: 'Banda deportiva y patas crema'
  },
  {
    day: 7,
    title: 'Día 7+: Campeón',
    icon: '🏆',
    stage: EvolutionStage.ADULT_CHICK,
    desc: 'Gran porte, corona y medalla oro'
  }
];

export const EvolutionTimeline: React.FC<EvolutionTimelineProps> = ({
  state,
  onOpenZumba
}) => {
  const totalEffectiveSeconds = state.elapsedSeconds + state.growthBonusSeconds;
  const timingInfo = getTimeUntilNextStage(totalEffectiveSeconds);
  const isDog = state.species === 'dog';
  const daysList = isDog ? DOG_TIMELINE_DAYS : TIMELINE_DAYS;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl text-slate-100 space-y-4">
      {/* Header with 7-Day Title & Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-base">
            ⏳
          </div>
          <div>
            <h3 className="text-sm font-black text-amber-300 font-mono flex items-center gap-2">
              {isDog
                ? 'CICLO EVOLUTIVO DE 7 DÍAS (CACHORRO A CAMPEÓN)'
                : 'CICLO EVOLUTIVO DE 7 DÍAS (HUEVO A POLLO)'}
            </h3>
            <p className="text-[11px] text-slate-400">
              Día actual: <strong className="text-slate-200">Día {timingInfo.currentDay} de 7</strong>
            </p>
          </div>
        </div>

        {/* Countdown Pill */}
        {state.stage !== EvolutionStage.ADULT_CHICK && state.stage !== EvolutionStage.DEAD && (
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-300">
              Próxima evolución en:{' '}
              <strong className="text-cyan-300">
                {timingInfo.hoursRemaining}h {timingInfo.minutesRemaining}m
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* 7-Days Horizontal Roadmap / Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {daysList.map((item) => {
          const isPast = timingInfo.currentDay > item.day;
          const isCurrent = timingInfo.currentDay === item.day;
          const isFuture = timingInfo.currentDay < item.day;

          return (
            <div
              key={item.day}
              className={`p-2.5 rounded-2xl border flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'bg-amber-500/15 border-amber-400/80 shadow-lg shadow-amber-500/10 scale-102'
                  : isPast
                  ? 'bg-slate-950/60 border-emerald-500/40'
                  : 'bg-slate-950/40 border-slate-800/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-lg">{item.icon}</span>
                {isPast ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isCurrent ? (
                  <span className="text-[9px] font-black uppercase bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded-md">
                    HOY
                  </span>
                ) : (
                  <Lock className="w-3 h-3 text-slate-600" />
                )}
              </div>

              <div>
                <span className="text-[11px] font-bold block text-slate-200">
                  Día {item.day}
                </span>
                <span className="text-[10px] text-slate-400 leading-tight block">
                  {item.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Zumba Fitness Growth Booster Callout */}
      <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-lg shrink-0">
            🔥
          </div>
          <div className="text-xs">
            <span className="font-bold text-amber-300 block">
              Acelera el desarrollo bailando Zumba
            </span>
            <span className="text-slate-300">
              Cada sesión diaria de 20 minutos otorga{' '}
              <strong className="text-slate-100">+1 Día (+24h) de crecimiento</strong> y +35% de Salud Vital.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenZumba}
          className="min-h-[44px] flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2 rounded-2xl text-xs cursor-pointer active:scale-95 transition-all shrink-0"
        >
          <Flame className="w-4 h-4" />
          <span>Ir a Zumba (+24h)</span>
        </button>
      </div>
    </div>
  );
};

