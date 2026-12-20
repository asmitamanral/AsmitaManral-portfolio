import React from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { REALMS } from '../garden/data';
import { rankForScore, type PlayerStats, type RewardDef } from '../garden/rewards';
import type { HudSnapshot, RunFinishSummary } from '../garden/engine';
import { AvatarIllustration, BotanicalDivider, BrandSwanEmblem, RealmVignette, RewardStamp } from './Illustrations';

interface GardenHudProps {
  snap: HudSnapshot;
  stats: PlayerStats;
  dockOpen: boolean;
  notesOpen: boolean;
  soundOn: boolean;
  toast: { title: string; subtitle?: string } | null;
  lastRun: RunFinishSummary | null;
  newlyUnlockedRun: RewardDef[];
  onToggleDock: () => void;
  onToggleNotes: () => void;
  onToggleSound: () => void;
  onOpenAvatar: () => void;
  onOpenRewards: () => void;
  onJumpToT: (t: number) => void;
  onToggleWalk: () => void;
  onStartGame: () => void;
  onPauseGame: () => void;
  onResumeGame: () => void;
  onExitGame: () => void;
  onDash: () => void;
}

export function GardenHud({
  snap,
  stats,
  dockOpen,
  notesOpen,
  soundOn,
  toast,
  lastRun,
  newlyUnlockedRun,
  onToggleDock,
  onToggleNotes,
  onToggleSound,
  onOpenAvatar,
  onOpenRewards,
  onJumpToT,
  onToggleWalk,
  onStartGame,
  onPauseGame,
  onResumeGame,
  onExitGame,
  onDash,
}: GardenHudProps) {
  const realm = REALMS[snap.realmIndex] ?? REALMS[0];
  const isPlaying = snap.mode === 'playing';
  const isPaused = snap.mode === 'paused';
  const isEnded = snap.mode === 'victory' || snap.mode === 'gameover';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      {/* Subtle hit flash */}
      {snap.damageFlash > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none bg-[#ff8ab4]"
          style={{ opacity: snap.damageFlash * 0.24 }}
        />
      )}

      {/* Top Navigation Bar */}
      <header className="flex items-start justify-between gap-2">
        {/* Brand title */}
        <div className="pointer-events-auto washi-panel rounded-full pl-2 pr-4 py-1.5 flex items-center gap-2.5 max-w-[60vw]">
          <BrandSwanEmblem className="w-8 h-8 shrink-0" />
          <div className="min-w-0 leading-tight">
            <h1 className="font-display text-sm sm:text-base font-medium text-[#2d2542] truncate">
              Midnight Swan Garden
            </h1>
            <p className="text-[11px] text-[#6d5f85] truncate hidden sm:block">
              Asmita Manral · {realm.shortLabel}
            </p>
          </div>
        </div>

        {/* Actions */}
        {snap.mode === 'explore' ? (
          <nav className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end" aria-label="Garden controls">
            <button type="button" onClick={onStartGame} className="washi-btn washi-btn-primary">
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play</span>
            </button>
            <button type="button" onClick={onOpenAvatar} className="washi-btn !pl-2" aria-label="Customize avatar">
              <AvatarIllustration config={stats.avatar} className="w-6 h-6" />
              <span className="hidden md:inline">Avatar</span>
            </button>
            <button type="button" onClick={onOpenRewards} className="washi-btn" aria-label="Open keepsake rewards">
              <Award className="w-4 h-4 text-[#c98a32]" />
              <span className="hidden md:inline tabular-nums">
                Rewards {stats.unlockedIds.length}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleNotes}
              className={`washi-btn ${notesOpen ? 'washi-btn-active' : ''}`}
              aria-label="Open chapter notes"
            >
              <BookOpen className="w-4 h-4 text-[#8a66c9]" />
              <span className="hidden md:inline">Notes</span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="washi-btn !px-3"
              aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-[#3d9a94]" /> : <VolumeX className="w-4 h-4 text-[#786b8f]" />}
            </button>
          </nav>
        ) : (
          /* Active Game Scorecard */
          <div className="pointer-events-auto washi-panel rounded-full px-4 py-1.5 flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1" aria-label={`Hearts: ${snap.lives} of 3`}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 transition-transform ${
                    i < snap.lives ? 'text-[#de6293] fill-[#de6293]' : 'text-[#cbbcd4]'
                  }`}
                />
              ))}
            </div>
            <div className="h-4 w-px bg-[rgba(94,74,128,0.2)]" />
            <div className="text-xs sm:text-sm font-semibold text-[#2d2542] tabular-nums">
              {snap.score} <span className="text-[11px] font-medium text-[#75678c]">pts</span>
            </div>
            {snap.combo > 1 && (
              <div className="text-xs font-semibold text-[#c9578c] tabular-nums">×{snap.combo}</div>
            )}
            <div className="hidden sm:flex items-center gap-1 text-xs font-medium text-[#3b8a8e] tabular-nums">
              <Sparkles className="w-3.5 h-3.5" />
              {snap.crystals}/{snap.totalCrystals}
            </div>
            <button
              type="button"
              onClick={isPlaying ? onPauseGame : onResumeGame}
              className="washi-btn !min-h-[34px] !px-3"
              aria-label={isPlaying ? 'Pause game' : 'Resume game'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            </button>
          </div>
        )}
      </header>

      {/* Subtle Non-blocking Toast */}
      {toast && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 anim-float-in">
          <div className="washi-card rounded-full px-5 py-2 flex items-center gap-2.5 text-center">
            <Sparkles className="w-4 h-4 text-[#d96b96] shrink-0" />
            <div className="leading-tight">
              <p className="font-display text-sm font-medium text-[#2d2542] whitespace-nowrap">{toast.title}</p>
              {toast.subtitle && (
                <p className="text-[11px] text-[#6d5f85] whitespace-nowrap">{toast.subtitle}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Area: Explore Collapsible Dock OR Game Dash Control */}
      <footer className="flex flex-col items-center gap-2">
        {snap.mode === 'explore' ? (
          <div className="pointer-events-auto flex flex-col items-center gap-1.5 w-full max-w-2xl">
            <button
              type="button"
              onClick={onToggleDock}
              className="washi-btn !min-h-[30px] !px-3 !text-[11px] !text-[#5a4c74]"
              aria-expanded={dockOpen}
            >
              {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              <span>{dockOpen ? 'Hide trail' : 'Show trail'}</span>
            </button>

            {dockOpen && (
              <div className="washi-panel rounded-3xl px-4 py-3 w-full flex flex-col gap-2.5 anim-float-in">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onToggleWalk}
                    className={`washi-btn !min-h-[36px] !px-3.5 ${snap.autoWalk ? 'washi-btn-active' : ''}`}
                  >
                    {snap.autoWalk ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{snap.autoWalk ? 'Stop' : 'Walk'}</span>
                  </button>
                  <div className="flex-1 flex flex-col gap-1">
                    <input
                      type="range"
                      min={0.01}
                      max={0.99}
                      step={0.002}
                      value={snap.t}
                      onChange={(e) => onJumpToT(Number(e.target.value))}
                      className="trail-scrubber"
                      aria-label="Garden trail position"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#6f6187] tabular-nums w-9 text-right">
                    {Math.round(snap.t * 100)}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 overflow-x-auto">
                  {REALMS.map((r) => {
                    const active = r.index === snap.realmIndex;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onJumpToT(r.trailCenter)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                          active
                            ? 'bg-[#f4e2ec] text-[#8d3c67]'
                            : 'text-[#6c5e85] hover:bg-white/70 hover:text-[#2d2542]'
                        }`}
                      >
                        {r.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : isPlaying ? (
          <div className="pointer-events-auto flex items-center gap-2.5">
            <div className="washi-panel rounded-full px-4 py-2 text-[11px] font-medium text-[#5e5078] hidden sm:block">
              Steer with A / D, arrows, or drag · Space to dash
            </div>
            <button
              type="button"
              onClick={onDash}
              disabled={snap.dashReady < 0.99}
              className="washi-btn washi-btn-primary !min-h-[42px] !px-5"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{snap.dashReady >= 0.99 ? 'Dash' : `${Math.round(snap.dashReady * 100)}%`}</span>
            </button>
          </div>
        ) : null}
      </footer>

      {/* Chapter Notes Slide-Over Drawer */}
      {notesOpen && snap.mode === 'explore' && (
        <aside
          className="pointer-events-auto fixed top-20 right-3 sm:right-4 bottom-20 w-[min(390px,calc(100vw-24px))] washi-card rounded-3xl flex flex-col overflow-hidden anim-float-in z-20"
          aria-label="Chapter Notes"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(94,74,128,0.14)]">
            <div className="text-xs font-semibold text-[#8c64a8] tracking-wide uppercase">
              {realm.chapter}
            </div>
            <button
              type="button"
              onClick={onToggleNotes}
              className="washi-btn !min-h-[34px] !px-2.5"
              aria-label="Close chapter notes"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto storybook-scroll p-5 flex flex-col gap-4">
            <RealmVignette id={realm.id} />

            <div>
              <h2 className="font-display text-2xl font-medium text-[#2d2542] text-balance leading-snug">
                {realm.heading}
              </h2>
              <p className="text-xs text-[#6f6188] mt-1">{realm.subtitle}</p>
            </div>

            <div className="text-center px-2">
              <p className="font-display italic text-sm text-[#7d5278]">“{realm.quote}”</p>
              <BotanicalDivider color={realm.palette.accent} />
            </div>

            <div className="flex flex-col gap-3 text-[13.5px] leading-relaxed text-[#43395a]">
              {realm.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {realm.highlights && (
              <div className="border-t border-[rgba(94,74,128,0.12)] pt-3 flex flex-col gap-2">
                {realm.highlights.map((h) => (
                  <div key={h.label} className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="text-[#786a91] font-medium">{h.label}</span>
                    <span className="text-[#2d2542] font-semibold text-right">{h.value}</span>
                  </div>
                ))}
              </div>
            )}

            {realm.projects && (
              <div className="flex flex-col gap-3 border-t border-[rgba(94,74,128,0.12)] pt-3">
                {realm.projects.map((proj) => (
                  <div key={proj.title} className="washi-subtle rounded-2xl p-3.5">
                    <div className="text-[11px] font-semibold text-[#8762a6]">{proj.category}</div>
                    <h3 className="font-display text-base font-medium text-[#2d2542] mt-0.5">{proj.title}</h3>
                    <p className="text-xs text-[#4b4063] mt-1 leading-relaxed">{proj.summary}</p>
                    <p className="text-[11.5px] text-[#6d5f85] mt-1.5 leading-relaxed">{proj.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {realm.links && (
              <div className="flex flex-col gap-2 border-t border-[rgba(94,74,128,0.12)] pt-3">
                {realm.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="washi-btn justify-between w-full"
                  >
                    <span className="truncate">{l.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#8a66c9]" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Pause Modal */}
      {isPaused && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#2e2342]/30">
          <div className="washi-card anim-float-in rounded-3xl p-6 w-full max-w-sm text-center flex flex-col gap-4">
            <h2 className="font-display text-2xl font-medium text-[#2d2542]">Paused</h2>
            <p className="text-xs text-[#695c80] tabular-nums">
              Score {snap.score} · Crystals {snap.crystals}/{snap.totalCrystals}
            </p>
            <div className="flex flex-col gap-2">
              <button type="button" onClick={onResumeGame} className="washi-btn washi-btn-primary w-full">
                <Play className="w-4 h-4 fill-current" />
                <span>Resume</span>
              </button>
              <button type="button" onClick={onStartGame} className="washi-btn w-full">
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button type="button" onClick={onExitGame} className="washi-btn w-full">
                <span>Back to garden</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Game Over Modal */}
      {isEnded && lastRun && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#2e2342]/35">
          <div className="washi-card anim-float-in rounded-3xl p-6 w-full max-w-md text-center flex flex-col gap-4">
            <div className="mx-auto">
              <AvatarIllustration config={stats.avatar} className="w-28 h-28" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#9a6eb5] uppercase tracking-wider">
                {rankForScore(lastRun.score)}
              </p>
              <h2 className="font-display text-3xl font-medium text-[#2d2542] mt-0.5">
                {lastRun.victory ? 'Sanctum Reached' : 'Run Complete'}
              </h2>
            </div>
            <div className="flex items-center justify-center gap-4 text-xs text-[#594b74] tabular-nums border-y border-[rgba(94,74,128,0.12)] py-3">
              <div>
                <div className="text-lg font-display font-medium text-[#2d2542]">{lastRun.score}</div>
                <div>Score</div>
              </div>
              <div className="h-7 w-px bg-[rgba(94,74,128,0.15)]" />
              <div>
                <div className="text-lg font-display font-medium text-[#2d2542]">
                  {lastRun.crystals}/{lastRun.totalCrystals}
                </div>
                <div>Crystals</div>
              </div>
              <div className="h-7 w-px bg-[rgba(94,74,128,0.15)]" />
              <div>
                <div className="text-lg font-display font-medium text-[#2d2542]">×{lastRun.maxCombo}</div>
                <div>Best combo</div>
              </div>
            </div>

            {newlyUnlockedRun.length > 0 && (
              <div className="washi-subtle rounded-2xl p-3 flex flex-col gap-2 text-left">
                <p className="text-[11px] font-semibold text-[#a55c88]">New keepsakes unlocked</p>
                {newlyUnlockedRun.map((r) => (
                  <div key={r.id} className="flex items-center gap-2.5">
                    <RewardStamp accent={r.accent} unlocked className="w-9 h-9 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2d2542]">{r.title}</p>
                      <p className="text-[11px] text-[#6d5f85] truncate">{r.grants.join(' · ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 justify-center">
              <button type="button" onClick={onStartGame} className="washi-btn washi-btn-primary">
                <RotateCcw className="w-4 h-4" />
                <span>Play again</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onExitGame();
                  onOpenAvatar();
                }}
                className="washi-btn"
              >
                <Sparkles className="w-4 h-4 text-[#d96b96]" />
                <span>Avatar</span>
              </button>
              <button type="button" onClick={onExitGame} className="washi-btn">
                <span>Explore</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
