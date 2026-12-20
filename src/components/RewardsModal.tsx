import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { REWARDS, type PlayerStats } from '../garden/rewards';
import { RewardStamp } from './Illustrations';

interface RewardsModalProps {
  open: boolean;
  stats: PlayerStats;
  onClose: () => void;
  onOpenAvatar: () => void;
}

export function RewardsModal({ open, stats, onClose, onOpenAvatar }: RewardsModalProps) {
  const [filter, setFilter] = useState<'all' | 'earned' | 'locked'>('all');
  if (!open) return null;

  const enriched = REWARDS.map((r) => ({ def: r, status: r.check(stats) }));
  const unlockedCount = enriched.filter((e) => e.status.unlocked || stats.unlockedIds.includes(e.def.id)).length;
  const filtered = enriched.filter((e) => {
    const isUnlocked = e.status.unlocked || stats.unlockedIds.includes(e.def.id);
    if (filter === 'earned') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#2e2342]/35"
      role="dialog"
      aria-modal="true"
      aria-label="Keepsake Rewards"
      onClick={onClose}
    >
      <div
        className="washi-card anim-float-in w-full max-w-3xl max-h-[88vh] rounded-3xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[rgba(94,74,128,0.14)]">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#2d2542]">Keepsake Stamps</h2>
            <p className="text-xs text-[#685b7f] tabular-nums">
              {unlockedCount} of {REWARDS.length} earned · Best {stats.bestScore} · {stats.totalCrystals} crystals ·{' '}
              {stats.visitedRealms.length}/5 realms
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenAvatar} className="washi-btn !min-h-[38px]">
              <Sparkles className="w-4 h-4 text-[#d275a0]" />
              <span>Avatar Studio</span>
            </button>
            <button type="button" onClick={onClose} className="washi-btn !px-3" aria-label="Close rewards">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 px-6 py-3 border-b border-[rgba(94,74,128,0.1)]">
          {(['all', 'earned', 'locked'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`washi-btn !min-h-[34px] !text-xs !px-3.5 capitalize ${
                filter === k ? 'washi-btn-active' : ''
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-5 overflow-y-auto storybook-scroll">
          {filtered.map(({ def, status }) => {
            const isUnlocked = status.unlocked || stats.unlockedIds.includes(def.id);
            const pct = Math.round((status.progress / Math.max(1, status.goal)) * 100);
            return (
              <div
                key={def.id}
                className={`rounded-2xl p-4 border flex gap-3.5 items-start ${
                  isUnlocked
                    ? 'bg-white/90 border-[rgba(155,119,212,0.32)] shadow-sm'
                    : 'bg-[#f6f1f8]/75 border-dashed border-[rgba(94,74,128,0.2)]'
                }`}
              >
                <RewardStamp accent={def.accent} unlocked={isUnlocked} className="w-12 h-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-sm text-[#2d2542] truncate">{def.title}</h3>
                    <span className="text-[11px] font-medium text-[#7c6a92] tabular-nums shrink-0">
                      {isUnlocked ? 'Earned' : `${status.progress}/${status.goal}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#615478] mt-0.5 leading-relaxed">{def.description}</p>
                  <p className="text-[11px] text-[#8a669c] mt-1.5 font-medium">
                    Unlocks: {def.grants.join(' · ')}
                  </p>
                  {!isUnlocked && (
                    <div className="mt-2 h-1.5 rounded-full bg-[#e6ddef] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, background: def.accent }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
