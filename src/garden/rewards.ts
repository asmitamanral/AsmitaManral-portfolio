export type AvatarFormId = 'swanling' | 'bunny' | 'fox' | 'moth' | 'koi' | 'crane';
export type AvatarPaletteId = 'peach' | 'periwinkle' | 'mint' | 'lavender' | 'apricot' | 'opal' | 'celestial';
export type AvatarWingsId = 'petal' | 'swan' | 'butterfly' | 'dragonfly' | 'ribbon';
export type AvatarCrownId = 'none' | 'lotus' | 'sakura' | 'crescent' | 'halo';
export type AvatarTrailId = 'gold' | 'petals' | 'fireflies' | 'rainbow';

export interface AvatarConfig {
  form: AvatarFormId;
  palette: AvatarPaletteId;
  wings: AvatarWingsId;
  crown: AvatarCrownId;
  trail: AvatarTrailId;
}

export interface AvatarOption<T extends string> {
  id: T;
  name: string;
  tagline: string;
  unlockRewardId?: string;
}

export interface PaletteOption extends AvatarOption<AvatarPaletteId> {
  body: string;
  accent: string;
  glow: string;
  ink: string;
}

export const DEFAULT_AVATAR: AvatarConfig = {
  form: 'swanling',
  palette: 'peach',
  wings: 'petal',
  crown: 'lotus',
  trail: 'gold',
};

export const AVATAR_FORMS: AvatarOption<AvatarFormId>[] = [
  { id: 'swanling', name: 'Swanling', tagline: 'Graceful garden spirit' },
  { id: 'bunny', name: 'Blossom Bunny', tagline: 'Hopping meadow friend' },
  { id: 'fox', name: 'Cloud Fox', tagline: 'Lantern-tailed dreamer', unlockRewardId: 'wanderer-all' },
  { id: 'moth', name: 'Moon Moth', tagline: 'Soft twilight flutters', unlockRewardId: 'crystal-5' },
  { id: 'koi', name: 'Koi Sprite', tagline: 'Painted pond guardian', unlockRewardId: 'score-400' },
  { id: 'crane', name: 'Starlight Crane', tagline: 'Folded origami guide', unlockRewardId: 'spotless-run' },
];

export const AVATAR_PALETTES: PaletteOption[] = [
  {
    id: 'peach',
    name: 'Peach Blossom',
    tagline: 'Warm rose & cream',
    body: '#fff0ea',
    accent: '#f29eb6',
    glow: '#ffdfc9',
    ink: '#7a455a',
  },
  {
    id: 'periwinkle',
    name: 'Periwinkle Mist',
    tagline: 'Soft sky & snow',
    body: '#eef2ff',
    accent: '#9fb0ec',
    glow: '#d9ecff',
    ink: '#445282',
  },
  {
    id: 'mint',
    name: 'Matcha Mint',
    tagline: 'Calm sage & dew',
    body: '#edfaf5',
    accent: '#8ad4c0',
    glow: '#d4fff0',
    ink: '#316a5e',
  },
  {
    id: 'lavender',
    name: 'Lavender Dream',
    tagline: 'Lilac dusk velvet',
    body: '#f6effd',
    accent: '#c4a1ec',
    glow: '#eed9ff',
    ink: '#5b3f82',
    unlockRewardId: 'visit-3',
  },
  {
    id: 'apricot',
    name: 'Sunset Apricot',
    tagline: 'Honeyed peach glow',
    body: '#fff4e6',
    accent: '#f4ae7f',
    glow: '#ffe2c2',
    ink: '#7e4d30',
    unlockRewardId: 'first-run',
  },
  {
    id: 'opal',
    name: 'Aurora Opal',
    tagline: 'Aqua & blush shimmer',
    body: '#effcfc',
    accent: '#8ce3e8',
    glow: '#ffdaf0',
    ink: '#356674',
    unlockRewardId: 'crystal-10',
  },
  {
    id: 'celestial',
    name: 'Celestial Gold',
    tagline: 'Starlit ivory & gold',
    body: '#fffbee',
    accent: '#f0c76f',
    glow: '#fff0b8',
    ink: '#735622',
    unlockRewardId: 'score-800',
  },
];

