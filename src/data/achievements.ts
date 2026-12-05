import type {
  AchievementDefinition,
  AvatarFrameId,
  ItemType,
  Language,
  PvpDivision,
} from '../types/game.ts';

export interface AvatarFrameStyle {
  id: AvatarFrameId;
  ringClass: string;
  nameColorClass: string;
  label: Record<Language, string>;
}

export const AVATAR_FRAMES: Record<AvatarFrameId, AvatarFrameStyle> = {
  default: {
    id: 'default',
    ringClass: 'ring-1 ring-white/15',
    nameColorClass: 'text-white',
    label: {
      vi: 'Cơ bản',
      en: 'Classic',
      ja: 'クラシック',
      es: 'Clásico',
    },
  },
  gold_crown: {
    id: 'gold_crown',
    ringClass: 'ring-2 ring-[#E5B84B] shadow-[0_0_12px_rgba(229,184,75,0.45)]',
    nameColorClass: 'text-[#F2C964]',
    label: {
      vi: 'Vương Miện Vàng',
      en: 'Golden Crown',
      ja: 'ゴールドクラウン',
      es: 'Corona Dorada',
    },
  },
  emerald_sage: {
    id: 'emerald_sage',
    ringClass: 'ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]',
    nameColorClass: 'text-emerald-300',
    label: {
      vi: 'Hiền Triết Ngọc',
      en: 'Emerald Sage',
      ja: 'エメラルド賢者',
      es: 'Sabio Esmeralda',
    },
  },
  royal_violet: {
    id: 'royal_violet',
    ringClass: 'ring-2 ring-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.45)]',
    nameColorClass: 'text-violet-300',
    label: {
      vi: 'Hoàng Gia Tím',
      en: 'Royal Amethyst',
      ja: 'ロイヤルバイオレット',
      es: 'Amatista Real',
    },
  },
  crimson_flame: {
    id: 'crimson_flame',
    ringClass: 'ring-2 ring-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.45)]',
    nameColorClass: 'text-rose-300',
    label: {
      vi: 'Hỏa Diệm Đấu Trường',
      en: 'Arena Blaze',
      ja: 'ブレイズフレーム',
      es: 'Llama Arena',
    },
  },
  cyber_cyan: {
    id: 'cyber_cyan',
    ringClass: 'ring-2 ring-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.45)]',
    nameColorClass: 'text-cyan-300',
    label: {
      vi: 'Kỷ Nguyên AI',
      en: 'Neural Cyan',
      ja: 'サイバーシアン',
      es: 'Cian Neural',
    },
  },
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_win',
    goldReward: 500,
    frameReward: 'gold_crown',
    badgeCode: 'CROWN',
    title: {
      vi: 'Tân Triệu Phú',
      en: 'New Millionaire',
      ja: '新ミリオネア',
      es: 'Nuevo Millonario',
    },
    description: {
      vi: 'Vượt qua trọn vẹn cả 15 câu hỏi trong chế độ chơi đơn.',
      en: 'Clear all 15 questions in a single solo run.',
      ja: 'ソロモードで全15問を完全制覇する。',
      es: 'Supera las 15 preguntas en una sola partida individual.',
    },
  },
  {
    id: 'no_lifeline_hero',
    goldReward: 350,
    frameReward: 'royal_violet',
    badgeCode: 'PURE',
    title: {
      vi: 'Độc Cô Cầu Bại',
      en: 'Pure Intellect',
      ja: '孤高の知性',
      es: 'Intelecto Puro',
    },
    description: {
      vi: 'Đạt mốc câu 10 trở lên mà không dùng bất kỳ quyền trợ giúp nào.',
      en: 'Reach question 10+ without using any lifelines.',
      ja: 'ライフライン未使用で第10問以上に到達する。',
      es: 'Alcanza la pregunta 10+ sin usar ningún comodín.',
    },
  },
  {
    id: 'speed_demon',
    goldReward: 250,
    frameReward: 'crimson_flame',
    badgeCode: 'BLITZ',
    title: {
      vi: 'Tốc Độ Ánh Sáng',
      en: 'Lightning Reflex',
      ja: '電光石火',
      es: 'Reflejo Relámpago',
    },
    description: {
      vi: 'Đạt từ 5 lần thưởng trả lời siêu tốc trở lên trong một ván.',
      en: 'Earn 5 or more speed bonuses in a single run.',
      ja: '1回の挑戦でスピードボーナスを5回以上獲得する。',
      es: 'Consigue 5 o más bonos de velocidad en una partida.',
    },
  },
  {
    id: 'streak_master',
    goldReward: 300,
    badgeCode: 'STREAK',
    title: {
      vi: 'Chuỗi Bất Bại',
      en: 'Unstoppable 10',
      ja: '10連続正解',
      es: 'Racha Imparable',
    },
    description: {
      vi: 'Trả lời đúng 10 câu hỏi liên tiếp trong một lượt chơi.',
      en: 'Answer 10 questions correctly in a row.',
      ja: '10問連続で正解する。',
      es: 'Responde 10 preguntas seguidas correctamente.',
    },
  },
  {
    id: 'daily_warrior',
    goldReward: 250,
    frameReward: 'emerald_sage',
    badgeCode: 'DAILY',
    title: {
      vi: 'Chiến Binh Hằng Ngày',
      en: 'Daily Challenger',
      ja: 'デイリー覇者',
      es: 'Retador Diario',
    },
    description: {
      vi: 'Hoàn thành ít nhất 1 lượt Thử thách hằng ngày.',
      en: 'Complete at least one Daily 15-Question Challenge.',
      ja: 'デイリーチャレンジを1回以上完了する。',
      es: 'Completa al menos un Reto Diario de 15 preguntas.',
    },
  },
  {
    id: 'pvp_gladiator',
    goldReward: 350,
    badgeCode: 'PVP',
    title: {
      vi: 'Chiến Thần Đấu Trường',
      en: 'Arena Gladiator',
      ja: '対戦チャンピオン',
      es: 'Gladiador PvP',
    },
    description: {
      vi: 'Giành hạng nhất trong một trận Thách đấu trực tuyến hoặc 1v1 xếp hạng.',
      en: 'Win first place in an online multiplayer or ranked 1v1 match.',
      ja: 'オンライン対戦またはランク1v1で1位を獲得する。',
      es: 'Gana el primer puesto en una partida multijugador o 1v1 clasificatoria.',
    },
  },
  {
    id: 'ai_creator',
    goldReward: 200,
    frameReward: 'cyber_cyan',
    badgeCode: 'AI',
    title: {
      vi: 'Nhà Kiến Tạo Bộ Đề',
      en: 'Deck Architect',
      ja: 'AI問題クリエイター',
      es: 'Arquitecto de Mazos',
    },
    description: {
      vi: 'Tạo thành công bộ 15 câu hỏi theo chủ đề riêng bằng AI.',
      en: 'Generate a custom 15-question AI topic pack.',
      ja: 'AIでオリジナルテーマの15問パックを作成する。',
      es: 'Genera un paquete personalizado de 15 preguntas con IA.',
    },
  },
  {
    id: 'scholar_vault',
    goldReward: 200,
    badgeCode: 'VAULT',
    title: {
      vi: 'Thư Viện Di Động',
      en: 'Offline Archivist',
      ja: 'オフライン賢者',
      es: 'Archivista Offline',
    },
    description: {
      vi: 'Lưu trữ từ 3 gói câu hỏi ngoại tuyến trở lên trên thiết bị.',
      en: 'Store 3 or more offline question packs on your device.',
      ja: '3つ以上の問題パックをオフライン保存する。',
      es: 'Guarda 3 o más paquetes sin conexión en tu dispositivo.',
    },
  },
  {
    id: 'royale_survivor',
    goldReward: 500,
    badgeCode: 'ROYALE',
    title: {
      vi: 'Triệu Phú Sống Sót',
      en: 'Last Millionaire',
      ja: '最後の生存者',
      es: 'Último Superviviente',
    },
    description: {
      vi: 'Giành chiến thắng tuyệt đối trong một trận Đấu Trường Sinh Tồn.',
      en: 'Win first place in a Battle Royale Knockout match.',
      ja: 'バトルロイヤル（ノックアウト戦）で最後まで生き残る。',
      es: 'Gana el primer puesto en una partida Battle Royale.',
    },
  },
  {
    id: 'blitz_master',
    goldReward: 350,
    badgeCode: 'BLITZ60',
    title: {
      vi: 'Bậc Thầy Tốc Chiến',
      en: '60s Blitz Master',
      ja: '60秒電撃王',
      es: 'Maestro Relámpago',
    },
    description: {
      vi: 'Ghi từ 1.500 điểm trở lên trong chế độ Tốc Chiến 60 giây.',
      en: 'Score 1,500+ points in a single 60-Second Blitz run.',
      ja: '60秒スピード連戦モードで1,500点以上を記録する。',
      es: 'Alcanza 1.500+ puntos en una partida Relámpago de 60s.',
    },
  },
];

