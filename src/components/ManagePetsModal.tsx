import React, { useState } from 'react';
import {
  Check,
  Pencil,
  Plus,
  Trash2,
  X,
  Heart,
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';
import { TamagotchiState } from '../types/tamagotchi';
import { getStageConfig } from '../services/storage';
import { isSamePetSlot } from '../services/petManagement';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/soundEffects';
import { BottomSheet } from './BottomSheet';

interface ManagePetsModalProps {
  petSlots: TamagotchiState[];
  activePet: TamagotchiState;
  onClose: () => void;
  onSwitchPet: (pet: TamagotchiState) => void;
  onRenamePet: (pet: TamagotchiState, newName: string) => { valid: boolean; error?: string };
  onDeletePet: (pet: TamagotchiState) => void;
  onOpenNewPet: () => void;
}

export const ManagePetsModal: React.FC<ManagePetsModalProps> = ({
  petSlots,
  activePet,
  onClose,
  onSwitchPet,
  onRenamePet,
  onDeletePet,
  onOpenNewPet
}) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftName, setDraftName] = useState<string>('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const getSlotKey = (slot: TamagotchiState, index: number) =>
    slot.id || `${slot.species}-${slot.generation}-${index}`;

  const startEditing = (slot: TamagotchiState, key: string) => {
    haptics.tap();
    soundManager.playSelect();
    setConfirmDeleteKey(null);
    setEditingKey(key);
    setDraftName(slot.name);
    setRenameError(null);
  };

  const cancelEditing = () => {
    haptics.cancel();
    setEditingKey(null);
    setDraftName('');
    setRenameError(null);
  };

  const submitRename = (e: React.FormEvent, slot: TamagotchiState) => {
    e.preventDefault();
    const res = onRenamePet(slot, draftName);
    if (!res.valid) {
      setRenameError(res.error || 'Ingresa un nombre válido.');
      return;
    }
    setEditingKey(null);
    setDraftName('');
    setRenameError(null);
  };

  return (
    <BottomSheet
      title="Administrar Mascotas"
      subtitle="Cambia, renombra o elimina tus mascotas guardadas"
      icon={<span>🐾</span>}
      onClose={onClose}
      accentBorderClass="border-amber-500/40"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {petSlots.length} {petSlots.length === 1 ? 'mascota guardada' : 'mascotas guardadas'}
          </span>
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              soundManager.playSelect();
              onOpenNewPet();
            }}
            className="min-h-[44px] flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 rounded-2xl text-xs font-bold cursor-pointer active:scale-95 transition-transform"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Mascota</span>
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {petSlots.map((slot, index) => {
          const key = getSlotKey(slot, index);
          const isActive = isSamePetSlot(slot, activePet);
          const isEditing = editingKey === key;
          const isConfirmingDelete = confirmDeleteKey === key;
          const stageInfo = getStageConfig(slot.stage, slot.species);
          const health = Math.round(typeof slot.healthPercent === 'number' ? slot.healthPercent : 100);

          return (
            <div
              key={key}
              className={`rounded-2xl border p-3.5 space-y-3 transition-colors ${
                isActive
                  ? 'bg-slate-800/80 border-amber-400/70'
                  : 'bg-slate-950/70 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shrink-0">
                    {slot.isDead ? '🕊️' : slot.species === 'dog' ? '🐶' : '🐣'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-100 truncate">
                        {slot.name}
                      </span>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wide">
                          Activa
                        </span>
                      )}
                      {slot.isDead && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold">
                          Fallecida
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      Gen {slot.generation} · Día {slot.ageDays}/7 · {stageInfo.name}
                    </div>
                    {!slot.isDead && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-300 tabular-nums mt-1">
                        <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                        <span>Salud {health}%</span>
                      </div>
                    )}
                  </div>
                </div>

                {!isEditing && !isConfirmingDelete && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isActive && !slot.isDead && (
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchPet(slot);
                          onClose();
                        }}
                        aria-label={`Cambiar a ${slot.name}`}
                        className="min-h-[40px] px-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Usar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => startEditing(slot, key)}
                      aria-label={`Renombrar a ${slot.name}`}
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        haptics.tap();
                        soundManager.playBeep(660, 0.04);
                        setEditingKey(null);
                        setConfirmDeleteKey(key);
                      }}
                      aria-label={`Eliminar a ${slot.name}`}
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <form
                  onSubmit={(e) => submitRename(e, slot)}
                  className="pt-2 border-t border-slate-800 space-y-2"
                >
                  <label
                    htmlFor={`rename-input-${key}`}
                    className="text-[11px] font-semibold text-slate-300 block"
                  >
                    Nuevo nombre para {slot.name}:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`rename-input-${key}`}
                      type="text"
                      value={draftName}
                      onChange={(e) => {
                        setDraftName(e.target.value);
                        if (renameError) setRenameError(null);
                      }}
                      maxLength={15}
                      placeholder="Nombre de la mascota"
                      className="flex-1 min-h-[42px] bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-3 text-xs font-bold text-white focus:outline-hidden"
                      autoFocus
                    />
                    <button
                      type="submit"
                      aria-label={`Guardar nombre de ${slot.name}`}
                      className="min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                    >
                      <Check className="w-4 h-4" />
                      <span>Guardar</span>
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      aria-label={`Cancelar edición de ${slot.name}`}
                      className="min-w-[42px] min-h-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {renameError && (
                    <p role="alert" className="text-[11px] text-rose-300 font-medium">
                      {renameError}
                    </p>
                  )}
                </form>
              )}

              {isConfirmingDelete && (
                <div className="pt-2 border-t border-rose-500/30 bg-rose-950/30 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-rose-200 font-semibold leading-snug">
                    {petSlots.length === 1
                      ? `¿Eliminar a ${slot.name}? Como es tu única mascota, se iniciará una nueva generación limpia.`
                      : isActive
                      ? `¿Eliminar a ${slot.name}? Se cambiará automáticamente a otra mascota disponible.`
                      : `¿Eliminar a ${slot.name} permanentemente de tu lista?`}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tap();
                        setConfirmDeleteKey(null);
                      }}
                      aria-label={`Cancelar eliminación de ${slot.name}`}
                      className="flex-1 min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteKey(null);
                        onDeletePet(slot);
                      }}
                      aria-label={`Confirmar eliminación de ${slot.name}`}
                      className="flex-1 min-h-[40px] rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirmar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {petSlots.length === 1 && (
          <div className="rounded-2xl bg-slate-950/60 border border-slate-800/80 p-3 flex items-center gap-2.5 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              Puedes adoptar varias mascotas y alternar entre ellas o eliminar las que ya no necesites.
            </span>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
