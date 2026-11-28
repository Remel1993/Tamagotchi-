import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { AppTab } from './types/tamagotchi';
import { useTamagotchiEngine } from './hooks/useTamagotchiEngine';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AndroidTopBar } from './components/AndroidTopBar';
import { AndroidBottomNav } from './components/AndroidBottomNav';
import { PetTabView } from './components/tabs/PetTabView';
import { WellnessTabView } from './components/tabs/WellnessTabView';
import { ProgressTabView } from './components/tabs/ProgressTabView';
import { MoreTabView } from './components/tabs/MoreTabView';
import { GraveyardModal } from './components/GraveyardModal';
import { NewPetModal } from './components/NewPetModal';
import { ManagePetsModal } from './components/ManagePetsModal';
import { ManualModal } from './components/ManualModal';
import { NotificationSettingsModal } from './components/NotificationSettingsModal';
import { ClockSettingsModal } from './components/ClockSettingsModal';
import { BackupModal } from './components/BackupModal';

function getInitialView(): 'welcome' | 'device' {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'device';
    }
  }
  return 'welcome';
}

export function App() {
  const engine = useTamagotchiEngine();
  const isOnline = useOnlineStatus();

  const [currentView, setCurrentView] = useState<'welcome' | 'device'>(getInitialView);
  const [activeTab, setActiveTab] = useState<AppTab>('pet');

  const [showGraveyard, setShowGraveyard] = useState<boolean>(false);
  const [showNewPet, setShowNewPet] = useState<boolean>(false);
  const [showManagePets, setShowManagePets] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState<boolean>(false);
  const [showClockModal, setShowClockModal] = useState<boolean>(false);
  const [showBackup, setShowBackup] = useState<boolean>(false);

  const { petState } = engine;
  const prevIsDeadRef = useRef<boolean>(petState.isDead);

  // Auto-exit the Pet Hub / Simulator view whenever the active pet dies
  useEffect(() => {
    const justDied = !prevIsDeadRef.current && petState.isDead;
    prevIsDeadRef.current = petState.isDead;

    if (petState.isDead) {
      if (currentView === 'device') {
        setCurrentView('welcome');
        setActiveTab('pet');
      }
      if (justDied) {
        engine.showRewardNotification(
          `${petState.name} ha fallecido`,
          'Su memorial fue guardado en el Cementerio. Adopta una nueva generación.',
          '🕊️'
        );
      }
    }
  }, [petState.isDead, petState.name, currentView, engine.showRewardNotification]);

  // Native Android hardware/gesture Back button navigation
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    void CapApp.addListener('backButton', () => {
      if (showBackup) return setShowBackup(false);
      if (showClockModal) return setShowClockModal(false);
      if (showNotificationSettings) return setShowNotificationSettings(false);
      if (showGuide) return setShowGuide(false);
      if (showManagePets) return setShowManagePets(false);
      if (showNewPet) return setShowNewPet(false);
      if (showGraveyard) return setShowGraveyard(false);
      if (currentView === 'device') {
        if (activeTab !== 'pet') {
          setActiveTab('pet');
        } else {
          setCurrentView('welcome');
        }
        return;
      }
      void CapApp.exitApp();
    }).then((handle) => {
      listenerHandle = handle;
    });
    return () => {
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, [
    showBackup,
    showClockModal,
    showNotificationSettings,
    showGuide,
    showManagePets,
    showNewPet,
    showGraveyard,
    currentView,
    activeTab
  ]);

  const alternateLivingSlot = engine.petSlots.find(
    (s) => !s.isDead && s.id !== petState.id
  );
  const hasActiveGame = !petState.isDead || Boolean(alternateLivingSlot);

  const openDeviceTab = (tab: AppTab) => {
    if (!petState.isDead) {
      setActiveTab(tab);
      setCurrentView('device');
      return;
    }
    if (alternateLivingSlot) {
      engine.handleSwitchPet(alternateLivingSlot);
      setActiveTab(tab);
      setCurrentView('device');
      return;
    }
    if (tab !== 'pet') {
      engine.showRewardNotification(
        'Sin partida en progreso',
        'Adopta una nueva mascota para usar Zumba, Salud y Retos.',
        '🥚'
      );
    }
    setShowNewPet(true);
  };

  const handleEnterPetHub = () => {
    openDeviceTab('pet');
  };

  const handleWelcomePetTap = () => {
    if (!petState.isDead) {
      engine.handlePet();
      return;
    }
    if (engine.graveyardRecords.length > 0) {
      setShowGraveyard(true);
    } else {
      setShowNewPet(true);
    }
  };

  const claimableQuestsCount = petState.quests.filter(
    (q) => q.current >= q.target && !q.claimed
  ).length;
  const zumbaActive = (petState.zumbaTimerRemainingSeconds || 0) > 0;

  const getAmbientGradient = () => {
    switch (engine.activeTimeOfDay) {
      case 'dawn':
        return 'from-amber-950/30 via-slate-950 to-slate-950';
      case 'day':
        return 'from-sky-950/25 via-slate-950 to-slate-950';
      case 'sunset':
        return 'from-rose-950/25 via-slate-950 to-slate-950';
      case 'night':
        return 'from-indigo-950/35 via-slate-950 to-slate-950';
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Offline Banner */}
      {!isOnline && (
        <div
          role="status"
          className="bg-amber-400/15 border-b border-amber-400/30 px-3 py-1.5 text-center text-xs font-medium text-amber-200 flex items-center justify-center gap-1.5"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Modo sin conexión activo · Todo funciona localmente</span>
        </div>
      )}

      {/* Floating Material 3 Toast */}
      <AnimatePresence>
        {engine.rewardToast && (
          <motion.div
            key={engine.rewardToast.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`fixed left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md ${
              currentView === 'device' ? 'top-16' : 'top-4'
            }`}
          >
            <div className="bg-slate-900/95 backdrop-blur-md border border-amber-400/50 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center gap-3">
              <span className="text-2xl shrink-0">{engine.rewardToast.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-amber-300 truncate">
                  {engine.rewardToast.title}
                </div>
                <div className="text-[11px] text-slate-200 leading-snug">
                  {engine.rewardToast.description}
                </div>
              </div>
              <button
                type="button"
                onClick={engine.dismissToast}
                aria-label="Cerrar aviso"
                className="min-w-[36px] min-h-[36px] rounded-full hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Screens */}
      {currentView === 'welcome' ? (
        <WelcomeScreen
          state={petState}
          hasActiveGame={hasActiveGame}
          alternateLivingPetName={alternateLivingSlot?.name}
          graveyardRecords={engine.graveyardRecords}
          theme={engine.theme}
          soundEnabled={engine.soundEnabled}
          timeOfDay={engine.activeTimeOfDay}
          clockDate={engine.clockDate}
          clockUse24Hour={engine.clockSettings.use24Hour}
          onOpenClock={() => setShowClockModal(true)}
          onStartGame={handleEnterPetHub}
          onOpenZumbaTab={() => openDeviceTab('wellness')}
          onOpenProgressTab={() => openDeviceTab('progress')}
          onOpenGraveyard={() => setShowGraveyard(true)}
          onOpenNewPet={() => setShowNewPet(true)}
          onOpenManagePets={() => setShowManagePets(true)}
          onOpenGuide={() => setShowGuide(true)}
          onOpenNotifications={() => setShowNotificationSettings(true)}
          onToggleSound={engine.handleToggleSound}
          onPet={handleWelcomePetTap}
        />
      ) : (
        <div className={`min-h-[100dvh] flex flex-col bg-gradient-to-b ${getAmbientGradient()}`}>
          <AndroidTopBar
            petState={petState}
            activeTimeOfDay={engine.activeTimeOfDay}
            clockDate={engine.clockDate}
            clockUse24Hour={engine.clockSettings.use24Hour}
            clockMode={engine.clockSettings.mode}
            soundEnabled={engine.soundEnabled}
            isOnline={isOnline}
            onGoWelcome={() => setCurrentView('welcome')}
            onOpenClock={() => setShowClockModal(true)}
            onToggleSound={engine.handleToggleSound}
            onOpenNotifications={() => setShowNotificationSettings(true)}
          />

          <main className="flex-1 pb-24">
            {activeTab === 'pet' && (
              <PetTabView
                petState={petState}
                petSlots={engine.petSlots}
                theme={engine.theme}
                displayMode={engine.displayMode}
                clockDate={engine.clockDate}
                clockUse24Hour={engine.clockSettings.use24Hour}
                onOpenClock={() => setShowClockModal(true)}
                onThemeChange={engine.setTheme}
                onDisplayModeChange={engine.setDisplayMode}
                onSwitchPet={engine.handleSwitchPet}
                onOpenNewPet={() => setShowNewPet(true)}
                onOpenManagePets={() => setShowManagePets(true)}
                onOpenGraveyard={() => setShowGraveyard(true)}
                onOpenZumbaTab={() => setActiveTab('wellness')}
                onCancelZumba={engine.handleCancelZumbaWorkout}
                onToggleSleep={engine.handleToggleSleep}
                onFeedMeal={engine.handleFeedMeal}
                onFeedSnack={engine.handleFeedSnack}
                onCleanPoop={engine.handleCleanPoop}
                onGiveMedicine={engine.handleGiveMedicine}
                onDiscipline={engine.handleDiscipline}
                onMiniGameComplete={engine.handleMiniGameComplete}
                onPet={engine.handlePet}
                onExitToMenu={() => setCurrentView('welcome')}
              />
            )}

            {activeTab === 'wellness' && (
              <WellnessTabView
                petState={petState}
                isZumbaMusicPlaying={engine.isZumbaMusicPlaying}
                onToggleZumbaMusic={engine.handleToggleZumbaMusic}
                onDirectZumba={engine.handleDirectZumbaWorkout}
                onCancelZumba={engine.handleCancelZumbaWorkout}
                onManualZumbaComplete={engine.handleManualZumbaComplete}
                onDrinkWater={engine.handleDrinkWater}
                onTakePills={engine.handleTakePills}
                onCompleteSleepRoutine={engine.handleCompleteSleepRoutine}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressTabView
                petState={petState}
                onClaimQuest={engine.handleClaimQuest}
                onOpenZumbaTab={() => setActiveTab('wellness')}
              />
            )}

            {activeTab === 'more' && (
              <MoreTabView
                petState={petState}
                petSlotsCount={engine.petSlots.length}
                graveyardCount={engine.graveyardRecords.length}
                soundEnabled={engine.soundEnabled}
                hapticsEnabled={engine.hapticsEnabled}
                activeTimeOfDay={engine.activeTimeOfDay}
                clockDate={engine.clockDate}
                clockUse24Hour={engine.clockSettings.use24Hour}
                clockMode={engine.clockSettings.mode}
                simulatedDate={engine.simulatedDate}
                onOpenClock={() => setShowClockModal(true)}
                onOpenBackup={() => setShowBackup(true)}
                onOpenNewPet={() => setShowNewPet(true)}
                onOpenManagePets={() => setShowManagePets(true)}
                onOpenGraveyard={() => setShowGraveyard(true)}
                onOpenNotifications={() => setShowNotificationSettings(true)}
                onOpenManual={() => setShowGuide(true)}
                onToggleSound={engine.handleToggleSound}
                onToggleHaptics={engine.handleToggleHaptics}
                onCycleTimeOfDay={engine.handleCycleTimeOfDay}
                onAdvanceHours={engine.handleAdvanceHours}
                onAdvanceDay={engine.handleAdvanceDay}
                onRestoreHealth={engine.handleRestoreFullHealth}
                onSetSpeed={engine.handleSetSpeedMultiplier}
                onGoWelcome={() => setCurrentView('welcome')}
              />
            )}
          </main>

          <AndroidBottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            claimableQuestsCount={claimableQuestsCount}
            zumbaActive={zumbaActive}
          />
        </div>
      )}

      {/* Material 3 Bottom Sheets */}
      <AnimatePresence>
        {showGraveyard && (
          <GraveyardModal
            records={engine.graveyardRecords}
            onClose={() => setShowGraveyard(false)}
            onNewPet={() => {
              setShowGraveyard(false);
              setShowNewPet(true);
            }}
            onRecordsUpdated={engine.setGraveyardRecords}
          />
        )}

        {showNewPet && (
          <NewPetModal
            currentGeneration={petState.generation}
            onClose={() => setShowNewPet(false)}
            onConfirmHatch={(name, species, ownerGender) => {
              engine.handleConfirmNewPet(name, species, ownerGender);
              setShowNewPet(false);
              setActiveTab('pet');
              setCurrentView('device');
            }}
          />
        )}

        {showManagePets && (
          <ManagePetsModal
            petSlots={engine.petSlots}
            activePet={petState}
            onClose={() => setShowManagePets(false)}
            onSwitchPet={engine.handleSwitchPet}
            onRenamePet={engine.handleRenamePet}
            onDeletePet={engine.handleDeletePet}
            onOpenNewPet={() => {
              setShowManagePets(false);
              setShowNewPet(true);
            }}
          />
        )}

        {showGuide && (
          <ManualModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
        )}

        {showNotificationSettings && (
          <NotificationSettingsModal
            isOpen={showNotificationSettings}
            petName={petState.name}
            petSpecies={petState.species}
            onClose={() => setShowNotificationSettings(false)}
            onShowToast={engine.showRewardNotification}
          />
        )}

        {showClockModal && (
          <ClockSettingsModal
            clockDate={engine.clockDate}
            clockSettings={engine.clockSettings}
            timeOfDayMode={engine.timeOfDayMode}
            activeTimeOfDay={engine.activeTimeOfDay}
            onSetCustomTime={engine.handleSetCustomTime}
            onShiftMinutes={engine.handleShiftClockMinutes}
            onSyncDeviceTime={engine.handleSyncDeviceTime}
            onToggle24Hour={engine.handleToggleClock24Hour}
            onCycleTimeOfDay={engine.handleCycleTimeOfDay}
            onClose={() => setShowClockModal(false)}
          />
        )}

        {showBackup && (
          <BackupModal
            petsCount={engine.petSlots.length}
            graveyardCount={engine.graveyardRecords.length}
            onExportJson={engine.handleExportBackupJson}
            onImportJson={engine.handleImportBackupJson}
            onClose={() => setShowBackup(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
export default App;
