import React, { useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import {
  AVATAR_CROWNS,
  AVATAR_FORMS,
  AVATAR_PALETTES,
  AVATAR_TRAILS,
  AVATAR_WINGS,
  REWARDS,
  isRewardUnlocked,
  type AvatarConfig,
  type PlayerStats,
} from '../garden/rewards';
import { AvatarIllustration } from './Illustrations';

type TabKey = 'form' | 'palette' | 'wings' | 'crown' | 'trail';

interface AvatarStudioModalProps {
  open: boolean;
  stats: PlayerStats;
  onClose: () => void;
  onChange: (next: AvatarConfig) => void;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'form', label: 'Companion' },
  { key: 'palette', label: 'Colors' },
  { key: 'wings', label: 'Wings' },
  { key: 'crown', label: 'Crown' },
  { key: 'trail', label: 'Sparkles' },
];

export function AvatarStudioModal({ open, stats, onClose, onChange }: AvatarStudioModalProps) {
  const [tab, setTab] = useState<TabKey>('form');
  if (!open) return null;

  const avatar = stats.avatar;
  const rewardHint = (id?: string) => REWARDS.find((r) => r.id === id)?.unlockHint ?? 'Unlock reward';

  const renderOptions = () => {
    if (tab === 'form') {
      return AVATAR_FORMS.map((item) => {
        const unlocked = isRewardUnlocked(stats, item.unlockRewardId);
        const selected = avatar.form === item.id;
        return (
          <button
            key={item.id}
            type="button"
            disabled={!unlocked}
            onClick={() => onChange({ ...avatar, form: item.id })}
            className={`text-left rounded-2xl p-3.5 border transition cursor-pointer disabled:cursor-not-allowed ${
              selected
                ? 'bg-[#fae8f1] border-[#d275a0] shadow-sm'
                : unlocked
                  ? 'bg-white/80 border-[rgba(94,74,128,0.16)] hover:bg-white'
                  : 'bg-[#f4eff7]/75 border-dashed border-[rgba(94,74,128,0.22)] opacity-75'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#2d2542]">{item.name}</span>
              {selected ? (
                <Check className="w-4 h-4 text-[#c25486]" />
              ) : !unlocked ? (
                <Lock className="w-3.5 h-3.5 text-[#877a9b]" />
              ) : null}
            </div>
            <p className="text-xs text-[#695c80] mt-1">{unlocked ? item.tagline : rewardHint(item.unlockRewardId)}</p>
          </button>
        );
      });
    }

    if (tab === 'palette') {
      return AVATAR_PALETTES.map((item) => {
        const unlocked = isRewardUnlocked(stats, item.unlockRewardId);
        const selected = avatar.palette === item.id;
        return (
          <button
            key={item.id}
            type="button"
            disabled={!unlocked}
            onClick={() => onChange({ ...avatar, palette: item.id })}
            className={`text-left rounded-2xl p-3.5 border transition cursor-pointer disabled:cursor-not-allowed ${
              selected
                ? 'bg-[#fae8f1] border-[#d275a0] shadow-sm'
                : unlocked
                  ? 'bg-white/80 border-[rgba(94,74,128,0.16)] hover:bg-white'
                  : 'bg-[#f4eff7]/75 border-dashed border-[rgba(94,74,128,0.22)] opacity-75'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-5 h-5 rounded-full border border-[rgba(70,50,90,0.24)] shrink-0"
                  style={{ background: `linear-gradient(135deg, ${item.body}, ${item.accent})` }}
                />
                <span className="font-semibold text-sm text-[#2d2542]">{item.name}</span>
              </div>
              {selected ? (
                <Check className="w-4 h-4 text-[#c25486]" />
              ) : !unlocked ? (
                <Lock className="w-3.5 h-3.5 text-[#877a9b]" />
              ) : null}
            </div>
            <p className="text-xs text-[#695c80] mt-1">{unlocked ? item.tagline : rewardHint(item.unlockRewardId)}</p>
          </button>
        );
      });
    }

    const list = tab === 'wings' ? AVATAR_WINGS : tab === 'crown' ? AVATAR_CROWNS : AVATAR_TRAILS;
    return list.map((item) => {
      const unlocked = isRewardUnlocked(stats, item.unlockRewardId);
      const selected = avatar[tab] === item.id;
      return (
        <button
          key={item.id}
          type="button"
          disabled={!unlocked}
          onClick={() => onChange({ ...avatar, [tab]: item.id })}
          className={`text-left rounded-2xl p-3.5 border transition cursor-pointer disabled:cursor-not-allowed ${
            selected
              ? 'bg-[#fae8f1] border-[#d275a0] shadow-sm'
              : unlocked
                ? 'bg-white/80 border-[rgba(94,74,128,0.16)] hover:bg-white'
                : 'bg-[#f4eff7]/75 border-dashed border-[rgba(94,74,128,0.22)] opacity-75'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-sm text-[#2d2542]">{item.name}</span>
            {selected ? (
              <Check className="w-4 h-4 text-[#c25486]" />
            ) : !unlocked ? (
              <Lock className="w-3.5 h-3.5 text-[#877a9b]" />
            ) : null}
          </div>
          <p className="text-xs text-[#695c80] mt-1">{unlocked ? item.tagline : rewardHint(item.unlockRewardId)}</p>
        </button>
      );
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#2e2342]/35"
      role="dialog"
      aria-modal="true"
      aria-label="Avatar Studio"
      onClick={onClose}
    >
      <div
        className="washi-card anim-float-in w-full max-w-3xl max-h-[88vh] rounded-3xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(94,74,128,0.14)]">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#2d2542]">Avatar Studio</h2>
            <p className="text-xs text-[#685b7f]">Customize the companion that glides beside you in the garden.</p>
          </div>
          <button type="button" onClick={onClose} className="washi-btn !px-3" aria-label="Close avatar studio">
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Done</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-0 overflow-hidden flex-1">
          {/* Illustrated Live Preview */}
          <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#fdf1f6] via-[#f4eefa] to-[#fff5eb] border-b md:border-b-0 md:border-r border-[rgba(94,74,128,0.14)]">
            <AvatarIllustration config={avatar} className="w-44 h-44" />
            <p className="font-display text-lg text-[#2d2542] mt-2 text-center">
              {AVATAR_FORMS.find((f) => f.id === avatar.form)?.name}
            </p>
            <p className="text-xs text-[#695c80] text-center mt-0.5 tabular-nums">
              {AVATAR_PALETTES.find((p) => p.id === avatar.palette)?.name} ·{' '}
              {AVATAR_WINGS.find((w) => w.id === avatar.wings)?.name}
            </p>
          </div>

          {/* Options Panel */}
          <div className="flex flex-col overflow-hidden">
            <div className="flex gap-1.5 px-5 pt-4 pb-2 overflow-x-auto border-b border-[rgba(94,74,128,0.1)]">
              {TABS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`washi-btn !min-h-[36px] !text-xs !px-3.5 ${
                    tab === item.key ? 'washi-btn-active' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5 overflow-y-auto storybook-scroll">
              {renderOptions()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
