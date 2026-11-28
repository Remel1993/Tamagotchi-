import React, { useRef, useState } from 'react';
import { Check, Copy, Download, HardDriveUpload, ShieldCheck, Upload } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/soundEffects';

interface BackupModalProps {
  petsCount: number;
  graveyardCount: number;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => { valid: boolean; error?: string };
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  petsCount,
  graveyardCount,
  onExportJson,
  onImportJson,
  onClose
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteValue, setPasteValue] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    haptics.confirm();
    soundManager.playSelect();
    const json = onExportJson();
    const dateSlug = new Date().toISOString().slice(0, 10);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tamagotchi-respaldo-${dateSlug}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setErrorMsg(null);
    setSuccessMsg('Respaldo descargado en tu dispositivo.');
  };

  const handleCopyBackup = async () => {
    haptics.confirm();
    soundManager.playSelect();
    const json = onExportJson();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(json);
      } else {
        setPasteValue(json);
      }
      setCopied(true);
      setErrorMsg(null);
      setSuccessMsg('Código de respaldo copiado al portapapeles.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setPasteValue(json);
      setSuccessMsg('Copia el texto que apareció en el cuadro de abajo.');
    }
  };

  const handleImportText = (rawText: string) => {
    const result = onImportJson(rawText);
    if (!result.valid) {
      haptics.alert();
      soundManager.playRefuse();
      setSuccessMsg(null);
      setErrorMsg(result.error || 'No se pudo restaurar el respaldo.');
      return;
    }
    haptics.success();
    soundManager.playHappy();
    setErrorMsg(null);
    setSuccessMsg('¡Partida restaurada correctamente!');
    setPasteValue('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      handleImportText(content);
    };
    reader.onerror = () => {
      setErrorMsg('No se pudo leer el archivo seleccionado.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <BottomSheet
      title="Respaldo de Datos"
      subtitle="Guarda o restaura tus mascotas y cementerio"
      icon={<ShieldCheck className="w-5 h-5 text-emerald-300" />}
      onClose={onClose}
      accentBorderClass="border-emerald-500/40"
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onClose();
            }}
            className="min-h-[44px] px-5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Current Summary */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-300">Datos actuales listos para guardar</span>
          <span className="font-mono font-bold text-emerald-300 tabular-nums">
            {petsCount} {petsCount === 1 ? 'mascota' : 'mascotas'} · {graveyardCount}{' '}
            {graveyardCount === 1 ? 'memorial' : 'memoriales'}
          </span>
        </div>

        {/* Export Section */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
          <div className="text-xs font-bold text-slate-200">1. Guardar respaldo</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Descarga un archivo o copia tu código para no perder tus mascotas si cambias de teléfono.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="min-h-[44px] px-3 py-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Descargar (.json)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyBackup}
              className="min-h-[44px] px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado' : 'Copiar código'}</span>
            </button>
          </div>
        </div>

        {/* Import Section */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
          <div className="text-xs font-bold text-slate-200">2. Restaurar partida guardada</div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Seleccionar archivo de respaldo JSON"
          />

          <button
            type="button"
            onClick={() => {
              haptics.tap();
              fileInputRef.current?.click();
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Upload className="w-4 h-4 text-cyan-300" />
            <span>Elegir archivo de respaldo (.json)</span>
          </button>

          <div className="space-y-2 pt-1">
            <label htmlFor="backup-paste-input" className="block text-[11px] font-semibold text-slate-400">
              O pega aquí tu código de respaldo:
            </label>
            <textarea
              id="backup-paste-input"
              value={pasteValue}
              onChange={(e) => {
                setPasteValue(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              rows={3}
              placeholder='{"app":"TamagotchiVirtualPet",...}'
              className="w-full rounded-2xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              onClick={() => handleImportText(pasteValue)}
              className="w-full min-h-[44px] px-3 py-2 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <HardDriveUpload className="w-4 h-4" />
              <span>Restaurar código pegado</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 font-semibold">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div role="status" className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200 font-semibold">
            {successMsg}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