export const AVATAR_WINGS: AvatarOption<AvatarWingsId>[] = [
  { id: 'petal', name: 'Petal Wings', tagline: 'Soft blossom leaves' },
  { id: 'swan', name: 'Swan Feathers', tagline: 'Curved pearl plumes' },
  { id: 'butterfly', name: 'Glass Butterfly', tagline: 'Stained pastel panes', unlockRewardId: 'orbs-20' },
  { id: 'dragonfly', name: 'Dew Shimmer', tagline: 'Gossamer pond wings', unlockRewardId: 'combo-3' },
  { id: 'ribbon', name: 'Starlight Ribbon', tagline: 'Floating silk streams', unlockRewardId: 'runs-3' },
];

export const AVATAR_CROWNS: AvatarOption<AvatarCrownId>[] = [
  { id: 'none', name: 'Bare Breeze', tagline: 'Pure & simple silhouette' },
  { id: 'lotus', name: 'Lotus Bud', tagline: 'Fresh pink crown bloom' },
  { id: 'sakura', name: 'Sakura Wreath', tagline: 'Twined cherry petals', unlockRewardId: 'visit-3' },
  { id: 'crescent', name: 'Crescent Diadem', tagline: 'Hand-forged moon arc', unlockRewardId: 'wanderer-all' },
  { id: 'halo', name: 'Lantern Halo', tagline: 'Golden glowing ring', unlockRewardId: 'crystal-20' },
];

export const AVATAR_TRAILS: AvatarOption<AvatarTrailId>[] = [
  { id: 'gold', name: 'Warm Lantern', tagline: 'Golden honey motes' },
  { id: 'petals', name: 'Rose Petals', tagline: 'Drifting sakura confetti' },
  { id: 'fireflies', name: 'Mint Fireflies', tagline: 'Soft lagoon sparkles', unlockRewardId: 'combo-3' },
  { id: 'rainbow', name: 'Prism Stardust', tagline: 'Opalescent pastel aura', unlockRewardId: 'score-800' },
];

export interface PlayerStats {
  bestScore: number;
  totalScore: number;
  totalOrbs: number;
  totalCrystals: number;
  runsCompleted: number;
  maxCombo: number;
  spotlessWins: number;
  visitedRealms: number[];
  distanceWalked: number;
  unlockedIds: string[];
  avatar: AvatarConfig;
}

export interface RewardDef {
  id: string;
  title: string;
  description: string;
  unlockHint: string;
  accent: string;
  grants: string[];
  check: (stats: PlayerStats) => { unlocked: boolean; progress: number; goal: number; unit?: string };
}

