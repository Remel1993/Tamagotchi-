import React from 'react';
import { Flame, Gamepad2, LayoutGrid, Trophy } from 'lucide-react';
import { AppTab } from '../types/tamagotchi';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/soundEffects';

interface AndroidBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  claimableQuestsCount: number;
  zumbaActive: boolean;
}

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onSelectTab,
  claimableQuestsCount,
  zumbaActive
}) => {
  const items: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    pulse?: boolean;
  }> = [
    {
      id: 'pet',
      label: 'Mascota',
      icon: <Gamepad2 className="w-5 h-5" />
    },
    {
      id: 'wellness',
      label: 'Zumba & Salud',
      icon: <Flame className="w-5 h-5" />,
      pulse: zumbaActive
    },
    {
      id: 'progress',
      label: 'Progreso',
      icon: <Trophy className="w-5 h-5" />,
      badge: claimableQuestsCount > 0 ? claimableQuestsCount : undefined
    },
    {
      id: 'more',
      label: 'Más',
      icon: <LayoutGrid className="w-5 h-5" />
    }
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800/90 pb-safe"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-4 h-16 px-1">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (activeTab !== item.id) {
                  haptics.tap();
                  soundManager.playBeep(1100, 0.02);
                  onSelectTab(item.id);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center min-h-[48px] cursor-pointer transition-colors select-none group"
            >
              {/* Material 3 Active Indicator Pill */}
              <span
                className={`relative flex items-center justify-center w-14 h-8 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'bg-amber-400/20 text-amber-300'
                    : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-0.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
                {item.pulse && !item.badge && (
                  <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-400" />
                )}
              </span>

              <span
                className={`text-[11px] leading-tight mt-0.5 whitespace-nowrap ${
                  isActive ? 'font-bold text-amber-300' : 'font-medium text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