export interface StudioEmoteDef {
  id: 'clap' | 'fire' | 'shock' | 'brain' | 'sweat' | 'crown';
  emoji: string;
  label: Record<Language, string>;
}

export const STUDIO_EMOTES: StudioEmoteDef[] = [
  { id: 'clap', emoji: '👏', label: { vi: 'Vỗ tay', en: 'Applause', ja: '拍手', es: 'Aplauso' } },
  { id: 'fire', emoji: '🔥', label: { vi: 'Quá đỉnh!', en: 'On Fire!', ja: '熱い！', es: '¡Brutal!' } },
  { id: 'shock', emoji: '😱', label: { vi: 'Hồi hộp', en: 'Tense!', ja: 'ドキドキ', es: '¡Tensión!' } },
  { id: 'brain', emoji: '🧠', label: { vi: 'Dễ ợt', en: 'Big Brain', ja: '余裕！', es: 'Genio' } },
  { id: 'sweat', emoji: '😅', label: { vi: 'Xém nữa', en: 'Close Call', ja: '危ない！', es: '¡Por poco!' } },
  { id: 'crown', emoji: '👑', label: { vi: 'Triệu phú!', en: 'Champion!', ja: '王者！', es: '¡Campeón!' } },
];

export interface DailyCheckInReward {
  day: number;
  gold: number;
  item?: ItemType;
}

