import { useEffect, useRef, useState } from 'react';
import { GardenEngine, type HudSnapshot, type RunFinishSummary } from '../garden/engine';
import { GardenAudio } from '../garden/audio';
import {
  evaluateNewUnlocks,
  loadProgress,
  saveProgress,
  type AvatarConfig,
  type PlayerStats,
  type RewardDef,
} from '../garden/rewards';
import { GardenHud } from './GardenHud';
import { AvatarStudioModal } from './AvatarStudioModal';
import { RewardsModal } from './RewardsModal';

const INITIAL_SNAP: HudSnapshot = {
  t: 0.015,
  realmIndex: 0,
  autoWalk: false,
  mode: 'explore',
  score: 0,
  lives: 3,
  combo: 1,
  maxCombo: 1,
  orbs: 0,
  crystals: 0,
  totalCrystals: 12,
  dashReady: 1,
  timeSec: 0,
  damageFlash: 0,
};

export function GardenView() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GardenEngine | null>(null);
  const audioRef = useRef<GardenAudio | null>(null);
  const statsRef = useRef<PlayerStats>(loadProgress());
  const toastTimerRef = useRef<number>(0);

  const [stats, setStats] = useState<PlayerStats>(() => statsRef.current);
  const [snap, setSnap] = useState<HudSnapshot>(INITIAL_SNAP);
  const [dockOpen, setDockOpen] = useState(true);
  const [notesOpen, setNotesOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [toast, setToast] = useState<{ title: string; subtitle?: string } | null>(null);
  const [lastRun, setLastRun] = useState<RunFinishSummary | null>(null);
  const [newlyUnlockedRun, setNewlyUnlockedRun] = useState<RewardDef[]>([]);
  const [contextLost, setContextLost] = useState(false);

  const showToast = (title: string, subtitle?: string, ms = 2600) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ title, subtitle });
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
  };

  const commitStats = (mutator: (prev: PlayerStats) => PlayerStats, notify = true): RewardDef[] => {
    const nextRaw = mutator(statsRef.current);
    const { updated, newlyUnlocked } = evaluateNewUnlocks(nextRaw);
    statsRef.current = updated;
    saveProgress(updated);
    setStats(updated);
    if (notify && newlyUnlocked.length > 0) {
      audioRef.current?.playReward();
      showToast(`Stamp earned: ${newlyUnlocked[0].title}`, newlyUnlocked[0].grants.join(' · '), 3400);
    }
    return newlyUnlocked;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const audio = new GardenAudio();
    audioRef.current = audio;

    const engine = new GardenEngine(container, statsRef.current.avatar, {
      onSnapshot: (nextSnap) => {
        setSnap(nextSnap);
      },
      onRealmVisit: (realmIndex) => {
        commitStats((prev) => {
          if (prev.visitedRealms.includes(realmIndex)) return prev;
          return { ...prev, visitedRealms: [...prev.visitedRealms, realmIndex] };
        });
      },
      onPortalCross: (label) => {
        audio.playPortal();
        showToast(label, 'Entered a new garden chapter', 2200);
      },
      onCollect: (isCrystal, combo) => {
        if (isCrystal) {
          audio.playCrystal();
        } else {
          audio.playCollect(combo);
        }
      },
      onDash: () => {
        audio.playDash();
      },
      onHit: () => {
        audio.playHit();
      },
      onRunFinish: (summary) => {
        setLastRun(summary);
        if (summary.victory) {
          audio.playVictory();
        }
        const unlocked = commitStats(
          (prev) => ({
            ...prev,
            bestScore: Math.max(prev.bestScore, summary.score),
            totalScore: prev.totalScore + summary.score,
            totalOrbs: prev.totalOrbs + summary.orbs,
            totalCrystals: prev.totalCrystals + summary.crystals,
            runsCompleted: prev.runsCompleted + (summary.victory ? 1 : 0),
            maxCombo: Math.max(prev.maxCombo, summary.maxCombo),
            spotlessWins:
              prev.spotlessWins + (summary.victory && summary.livesRemaining === 3 ? 1 : 0),
          }),
          false,
        );
        setNewlyUnlockedRun(unlocked);
        if (unlocked.length > 0) {
          audio.playReward();
        }
      },
      onContextLost: () => {
        setContextLost(true);
      },
    });
    engineRef.current = engine;

    return () => {
      window.clearTimeout(toastTimerRef.current);
      engine.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    audioRef.current?.setEnabled(next);
  };

  const handleAvatarChange = (next: AvatarConfig) => {
    audioRef.current?.playCustomize();
    engineRef.current?.updateAvatar(next);
    commitStats((prev) => ({ ...prev, avatar: next }), false);
  };

  const handleStartGame = () => {
    setNotesOpen(false);
    setAvatarOpen(false);
    setRewardsOpen(false);
    setNewlyUnlockedRun([]);
    setLastRun(null);
    engineRef.current?.startGame();
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#12162e]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#100b26]/85">
          <div className="washi-card rounded-3xl p-6 max-w-sm text-center">
            <h2 className="font-display text-2xl text-[#2d2542]">Graphics paused</h2>
            <p className="text-sm text-[#615478] mt-2">
              Your browser reclaimed the WebGL context. Reload or return to the portfolio to resume the garden.
            </p>
          </div>
        </div>
      )}

      <GardenHud
        snap={snap}
        stats={stats}
        dockOpen={dockOpen}
        notesOpen={notesOpen}
        soundOn={soundOn}
        toast={toast}
        lastRun={lastRun}
        newlyUnlockedRun={newlyUnlockedRun}
        onToggleDock={() => setDockOpen((v) => !v)}
        onToggleNotes={() => setNotesOpen((v) => !v)}
        onToggleSound={handleToggleSound}
        onOpenAvatar={() => {
          setRewardsOpen(false);
          setAvatarOpen(true);
        }}
        onOpenRewards={() => {
          setAvatarOpen(false);
          setRewardsOpen(true);
        }}
        onJumpToT={(nextT) => engineRef.current?.jumpToT(nextT)}
        onToggleWalk={() => engineRef.current?.setAutoWalk(!snap.autoWalk)}
        onStartGame={handleStartGame}
        onPauseGame={() => engineRef.current?.pauseGame()}
        onResumeGame={() => engineRef.current?.resumeGame()}
        onExitGame={() => engineRef.current?.exitToExplore()}
        onDash={() => engineRef.current?.triggerDash()}
      />

      <AvatarStudioModal
        open={avatarOpen}
        stats={stats}
        onClose={() => setAvatarOpen(false)}
        onChange={handleAvatarChange}
      />

      <RewardsModal
        open={rewardsOpen}
        stats={stats}
        onClose={() => setRewardsOpen(false)}
        onOpenAvatar={() => {
          setRewardsOpen(false);
          setAvatarOpen(true);
        }}
      />
    </div>
  );
}
