import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Calendar,
  Clock,
  Sparkles,
  Flame,
  Award,
  BookOpen,
  Trash2
} from 'lucide-react';
import { GraveyardRecord } from '../types/tamagotchi';
import { placeFlowersOnGrave, deleteGraveyardRecord } from '../services/storage';
import { soundManager } from '../services/soundEffects';
import { haptics } from '../services/haptics';
import { BottomSheet } from './BottomSheet';

interface GraveyardModalProps {
  records: GraveyardRecord[];
  onClose: () => void;
  onNewPet: () => void;
  onRecordsUpdated: (records: GraveyardRecord[]) => void;
}

export const GraveyardModal: React.FC<GraveyardModalProps> = ({
  records,
  onClose,
  onNewPet,
  onRecordsUpdated
}) => {
  const [selectedRecord, setSelectedRecord] = useState<GraveyardRecord | null>(
    records.length > 0 ? records[0] : null
  );
  const [flowerNotification, setFlowerNotification] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handlePlaceFlowers = (graveId: string, name: string) => {
    haptics.confirm();
    soundManager.playSelect();
    const updated = placeFlowersOnGrave(graveId);
    onRecordsUpdated(updated);
    if (selectedRecord && selectedRecord.id === graveId) {
      setSelectedRecord({
        ...selectedRecord,
        flowersPlaced: selectedRecord.flowersPlaced + 1
      });
    }
    setFlowerNotification(`🌸 Has depositado flores en la lápida de ${name}`);
    setTimeout(() => setFlowerNotification(null), 2500);
  };

  const handleDeleteMemorial = (graveId: string, name: string) => {
    haptics.confirm();
    soundManager.playCancel();
    const updated = deleteGraveyardRecord(graveId);
    onRecordsUpdated(updated);
    setConfirmDeleteId(null);
    setSelectedRecord(updated.length > 0 ? updated[0] : null);
    setFlowerNotification(`🗑️ Memorial de ${name} eliminado del cementerio`);
    setTimeout(() => setFlowerNotification(null), 2500);
  };

  return (
    <BottomSheet
      title="Cementerio Conmemorativo"
      subtitle="Memorial de generaciones pasadas"
      icon={<span>🪦</span>}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {records.length} memoriales
          </span>
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              soundManager.playSelect();
              onNewPet();
            }}
            className="min-h-[44px] flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 rounded-2xl text-xs font-bold cursor-pointer active:scale-95 transition-transform"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Mascota</span>
          </button>
        </div>
      }
    >
      <AnimatePresence>
        {flowerNotification && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 bg-pink-950/80 border border-pink-500/50 text-pink-200 text-xs font-bold px-3 py-2 rounded-2xl text-center"
          >
            {flowerNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {records.length === 0 ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-3xl">
            🕊️
          </div>
          <h3 className="text-sm font-bold text-slate-200">
            No hay mascotas en el cementerio aún
          </h3>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
            ¡Tu linaje de Tamagotchis está saludable! Cuando alguna mascota complete su ciclo o fallezca, su memorial se preservará aquí con honor.
          </p>
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              soundManager.playSelect();
              onNewPet();
            }}
            className="min-h-[44px] flex items-center gap-1.5 bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-2xl text-xs cursor-pointer hover:bg-amber-300"
          >
            <Sparkles className="w-4 h-4" />
            <span>Adoptar Nueva Mascota</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Tumbas Conmemoradas ({records.length})
            </span>
            {records.map((r) => {
              const isSelected = selectedRecord?.id === r.id;
              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => {
                    haptics.tap();
                    soundManager.playBeep(900, 0.02);
                    setSelectedRecord(r);
                  }}
                  className={`w-full min-h-[56px] p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-400/80'
                      : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">🪦</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-100 truncate">
                        {r.name} · Gen {r.generation}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {r.stageName} · {r.ageDays} días
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <div className="text-xs font-mono text-pink-300 tabular-nums">
                      🌸 {r.flowersPlaced}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {r.deathDate.split('T')[0] || r.deathDate}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedRecord && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col items-center justify-center py-3 bg-slate-900 rounded-2xl border border-slate-800 text-center">
                <div className="text-3xl mb-1">🪦</div>
                <h3 className="text-sm font-bold text-amber-300 font-mono">
                  {selectedRecord.name} (Gen {selectedRecord.generation})
                </h3>
                <span className="text-xs text-slate-400 italic px-3 mt-0.5">
                  "{selectedRecord.epitaph || 'Siempre vivirás en nuestros corazones'}"
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    Fecha
                  </span>
                  <span className="font-mono text-slate-200">{selectedRecord.deathDate}</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    Vivido
                  </span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {selectedRecord.ageDays} días
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    Etapa
                  </span>
                  <span className="font-semibold text-slate-200">{selectedRecord.stageName}</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-800 gap-2">
                  <span className="text-slate-400 flex items-center gap-1.5 shrink-0">
                    <BookOpen className="w-3.5 h-3.5 text-rose-400" />
                    Causa
                  </span>
                  <span className="font-semibold text-rose-300 text-right">
                    {selectedRecord.deathReasonText}
                  </span>
                </div>

                {selectedRecord.zumbaMinutesLogged > 0 && (
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      Zumba bailado
                    </span>
                    <span className="font-mono text-amber-300 font-bold tabular-nums">
                      {selectedRecord.zumbaMinutesLogged} min
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePlaceFlowers(selectedRecord.id, selectedRecord.name)}
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-200 font-bold py-2 px-3 rounded-2xl text-xs transition-colors cursor-pointer active:scale-95"
                >
                  <span>🌸</span>
                  <span>Dejar Flores ({selectedRecord.flowersPlaced})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    setConfirmDeleteId(
                      confirmDeleteId === selectedRecord.id ? null : selectedRecord.id
                    );
                  }}
                  aria-label={`Eliminar memorial de ${selectedRecord.name}`}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 cursor-pointer active:scale-95"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {confirmDeleteId === selectedRecord.id && (
                <div className="bg-rose-950/40 border border-rose-500/30 rounded-2xl p-3 space-y-2">
                  <p className="text-xs text-rose-200 font-semibold">
                    ¿Eliminar el memorial de {selectedRecord.name} del cementerio?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="flex-1 min-h-[38px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMemorial(selectedRecord.id, selectedRecord.name)}
                      aria-label={`Confirmar eliminación del memorial de ${selectedRecord.name}`}
                      className="flex-1 min-h-[38px] rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
};