export const REWARDS: RewardDef[] = [
  {
    id: 'visit-3',
    title: 'Garden Stroller',
    description: 'Wandered past three blossoming chapters of the trail.',
    unlockHint: 'Visit 3 realms',
    accent: '#c4a1ec',
    grants: ['Lavender Dream palette', 'Sakura Wreath crown'],
    check: (s) => ({
      unlocked: s.visitedRealms.length >= 3,
      progress: Math.min(3, s.visitedRealms.length),
      goal: 3,
      unit: 'realms',
    }),
  },
  {
    id: 'wanderer-all',
    title: 'Five-Realm Pilgrim',
    description: 'Walked all the way from Lily Trail to the Lotus Sanctum.',
    unlockHint: 'Visit all 5 realms',
    accent: '#d96b96',
    grants: ['Cloud Fox companion', 'Crescent Diadem crown'],
    check: (s) => ({
      unlocked: s.visitedRealms.length >= 5,
      progress: Math.min(5, s.visitedRealms.length),
      goal: 5,
      unit: 'realms',
    }),
  },
  {
    id: 'first-run',
    title: 'Lantern Keeper',
    description: 'Completed a lantern-dash flight across the garden.',
    unlockHint: 'Finish 1 trail game',
    accent: '#f4ae7f',
    grants: ['Sunset Apricot palette'],
    check: (s) => ({
      unlocked: s.runsCompleted >= 1,
      progress: Math.min(1, s.runsCompleted),
      goal: 1,
      unit: 'run',
    }),
  },
  {
    id: 'orbs-20',
    title: 'Starlight Gatherer',
    description: 'Collected twenty glowing lantern orbs along the path.',
    unlockHint: 'Gather 20 orbs total',
    accent: '#9fb0ec',
    grants: ['Glass Butterfly wings'],
    check: (s) => ({
      unlocked: s.totalOrbs >= 20,
      progress: Math.min(20, s.totalOrbs),
      goal: 20,
      unit: 'orbs',
    }),
  },
  {
    id: 'crystal-5',
    title: 'Dewdrop Collector',
    description: 'Claimed five shimmering moonstone crystals.',
    unlockHint: 'Collect 5 crystals total',
    accent: '#68b9b5',
    grants: ['Moon Moth companion'],
    check: (s) => ({
      unlocked: s.totalCrystals >= 5,
      progress: Math.min(5, s.totalCrystals),
      goal: 5,
      unit: 'crystals',
    }),
  },
  {
    id: 'combo-3',
    title: 'Rhythm of Petals',
    description: 'Kept a flowing streak to reach a ×3 combo multiplier.',
    unlockHint: 'Reach a ×3 combo',
    accent: '#71c6b0',
    grants: ['Dew Shimmer wings', 'Mint Fireflies trail'],
    check: (s) => ({
      unlocked: s.maxCombo >= 3,
      progress: Math.min(3, s.maxCombo),
      goal: 3,
      unit: 'combo',
    }),
  },
  {
    id: 'crystal-10',
    title: 'Wisteria Prism',
    description: 'Gathered ten singing crystals from across the lagoon.',
    unlockHint: 'Collect 10 crystals total',
    accent: '#68c3ce',
    grants: ['Aurora Opal palette'],
    check: (s) => ({
      unlocked: s.totalCrystals >= 10,
      progress: Math.min(10, s.totalCrystals),
      goal: 10,
      unit: 'crystals',
    }),
  },
  {
    id: 'score-400',
    title: 'Koi Whisperer',
    description: 'Earned 400 points or more in a single lantern-dash run.',
    unlockHint: 'Score 400 in one run',
    accent: '#e08e73',
    grants: ['Koi Sprite companion'],
    check: (s) => ({
      unlocked: s.bestScore >= 400,
      progress: Math.min(400, s.bestScore),
      goal: 400,
      unit: 'pts',
    }),
  },
  {
    id: 'runs-3',
    title: 'Storybook Traveller',
    description: 'Returned to glide through the garden three full times.',
    unlockHint: 'Finish 3 trail games',
    accent: '#b487dc',
    grants: ['Starlight Ribbon wings'],
    check: (s) => ({
      unlocked: s.runsCompleted >= 3,
      progress: Math.min(3, s.runsCompleted),
      goal: 3,
      unit: 'runs',
    }),
  },
  {
    id: 'spotless-run',
    title: 'Untouched Grace',
    description: 'Finished the entire lantern dash with all 3 hearts glowing.',
    unlockHint: 'Win with all 3 hearts',
    accent: '#d9789d',
    grants: ['Starlight Crane companion'],
    check: (s) => ({
      unlocked: s.spotlessWins >= 1,
      progress: Math.min(1, s.spotlessWins),
      goal: 1,
      unit: 'win',
    }),
  },
  {
    id: 'crystal-20',
    title: 'Moonstone Archivist',
    description: 'Collected twenty radiant crystals across your visits.',
    unlockHint: 'Collect 20 crystals total',
    accent: '#c98a32',
    grants: ['Lantern Halo crown'],
    check: (s) => ({
      unlocked: s.totalCrystals >= 20,
      progress: Math.min(20, s.totalCrystals),
      goal: 20,
      unit: 'crystals',
    }),
  },
  {
    id: 'score-800',
    title: 'Celestial Swan',
    description: 'Achieved 800 points in a dazzling single flight.',
    unlockHint: 'Score 800 in one run',
    accent: '#e0ad4f',
    grants: ['Celestial Gold palette', 'Prism Stardust trail'],
    check: (s) => ({
      unlocked: s.bestScore >= 800,
      progress: Math.min(800, s.bestScore),
      goal: 800,
      unit: 'pts',
    }),
  },
];

export const STORAGE_KEY = 'pastel_swan_garden_progress_v1';
const LEGACY_BEST_KEY = 'midnight_swan_garden_best_v1';

export function getPaletteById(id: AvatarPaletteId): PaletteOption {
  return AVATAR_PALETTES.find((p) => p.id === id) ?? AVATAR_PALETTES[0];
}

