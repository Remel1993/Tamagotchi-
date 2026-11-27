import React, { useState } from 'react';
import { CheckCircle, Flame, Gift, Lock } from 'lucide-react';
import { Achievement, TamagotchiState } from '../../types/tamagotchi';
import { EvolutionTimeline } from '../EvolutionTimeline';
import { haptics } from '../../services/haptics';
import { soundManager } from '../../services/soundEffects';

interface ProgressTabViewProps {
  petState: TamagotchiState;
  onClaimQuest: (questId: string) => void;
  onOpenZumbaTab: () => void;
}

export const ProgressTabView: React.FC<ProgressTabViewProps> = ({
  petState,
  onClaimQuest,
  onOpenZumbaTab
}) => {
  const [section, setSection] = useState<'quests' | 'evolution' | 'achievements'>('quests');
  const [achievementFilter, setAchievementFilter] = useState<'all' | Achievement['category']>('all');

  const quests = petState.quests;
  const completedQuests = quests.filter((q) => q.current >= q.target).length;
  const achievements = petState.achievements || [];
  const unlockedAchievements = achievements.filter((a) => a.unlocked).length;

  const filteredAchievements = achievements.filter((a) =>
    achievementFilter === 'all' ? true : a.category === achievementFilter
  );

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Material 3 Segmented Control */}
      <div
        role="tablist"
        aria-label="Secciones de progreso"
        className="grid grid-cols-3 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-2xl"
      >
        {[
          { id: 'quests' as const, label: `Retos (${completedQuests}/${quests.length})` },
          { id: 'evolution' as const, label: `Ciclo (D${petState.ageDays}/7)` },
          { id: 'achievements' as const, label: `Logros (${unlockedAchievements}/${achievements.length})` }
        ].map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                haptics.tap();
                soundManager.playBeep(1100, 0.02);
                setSection(tab.id);
              }}
              className={`min-h-[44px] px-2 py-2 rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap truncate ${
                active
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-300 font-medium hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: DAILY QUESTS */}
      {section === 'quests' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">Progreso diario del cuidador</span>
              <span className="font-mono font-bold text-emerald-300 tabular-nums">
                {Math.round((completedQuests / Math.max(1, quests.length)) * 100)}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                style={{ width: `${(completedQuests / Math.max(1, quests.length)) * 100}%` }}
              />
            </div>
          </div>

          {quests.map((q) => {
            const isCompleted = q.current >= q.target;
            const progress = Math.min(100, Math.round((q.current / q.target) * 100));

            return (
              <div
                key={q.id}
                className={`p-4 rounded-3xl border space-y-3 ${
                  q.claimed
                    ? 'bg-slate-900/50 border-slate-800/70 opacity-70'
                    : isCompleted
                    ? 'bg-emerald-950/25 border-emerald-500/40'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-xl shrink-0">
                    {q.icon}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-100">{q.title}</h3>
                      <span className="text-xs font-mono text-slate-300 tabular-nums shrink-0">
                        {q.current}/{q.target} {q.unit}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{q.description}</p>
                    <p className="text-[11px] text-amber-300 font-medium">
                      Recompensa: {q.rewardText}
                    </p>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {q.claimed ? (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>Recompensa reclamada</span>
                  </div>
                ) : isCompleted ? (
                  <button
                    type="button"
                    onClick={() => onClaimQuest(q.id)}
                    className="w-full min-h-[44px] rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Gift className="w-4 h-4" />
                    <span>Reclamar Recompensa</span>
                  </button>
                ) : q.category === 'zumba' ? (
                  <button
                    type="button"
                    onClick={onOpenZumbaTab}
                    className="w-full min-h-[44px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Flame className="w-4 h-4" />
                    <span>Ir a Zumba</span>
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION 2: 7-DAY EVOLUTION */}
      {section === 'evolution' && (
        <EvolutionTimeline state={petState} onOpenZumba={onOpenZumbaTab} />
      )}

      {/* SECTION 3: ACHIEVEMENTS */}
      {section === 'achievements' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all' as const, label: 'Todos' },
              { id: 'health' as const, label: 'Salud' },
              { id: 'survival' as const, label: 'Supervivencia' },
              { id: 'zumba' as const, label: 'Zumba' },
              { id: 'care' as const, label: 'Cuidados' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  haptics.tap();
                  setAchievementFilter(f.id);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-2xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  achievementFilter === f.id
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredAchievements.map((ach) => {
            const currentVal = Math.min(ach.target, ach.current);
            const pct = Math.round((currentVal / ach.target) * 100);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-3xl border space-y-2.5 ${
                  ach.unlocked
                    ? 'bg-slate-900 border-amber-400/50'
                    : 'bg-slate-900/70 border-slate-800 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                      ach.unlocked ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {ach.unlocked ? ach.icon : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-100">{ach.title}</h3>
                      <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
                        {currentVal}/{ach.target}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{ach.description}</p>
                    <p className="text-[11px] text-amber-300 mt-1">{ach.rewardDescription}</p>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${ach.unlocked ? 'bg-emerald-400' : 'bg-amber-400/70'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
