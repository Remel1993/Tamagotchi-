import { GraveyardRecord, TamagotchiState } from '../types/tamagotchi';

export function isSamePetSlot(a: TamagotchiState, b: TamagotchiState): boolean {
  if (a.id && b.id) {
    return a.id === b.id;
  }
  return a.species === b.species && a.generation === b.generation;
}

export interface RenamePetResult {
  valid: boolean;
  error?: string;
  slots: TamagotchiState[];
  activePet: TamagotchiState;
}

export function renamePetInSlots(
  slots: TamagotchiState[],
  activePet: TamagotchiState,
  targetPet: TamagotchiState,
  rawNewName: string
): RenamePetResult {
  const trimmed = rawNewName.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Escribe un nombre válido para tu mascota.',
      slots,
      activePet
    };
  }

  const cleanName = trimmed.slice(0, 15);
  const nextSlots = slots.map((slot) =>
    isSamePetSlot(slot, targetPet) ? { ...slot, name: cleanName } : slot
  );
  const nextActive = isSamePetSlot(activePet, targetPet)
    ? { ...activePet, name: cleanName }
    : activePet;

  return {
    valid: true,
    slots: nextSlots,
    activePet: nextActive
  };
}

export interface DeletePetResult {
  slots: TamagotchiState[];
  nextActivePet: TamagotchiState;
  deletedWasActive: boolean;
  deletedWasLast: boolean;
}

export function deletePetFromSlots(
  slots: TamagotchiState[],
  activePet: TamagotchiState,
  targetPet: TamagotchiState,
  createFallbackPet: () => TamagotchiState
): DeletePetResult {
  const remaining = slots.filter((slot) => !isSamePetSlot(slot, targetPet));
  const deletedWasActive = isSamePetSlot(activePet, targetPet);

  if (remaining.length === 0) {
    const fallback = createFallbackPet();
    return {
      slots: [fallback],
      nextActivePet: fallback,
      deletedWasActive: true,
      deletedWasLast: true
    };
  }

  const nextActivePet = deletedWasActive
    ? remaining.find((s) => !s.isDead) || remaining[0]
    : activePet;

  return {
    slots: remaining,
    nextActivePet,
    deletedWasActive,
    deletedWasLast: false
  };
}

export function deleteGraveyardRecordById(
  records: GraveyardRecord[],
  graveId: string
): GraveyardRecord[] {
  return records.filter((r) => r.id !== graveId);
}
