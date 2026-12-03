import type {
  DailyQuestDefinition,
  KnowledgeBossDef,
  Language,
  PlayerTitleId,
  SeasonPassTier,
  StudioThemeId,
  UserProfileData,
} from '../types/game.ts';

export interface StudioThemeConfig {
  id: StudioThemeId;
  cost: number;
  previewGradient: string;
  rootBackdropStyle: string;
  accentHex: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export const STUDIO_THEMES: Record<StudioThemeId, StudioThemeConfig> = {
  classic_gold: {
    id: 'classic_gold',
    cost: 0,
    previewGradient: 'linear-gradient(135deg, #070E1C 0%, #10203E 60%, #3A2C12 100%)',
    rootBackdropStyle:
      'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(229,184,75,0.12), transparent 65%), #070E1C',
    accentHex: '#E5B84B',
    title: {
      vi: 'Gala Vàng Kinh Điển',
      en: 'Classic Gold Gala',
      ja: 'クラシック・ゴールド',
      es: 'Gala Oro Clásico',
    },
    description: {
      vi: 'Ánh sáng trường quay truyền hình xanh thẫm kết hợp vầng hào quang vàng kim chuẩn mực.',
      en: 'Signature midnight studio lighting with warm broadcast gold ambiance.',
      ja: '定番のミッドナイトブルーと上品なゴールド照明のスタジオ空間。',
      es: 'Iluminación clásica azul medianoche con reflejos dorados de plató.',
    },
  },
  cyber_arena: {
    id: 'cyber_arena',
    cost: 650,
    previewGradient: 'linear-gradient(135deg, #06131D 0%, #0C2538 60%, #104E63 100%)',
    rootBackdropStyle:
      'radial-gradient(ellipse 80% 55% at 50% -12%, rgba(34,211,238,0.16), transparent 65%), #060F1A',
    accentHex: '#22D3EE',
    title: {
      vi: 'Đấu Trường Cyber',
      en: 'Cyber Telemetry Arena',
      ja: 'サイバー・アリーナ',
      es: 'Arena Cyber',
    },
    description: {
      vi: 'Không gian ánh sáng xanh lam công nghệ cao dành cho các tay đua Tốc Chiến & AI.',
      en: 'Precision cyan studio lighting engineered for Blitz & neural tech runs.',
      ja: 'スピード連戦やAIデッキに映えるシアンブルーの近未来スタジオ。',
      es: 'Iluminación cian de alta precisión para partidas Relámpago y tecnología.',
    },
  },
  crimson_gala: {
    id: 'crimson_gala',
    cost: 850,
    previewGradient: 'linear-gradient(135deg, #170912 0%, #2E1020 60%, #5B192C 100%)',
    rootBackdropStyle:
      'radial-gradient(ellipse 80% 55% at 50% -12%, rgba(244,63,94,0.16), transparent 65%), #0D0914',
    accentHex: '#F43F5E',
    title: {
      vi: 'Huyết Nguyệt Hoàng Gia',
      en: 'Royal Crimson Stage',
      ja: 'ロイヤル・クリムゾン',
      es: 'Gala Carmesí Real',
    },
    description: {
      vi: 'Khí chất chung kết kịch tính với ánh sáng đỏ ruby quyền lực của đấu trường sinh tồn.',
      en: 'High-stakes championship atmosphere bathed in deep ruby velvet lighting.',
      ja: '決勝戦の緊張感を演出する深紅のロイヤルステージ。',
      es: 'Atmósfera de gran final con iluminación rubí de alta tensión.',
    },
  },
  emerald_vault: {
    id: 'emerald_vault',
    cost: 750,
    previewGradient: 'linear-gradient(135deg, #061714 0%, #0D2D26 60%, #145343 100%)',
    rootBackdropStyle:
      'radial-gradient(ellipse 80% 55% at 50% -12%, rgba(16,185,129,0.15), transparent 65%), #061114',
    accentHex: '#10B981',
    title: {
      vi: 'Kho Báu Ngọc Lục Bảo',
      en: 'Emerald Scholar Vault',
      ja: 'エメラルド・ボールト',
      es: 'Bóveda Esmeralda',
    },
    description: {
      vi: 'Sắc xanh ngọc lục bảo thư thái giúp tập trung tối đa cho các ván leo mốc câu 15.',
      en: 'Calm emerald vault ambiance designed for deep focus on Question 15 climbs.',
      ja: '落ち着いたエメラルド光で第15問への集中力を高める知性の殿堂。',
      es: 'Ambiente esmeralda sereno para máxima concentración hacia la pregunta 15.',
    },
  },
};

export interface PlayerTitleConfig {
  id: PlayerTitleId;
  colorClass: string;
  label: Record<Language, string>;
  unlockHint: Record<Language, string>;
}

export const PLAYER_TITLES: Record<PlayerTitleId, PlayerTitleConfig> = {
  none: {
    id: 'none',
    colorClass: 'text-slate-400',
    label: { vi: 'Không gắn danh hiệu', en: 'No Title', ja: '称号なし', es: 'Sin título' },
    unlockHint: { vi: 'Mặc định', en: 'Default', ja: '初期設定', es: 'Predeterminado' },
  },
  history_sage: {
    id: 'history_sage',
    colorClass: 'text-amber-300',
    label: { vi: 'Hiền Triết Tri Thức', en: 'Knowledge Sage', ja: '知の賢者', es: 'Sabio del Saber' },
    unlockHint: {
      vi: 'Đạt mốc câu 10 Solo trở lên',
      en: 'Reach Solo Question 10+',
      ja: 'ソロ第10問以上に到達',
      es: 'Alcanza la pregunta 10+ en Solo',
    },
  },
  blitz_flash: {
    id: 'blitz_flash',
    colorClass: 'text-sky-300',
    label: { vi: 'Tia Chớp 60 Giây', en: '60s Lightning', ja: '60秒の閃光', es: 'Relámpago 60s' },
    unlockHint: {
      vi: 'Ghi từ 1.200 điểm Tốc Chiến trở lên',
      en: 'Score 1,200+ in 60s Blitz',
      ja: '60秒スピード連戦で1,200点以上',
      es: 'Logra 1.200+ puntos en Relámpago',
    },
  },
  royale_king: {
    id: 'royale_king',
    colorClass: 'text-rose-300',
    label: { vi: 'Vua Sinh Tồn', en: 'Royale Sovereign', ja: '生存王者', es: 'Rey Royale' },
    unlockHint: {
      vi: 'Thắng ít nhất 1 trận Đấu Trường Sinh Tồn',
      en: 'Win at least 1 Battle Royale match',
      ja: 'バトルロイヤルで1勝以上',
      es: 'Gana al menos 1 Battle Royale',
    },
  },
  boss_slayer: {
    id: 'boss_slayer',
    colorClass: 'text-violet-300',
    label: { vi: 'Thợ Săn Boss Trí Tuệ', en: 'Grand Boss Slayer', ja: 'ボス討伐者', es: 'Cazador de Jefes' },
    unlockHint: {
      vi: 'Hạ gục ít nhất 2 Boss Chuyên Ngành',
      en: 'Defeat at least 2 Knowledge Bosses',
      ja: '知識ボスを2体以上撃破',
      es: 'Derrota al menos a 2 Jefes del Saber',
    },
  },
  grand_millionaire: {
    id: 'grand_millionaire',
    colorClass: 'text-[#F2C964]',
    label: { vi: 'Đệ Nhất Triệu Phú', en: 'Grand Millionaire', ja: '真のミリオネア', es: 'Gran Millonario' },
    unlockHint: {
      vi: 'Chinh phục trọn vẹn 15 câu hỏi Solo',
      en: 'Conquer all 15 Solo questions',
      ja: 'ソロ全15問を完全制覇',
      es: 'Supera las 15 preguntas en Solo',
    },
  },
  season_champion: {
    id: 'season_champion',
    colorClass: 'text-emerald-300',
    label: { vi: 'Quán Quân Mùa Giải', en: 'Season Champion', ja: 'シーズン覇者', es: 'Campeón de Temporada' },
    unlockHint: {
      vi: 'Đạt cấp 10 Season Pass trở lên',
      en: 'Reach Season Pass Level 10+',
      ja: 'シーズンパスLv.10に到達',
      es: 'Alcanza el Nivel 10 del Pase',
    },
  },
};

export function getUnlockedTitles(profile: UserProfileData): PlayerTitleId[] {
  const unlocked: PlayerTitleId[] = ['none'];
  if (profile.highestLevel >= 10) unlocked.push('history_sage');
  if (profile.blitzBestScore >= 1200) unlocked.push('blitz_flash');
  if (profile.royaleWins >= 1) unlocked.push('royale_king');
  if ((profile.defeatedBosses?.length ?? 0) >= 2) unlocked.push('boss_slayer');
  if (profile.totalWins >= 1 || profile.highestLevel >= 15) unlocked.push('grand_millionaire');
  if (computeSeasonLevel(profile.seasonXp ?? 0) >= 10 || profile.claimedSeasonTiers?.includes(10)) {
    unlocked.push('season_champion');
  }
  return unlocked;
}

// ================= SEASON PASS (15 TIERS, 150 XP PER LEVEL) =================

export const XP_PER_SEASON_LEVEL = 150;

export function computeSeasonLevel(seasonXp: number): number {
  return Math.min(15, Math.max(1, Math.floor(Math.max(0, seasonXp) / XP_PER_SEASON_LEVEL) + 1));
}

export const SEASON_PASS_TIERS: SeasonPassTier[] = [
  { level: 1, xpRequired: 0, goldReward: 120, label: { vi: 'Khởi hành Mùa Giải', en: 'Season Kickoff', ja: 'シーズン開幕', es: 'Inicio de Temporada' } },
  { level: 2, xpRequired: 150, goldReward: 150, bonusItem: 'timeFreeze', bonusItemCount: 1, label: { vi: 'Nhịp Đập Trường Quay', en: 'Studio Pulse', ja: 'スタジオの鼓動', es: 'Pulso de Estudio' } },
  { level: 3, xpRequired: 300, goldReward: 180, label: { vi: 'Tia Sáng Tri Thức', en: 'Spark of Wit', ja: '知の閃き', es: 'Chispa del Saber' } },
  { level: 4, xpRequired: 450, goldReward: 200, bonusItem: 'expertHint', bonusItemCount: 1, label: { vi: 'Cố Vấn Tin Cậy', en: 'Trusted Advisor', ja: '信頼の助言', es: 'Asesor Experto' } },
  { level: 5, xpRequired: 600, goldReward: 320, bonusItem: 'safetyShield', bonusItemCount: 1, label: { vi: 'Rương Mốc 5', en: 'Tier 5 Vault', ja: 'ティア5宝箱', es: 'Cofre Nivel 5' } },
  { level: 6, xpRequired: 750, goldReward: 220, label: { vi: 'Bứt Tốc Đấu Trường', en: 'Arena Surge', ja: 'アリーナ加速', es: 'Impulso Arena' } },
  { level: 7, xpRequired: 900, goldReward: 250, bonusItem: 'doublePrize', bonusItemCount: 1, label: { vi: 'Nhân Đôi Bản Lĩnh', en: 'Double Mastery', ja: '倍額チャレンジ', es: 'Doble Maestría' } },
  { level: 8, xpRequired: 1050, goldReward: 280, label: { vi: 'Chiến Lược Gia', en: 'Strategist', ja: '戦略家', es: 'Estratega' } },
  { level: 9, xpRequired: 1200, goldReward: 320, bonusItem: 'timeFreeze', bonusItemCount: 2, label: { vi: 'Ngưng Đọng Thời Gian', en: 'Chrono Mastery', ja: '時間支配', es: 'Control del Tiempo' } },
  { level: 10, xpRequired: 1350, goldReward: 550, titleReward: 'season_champion', label: { vi: 'Danh Hiệu Quán Quân', en: 'Champion Title', ja: 'シーズン覇者称号', es: 'Título Campeón' } },
  { level: 11, xpRequired: 1500, goldReward: 350, label: { vi: 'Đỉnh Cao Học Thuật', en: 'Academic Peak', ja: '知性の頂', es: 'Cima Académica' } },
  { level: 12, xpRequired: 1650, goldReward: 400, bonusItem: 'expertHint', bonusItemCount: 2, label: { vi: 'Thư Viện Hoàng Gia', en: 'Royal Archive', ja: '王立書庫', es: 'Archivo Real' } },
  { level: 13, xpRequired: 1800, goldReward: 450, bonusItem: 'safetyShield', bonusItemCount: 2, label: { vi: 'Thành Trì Bất Bại', en: 'Iron Citadel', ja: '不落の盾', es: 'Ciudadela Invicta' } },
  { level: 14, xpRequired: 1950, goldReward: 550, bonusItem: 'doublePrize', bonusItemCount: 2, label: { vi: 'Cửa Ngõ Huyền Thoại', en: 'Legend Gate', ja: '伝説への扉', es: 'Puerta Leyenda' } },
  { level: 15, xpRequired: 2100, goldReward: 1200, bonusItem: 'safetyShield', bonusItemCount: 2, label: { vi: 'Đại Rương Triệu Phú', en: 'Grand Season Vault', ja: 'グランドシーズン宝箱', es: 'Gran Cofre Final' } },
];

// ================= DAILY QUESTS (3 ROTATING PER UTC DAY) =================

const DAILY_QUEST_POOL: DailyQuestDefinition[] = [
  {
    id: 'dq_play_2',
    metric: 'play_matches',
    target: 2,
    goldReward: 160,
    xpReward: 90,
    title: {
      vi: 'Hoàn thành 2 trận đấu ở bất kỳ chế độ nào',
      en: 'Complete 2 matches in any game mode',
      ja: '任意のモードで2試合プレイする',
      es: 'Completa 2 partidas en cualquier modo',
    },
  },
  {
    id: 'dq_correct_12',
    metric: 'correct_answers',
    target: 12,
    goldReward: 200,
    xpReward: 110,
    title: {
      vi: 'Trả lời đúng tổng cộng 12 câu hỏi hôm nay',
      en: 'Answer 12 questions correctly today',
      ja: '本日合計12問正解する',
      es: 'Responde 12 preguntas correctamente hoy',
    },
  },
  {
    id: 'dq_blitz_1200',
    metric: 'blitz_score',
    target: 1200,
    goldReward: 240,
    xpReward: 130,
    title: {
      vi: 'Ghi ít nhất 1.200 điểm trong Tốc Chiến 60s',
      en: 'Score at least 1,200 points in 60s Blitz',
      ja: '60秒スピード連戦で1,200点以上獲得',
      es: 'Consigue al menos 1.200 puntos en Relámpago 60s',
    },
  },
  {
    id: 'dq_solo_lvl8',
    metric: 'solo_level',
    target: 8,
    goldReward: 220,
    xpReward: 120,
    title: {
      vi: 'Chạm mốc câu số 8 trở lên trong Chơi đơn',
      en: 'Reach Question 8+ in a Solo run',
      ja: 'ソロモードで第8問以上に到達する',
      es: 'Alcanza la pregunta 8+ en modo Solo',
    },
  },
  {
    id: 'dq_boss_1',
    metric: 'boss_wins',
    target: 1,
    goldReward: 260,
    xpReward: 140,
    title: {
      vi: 'Hạ gục 1 Boss Chuyên Ngành bất kỳ',
      en: 'Defeat any Knowledge Boss in 1v1',
      ja: '知識ボスに1回勝利する',
      es: 'Derrota a 1 Jefe del Saber en 1v1',
    },
  },
  {
    id: 'dq_flash_3',
    metric: 'flashcard_reviews',
    target: 3,
    goldReward: 150,
    xpReward: 85,
    title: {
      vi: 'Ôn tập 3 thẻ Flashcard trong Sổ Tay',
      en: 'Review 3 Flashcards in Study Notebook',
      ja: '復習ノートのフラッシュカードを3枚復習',
      es: 'Repasa 3 tarjetas Flashcard en el Cuaderno',
    },
  },
];

export function getDailyQuestsForDate(dateKey: string): DailyQuestDefinition[] {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const indices: number[] = [];
  let cursor = hash % DAILY_QUEST_POOL.length;
  while (indices.length < 3) {
    if (!indices.includes(cursor)) indices.push(cursor);
    cursor = (cursor + 2) % DAILY_QUEST_POOL.length;
    if (indices.includes(cursor)) cursor = (cursor + 1) % DAILY_QUEST_POOL.length;
  }
  return indices.map((idx) => DAILY_QUEST_POOL[idx]);
}

// ================= 5 THEMATIC KNOWLEDGE BOSSES =================

export const KNOWLEDGE_BOSSES: KnowledgeBossDef[] = [
  {
    id: 'boss_newton',
    category: 'science',
    rounds: 8,
    accuracy: 0.72,
    minDelayMs: 3200,
    maxDelayMs: 7500,
    goldReward: 450,
    xpReward: 140,
    accentHex: '#38BDF8',
    badgeText: 'SCI',
    name: {
      vi: 'Giáo Sư Newton-X',
      en: 'Prof. Newton-X',
      ja: 'ニュートンX教授',
      es: 'Prof. Newton-X',
    },
    role: {
      vi: 'Bậc Thầy Vật Lý & Vũ Trụ',
      en: 'Physics & Cosmos Specialist',
      ja: '物理・宇宙の権威',
      es: 'Especialista en Física y Cosmos',
    },
    quote: {
      vi: 'Mọi quy luật tự nhiên đều có lời giải chính xác. Bạn đủ bản lĩnh đối đầu chứ?',
      en: 'Every law of nature has a precise answer. Ready to test your intellect?',
      ja: '自然法則に曖昧さはない。君の科学知識を見せてもらおう。',
      es: 'Cada ley natural tiene una respuesta exacta. ¿Listo para el reto?',
    },
  },
  {
    id: 'boss_herodotus',
    category: 'history',
    rounds: 8,
    accuracy: 0.76,
    minDelayMs: 3000,
    maxDelayMs: 7000,
    goldReward: 550,
    xpReward: 165,
    accentHex: '#F59E0B',
    badgeText: 'HIS',
    name: {
      vi: 'Sử Gia Herodotus',
      en: 'Historian Herodotus',
      ja: '歴史家ヘロドトス',
      es: 'Historiador Heródoto',
    },
    role: {
      vi: 'Người Giữ Biên Niên Sử Nhân Loại',
      en: 'Keeper of World Chronicles',
      ja: '人類年代記の守護者',
      es: 'Guardián de las Crónicas Mundiales',
    },
    quote: {
      vi: 'Ai quên lịch sử sẽ đánh mất tương lai. Hãy chứng minh trí nhớ của bạn!',
      en: 'History rewards those who remember every turning point.',
      ja: '歴史を制する者が未来を制す。時代の記憶を競おう。',
      es: 'Quien domina la historia domina el presente. ¡Demuéstralo!',
    },
  },
  {
    id: 'boss_magellan',
    category: 'geography',
    rounds: 8,
    accuracy: 0.80,
    minDelayMs: 2800,
    maxDelayMs: 6500,
    goldReward: 650,
    xpReward: 185,
    accentHex: '#10B981',
    badgeText: 'GEO',
    name: {
      vi: 'Thuyền Trưởng Magellan',
      en: 'Captain Magellan',
      ja: 'マゼラン船長',
      es: 'Capitán Magallanes',
    },
    role: {
      vi: 'Nhà Thám Hiểm Đại Dương & Địa Lý',
      en: 'Global Navigator & Geographer',
      ja: '世界航海の探検家',
      es: 'Navegante y Geógrafo Global',
    },
    quote: {
      vi: 'Từ rãnh Mariana đến đỉnh Andes — bạn có thuộc lòng bản đồ Trái Đất?',
      en: 'From the Mariana Trench to the Andes — do you truly know our planet?',
      ja: 'マリアナ海溝からアンデスまで、地球の地図は頭に入っているか？',
      es: 'De las Marianas a los Andes, ¿conoces de verdad el planeta?',
    },
  },
  {
    id: 'boss_turing',
    category: 'technology',
    rounds: 10,
    accuracy: 0.84,
    minDelayMs: 2400,
    maxDelayMs: 6000,
    goldReward: 850,
    xpReward: 220,
    accentHex: '#A78BFA',
    badgeText: 'TECH',
    name: {
      vi: 'Kỹ Sư Turing-9',
      en: 'Architect Turing-9',
      ja: 'チューリング9号',
      es: 'Arquitecto Turing-9',
    },
    role: {
      vi: 'Siêu Trí Tuệ Logic & Thuật Toán',
      en: 'Logic, AI & Computing Mastermind',
      ja: '論理と計算機科学の鬼才',
      es: 'Maestro de Lógica y Tecnología',
    },
    quote: {
      vi: 'Phản xạ của tôi tính bằng mili-giây. Chỉ tư duy sắc bén mới vượt qua được.',
      en: 'My logic runs in milliseconds. Only razor-sharp precision beats me.',
      ja: '私の演算はミリ秒単位だ。論理の刃で挑んでみたまえ。',
      es: 'Mi lógica opera en milisegundos. Solo la precisión absoluta vence.',
    },
  },
  {
    id: 'boss_grand_sage',
    category: 'all',
    rounds: 10,
    accuracy: 0.88,
    minDelayMs: 2200,
    maxDelayMs: 5500,
    goldReward: 1200,
    xpReward: 300,
    accentHex: '#E5B84B',
    badgeText: 'APEX',
    name: {
      vi: 'Đại Trí Giả Triệu Phú',
      en: 'Grand Arena Sovereign',
      ja: '大賢者ミリオネア',
      es: 'Gran Sabio Millonario',
    },
    role: {
      vi: 'Trùm Cuối Đa Lĩnh Vực Toàn Cầu',
      en: 'Final Boss · All Disciplines',
      ja: '全分野統括・最終ボス',
      es: 'Jefe Final · Todas las Disciplinas',
    },
    quote: {
      vi: 'Ngai vàng Triệu Phú không dành cho kẻ do dự. Bước lên sân khấu ngay!',
      en: 'The Millionaire throne tolerates no hesitation. Step into the spotlight!',
      ja: 'ミリオネアの玉座に迷いは不要。全力で挑め！',
      es: 'El trono Millonario no admite dudas. ¡Demuestra tu grandeza!',
    },
  },
];