export const DAILY_CHECKIN_REWARDS: DailyCheckInReward[] = [
  { day: 1, gold: 100 },
  { day: 2, gold: 150 },
  { day: 3, gold: 200, item: 'timeFreeze' },
  { day: 4, gold: 250 },
  { day: 5, gold: 300, item: 'expertHint' },
  { day: 6, gold: 350 },
  { day: 7, gold: 500, item: 'safetyShield' },
];

export function computePvpDivision(rating: number): PvpDivision {
  if (rating >= 1700) return 'legend';
  if (rating >= 1450) return 'platinum';
  if (rating >= 1250) return 'gold';
  if (rating >= 1100) return 'silver';
  return 'bronze';
}

export function getTodayUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentWeekKey(): string {
  const d = new Date();
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function daysBetweenUtc(prevDateKey: string, currentDateKey: string): number {
  if (!prevDateKey || !currentDateKey) return 0;
  const prev = new Date(`${prevDateKey}T00:00:00Z`).getTime();
  const curr = new Date(`${currentDateKey}T00:00:00Z`).getTime();
  if (Number.isNaN(prev) || Number.isNaN(curr)) return 0;
  return Math.round((curr - prev) / 86_400_000);
}

export function isYesterdayUtc(prevDateKey: string, todayDateKey: string): boolean {
  return daysBetweenUtc(prevDateKey, todayDateKey) === 1;
}

export function getUnlockedFrames(achievements: string[]): AvatarFrameId[] {
  const frames: AvatarFrameId[] = ['default'];
  for (const ach of ACHIEVEMENTS) {
    if (ach.frameReward && achievements.includes(ach.id)) {
      frames.push(ach.frameReward);
    }
  }
  return Array.from(new Set(frames));
}