export function isRewardUnlocked(stats: PlayerStats, rewardId?: string): boolean {
  if (!rewardId) return true;
  if (stats.unlockedIds.includes(rewardId)) return true;
  const def = REWARDS.find((r) => r.id === rewardId);
  return def ? def.check(stats).unlocked : false;
}

export function rankForScore(score: number): string {
  if (score >= 900) return 'Celestial Swan';
  if (score >= 650) return 'Swan Guardian';
  if (score >= 420) return 'Blossom Keeper';
  if (score >= 240) return 'Lantern Bearer';
  if (score >= 100) return 'Starlight Wanderer';
  return 'Trail Seeker';
}

export function createInitialStats(): PlayerStats {
  let legacyBest = 0;
  try {
    legacyBest = Number(localStorage.getItem(LEGACY_BEST_KEY) || 0) || 0;
  } catch {
    legacyBest = 0;
  }
  return {
    bestScore: legacyBest,
    totalScore: legacyBest,
    totalOrbs: 0,
    totalCrystals: 0,
    runsCompleted: 0,
    maxCombo: 0,
    spotlessWins: 0,
    visitedRealms: [0],
    distanceWalked: 0,
    unlockedIds: [],
    avatar: { ...DEFAULT_AVATAR },
  };
}

export function loadProgress(): PlayerStats {
  const base = createInitialStats();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    const visited = Array.isArray(parsed.visitedRealms)
      ? [...new Set([0, ...parsed.visitedRealms.filter((n) => typeof n === 'number' && n >= 0 && n <= 4)])]
      : [0];
    const unlockedIds = Array.isArray(parsed.unlockedIds)
      ? parsed.unlockedIds.filter((s): s is string => typeof s === 'string')
      : [];
    const av = parsed.avatar;
    const avatar: AvatarConfig = {
      form: AVATAR_FORMS.some((f) => f.id === av?.form) ? (av!.form as AvatarFormId) : DEFAULT_AVATAR.form,
      palette: AVATAR_PALETTES.some((p) => p.id === av?.palette)
        ? (av!.palette as AvatarPaletteId)
        : DEFAULT_AVATAR.palette,
      wings: AVATAR_WINGS.some((w) => w.id === av?.wings) ? (av!.wings as AvatarWingsId) : DEFAULT_AVATAR.wings,
      crown: AVATAR_CROWNS.some((c) => c.id === av?.crown) ? (av!.crown as AvatarCrownId) : DEFAULT_AVATAR.crown,
      trail: AVATAR_TRAILS.some((t) => t.id === av?.trail) ? (av!.trail as AvatarTrailId) : DEFAULT_AVATAR.trail,
    };
    return {
      bestScore: Math.max(base.bestScore, Number(parsed.bestScore) || 0),
      totalScore: Math.max(0, Number(parsed.totalScore) || 0),
      totalOrbs: Math.max(0, Number(parsed.totalOrbs) || 0),
      totalCrystals: Math.max(0, Number(parsed.totalCrystals) || 0),
      runsCompleted: Math.max(0, Number(parsed.runsCompleted) || 0),
      maxCombo: Math.max(0, Number(parsed.maxCombo) || 0),
      spotlessWins: Math.max(0, Number(parsed.spotlessWins) || 0),
      visitedRealms: visited,
      distanceWalked: Math.max(0, Number(parsed.distanceWalked) || 0),
      unlockedIds,
      avatar,
    };
  } catch {
    return base;
  }
}

export function saveProgress(stats: PlayerStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    localStorage.setItem(LEGACY_BEST_KEY, String(stats.bestScore));
  } catch {
    // ignore storage quota / privacy errors
  }
}

export function evaluateNewUnlocks(stats: PlayerStats): { updated: PlayerStats; newlyUnlocked: RewardDef[] } {
  const known = new Set(stats.unlockedIds);
  const newlyUnlocked: RewardDef[] = [];
  for (const reward of REWARDS) {
    if (!known.has(reward.id) && reward.check(stats).unlocked) {
      known.add(reward.id);
      newlyUnlocked.push(reward);
    }
  }
  if (newlyUnlocked.length === 0) {
    return { updated: stats, newlyUnlocked };
  }
  return {
    updated: { ...stats, unlockedIds: Array.from(known) },
    newlyUnlocked,
  };
}
