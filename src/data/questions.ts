import type {
  ItemType,
  PrizeLevel,
  Question,
  QuestionCategory,
  QuestionPackMeta,
  RankTier,
  RewardDefinition,
} from '../types/game.ts';
import { EXTENDED_QUESTIONS } from './questionsExtended.ts';
import { WAVE3_QUESTIONS } from './questionsWave3.ts';
import { WAVE4_PACKS_META, WAVE4_QUESTIONS } from './questionsWave4.ts';
import { WAVE5_PACKS_META, WAVE5_QUESTIONS } from './questionsWave5.ts';
import { WAVE6_PACKS_META, WAVE6_QUESTIONS } from './questionsWave6.ts';
import { WAVE7_PACKS_META, WAVE7_QUESTIONS } from './questionsWave7.ts';

export const ASSETS = {
  studioStage: '/src/assets/images/studio_arena_stage_1796226349602.jpg',
  trophyCrown: '/src/assets/images/trophy_grand_crown_1796226349655.jpg',
  advisorPortrait: '/src/assets/images/avatar_host_expert_1796226350367.jpg',
  legendShield: '/src/assets/images/badge_legend_shield_1796226351805.jpg',
} as const;

export const PRIZE_LADDER: PrizeLevel[] = [
  { level: 1, amount: 200000, goldReward: 20, safeMilestone: false, difficulty: 1 },
  { level: 2, amount: 400000, goldReward: 30, safeMilestone: false, difficulty: 1 },
  { level: 3, amount: 600000, goldReward: 40, safeMilestone: false, difficulty: 1 },
  { level: 4, amount: 1000000, goldReward: 60, safeMilestone: false, difficulty: 1 },
  { level: 5, amount: 2000000, goldReward: 100, safeMilestone: true, difficulty: 1 },
  { level: 6, amount: 3000000, goldReward: 140, safeMilestone: false, difficulty: 2 },
  { level: 7, amount: 6000000, goldReward: 200, safeMilestone: false, difficulty: 2 },
  { level: 8, amount: 10000000, goldReward: 280, safeMilestone: false, difficulty: 2 },
  { level: 9, amount: 14000000, goldReward: 380, safeMilestone: false, difficulty: 2 },
  { level: 10, amount: 22000000, goldReward: 550, safeMilestone: true, difficulty: 2 },
  { level: 11, amount: 30000000, goldReward: 750, safeMilestone: false, difficulty: 3 },
  { level: 12, amount: 40000000, goldReward: 1000, safeMilestone: false, difficulty: 3 },
  { level: 13, amount: 60000000, goldReward: 1400, safeMilestone: false, difficulty: 3 },
  { level: 14, amount: 85000000, goldReward: 2000, safeMilestone: false, difficulty: 3 },
  { level: 15, amount: 150000000, goldReward: 3500, safeMilestone: true, difficulty: 3 },
];

export const ITEM_SHOP_CATALOG: {
  type: ItemType;
  profileKey: 'itemTimeFreeze' | 'itemSafetyShield' | 'itemDoublePrize' | 'itemExpertHint';
  cost: number;
}[] = [
  { type: 'timeFreeze', profileKey: 'itemTimeFreeze', cost: 150 },
  { type: 'expertHint', profileKey: 'itemExpertHint', cost: 180 },
  { type: 'safetyShield', profileKey: 'itemSafetyShield', cost: 280 },
  { type: 'doublePrize', profileKey: 'itemDoublePrize', cost: 350 },
];

export const EXCLUSIVE_REWARDS: RewardDefinition[] = [
  {
    id: 'reward_first_milestone',
    minScore: 2000000,
    minWins: 0,
    minLevel: 5,
    goldBonus: 400,
    bonusItem: 'timeFreeze',
    bonusItemCount: 2,
    title: {
      vi: 'Huy Chương Mốc 5',
      en: 'Milestone 5 Medallion',
      ja: '第5問突破メダル',
      es: 'Medallón Nivel 5',
    },
    description: {
      vi: 'Vượt qua câu hỏi số 5 để nhận 400 vàng và 2 vật phẩm Đóng băng giờ.',
      en: 'Clear Question 5 to claim 400 Gold and 2 Time Freeze items.',
      ja: '第5問をクリアして400ゴールドと時間停止×2を獲得。',
      es: 'Supera la pregunta 5 para obtener 400 de oro y 2 Congelar tiempo.',
    },
    tierLabel: { vi: 'Học giả', en: 'Scholar', ja: 'スカラー', es: 'Erudito' },
  },
  {
    id: 'reward_master_shield',
    minScore: 22000000,
    minWins: 0,
    minLevel: 10,
    goldBonus: 1200,
    bonusItem: 'safetyShield',
    bonusItemCount: 2,
    image: ASSETS.legendShield,
    title: {
      vi: 'Khiên Ngọc Lục Bảo Bậc Thầy',
      en: 'Emerald Master Shield',
      ja: 'エメラルドマスターシールド',
      es: 'Escudo Esmeralda Maestro',
    },
    description: {
      vi: 'Chạm mốc an toàn câu 10 (22.000.000đ) để mở khóa huy hiệu Khiên Ngọc và 2 Khiên bảo vệ.',
      en: 'Reach the Question 10 milestone to unlock the Emerald Shield crest and 2 Safety Shields.',
      ja: '第10問のセーフティライン到達で限定シールドと安全シールド×2を解放。',
      es: 'Alcanza el hito de la pregunta 10 para desbloquear el Escudo Esmeralda y 2 Escudos.',
    },
    tierLabel: { vi: 'Bậc thầy', en: 'Master', ja: 'マスター', es: 'Maestro' },
  },
  {
    id: 'reward_grandmaster_vault',
    minScore: 60000000,
    minWins: 0,
    minLevel: 13,
    goldBonus: 2500,
    bonusItem: 'doublePrize',
    bonusItemCount: 2,
    title: {
      vi: 'Rương Vàng Đại Kiện Tướng',
      en: 'Grandmaster Gold Vault',
      ja: 'グランドマスター金庫',
      es: 'Cofre Gran Maestro',
    },
    description: {
      vi: 'Chinh phục câu 13 để nhận 2.500 vàng và 2 thẻ Nhân đôi thưởng.',
      en: 'Conquer Question 13 to claim 2,500 Gold and 2 Double Prize boosters.',
      ja: '第13問を制覇して2,500ゴールドと賞金2倍×2を獲得。',
      es: 'Supera la pregunta 13 para reclamar 2.500 de oro y 2 Premios Dobles.',
    },
    tierLabel: { vi: 'Đại kiện tướng', en: 'Grandmaster', ja: 'グランドマスター', es: 'Gran Maestro' },
  },
  {
    id: 'reward_millionaire_crown',
    minScore: 150000000,
    minWins: 1,
    minLevel: 15,
    goldBonus: 5000,
    bonusItem: 'safetyShield',
    bonusItemCount: 3,
    image: ASSETS.trophyCrown,
    title: {
      vi: 'Cúp Vàng Tân Triệu Phú',
      en: 'Grand Millionaire Trophy',
      ja: 'グランドミリオネア杯',
      es: 'Trofeo Gran Millonario',
    },
    description: {
      vi: 'Phần thưởng độc quyền cho người chinh phục trọn vẹn 15 câu hỏi: Cúp Vàng, 5.000 vàng và 3 Khiên bảo vệ.',
      en: 'Exclusive award for conquering all 15 questions: Grand Trophy, 5,000 Gold, and 3 Safety Shields.',
      ja: '全15問制覇者限定の栄冠。限定トロフィー、5,000ゴールド、安全シールド×3。',
      es: 'Premio exclusivo por superar las 15 preguntas: Trofeo de Oro, 5.000 de oro y 3 Escudos.',
    },
    tierLabel: { vi: 'Triệu phú', en: 'Millionaire', ja: 'ミリオネア', es: 'Millonario' },
  },
];

export function computeRankTier(bestScore: number, highestLevel: number): RankTier {
  if (highestLevel >= 15 || bestScore >= 150000000) return 'millionaire';
  if (highestLevel >= 12 || bestScore >= 40000000) return 'grandmaster';
  if (highestLevel >= 9 || bestScore >= 14000000) return 'master';
  if (highestLevel >= 5 || bestScore >= 2000000) return 'scholar';
  return 'challenger';
}

export const QUESTION_PACKS_META: QuestionPackMeta[] = [
  {
    id: 'core-classic',
    weekNumber: 47,
    isCore: true,
    isNew: false,
    releasedAt: '2026-11-05',
    questionCount: 45,
    sizeKb: 64,
    accentTag: 'culture',
    title: {
      vi: 'Bộ Kinh Điển Toàn Cầu',
      en: 'Global Classic Edition',
      ja: 'グローバル・クラシック版',
      es: 'Edición Clásica Global',
    },
    description: {
      vi: '45 câu hỏi nền tảng đa lĩnh vực luôn tích hợp sẵn ngoại tuyến để chơi ngay mọi lúc.',
      en: '45 foundational multi-topic questions always bundled for instant offline play.',
      ja: 'オフラインで即プレイ可能な定番総合問題45問セット。',
      es: '45 preguntas clásicas multitemáticas siempre listas para jugar sin conexión.',
    },
  },
  {
    id: 'weekly-w48',
    weekNumber: 48,
    isCore: false,
    isNew: false,
    releasedAt: '2026-11-12',
    questionCount: 15,
    sizeKb: 22,
    accentTag: 'history',
    title: {
      vi: 'Tuần 48: Kỳ Quan & Lịch Sử',
      en: 'Week 48: Wonders & History',
      ja: '第48週：世界遺産と歴史',
      es: 'Semana 48: Maravillas e Historia',
    },
    description: {
      vi: 'Khám phá những nền văn minh cổ đại, kỳ quan thế giới và dấu mốc lịch sử nhân loại.',
      en: 'Explore ancient civilizations, world wonders, and turning points in history.',
      ja: '古代文明、世界の名所、人類史の転換点を巡る15問パック。',
      es: 'Explora civilizaciones antiguas, maravillas del mundo e hitos históricos.',
    },
  },
  {
    id: 'weekly-w49',
    weekNumber: 49,
    isCore: false,
    isNew: false,
    releasedAt: '2026-11-19',
    questionCount: 15,
    sizeKb: 23,
    accentTag: 'science',
    title: {
      vi: 'Tuần 49: Khoa Học & Vũ Trụ',
      en: 'Week 49: Science & Cosmos',
      ja: '第49週：科学と宇宙の最前線',
      es: 'Semana 49: Ciencia y Cosmos',
    },
    description: {
      vi: 'Thử thách kiến thức vật lý, thiên văn học, sinh học và những bí ẩn vũ trụ.',
      en: 'Challenge your grasp of physics, astronomy, biology, and cosmic mysteries.',
      ja: '物理学、天文学、生物学、宇宙の謎に挑む頭脳パック。',
      es: 'Pon a prueba tus conocimientos de física, astronomía, biología y el cosmos.',
    },
  },
  {
    id: 'weekly-w50',
    weekNumber: 50,
    isCore: false,
    isNew: false,
    releasedAt: '2026-11-24',
    questionCount: 15,
    sizeKb: 23,
    accentTag: 'sports',
    title: {
      vi: 'Tuần 50: Văn Hóa, Nghệ Thuật & Thể Thao',
      en: 'Week 50: Culture, Arts & Sports',
      ja: '第50週：文化・芸術・スポーツ特集',
      es: 'Semana 50: Cultura, Arte y Deportes',
    },
    description: {
      vi: 'Hội họa, điện ảnh, văn học kinh điển và các kỷ lục thể thao vĩ đại nhất thế giới.',
      en: 'Fine arts, cinema, classic literature, and legendary global sports records.',
      ja: '美術、映画、名作文学、国際スポーツ記録を収録した特集パック。',
      es: 'Arte, cine, literatura clásica y grandes récords deportivos mundiales.',
    },
  },
  {
    id: 'weekly-w51',
    weekNumber: 51,
    isCore: false,
    isNew: true,
    releasedAt: '2026-11-28',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'geography',
    title: {
      vi: 'Tuần 51: Việt Nam & Châu Á Huyền Bí',
      en: 'Week 51: Vietnam & Asia Heritage',
      ja: '第51週：ベトナムとアジアの遺産',
      es: 'Semana 51: Vietnam y Patrimonio de Asia',
    },
    description: {
      vi: 'Chuyên đề lịch sử, địa danh kỳ vĩ, văn hóa Đông Sơn, Sơn Đoòng và di sản châu Á.',
      en: 'Dedicated edition on Vietnamese history, natural wonders, and iconic Asian heritage.',
      ja: 'ベトナムの歴史やソンドン洞窟、アジア各地の世界遺産をめぐる特集パック。',
      es: 'Edición dedicada a la historia vietnamita, maravillas naturales y tesoros de Asia.',
    },
  },
  {
    id: 'weekly-w52',
    weekNumber: 52,
    isCore: false,
    isNew: false,
    releasedAt: '2026-12-02',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'technology',
    title: {
      vi: 'Tuần 52: Công Nghệ, Kinh Tế & Đời Sống',
      en: 'Week 52: Tech, Economy & Modern World',
      ja: '第52週：技術・経済・現代社会',
      es: 'Semana 52: Tecnología, Economía y Mundo Actual',
    },
    description: {
      vi: 'Chuyên đề về AI, mật mã học, y sinh mRNA, vệ tinh quỹ đạo thấp và kinh tế toàn cầu.',
      en: 'Dedicated pack on AI, cryptography, mRNA breakthroughs, LEO satellites, and global economics.',
      ja: 'AI、暗号技術、mRNA、低軌道衛星、経済学を網羅した特集パック。',
      es: 'Edición sobre IA, criptografía, vacunas ARNm, satélites LEO y economía global.',
    },
  },
  {
    id: 'weekly-w53',
    weekNumber: 53,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-03',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'nature',
    title: {
      vi: 'Tuần 53: Đại Dương, Sinh Học & Y Học',
      en: 'Week 53: Oceans, Biology & Medicine',
      ja: '第53週：深海・生命科学・医学',
      es: 'Semana 53: Océanos, Biología y Medicina',
    },
    description: {
      vi: 'Khám phá rãnh Mariana, phát quang sinh học, CRISPR-Cas9, hồi hải mã và kỳ quan sự sống.',
      en: 'Dive into the Mariana Trench, bioluminescence, CRISPR-Cas9, neuroscience, and marine life.',
      ja: 'マリアナ海溝、生物発光、CRISPR-Cas9、脳科学など生命の神秘に迫る15問。',
      es: 'Sumérgete en la Fosa de las Marianas, bioluminiscencia, CRISPR-Cas9 y neurociencia.',
    },
  },
  {
    id: 'weekly-w54',
    weekNumber: 54,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-03',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'culture',
    title: {
      vi: 'Tuần 54: Kiến Trúc, Kinh Tế & Danh Nhân',
      en: 'Week 54: Architecture, Economics & Legends',
      ja: '第54週：名建築・経済史・偉人たち',
      es: 'Semana 54: Arquitectura, Economía y Leyendas',
    },
    description: {
      vi: 'Từ Pantheon, Sagrada Família, Bauhaus đến Bretton Woods và Cân bằng Nash kinh điển.',
      en: 'From the Pantheon, Sagrada Família, and Bauhaus to Bretton Woods and Nash Equilibrium.',
      ja: 'パンテオン、サグラダ・ファミリア、バウハウスからブレトン・ウッズ、ナッシュ均衡まで。',
      es: 'Del Panteón, la Sagrada Familia y la Bauhaus a Bretton Woods y el equilibrio de Nash.',
    },
  },
  {
    id: 'weekly-w55',
    weekNumber: 55,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-03',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'technology',
    title: {
      vi: 'Tuần 55: Siêu Trí Tuệ & Logic Toàn Cầu',
      en: 'Week 55: Grandmaster Logic & World Trivia',
      ja: '第55週：超知能ロジック＆世界雑学',
      es: 'Semana 55: Lógica Maestra y Trivia Global',
    },
    description: {
      vi: 'Nghịch lý Monty Hall, sinh nhật, Claude Shannon, hố đen, cờ vua đỉnh cao và sử thi cổ đại.',
      en: 'Monty Hall & Birthday paradoxes, Claude Shannon, black holes, chess Elo records, and ancient epics.',
      ja: 'モンティ・ホール問題、シャノン情報理論、ブラックホール、チェス王者、最古の叙事詩。',
      es: 'Paradojas de probabilidad, Claude Shannon, agujeros negros, ajedrez y epopeyas antiguas.',
    },
  },
  ...WAVE4_PACKS_META,
  ...WAVE5_PACKS_META,
  ...WAVE6_PACKS_META,
  ...WAVE7_PACKS_META,
];

const BASE_QUESTIONS: Question[] = [
  // ================= CORE CLASSIC (18 QUESTIONS: 6 Easy, 6 Medium, 6 Hard) =================
  {
    id: 'core_e1',
    packId: 'core-classic',
    category: 'geography',
    difficulty: 1,
    correctIndex: 1,
    text: {
      vi: 'Thủ đô của đất nước Nhật Bản là thành phố nào?',
      en: 'Which city is the capital of Japan?',
      ja: '日本の首都はどの都市ですか？',
      es: '¿Cuál es la capital de Japón?',
    },
    options: {
      vi: ['Kyoto', 'Tokyo', 'Osaka', 'Sapporo'],
      en: ['Kyoto', 'Tokyo', 'Osaka', 'Sapporo'],
      ja: ['京都', '東京', '大阪', '札幌'],
      es: ['Kioto', 'Tokio', 'Osaka', 'Sapporo'],
    },
    hint: {
      vi: 'Thành phố này từng có tên cổ là Edo và là vùng đô thị đông dân nhất thế giới.',
      en: 'Formerly known as Edo, it is the world’s most populous metropolitan area.',
      ja: 'かつて江戸と呼ばれ、世界最大の都市圏を形成しています。',
      es: 'Antiguamente llamada Edo, es el área metropolitana más poblada del mundo.',
    },
    explanation: {
      vi: 'Tokyo trở thành thủ đô Nhật Bản từ năm 1868 khi Thiên hoàng Minh Trị dời đô từ Kyoto về Edo.',
      en: 'Tokyo became Japan’s capital in 1868 when Emperor Meiji moved the imperial seat from Kyoto.',
      ja: '1868年の明治維新で江戸が東京と改称され、日本の首都となりました。',
      es: 'Tokio se convirtió en la capital en 1868 cuando el emperador Meiji trasladó la corte desde Kioto.',
    },
  },
  {
    id: 'core_e2',
    packId: 'core-classic',
    category: 'science',
    difficulty: 1,
    correctIndex: 2,
    text: {
      vi: 'Hành tinh nào trong Hệ Mặt Trời được mệnh danh là "Hành tinh Đỏ"?',
      en: 'Which planet in our Solar System is known as the "Red Planet"?',
      ja: '太陽系で「赤い惑星」と呼ばれるのはどれですか？',
      es: '¿Qué planeta del Sistema Solar es conocido como el "Planeta Rojo"?',
    },
    options: {
      vi: ['Sao Kim', 'Sao Mộc', 'Sao Hỏa', 'Sao Thủy'],
      en: ['Venus', 'Jupiter', 'Mars', 'Mercury'],
      ja: ['金星', '木星', '火星', '水星'],
      es: ['Venus', 'Júpiter', 'Marte', 'Mercurio'],
    },
    hint: {
      vi: 'Màu đỏ đặc trưng của bề mặt hành tinh này đến từ lớp bụi oxit sắt.',
      en: 'Its reddish appearance comes from iron oxide dust covering its surface.',
      ja: '表面を覆う酸化鉄の塵によって赤く見えます。',
      es: 'Su color rojizo se debe al óxido de hierro en su superficie.',
    },
    explanation: {
      vi: 'Sao Hỏa (Mars) có lượng lớn oxit sắt trên đất đá tạo nên sắc đỏ cam dễ nhận biết.',
      en: 'Mars owes its signature rusty-red hue to abundant iron oxide across its rocky terrain.',
      ja: '火星の地表には酸化鉄が豊富に含まれており、独特の赤色を帯びています。',
      es: 'Marte debe su tono rojizo característico a la abundancia de óxido de hierro en su suelo.',
    },
  },
  {
    id: 'core_e3',
    packId: 'core-classic',
    category: 'nature',
    difficulty: 1,
    correctIndex: 0,
    text: {
      vi: 'Loài động vật có vú nào lớn nhất còn tồn tại trên Trái Đất hiện nay?',
      en: 'What is the largest mammal alive on Earth today?',
      ja: '地球上に現存する最大の哺乳類は何ですか？',
      es: '¿Cuál es el mamífero más grande que existe actualmente en la Tierra?',
    },
    options: {
      vi: ['Cá voi xanh', 'Voi châu Phi', 'Cá nhà táng', 'Hươu cao cổ'],
      en: ['Blue Whale', 'African Elephant', 'Sperm Whale', 'Giraffe'],
      ja: ['シロナガスクジラ', 'アフリカゾウ', 'マッコウクジラ', 'キリン'],
      es: ['Ballena azul', 'Elefante africano', 'Cachalote', 'Jirafa'],
    },
    hint: {
      vi: 'Loài này sống ở đại dương và có thể dài tới hơn 30 mét.',
      en: 'This marine giant can reach lengths of over 30 meters.',
      ja: '海に生息し、体長は30メートルを超えることもあります。',
      es: 'Vive en los océanos y puede superar los 30 metros de longitud.',
    },
    explanation: {
      vi: 'Cá voi xanh không chỉ là động vật lớn nhất hiện nay mà còn lớn nhất từng được biết trong lịch sử Trái Đất.',
      en: 'The Blue Whale is the largest animal ever known to have lived on Earth, weighing up to 180 metric tons.',
      ja: 'シロナガスクジラは地球史上で最も大きな動物として知られています。',
      es: 'La ballena azul es el animal más grande que jamás haya habitado la Tierra.',
    },
  },
  {
    id: 'core_e4',
    packId: 'core-classic',
    category: 'culture',
    difficulty: 1,
    correctIndex: 3,
    text: {
      vi: 'Danh họa nào là tác giả của bức tranh kiệt tác "Mona Lisa"?',
      en: 'Which Renaissance master painted the "Mona Lisa"?',
      ja: '名画『モナ・リザ』を描いたルネサンスの巨匠は誰ですか？',
      es: '¿Qué maestro del Renacimiento pintó la "Mona Lisa"?',
    },
    options: {
      vi: ['Vincent van Gogh', 'Pablo Picasso', 'Michelangelo', 'Leonardo da Vinci'],
      en: ['Vincent van Gogh', 'Pablo Picasso', 'Michelangelo', 'Leonardo da Vinci'],
      ja: ['フィンセント・ファン・ゴッホ', 'パブロ・ピカソ', 'ミケランジェロ', 'レオナルド・ダ・ヴィンチ'],
      es: ['Vincent van Gogh', 'Pablo Picasso', 'Miguel Ángel', 'Leonardo da Vinci'],
    },
    hint: {
      vi: 'Ông cũng là nhà phát minh người Ý nổi tiếng với bức "Bữa ăn tối cuối cùng".',
      en: 'This Italian polymath also painted "The Last Supper".',
      ja: '『最後の晩餐』の作者としても知られるイタリアの万能の天才です。',
      es: 'Este polímata italiano también pintó "La última cena".',
    },
    explanation: {
      vi: 'Leonardo da Vinci sáng tác Mona Lisa vào đầu thế kỷ 16; hiện tranh trưng bày tại bảo tàng Louvre, Paris.',
      en: 'Painted in the early 16th century by Leonardo da Vinci, it is housed at the Louvre Museum in Paris.',
      ja: '16世紀初頭にダ・ヴィンチによって描かれ、パリのルーヴル美術館に展示されています。',
      es: 'Pintada a principios del siglo XVI por Leonardo da Vinci, se exhibe en el Museo del Louvre.',
    },
  },
  {
    id: 'core_e5',
    packId: 'core-classic',
    category: 'sports',
    difficulty: 1,
    correctIndex: 1,
    text: {
      vi: 'Trong một trận đấu bóng đá tiêu chuẩn, mỗi đội có bao nhiêu cầu thủ trên sân?',
      en: 'How many players are on the field per team in a standard football (soccer) match?',
      ja: '標準的なサッカーの試合で、1チームあたりピッチに立つ選手は何人ですか？',
      es: '¿Cuántos jugadores por equipo hay en el campo en un partido oficial de fútbol?',
    },
    options: {
      vi: ['9 cầu thủ', '11 cầu thủ', '12 cầu thủ', '10 cầu thủ'],
      en: ['9 players', '11 players', '12 players', '10 players'],
      ja: ['9人', '11人', '12人', '10人'],
      es: ['9 jugadores', '11 jugadores', '12 jugadores', '10 jugadores'],
    },
    hint: {
      vi: 'Bao gồm 1 thủ môn và 10 cầu thủ thi đấu trên sân.',
      en: 'It consists of 1 goalkeeper and 10 outfield players.',
      ja: 'ゴールキーパー1人とフィールドプレイヤー10人で構成されます。',
      es: 'Incluye 1 portero y 10 jugadores de campo.',
    },
    explanation: {
      vi: 'Theo Luật Bóng đá của IFAB, mỗi đội ra sân với tối đa 11 cầu thủ, trong đó bắt buộc có 1 thủ môn.',
      en: 'Under IFAB Laws of the Game, each side fields 11 players including one designated goalkeeper.',
      ja: 'サッカー競技規則では、ゴールキーパー1名を含む11名で試合を行います。',
      es: 'Según las reglas de la IFAB, cada equipo juega con 11 futbolistas, incluido un portero.',
    },
  },
  {
    id: 'core_e6',
    packId: 'core-classic',
    category: 'technology',
    difficulty: 1,
    correctIndex: 2,
    text: {
      vi: 'Ký hiệu hóa học của nước tinh khiết là gì?',
      en: 'What is the chemical formula for pure water?',
      ja: '純粋な水の化学式はどれですか？',
      es: '¿Cuál es la fórmula química del agua pura?',
    },
    options: {
      vi: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
      en: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
      ja: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
      es: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
    },
    hint: {
      vi: 'Mỗi phân tử gồm 2 nguyên tử hydro liên kết với 1 nguyên tử oxy.',
      en: 'Each molecule binds two hydrogen atoms to one oxygen atom.',
      ja: '水素原子2つと酸素原子1つが結びついています。',
      es: 'Cada molécula une dos átomos de hidrógeno con uno de oxígeno.',
    },
    explanation: {
      vi: 'H₂O biểu thị hai nguyên tử Hydro (H) và một nguyên tử Oxy (O) tạo thành phân tử nước.',
      en: 'H₂O stands for two hydrogen atoms covalently bonded to a single oxygen atom.',
      ja: 'H₂Oは2つの水素原子と1つの酸素原子からなる水分子を表します。',
      es: 'H₂O representa dos átomos de hidrógeno enlazados a un átomo de oxígeno.',
    },
  },
  {
    id: 'core_m1',
    packId: 'core-classic',
    category: 'history',
    difficulty: 2,
    correctIndex: 0,
    text: {
      vi: 'Vị vua nào của Việt Nam đã dời đô từ Hoa Lư về Thăng Long vào năm 1010?',
      en: 'Which Vietnamese monarch relocated the capital from Hoa Lu to Thang Long (Hanoi) in 1010?',
      ja: '1010年にホアルーからタンロン（現在のハノイ）へ遷都したベトナムの皇帝は誰ですか？',
      es: '¿Qué monarca vietnamita trasladó la capital de Hoa Lu a Thang Long (Hanói) en 1010?',
    },
    options: {
      vi: ['Lý Thái Tổ (Lý Công Uẩn)', 'Đinh Tiên Hoàng', 'Trần Thái Tông', 'Lê Thái Tổ'],
      en: ['Ly Thai To (Ly Cong Uan)', 'Dinh Tien Hoang', 'Tran Thai Tong', 'Le Thai To'],
      ja: ['李太祖（リー・コン・ウアン）', '丁先皇', '陳太宗', '黎太祖'],
      es: ['Ly Thai To (Ly Cong Uan)', 'Dinh Tien Hoang', 'Tran Thai Tong', 'Le Thai To'],
    },
    hint: {
      vi: 'Ông là tác giả của "Chiếu dời đô" nổi tiếng mở đầu triều đại nhà Lý.',
      en: 'He issued the famous "Edict on the Transfer of the Capital" founding the Ly Dynasty.',
      ja: '李朝を開き、『遷都の詔』を発布したことで知られます。',
      es: 'Emitió el célebre "Edicto sobre el traslado de la capital" al fundar la dinastía Ly.',
    },
    explanation: {
      vi: 'Năm 1010, vua Lý Thái Tổ ban Chiếu dời đô từ Hoa Lư về thành Đại La và đổi tên thành Thăng Long.',
      en: 'In 1010, Emperor Ly Thai To moved the capital to Dai La and named it Thang Long ("Ascending Dragon").',
      ja: '1010年、李太祖は遷都の詔を発し、昇龍を意味するタンロンを新たな都としました。',
      es: 'En 1010, Ly Thai To eligió la fortaleza de Dai La y la rebautizó Thang Long ("Dragón Ascendente").',
    },
  },
  {
    id: 'core_m2',
    packId: 'core-classic',
    category: 'geography',
    difficulty: 2,
    correctIndex: 2,
    text: {
      vi: 'Con sông nào có lưu lượng nước lớn nhất thế giới?',
      en: 'Which river has the largest water discharge volume in the world?',
      ja: '世界で最も流量（水量）が大きい川はどれですか？',
      es: '¿Qué río tiene el mayor caudal de agua del mundo?',
    },
    options: {
      vi: ['Sông Nile', 'Sông Trường Giang', 'Sông Amazon', 'Sông Mississippi'],
      en: ['Nile River', 'Yangtze River', 'Amazon River', 'Mississippi River'],
      ja: ['ナイル川', '長江', 'アマゾン川', 'ミシシッピ川'],
      es: ['Río Nilo', 'Río Yangtsé', 'Río Amazonas', 'Río Misisipi'],
    },
    hint: {
      vi: 'Con sông này chảy qua khu rừng mưa nhiệt đới rộng lớn nhất Nam Mỹ.',
      en: 'It flows across the largest tropical rainforest in South America.',
      ja: '南米最大の熱帯雨林を流れる大河です。',
      es: 'Atraviesa la selva tropical más extensa de América del Sur.',
    },
    explanation: {
      vi: 'Sông Amazon chiếm khoảng 20% tổng lượng nước ngọt đổ ra đại dương của tất cả các con sông trên Trái Đất.',
      en: 'The Amazon accounts for roughly one-fifth of all river water flowing into Earth’s oceans.',
      ja: 'アマゾン川は世界の河川から海へ注ぐ淡水のおよそ20%を占めます。',
      es: 'El Amazonas aporta cerca del 20% de toda el agua dulce fluvial que desemboca en los océanos.',
    },
  },
  {
    id: 'core_m3',
    packId: 'core-classic',
    category: 'science',
    difficulty: 2,
    correctIndex: 1,
    text: {
      vi: 'Nguyên tố hóa học nào có ký hiệu là "Au" trong bảng tuần hoàn?',
      en: 'Which chemical element has the symbol "Au" on the periodic table?',
      ja: '元素記号「Au」で表される化学元素は何ですか？',
      es: '¿Qué elemento químico tiene el símbolo "Au" en la tabla periódica?',
    },
    options: {
      vi: ['Bạc', 'Vàng', 'Nhôm', 'Đồng'],
      en: ['Silver', 'Gold', 'Aluminum', 'Copper'],
      ja: ['銀', '金', 'アルミニウム', '銅'],
      es: ['Plata', 'Oro', 'Aluminio', 'Cobre'],
    },
    hint: {
      vi: 'Ký hiệu này bắt nguồn từ tiếng Latin "Aurum", nghĩa là ánh rạng đông rực rỡ.',
      en: 'Its symbol derives from the Latin word "Aurum", meaning shining dawn.',
      ja: 'ラテン語の「Aurum（輝く夜明け）」に由来します。',
      es: 'Su símbolo proviene del latín "Aurum", que significa amanecer brillante.',
    },
    explanation: {
      vi: 'Vàng có số hiệu nguyên tử 79 và ký hiệu hóa học Au (từ tiếng Latin Aurum).',
      en: 'Gold (atomic number 79) takes its symbol Au from the Latin Aurum.',
      ja: '金（原子番号79）はラテン語のAurumにちなみAuと表記されます。',
      es: 'El oro (número atómico 79) toma su símbolo Au del término latino Aurum.',
    },
  },
  {
    id: 'core_m4',
    packId: 'core-classic',
    category: 'literature',
    difficulty: 2,
    correctIndex: 3,
    text: {
      vi: 'Đại thi hào Nguyễn Du đã sáng tác kiệt tác "Truyện Kiều" theo thể thơ nào?',
      en: 'In which traditional Vietnamese poetic meter did Nguyen Du compose "The Tale of Kieu"?',
      ja: 'ベトナムの国民的詩人グエン・ズーが『金雲翹（キエウ伝）』を詠んだ詩型はどれですか？',
      es: '¿En qué métrica poética tradicional vietnamita escribió Nguyen Du "La historia de Kieu"?',
    },
    options: {
      vi: ['Thất ngôn bát cú', 'Song thất lục bát', 'Ngũ ngôn tứ tuyệt', 'Lục bát'],
      en: ['Seven-syllable octave', 'Double seven-six-eight', 'Five-syllable quatrain', 'Luc bat (Six-eight)'],
      ja: ['七言律詩', '双七六八体', '五言絶句', '六八体（ルックバット）'],
      es: ['Octava heptasílaba', 'Doble siete-seis-ocho', 'Cuarteta pentasílaba', 'Luc bat (seis-ocho)'],
    },
    hint: {
      vi: 'Thể thơ dân tộc gồm các cặp câu luân phiên 6 chữ và 8 chữ.',
      en: 'It alternates lines of six and eight syllables across 3,254 verses.',
      ja: '6音節と8音節の句が交互に続くベトナム固有の詩型です。',
      es: 'Alterna versos de seis y ocho sílabas a lo largo de 3.254 líneas.',
    },
    explanation: {
      vi: 'Truyện Kiều gồm 3.254 câu thơ lục bát bằng chữ Nôm, là đỉnh cao của văn học cổ điển Việt Nam.',
      en: 'Composed of 3,254 lines in luc bat meter, The Tale of Kieu is the pinnacle of Vietnamese classical literature.',
      ja: '3,254行の六八体で綴られた『キエウ伝』はベトナム古典文学の最高峰です。',
      es: 'Con 3.254 versos en metro luc bat, es la obra cumbre de la literatura clásica vietnamita.',
    },
  },
  {
    id: 'core_m5',
    packId: 'core-classic',
    category: 'technology',
    difficulty: 2,
    correctIndex: 0,
    text: {
      vi: 'Ai là người phát minh ra World Wide Web (WWW) vào năm 1989 tại CERN?',
      en: 'Who invented the World Wide Web (WWW) in 1989 while working at CERN?',
      ja: '1989年にCERNでWorld Wide Web（WWW）を発明したのは誰ですか？',
      es: '¿Quién inventó la World Wide Web (WWW) en 1989 mientras trabajaba en el CERN?',
    },
    options: {
      vi: ['Tim Berners-Lee', 'Alan Turing', 'Vint Cerf', 'Linus Torvalds'],
      en: ['Tim Berners-Lee', 'Alan Turing', 'Vint Cerf', 'Linus Torvalds'],
      ja: ['ティム・バーナーズ＝リー', 'アラン・チューリング', 'ヴィント・サーフ', 'リーナス・トーバルズ'],
      es: ['Tim Berners-Lee', 'Alan Turing', 'Vint Cerf', 'Linus Torvalds'],
    },
    hint: {
      vi: 'Nhà khoa học máy tính người Anh này cũng thiết kế giao thức HTTP và ngôn ngữ HTML đầu tiên.',
      en: 'This British computer scientist also created the first HTTP protocol and HTML specification.',
      ja: '最初のHTTPプロトコルとHTMLを設計した英国の計算機科学者です。',
      es: 'Este científico británico también diseñó el primer protocolo HTTP y HTML.',
    },
    explanation: {
      vi: 'Sir Tim Berners-Lee đề xuất hệ thống siêu văn bản toàn cầu năm 1989 và đưa trang web đầu tiên hoạt động năm 1991.',
      en: 'Sir Tim Berners-Lee proposed the Web in 1989 and published the very first website in August 1991.',
      ja: 'ティム・バーナーズ＝リーは1989年にWWWを提唱し、1991年に世界初のウェブサイトを公開しました。',
      es: 'Sir Tim Berners-Lee propuso la Web en 1989 y lanzó el primer sitio web en 1991.',
    },
  },
  {
    id: 'core_m6',
    packId: 'core-classic',
    category: 'nature',
    difficulty: 2,
    correctIndex: 2,
    text: {
      vi: 'Quá trình thực vật sử dụng ánh sáng mặt trời để tổng hợp chất hữu cơ gọi là gì?',
      en: 'What process do green plants use to convert sunlight into chemical energy?',
      ja: '植物が太陽光を利用して有機物を合成する働きを何と呼びますか？',
      es: '¿Cómo se llama el proceso por el cual las plantas convierten la luz solar en energía química?',
    },
    options: {
      vi: ['Hô hấp tế bào', 'Lên men', 'Quang hợp', 'Thẩm thấu'],
      en: ['Cellular respiration', 'Fermentation', 'Photosynthesis', 'Osmosis'],
      ja: ['細胞呼吸', '発酵', '光合成', '浸透'],
      es: ['Respiración celular', 'Fermentación', 'Fotosíntesis', 'Ósmosis'],
    },
    hint: {
      vi: 'Quá trình này diễn ra trong lục lạp và giải phóng khí oxy vào khí quyển.',
      en: 'It takes place in chloroplasts and releases oxygen into the atmosphere.',
      ja: '葉緑体で行われ、大気中に酸素を放出します。',
      es: 'Ocurre en los cloroplastos y libera oxígeno a la atmósfera.',
    },
    explanation: {
      vi: 'Quang hợp chuyển hóa CO₂ và nước thành glucose và oxy nhờ năng lượng ánh sáng mặt trời.',
      en: 'Photosynthesis converts carbon dioxide and water into glucose and oxygen using light energy.',
      ja: '光合成は光エネルギーで二酸化炭素と水からブドウ糖と酸素を生成します。',
      es: 'La fotosíntesis transforma el CO₂ y el agua en glucosa y oxígeno mediante la luz solar.',
    },
  },
  {
    id: 'core_h1',
    packId: 'core-classic',
    category: 'science',
    difficulty: 3,
    correctIndex: 1,
    text: {
      vi: 'Nhà khoa học nữ nào là người duy nhất trong lịch sử từng giành 2 giải Nobel ở hai lĩnh vực khoa học khác nhau?',
      en: 'Who is the only person in history to win Nobel Prizes in two different scientific fields?',
      ja: '歴史上唯一、異なる2つの科学分野でノーベル賞を受賞した人物は誰ですか？',
      es: '¿Quién es la única persona en la historia ganadora del Premio Nobel en dos disciplinas científicas distintas?',
    },
    options: {
      vi: ['Rosalind Franklin', 'Marie Curie', 'Ada Lovelace', 'Dorothy Hodgkin'],
      en: ['Rosalind Franklin', 'Marie Curie', 'Ada Lovelace', 'Dorothy Hodgkin'],
      ja: ['ロザリンド・フランクリン', 'マリ・キュリー', 'エイダ・ラブレス', 'ドロシー・ホジキン'],
      es: ['Rosalind Franklin', 'Marie Curie', 'Ada Lovelace', 'Dorothy Hodgkin'],
    },
    hint: {
      vi: 'Bà giành giải Nobel Vật lý năm 1903 và Nobel Hóa học năm 1911.',
      en: 'She won Physics in 1903 and Chemistry in 1911 for discovering polonium and radium.',
      ja: '1903年に物理学賞、1911年に化学賞を受賞しました。',
      es: 'Ganó el Nobel de Física en 1903 y el de Química en 1911.',
    },
    explanation: {
      vi: 'Marie Curie là người duy nhất nhận Nobel ở hai ngành khoa học tự nhiên (Vật lý & Hóa học) với công trình về phóng xạ.',
      en: 'Marie Curie remains the sole laureate honored in two distinct sciences—Physics (1903) and Chemistry (1911).',
      ja: 'マリ・キュリーは放射線研究により物理学賞と化学賞の2冠を達成した唯一の人物です。',
      es: 'Marie Curie es la única persona premiada en dos ciencias diferentes por sus hallazgos sobre radiactividad.',
    },
  },
  {
    id: 'core_h2',
    packId: 'core-classic',
    category: 'geography',
    difficulty: 3,
    correctIndex: 3,
    text: {
      vi: 'Điểm sâu nhất đã được đo đạc trên đại dương Trái Đất nằm ở rãnh đại dương nào?',
      en: 'In which oceanic trench is Challenger Deep, the deepest known point on Earth, located?',
      ja: '地球の海洋で最も深い「チャレンジャー海淵」はどの海溝にありますか？',
      es: '¿En qué fosa oceánica se encuentra el abismo Challenger, el punto más profundo de la Tierra?',
    },
    options: {
      vi: ['Rãnh Tonga', 'Rãnh Puerto Rico', 'Rãnh Java', 'Rãnh Mariana'],
      en: ['Tonga Trench', 'Puerto Rico Trench', 'Java Trench', 'Mariana Trench'],
      ja: ['トンガ海溝', 'プエルトリコ海溝', 'ジャワ海溝', 'マリアナ海溝'],
      es: ['Fosa de Tonga', 'Fosa de Puerto Rico', 'Fosa de Java', 'Fosa de las Marianas'],
    },
    hint: {
      vi: 'Nằm ở phía tây Thái Bình Dương, với độ sâu gần 11.000 mét dưới mực nước biển.',
      en: 'Located in the western Pacific Ocean, plunging nearly 11,000 meters below sea level.',
      ja: '西太平洋に位置し、水深は約11,000メートルに達します。',
      es: 'Situada en el Pacífico occidental, alcanza casi 11.000 metros de profundidad.',
    },
    explanation: {
      vi: 'Vực Challenger thuộc Rãnh Mariana có độ sâu khoảng 10.920–10.984 mét, sâu hơn cả chiều cao đỉnh Everest.',
      en: 'Challenger Deep in the Mariana Trench reaches roughly 10,935 meters—deeper than Mount Everest is tall.',
      ja: 'マリアナ海溝のチャレンジャー海淵は水深約10,920mで、エベレスト山がすっぽり沈む深さです。',
      es: 'El abismo Challenger en la Fosa de las Marianas supera los 10.900 metros de profundidad.',
    },
  },
  {
    id: 'core_h3',
    packId: 'core-classic',
    category: 'history',
    difficulty: 3,
    correctIndex: 0,
    text: {
      vi: 'Hiệp ước nào ký năm 1215 tại Anh được xem là nền móng đầu tiên của chủ nghĩa lập hiến hiện đại?',
      en: 'Which 1215 English royal charter is regarded as a cornerstone of modern constitutional law?',
      ja: '1215年にイングランドで制定され、近代立憲主義の礎とされる憲章は何ですか？',
      es: '¿Qué carta real inglesa de 1215 se considera pilar del derecho constitucional moderno?',
    },
    options: {
      vi: ['Magna Carta (Đại Hiến Chương)', 'Hiệp ước Westphalia', 'Tuyên ngôn Nhân quyền 1789', 'Hiệp ước Versailles'],
      en: ['Magna Carta', 'Peace of Westphalia', 'Declaration of Rights', 'Treaty of Versailles'],
      ja: ['マグナ・カルタ（大憲章）', 'ヴェストファーレン条約', '人権宣言', 'ヴェルサイユ条約'],
      es: ['Carta Magna', 'Paz de Westfalia', 'Declaración de Derechos', 'Tratado de Versalles'],
    },
    hint: {
      vi: 'Vua John của nước Anh đã phải đóng dấu chấp thuận văn kiện này tại Runnymede.',
      en: 'King John of England sealed this document at Runnymede under pressure from barons.',
      ja: 'ジョン王が貴族の要求を受けてラニーミードで承認しました。',
      es: 'El rey Juan I de Inglaterra la selló en Runnymede ante los barones.',
    },
    explanation: {
      vi: 'Magna Carta (1215) lần đầu đặt nguyên tắc nhà vua cũng phải tuân thủ pháp luật và bảo vệ quyền xét xử công bằng.',
      en: 'Magna Carta established the principle that even the monarch is subject to the rule of law.',
      ja: 'マグナ・カルタは「王といえども法の下にある」という法の支配の原則を確立しました。',
      es: 'La Carta Magna instauró el principio de que incluso el monarca está sometido a la ley.',
    },
  },
  {
    id: 'core_h4',
    packId: 'core-classic',
    category: 'technology',
    difficulty: 3,
    correctIndex: 2,
    text: {
      vi: 'Trong khoa học máy tính, bài toán "P vs NP" thuộc danh sách giải thưởng nổi tiếng nào?',
      en: 'In computer science, the "P vs NP" problem belongs to which prestigious list of unsolved problems?',
      ja: '計算機科学の難問「P対NP問題」は、どの有名な未解決問題リストに含まれていますか？',
      es: 'En informática, ¿a qué prestigiosa lista de problemas abiertos pertenece "P vs NP"?',
    },
    options: {
      vi: ['23 bài toán Hilbert', 'Giải thưởng Fields', '7 Bài toán Thiên niên kỷ Clay', 'Giải thưởng Abel'],
      en: ['Hilbert’s 23 Problems', 'Fields Medal List', 'Clay Millennium Prize Problems', 'Abel Prize Set'],
      ja: ['ヒルベルトの23の問題', 'フィールズ賞課題', 'ミレニアム懸賞問題', 'アーベル賞課題'],
      es: ['Los 23 problemas de Hilbert', 'Lista de la Medalla Fields', 'Problemas del Milenio (Clay)', 'Problemas del Premio Abel'],
    },
    hint: {
      vi: 'Viện Toán học Clay trao giải 1 triệu USD cho lời giải đúng của mỗi bài toán trong danh sách này.',
      en: 'The Clay Mathematics Institute offers a $1 million prize for solving each problem on this list.',
      ja: 'クレイ数学研究所が各問題の解決に100万ドルの懸賞金をかけています。',
      es: 'El Instituto Clay ofrece un millón de dólares por resolver cada uno de sus siete problemas.',
    },
    explanation: {
      vi: 'P vs NP là một trong 7 Bài toán Thiên niên kỷ do Viện Toán học Clay công bố năm 2000 và vẫn chưa có lời giải.',
      en: 'Announced in 2000 by the Clay Mathematics Institute, P vs NP remains one of six unsolved Millennium Prize Problems.',
      ja: '2000年に発表された7つのミレニアム懸賞問題の一つで、現在も未解決です。',
      es: 'Anunciado en el año 2000 por el Instituto Clay, sigue siendo uno de los grandes enigmas matemáticos.',
    },
  },
  {
    id: 'core_h5',
    packId: 'core-classic',
    category: 'culture',
    difficulty: 3,
    correctIndex: 1,
    text: {
      vi: 'Bản giao hưởng số 9 của Ludwig van Beethoven phổ nhạc từ bài thơ "Ode to Joy" của nhà thơ nào?',
      en: 'Ludwig van Beethoven’s Symphony No. 9 sets the poem "Ode to Joy" by which German poet?',
      ja: 'ベートーヴェンの交響曲第9番『歓喜の歌』の歌詞は、どのドイツ詩人の詩に基づいていますか？',
      es: '¿De qué poeta alemán es el poema "Oda a la Alegría" usado en la Novena Sinfonía de Beethoven?',
    },
    options: {
      vi: ['Johann Wolfgang von Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Maria Rilke'],
      en: ['Johann Wolfgang von Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Maria Rilke'],
      ja: ['ヨハン・ヴォルフガング・フォン・ゲーテ', 'フリードリヒ・シラー', 'ハインリヒ・ハイネ', 'ライナー・マリア・リルケ'],
      es: ['Johann Wolfgang von Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Maria Rilke'],
    },
    hint: {
      vi: 'Ông là bạn thân của Goethe và là tác giả vở kịch "Wilhelm Tell".',
      en: 'A close friend of Goethe, he also wrote the play "William Tell".',
      ja: 'ゲーテの親友であり、戯曲『ウィリアム・テル』の作者でもあります。',
      es: 'Amigo cercano de Goethe y autor de la obra teatral "Guillermo Tell".',
    },
    explanation: {
      vi: 'Friedrich Schiller sáng tác "An die Freude" năm 1785; Beethoven đưa vào chương 4 Giao hưởng số 9 năm 1824.',
      en: 'Friedrich Schiller wrote "An die Freude" in 1785, which Beethoven immortalized in his 1824 choral finale.',
      ja: 'フリードリヒ・シラーが1785年に書いた詩を、ベートーヴェンが1824年の第9交響曲に採用しました。',
      es: 'Friedrich Schiller escribió el poema en 1785 y Beethoven lo inmortalizó en 1824.',
    },
  },
  {
    id: 'core_h6',
    packId: 'core-classic',
    category: 'science',
    difficulty: 3,
    correctIndex: 2,
    text: {
      vi: 'Hằng số nào trong vật lý lượng tử liên hệ năng lượng photon với tần số của nó (E = hf)?',
      en: 'Which fundamental constant links a photon’s energy to its frequency in E = hf?',
      ja: '量子物理学において光子のエネルギーと振動数を結びつける定数（E = hf）は何ですか？',
      es: '¿Qué constante fundamental relaciona la energía de un fotón con su frecuencia (E = hf)?',
    },
    options: {
      vi: ['Hằng số Boltzmann', 'Hằng số Avogadro', 'Hằng số Planck', 'Hằng số hấp dẫn Newton'],
      en: ['Boltzmann constant', 'Avogadro constant', 'Planck constant', 'Gravitational constant'],
      ja: ['ボルツマン定数', 'アボガドロ定数', 'プランク定数', '万有引力定数'],
      es: ['Constante de Boltzmann', 'Constante de Avogadro', 'Constante de Planck', 'Constante gravitacional'],
    },
    hint: {
      vi: 'Đặt theo tên nhà vật lý người Đức Max Planck — cha đẻ thuyết lượng tử.',
      en: 'Named after German physicist Max Planck, the founder of quantum theory.',
      ja: '量子論の父マックス・プランクの名を冠した定数です。',
      es: 'Lleva el nombre del físico alemán Max Planck, padre de la teoría cuántica.',
    },
    explanation: {
      vi: 'Hằng số Planck (h ≈ 6,626 × 10⁻³⁴ J·s) là nền tảng của cơ học lượng tử hiện đại.',
      en: 'The Planck constant (h ≈ 6.626 × 10⁻³⁴ J·s) defines the fundamental scale of quantum mechanics.',
      ja: 'プランク定数（h ≈ 6.626×10⁻³⁴ J·s）は現代量子力学の基礎定数です。',
      es: 'La constante de Planck (h ≈ 6,626 × 10⁻³⁴ J·s) es un pilar de la mecánica cuántica.',
    },
  },

  // ================= WEEKLY PACK 48: WONDERS & HISTORY (9 QUESTIONS) =================
  {
    id: 'w48_e1',
    packId: 'weekly-w48',
    category: 'geography',
    difficulty: 1,
    correctIndex: 0,
    text: {
      vi: 'Quần thể đền cổ Angkor Wat nổi tiếng nằm ở quốc gia nào?',
      en: 'In which country is the ancient temple complex of Angkor Wat located?',
      ja: '世界遺産アンコール・ワットはどの国にありますか？',
      es: '¿En qué país se encuentra el antiguo complejo de templos de Angkor Wat?',
    },
    options: {
      vi: ['Campuchia', 'Thái Lan', 'Lào', 'Indonesia'],
      en: ['Cambodia', 'Thailand', 'Laos', 'Indonesia'],
      ja: ['カンボジア', 'タイ', 'ラオス', 'インドネシア'],
      es: ['Camboya', 'Tailandia', 'Laos', 'Indonesia'],
    },
    hint: {
      vi: 'Hình bóng ngôi đền xuất hiện ngay trên quốc kỳ của đất nước này.',
      en: 'The temple silhouette appears directly on the country’s national flag.',
      ja: 'この国の国旗の中央にも描かれています。',
      es: 'Su silueta figura en el centro de la bandera nacional del país.',
    },
    explanation: {
      vi: 'Angkor Wat ở tỉnh Siem Reap, Campuchia là công trình tôn giáo có diện tích lớn nhất thế giới.',
      en: 'Located in Siem Reap, Cambodia, Angkor Wat is the largest religious monument on Earth.',
      ja: 'カンボジアのシェムリアップに位置し、世界最大級の宗教建築物です。',
      es: 'Situado en Siem Reap, Camboya, es el monumento religioso más extenso del mundo.',
    },
  },
  {
    id: 'w48_e2',
    packId: 'weekly-w48',
    category: 'history',
    difficulty: 1,
    correctIndex: 2,
    text: {
      vi: 'Nền văn minh cổ đại nào đã xây dựng các Kim tự tháp Giza vĩ đại?',
      en: 'Which ancient civilization built the Great Pyramids of Giza?',
      ja: 'ギザの大ピラミッドを建設した古代文明はどれですか？',
      es: '¿Qué civilización antigua construyó las Grandes Pirámides de Guiza?',
    },
    options: {
      vi: ['La Mã cổ đại', 'Lưỡng Hà', 'Ai Cập cổ đại', 'Maya'],
      en: ['Ancient Rome', 'Mesopotamia', 'Ancient Egypt', 'Maya'],
      ja: ['古代ローマ', 'メソポタミア', '古代エジプト', 'マヤ'],
      es: ['Antigua Roma', 'Mesopotamia', 'Antiguo Egipto', 'Maya'],
    },
    hint: {
      vi: 'Nền văn minh này phát triển rực rỡ dọc theo đôi bờ sông Nile.',
      en: 'This civilization flourished along the banks of the Nile River.',
      ja: 'ナイル川流域で栄えたファラオの文明です。',
      es: 'Floreció a lo largo de las riberas del río Nilo.',
    },
    explanation: {
      vi: 'Đại Kim tự tháp Giza được xây dựng khoảng năm 2560 TCN cho Pharaon Khufu và là kỳ quan cổ đại duy nhất còn nguyên vẹn.',
      en: 'Built around 2560 BCE for Pharaoh Khufu, it is the oldest and only surviving Ancient Wonder.',
      ja: '紀元前2560年頃にクフ王のため建設され、古代世界の七不思議で唯一現存します。',
      es: 'Construida hacia el 2560 a. C. para el faraón Keops, es la única maravilla antigua que perdura.',
    },
  },
  {
    id: 'w48_e3',
    packId: 'weekly-w48',
    category: 'geography',
    difficulty: 1,
    correctIndex: 1,
    text: {
      vi: 'Vịnh Hạ Long của Việt Nam nằm thuộc tỉnh nào?',
      en: 'In which Vietnamese province is UNESCO World Heritage site Ha Long Bay located?',
      ja: 'ベトナムの世界遺産ハロン湾はどの省にありますか？',
      es: '¿En qué provincia de Vietnam se ubica la Bahía de Ha Long?',
    },
    options: {
      vi: ['Ninh Bình', 'Quảng Ninh', 'Khánh Hòa', 'Quảng Bình'],
      en: ['Ninh Binh', 'Quang Ninh', 'Khanh Hoa', 'Quang Binh'],
      ja: ['ニンビン省', 'クアンニン省', 'カインホア省', 'クアンビン省'],
      es: ['Ninh Binh', 'Quang Ninh', 'Khanh Hoa', 'Quang Binh'],
    },
    hint: {
      vi: 'Tỉnh ven biển Đông Bắc Việt Nam nổi tiếng với mỏ than và hơn 1.600 hòn đảo đá vôi.',
      en: 'A northeastern coastal province famed for over 1,600 limestone karsts.',
      ja: '1,600以上の石灰岩の島々が浮かぶベトナム北東部の沿岸省です。',
      es: 'Provincia costera del noreste famosa por sus más de 1.600 islotes de piedra caliza.',
    },
    explanation: {
      vi: 'Vịnh Hạ Long thuộc tỉnh Quảng Ninh, được UNESCO công nhận Di sản Thiên nhiên Thế giới nhiều lần.',
      en: 'Ha Long Bay sits in Quang Ninh Province and has been recognized multiple times by UNESCO.',
      ja: 'クアンニン省にあるハロン湾はユネスコ世界自然遺産に登録されています。',
      es: 'La Bahía de Ha Long está en Quang Ninh y es Patrimonio Natural de la Humanidad por la UNESCO.',
    },
  },
  {
    id: 'w48_m1',
    packId: 'weekly-w48',
    category: 'history',
    difficulty: 2,
    correctIndex: 3,
    text: {
      vi: 'Thành cổ Machu Picchu trên dãy Andes được xây dựng bởi đế chế nào?',
      en: 'Which empire built the mountain citadel of Machu Picchu high in the Andes?',
      ja: 'アンデス山脈の空中都市マチュ・ピチュを築いた帝国はどれですか？',
      es: '¿Qué imperio construyó la ciudadela andina de Machu Picchu?',
    },
    options: {
      vi: ['Đế chế Aztec', 'Đế chế Maya', 'Đế chế Olmec', 'Đế chế Inca'],
      en: ['Aztec Empire', 'Maya Empire', 'Olmec Empire', 'Inca Empire'],
      ja: ['アステカ帝国', 'マヤ文明', 'オルメカ文明', 'インカ帝国'],
      es: ['Imperio azteca', 'Imperio maya', 'Cultura olmeca', 'Imperio inca'],
    },
    hint: {
      vi: 'Đế chế rộng lớn nhất châu Mỹ thời tiền Colombo, có kinh đô tại Cusco (Peru).',
      en: 'The largest empire in pre-Columbian America, centered at Cusco in modern Peru.',
      ja: '現在のペルー・クスコを都とした南米最大の先コロンブス期帝国です。',
      es: 'El mayor imperio precolombino de América, con capital en Cuzco (Perú).',
    },
    explanation: {
      vi: 'Machu Picchu được hoàng đế Pachacuti của đế chế Inca xây dựng vào khoảng thế kỷ 15 ở độ cao 2.430 mét.',
      en: 'Built in the 15th century under Inca Emperor Pachacuti at 2,430 meters elevation.',
      ja: '15世紀にインカ皇帝パチャクテクによって標高2,430mの尾根に築かれました。',
      es: 'Erigida en el siglo XV bajo el emperador inca Pachacútec a 2.430 metros de altitud.',
    },
  },
  {
    id: 'w48_m2',
    packId: 'weekly-w48',
    category: 'geography',
    difficulty: 2,
    correctIndex: 1,
    text: {
      vi: 'Thành phố cổ Petra khắc vào vách đá màu hồng nằm ở quốc gia nào?',
      en: 'The rose-red rock-cut ancient city of Petra is located in which country?',
      ja: 'バラ色の岩山を彫って造られた古代都市ペトラはどの国にありますか？',
      es: '¿En qué país se encuentra la antigua ciudad tallada en roca de Petra?',
    },
    options: {
      vi: ['Ai Cập', 'Jordan', 'Oman', 'Morocco'],
      en: ['Egypt', 'Jordan', 'Oman', 'Morocco'],
      ja: ['エジプト', 'ヨルダン', 'オマーン', 'モロッコ'],
      es: ['Egipto', 'Jordania', 'Omán', 'Marruecos'],
    },
    hint: {
      vi: 'Từng là kinh đô của vương quốc Nabataea ở Trung Đông, giáp biển Chết.',
      en: 'Once the capital of the Nabataean Kingdom in the Middle East.',
      ja: 'かつてナバテア王国の首都として栄えた中東の国にあります。',
      es: 'Fue la capital del reino nabateo en Oriente Próximo.',
    },
    explanation: {
      vi: 'Petra nằm ở miền nam Jordan, nổi tiếng với mặt tiền Al-Khazneh (Kho Báu) tạc trực tiếp vào núi đá sa thạch.',
      en: 'Petra in southern Jordan is renowned for Al-Khazneh, carved straight into sandstone cliffs.',
      ja: 'ヨルダン南部のペトラは砂岩の崖に彫られたエル・ハズネで世界的に有名です。',
      es: 'Petra, al sur de Jordania, destaca por su fachada de El Tesoro esculpida en arenisca.',
    },
  },
  {
    id: 'w48_m3',
    packId: 'weekly-w48',
    category: 'history',
    difficulty: 2,
    correctIndex: 0,
    text: {
      vi: 'Con tàu vũ trụ nào đã đưa con người lần đầu tiên đặt chân lên Mặt Trăng năm 1969?',
      en: 'Which spacecraft carried the first humans to land on the Moon in July 1969?',
      ja: '1969年に人類初の月面着陸を達成した宇宙船はどれですか？',
      es: '¿Qué misión espacial llevó a los primeros seres humanos a la Luna en 1969?',
    },
    options: {
      vi: ['Apollo 11', 'Apollo 13', 'Voyager 1', 'Vostok 1'],
      en: ['Apollo 11', 'Apollo 13', 'Voyager 1', 'Vostok 1'],
      ja: ['アポロ11号', 'アポロ13号', 'ボイジャー1号', 'ボストーク1号'],
      es: ['Apolo 11', 'Apolo 13', 'Voyager 1', 'Vostok 1'],
    },
    hint: {
      vi: 'Phi hành đoàn gồm Neil Armstrong, Buzz Aldrin và Michael Collins.',
      en: 'Its crew consisted of Neil Armstrong, Buzz Aldrin, and Michael Collins.',
      ja: 'ニール・アームストロング、バズ・オルドリンらが搭乗しました。',
      es: 'Sus tripulantes fueron Neil Armstrong, Buzz Aldrin y Michael Collins.',
    },
    explanation: {
      vi: 'Ngày 20/7/1969, mô-đun Eagle của Apollo 11 đáp xuống Biển Tĩnh Lặng trên Mặt Trăng.',
      en: 'On July 20, 1969, Apollo 11’s lunar module Eagle landed at the Sea of Tranquility.',
      ja: '1969年7月20日、アポロ11号の月着陸船イーグルが静かの海に着陸しました。',
      es: 'El 20 de julio de 1969, el módulo Eagle del Apolo 11 alunizó en el Mar de la Tranquilidad.',
    },
  },
  {
    id: 'w48_h1',
    packId: 'weekly-w48',
    category: 'history',
    difficulty: 3,
    correctIndex: 2,
    text: {
      vi: 'Tấm bia Rosetta nổi tiếng giúp giải mã chữ tượng hình Ai Cập được tìm thấy năm 1799 có khắc mấy loại văn tự?',
      en: 'How many scripts are inscribed on the Rosetta Stone that unlocked Egyptian hieroglyphs?',
      ja: 'エジプトのヒエログリフ解読の鍵となったロゼッタ・ストーンには何種類の文字が刻まれていますか？',
      es: '¿En cuántas escrituras está grabado el decreto de la Piedra de Rosetta?',
    },
    options: {
      vi: ['2 loại văn tự', '4 loại văn tự', '3 loại văn tự', '5 loại văn tự'],
      en: ['2 scripts', '4 scripts', '3 scripts', '5 scripts'],
      ja: ['2種類', '4種類', '3種類', '5種類'],
      es: ['2 escrituras', '4 escrituras', '3 escrituras', '5 escrituras'],
    },
    hint: {
      vi: 'Gồm chữ tượng hình Ai Cập, chữ bình dân Demotic và tiếng Hy Lạp cổ đại.',
      en: 'Hieroglyphic, Demotic, and Ancient Greek appear side by side.',
      ja: '神聖文字、民衆文字、古代ギリシャ文字の3段構成です。',
      es: 'Combina jeroglífico egipcio, escritura demótica y griego antiguo.',
    },
    explanation: {
      vi: 'Nhờ đối chiếu 3 văn tự trên bia Rosetta, Jean-François Champollion đã giải mã thành công chữ tượng hình năm 1822.',
      en: 'Comparing the three scripts allowed Jean-François Champollion to decipher hieroglyphs in 1822.',
      ja: '3種類の文字の対照により、1822年にシャンポリオンが解読に成功しました。',
      es: 'Comparar las tres escrituras permitió a Champollion descifrar los jeroglíficos en 1822.',
    },
  },
  {
    id: 'w48_h2',
    packId: 'weekly-w48',
    category: 'geography',
    difficulty: 3,
    correctIndex: 1,
    text: {
      vi: 'Quốc gia nào trên thế giới có nhiều múi giờ nhất nếu tính cả các vùng lãnh thổ hải ngoại?',
      en: 'Which country spans the most time zones when overseas territories are included?',
      ja: '海外領土を含めた場合、世界で最も多くのタイムゾーンを持つ国はどこですか？',
      es: '¿Qué país abarca más husos horarios incluyendo sus territorios de ultramar?',
    },
    options: {
      vi: ['Nga', 'Pháp', 'Hoa Kỳ', 'Canada'],
      en: ['Russia', 'France', 'United States', 'Canada'],
      ja: ['ロシア', 'フランス', 'アメリカ合衆国', 'カナダ'],
      es: ['Rusia', 'Francia', 'Estados Unidos', 'Canadá'],
    },
    hint: {
      vi: 'Đất nước châu Âu này có các lãnh thổ rải khắp từ Thái Bình Dương, Ấn Độ Dương đến Caribe.',
      en: 'This European nation administers overseas departments across the Pacific, Indian, and Atlantic Oceans.',
      ja: '太平洋からカリブ海、インド洋まで世界各地に海外県・海外領土を有します。',
      es: 'Esta nación europea posee territorios repartidos por el Pacífico, el Índico y el Caribe.',
    },
    explanation: {
      vi: 'Pháp trải dài qua 12 múi giờ khác nhau (nhiều hơn Nga với 11 múi giờ) nhờ các vùng lãnh thổ hải ngoại.',
      en: 'France spans 12 time zones worldwide—one more than Russia’s 11 contiguous zones.',
      ja: 'フランスは海外領土を含めて12の標準時帯を持ち、ロシア（11）を上回ります。',
      es: 'Francia abarca 12 husos horarios en total, superando los 11 de Rusia.',
    },
  },
  {
    id: 'w48_h3',
    packId: 'weekly-w48',
    category: 'history',
    difficulty: 3,
    correctIndex: 0,
    text: {
      vi: 'Hoàng thành Thăng Long tại Hà Nội được UNESCO công nhận là Di sản Văn hóa Thế giới vào năm nào?',
      en: 'In what year was the Imperial Citadel of Thang Long in Hanoi inscribed as a UNESCO World Heritage Site?',
      ja: 'ハノイのタンロン遺跡がユネスコ世界文化遺産に登録されたのは何年ですか？',
      es: '¿En qué año fue declarada Patrimonio de la Humanidad la Ciudadela Imperial de Thang Long?',
    },
    options: {
      vi: ['Năm 2010', 'Năm 2005', 'Năm 2014', 'Năm 1999'],
      en: ['2010', '2005', '2014', '1999'],
      ja: ['2010年', '2005年', '2014年', '1999年'],
      es: ['2010', '2005', '2014', '1999'],
    },
    hint: {
      vi: 'Đúng vào dịp đại lễ kỷ niệm 1000 năm Thăng Long – Hà Nội (1010–2010).',
      en: 'It coincided with the 1,000th anniversary of Thang Long–Hanoi.',
      ja: 'タンロン＝ハノイ遷都1000周年の節目の年です。',
      es: 'Coincidió con el milenario de la fundación de Thang Long-Hanói.',
    },
    explanation: {
      vi: 'Ngày 31/7/2010, Ủy ban Di sản Thế giới UNESCO chính thức công nhận Khu trung tâm Hoàng thành Thăng Long.',
      en: 'Inscribed on July 31, 2010, celebrating a millennium of Vietnamese imperial history.',
      ja: '2010年7月31日、ハノイ遷都1000年を記念する年に世界遺産登録されました。',
      es: 'Fue inscrita el 31 de julio de 2010, conmemorando mil años de historia imperial.',
    },
  },

  // ================= WEEKLY PACK 49: SCIENCE & COSMOS (9 QUESTIONS) =================
  {
    id: 'w49_e1',
    packId: 'weekly-w49',
    category: 'science',
    difficulty: 1,
    correctIndex: 2,
    text: {
      vi: 'Loại khí nào chiếm tỷ lệ lớn nhất trong bầu khí quyển Trái Đất?',
      en: 'Which gas makes up the largest percentage of Earth’s atmosphere?',
      ja: '地球の大気で最も大きな割合を占める気体は何ですか？',
      es: '¿Qué gas representa el mayor porcentaje de la atmósfera terrestre?',
    },
    options: {
      vi: ['Oxy', 'Carbon dioxide', 'Nitơ', 'Argon'],
      en: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'],
      ja: ['酸素', '二酸化炭素', '窒素', 'アルゴン'],
      es: ['Oxígeno', 'Dióxido de carbono', 'Nitrógeno', 'Argón'],
    },
    hint: {
      vi: 'Khí này chiếm khoảng 78% thể tích không khí khô.',
      en: 'It accounts for roughly 78% of dry air by volume.',
      ja: '乾燥空気の約78%を占めています。',
      es: 'Constituye aproximadamente el 78% del aire seco.',
    },
    explanation: {
      vi: 'Khí quyển Trái Đất gồm khoảng 78% Nitơ, 21% Oxy và 1% các khí khác như Argon và CO₂.',
      en: 'Earth’s atmosphere is about 78% nitrogen, 21% oxygen, and 1% argon and trace gases.',
      ja: '地球の大気は窒素約78%、酸素約21%、その他約1%で構成されています。',
      es: 'La atmósfera contiene cerca de 78% de nitrógeno, 21% de oxígeno y 1% de otros gases.',
    },
  },
  {
    id: 'w49_e2',
    packId: 'weekly-w49',
    category: 'science',
    difficulty: 1,
    correctIndex: 1,
    text: {
      vi: 'Cơ quan nào trong cơ thể người đảm nhiệm vai trò bơm máu đi khắp hệ tuần hoàn?',
      en: 'Which organ pumps blood throughout the human circulatory system?',
      ja: '人体の循環系で全身に血液を送り出す臓器は何ですか？',
      es: '¿Qué órgano bombea la sangre a través del sistema circulatorio humano?',
    },
    options: {
      vi: ['Phổi', 'Tim', 'Gan', 'Thận'],
      en: ['Lungs', 'Heart', 'Liver', 'Kidneys'],
      ja: ['肺', '心臓', '肝臓', '腎臓'],
      es: ['Pulmones', 'Corazón', 'Hígado', 'Riñones'],
    },
    hint: {
      vi: 'Cơ quan cơ rỗng này đập trung bình khoảng 100.000 lần mỗi ngày.',
      en: 'This muscular organ beats roughly 100,000 times every day.',
      ja: '1日におよそ10万回拍動する筋肉の臓器です。',
      es: 'Late alrededor de 100.000 veces al día.',
    },
    explanation: {
      vi: 'Trái tim có 4 ngăn bơm máu giàu oxy từ phổi tới mọi tế bào trong cơ thể.',
      en: 'The four-chambered heart circulates oxygenated blood to every organ and tissue.',
      ja: '4つの部屋を持つ心臓が酸素を含んだ血液を全身へ循環させます。',
      es: 'El corazón de cuatro cavidades impulsa la sangre oxigenada a todo el cuerpo.',
    },
  },
  {
    id: 'w49_e3',
    packId: 'weekly-w49',
    category: 'technology',
    difficulty: 1,
    correctIndex: 0,
    text: {
      vi: 'Trong công nghệ thông tin, "CPU" là viết tắt của cụm từ tiếng Anh nào?',
      en: 'In computing, what does the acronym "CPU" stand for?',
      ja: 'コンピュータ用語の「CPU」は何の略ですか？',
      es: 'En informática, ¿qué significan las siglas "CPU"?',
    },
    options: {
      vi: ['Central Processing Unit', 'Computer Personal Unit', 'Core Power Utility', 'Central Program Usage'],
      en: ['Central Processing Unit', 'Computer Personal Unit', 'Core Power Utility', 'Central Program Usage'],
      ja: ['Central Processing Unit', 'Computer Personal Unit', 'Core Power Utility', 'Central Program Usage'],
      es: ['Central Processing Unit', 'Computer Personal Unit', 'Core Power Utility', 'Central Program Usage'],
    },
    hint: {
      vi: 'Được ví như "bộ não trung tâm" thực thi các lệnh tính toán của máy tính.',
      en: 'Known as the central processor executing program instructions.',
      ja: 'コンピュータの命令を実行する「中央処理装置」のことです。',
      es: 'Es la unidad central de procesamiento encargada de ejecutar las instrucciones.',
    },
    explanation: {
      vi: 'CPU (Central Processing Unit — Bộ xử lý trung tâm) xử lý các phép tính số học, logic và điều khiển hệ thống.',
      en: 'The Central Processing Unit handles arithmetic, logic, and control operations in a computer.',
      ja: 'CPU（中央処理装置）は演算や制御を担うコンピュータの中核部品です。',
      es: 'La Unidad Central de Procesamiento ejecuta las operaciones lógicas y aritméticas del equipo.',
    },
  },
  {
    id: 'w49_m1',
    packId: 'weekly-w49',
    category: 'science',
    difficulty: 2,
    correctIndex: 3,
    text: {
      vi: 'Ánh sáng từ Mặt Trời mất khoảng bao lâu để truyền tới Trái Đất?',
      en: 'Approximately how long does sunlight take to travel from the Sun to Earth?',
      ja: '太陽の光が地球に届くまでにおよそどのくらいかかりますか？',
      es: '¿Cuánto tarda aproximadamente la luz del Sol en llegar a la Tierra?',
    },
    options: {
      vi: ['8 giây', '80 giây', '24 phút', '8 phút 20 giây'],
      en: ['8 seconds', '80 seconds', '24 minutes', '8 minutes 20 seconds'],
      ja: ['約8秒', '約80秒', '約24分', '約8分20秒'],
      es: ['8 segundos', '80 segundos', '24 minutos', '8 minutos y 20 segundos'],
    },
    hint: {
      vi: 'Khoảng cách trung bình là 150 triệu km, còn tốc độ ánh sáng là ~300.000 km/giây.',
      en: 'Divide 150 million km by the speed of light (~300,000 km/s) to get roughly 500 seconds.',
      ja: '約1億5000万kmを光速（秒速約30万km）で割ると約500秒になります。',
      es: 'Divide 150 millones de km entre 300.000 km/s: unos 500 segundos.',
    },
    explanation: {
      vi: 'Với khoảng cách 1 AU (~149,6 triệu km), ánh sáng mất khoảng 499 giây (8 phút 19 giây) để tới Trái Đất.',
      en: 'Across 149.6 million km, sunlight takes roughly 499 seconds—about 8 minutes and 20 seconds.',
      ja: '太陽と地球の平均距離1.5億kmを光は約499秒（約8分20秒）かけて進みます。',
      es: 'A lo largo de 149,6 millones de km, la luz solar tarda unos 499 segundos (8 min 20 s).',
    },
  },
  {
    id: 'w49_m2',
    packId: 'weekly-w49',
    category: 'technology',
    difficulty: 2,
    correctIndex: 1,
    text: {
      vi: 'Kính viễn vọng không gian James Webb (JWST) quan sát vũ trụ chủ yếu ở dải bức xạ nào?',
      en: 'In which wavelength band does the James Webb Space Telescope primarily observe the universe?',
      ja: 'ジェイムズ・ウェッブ宇宙望遠鏡（JWST）は主にどの波長帯で宇宙を観測しますか？',
      es: '¿En qué banda del espectro observa principalmente el telescopio espacial James Webb?',
    },
    options: {
      vi: ['Tia X', 'Hồng ngoại', 'Tia Gamma', 'Sóng vô tuyến dài'],
      en: ['X-rays', 'Infrared', 'Gamma rays', 'Long radio waves'],
      ja: ['X線', '赤外線', 'ガンマ線', '長波ラジオ'],
      es: ['Rayos X', 'Infrarrojo', 'Rayos gamma', 'Ondas de radio largas'],
    },
    hint: {
      vi: 'Dải sóng này cho phép nhìn xuyên qua các đám mây bụi vũ trụ và quan sát các thiên hà sơ khai.',
      en: 'This wavelength penetrates cosmic dust clouds to reveal early galaxies.',
      ja: '宇宙の塵を見通し、初期宇宙の銀河を捉えるのに適した波長です。',
      es: 'Permite atravesar nubes de polvo cósmico y observar galaxias primigenias.',
    },
    explanation: {
      vi: 'JWST tối ưu cho phổ hồng ngoại gần và trung, giúp nhìn thấy ánh sáng dịch chuyển đỏ từ các thiên hà đầu tiên.',
      en: 'JWST specializes in near- and mid-infrared astronomy to detect redshifted light from the earliest galaxies.',
      ja: 'JWSTは近・中間赤外線観測に特化し、誕生間もない銀河からの赤方偏移光を捉えます。',
      es: 'El JWST observa en infrarrojo cercano y medio para captar luz de las primeras galaxias.',
    },
  },
  {
    id: 'w49_m3',
    packId: 'weekly-w49',
    category: 'nature',
    difficulty: 2,
    correctIndex: 2,
    text: {
      vi: 'Kim loại nào là kim loại duy nhất ở trạng thái lỏng trong điều kiện nhiệt độ phòng tiêu chuẩn?',
      en: 'Which metal is liquid at standard room temperature?',
      ja: '標準的な室温で液体として存在する唯一の金属はどれですか？',
      es: '¿Qué metal es líquido a temperatura ambiente estándar?',
    },
    options: {
      vi: ['Chì', 'Kẽm', 'Thủy ngân', 'Thiếc'],
      en: ['Lead', 'Zinc', 'Mercury', 'Tin'],
      ja: ['鉛', '亜鉛', '水銀', 'スズ'],
      es: ['Plomo', 'Zinc', 'Mercurio', 'Estaño'],
    },
    hint: {
      vi: 'Ký hiệu hóa học là Hg, trước đây thường dùng trong nhiệt kế cổ điển.',
      en: 'Its chemical symbol is Hg and it was historically used inside thermometers.',
      ja: '元素記号はHgで、古くは温度計に使われていました。',
      es: 'Su símbolo es Hg y se utilizaba tradicionalmente en termómetros.',
    },
    explanation: {
      vi: 'Thủy ngân (Hg) nóng chảy ở -38,83°C nên luôn ở thể lỏng tại nhiệt độ phòng.',
      en: 'Mercury melts at -38.83°C, making it the only metallic element liquid at standard room temperature.',
      ja: '水銀の融点は-38.83℃のため、常温で液体となります。',
      es: 'El mercurio se funde a -38,83 °C, por lo que permanece líquido a temperatura ambiente.',
    },
  },
  {
    id: 'w49_h1',
    packId: 'weekly-w49',
    category: 'science',
    difficulty: 3,
    correctIndex: 0,
    text: {
      vi: 'Công nghệ chỉnh sửa gen chính xác CRISPR-Cas9 lấy cảm hứng từ hệ miễn dịch tự nhiên của sinh vật nào?',
      en: 'CRISPR-Cas9 gene editing was adapted from a natural defense system found in which organisms?',
      ja: 'ゲノム編集技術CRISPR-Cas9は、どの生物が持つ自然の免疫機構に由来しますか？',
      es: '¿De qué organismos procede el sistema inmunitario natural en el que se basa CRISPR-Cas9?',
    },
    options: {
      vi: ['Vi khuẩn (Bacteria)', 'Nấm men', 'Tảo biển', 'Động vật lưỡng cư'],
      en: ['Bacteria', 'Yeast', 'Sea algae', 'Amphibians'],
      ja: ['細菌（バクテリア）', '酵母', '海藻', '両生類'],
      es: ['Bacterias', 'Levaduras', 'Algas marinas', 'Anfibios'],
    },
    hint: {
      vi: 'Các sinh vật đơn bào nhân sơ này dùng CRISPR để ghi nhớ và cắt DNA của virus tấn công chúng.',
      en: 'These prokaryotes use CRISPR sequences to remember and slice invading viral DNA.',
      ja: '原核生物がウイルス（ファージ）のDNAを記憶・切断する防御機構です。',
      es: 'Estos procariotas emplean CRISPR para reconocer y cortar el ADN de virus invasores.',
    },
    explanation: {
      vi: 'Emmanuelle Charpentier và Jennifer Doudna giành giải Nobel Hóa học 2020 nhờ phát triển kéo cắt gen CRISPR-Cas9 từ vi khuẩn.',
      en: 'Emmanuelle Charpentier and Jennifer Doudna won the 2020 Chemistry Nobel for adapting bacterial CRISPR-Cas9.',
      ja: '細菌の免疫機構を応用したCRISPR-Cas9により、2020年ノーベル化学賞が授与されました。',
      es: 'Charpentier y Doudna ganaron el Nobel de Química 2020 al adaptar este mecanismo bacteriano.',
    },
  },
  {
    id: 'w49_h2',
    packId: 'weekly-w49',
    category: 'science',
    difficulty: 3,
    correctIndex: 3,
    text: {
      vi: 'Mặt trăng nào của Sao Thổ nổi tiếng với bầu khí quyển dày đặc và các hồ hydrocarbon lỏng trên bề mặt?',
      en: 'Which moon of Saturn features a dense atmosphere and surface lakes of liquid hydrocarbons?',
      ja: '濃い大気と液体炭化水素の湖を持つことで知られる土星の衛星はどれですか？',
      es: '¿Qué luna de Saturno posee una atmósfera densa y lagos de hidrocarburos líquidos?',
    },
    options: {
      vi: ['Europa', 'Ganymede', 'Phobos', 'Titan'],
      en: ['Europa', 'Ganymede', 'Phobos', 'Titan'],
      ja: ['エウロパ', 'ガニメデ', 'フォボス', 'タイタン'],
      es: ['Europa', 'Ganímedes', 'Fobos', 'Titán'],
    },
    hint: {
      vi: 'Đây là vệ tinh lớn nhất của Sao Thổ, nơi tàu đổ bộ Huygens đáp xuống năm 2005.',
      en: 'Saturn’s largest moon, where the ESA Huygens probe landed in 2005.',
      ja: '2005年にホイヘンス探査機が着陸した土星最大の衛星です。',
      es: 'Es la mayor luna de Saturno, donde aterrizó la sonda Huygens en 2005.',
    },
    explanation: {
      vi: 'Titan là vệ tinh duy nhất trong Hệ Mặt Trời có khí quyển dày giàu nitơ và chu trình mưa – hồ metan lỏng.',
      en: 'Titan is the only moon with a dense nitrogen-rich atmosphere and stable liquid methane seas.',
      ja: 'タイタンは太陽系で唯一、濃い大気と液体メタンの海を持つ衛星です。',
      es: 'Titán es la única luna del Sistema Solar con atmósfera densa y mares de metano líquido.',
    },
  },
  {
    id: 'w49_h3',
    packId: 'weekly-w49',
    category: 'technology',
    difficulty: 3,
    correctIndex: 1,
    text: {
      vi: 'Đơn vị cơ bản của thông tin trong máy tính lượng tử có thể ở trạng thái chồng chập gọi là gì?',
      en: 'What is the basic unit of quantum information capable of superposition in a quantum computer?',
      ja: '量子コンピュータにおいて重ね合わせ状態をとれる情報の基本単位は何ですか？',
      es: '¿Cómo se llama la unidad básica de información capaz de superposición en computación cuántica?',
    },
    options: {
      vi: ['Byte', 'Qubit', 'Transistor', 'Voxel'],
      en: ['Byte', 'Qubit', 'Transistor', 'Voxel'],
      ja: ['バイト', '量子ビット（Qubit）', 'トランジスタ', 'ボクセル'],
      es: ['Byte', 'Cúbit (Qubit)', 'Transistor', 'Vóxel'],
    },
    hint: {
      vi: 'Là từ ghép giữa "Quantum" và "Bit".',
      en: 'A portmanteau combining "quantum" and "bit".',
      ja: '「Quantum」と「Bit」を組み合わせた言葉です。',
      es: 'Combina las palabras inglesas "quantum" y "bit".',
    },
    explanation: {
      vi: 'Khác với bit cổ điển chỉ mang giá trị 0 hoặc 1, qubit có thể biểu diễn chồng chập cả hai trạng thái cùng lúc.',
      en: 'Unlike a classical bit limited to 0 or 1, a qubit exists in a coherent superposition of states.',
      ja: '0か1の古典ビットと異なり、量子ビットは両状態の重ね合わせを表現できます。',
      es: 'A diferencia del bit clásico, un cúbit puede encontrarse en superposición cuántica de 0 y 1.',
    },
  },

  // ================= WEEKLY PACK 50: CULTURE, ARTS & SPORTS (9 QUESTIONS) =================
  {
    id: 'w50_e1',
    packId: 'weekly-w50',
    category: 'sports',
    difficulty: 1,
    correctIndex: 1,
    text: {
      vi: 'Thế vận hội Olympic hiện đại đầu tiên năm 1896 được tổ chức tại thành phố nào?',
      en: 'Which city hosted the first modern Olympic Games in 1896?',
      ja: '1896年に第1回近代オリンピックが開催された都市はどこですか？',
      es: '¿Qué ciudad albergó los primeros Juegos Olímpicos modernos en 1896?',
    },
    options: {
      vi: ['Paris', 'Athens', 'London', 'Rome'],
      en: ['Paris', 'Athens', 'London', 'Rome'],
      ja: ['パリ', 'アテネ', 'ロンドン', 'ローマ'],
      es: ['París', 'Atenas', 'Londres', 'Roma'],
    },
    hint: {
      vi: 'Thủ đô của Hy Lạp — cái nôi của Thế vận hội cổ đại.',
      en: 'The capital of Greece, birthplace of the ancient Olympics.',
      ja: '古代オリンピック発祥の地、ギリシャの首都です。',
      es: 'La capital de Grecia, cuna de los juegos antiguos.',
    },
    explanation: {
      vi: 'Athens đăng cai kỳ Olympic hiện đại đầu tiên vào tháng 4/1896 với 14 quốc gia tham dự.',
      en: 'Athens welcomed 14 nations to the inaugural modern Olympic Games in April 1896.',
      ja: '1896年4月、アテネで14カ国が参加して第1回近代五輪が開かれました。',
      es: 'Atenas inauguró la era olímpica moderna en abril de 1896 con 14 países participantes.',
    },
  },
  {
    id: 'w50_e2',
    packId: 'weekly-w50',
    category: 'culture',
    difficulty: 1,
    correctIndex: 0,
    text: {
      vi: 'Nghệ thuật gấp giấy truyền thống nổi tiếng của Nhật Bản có tên là gì?',
      en: 'What is the traditional Japanese art of paper folding called?',
      ja: '日本の伝統的な紙を折る芸術を何と呼びますか？',
      es: '¿Cómo se llama el arte tradicional japonés de plegar papel?',
    },
    options: {
      vi: ['Origami', 'Ikebana', 'Kabuki', 'Bonsai'],
      en: ['Origami', 'Ikebana', 'Kabuki', 'Bonsai'],
      ja: ['折り紙（Origami）', '生け花', '歌舞伎', '盆栽'],
      es: ['Origami', 'Ikebana', 'Kabuki', 'Bonsái'],
    },
    hint: {
      vi: 'Trong tiếng Nhật, "ori" nghĩa là gấp và "kami" nghĩa là giấy.',
      en: 'Derived from Japanese "ori" (folding) and "kami" (paper).',
      ja: '「折る」と「紙」を組み合わせた言葉です。',
      es: 'Proviene de "ori" (doblar) y "kami" (papel).',
    },
    explanation: {
      vi: 'Origami sử dụng kỹ thuật gấp hình học tinh tế để tạo nên hạc giấy, hoa và nhiều mô hình phức tạp mà không cần cắt dán.',
      en: 'Origami transforms flat sheets into sculptural forms like paper cranes using geometric folds.',
      ja: '折り紙は1枚の紙を折るだけで鶴などの造形を生み出す伝統文化です。',
      es: 'El origami crea figuras como grullas mediante pliegues geométricos sin usar tijeras ni pegamento.',
    },
  },
  {
    id: 'w50_e3',
    packId: 'weekly-w50',
    category: 'literature',
    difficulty: 1,
    correctIndex: 3,
    text: {
      vi: 'Tác phẩm thiếu nhi kinh điển "Dế Mèn phiêu lưu ký" là sáng tác của nhà văn Việt Nam nào?',
      en: 'Which Vietnamese author wrote the beloved children’s classic "Diary of a Cricket"?',
      ja: 'ベトナムの名作児童文学『コオロギの冒険』の作者は誰ですか？',
      es: '¿Qué escritor vietnamita creó el clásico infantil "Aventuras de un grillo"?',
    },
    options: {
      vi: ['Nam Cao', 'Ngô Tất Tố', 'Nguyễn Nhật Ánh', 'Tô Hoài'],
      en: ['Nam Cao', 'Ngo Tat To', 'Nguyen Nhat Anh', 'To Hoai'],
      ja: ['ナム・カオ', 'ゴ・タット・トー', 'グエン・ニャット・アイン', 'トー・ホアイ'],
      es: ['Nam Cao', 'Ngo Tat To', 'Nguyen Nhat Anh', 'To Hoai'],
    },
    hint: {
      vi: 'Ông viết tác phẩm này năm 1941 khi mới 21 tuổi; sách đã được dịch ra gần 40 thứ tiếng.',
      en: 'He penned the novel in 1941 at age 21; it has been translated into nearly 40 languages.',
      ja: '1941年に21歳で執筆し、約40言語に翻訳された代表作です。',
      es: 'La escribió en 1941 con 21 años y ha sido traducida a casi 40 idiomas.',
    },
    explanation: {
      vi: 'Nhà văn Tô Hoài (1920–2014) là cha đẻ của Dế Mèn phiêu lưu ký — biểu tượng văn học thiếu nhi Việt Nam.',
      en: 'To Hoai (1920–2014) created Diary of a Cricket, one of Vietnam’s most translated literary works.',
      ja: 'トー・ホアイの『コオロギの冒険』はベトナム児童文学の金字塔です。',
      es: 'To Hoai (1920-2014) dio vida a una de las obras vietnamitas más traducidas del mundo.',
    },
  },
  {
    id: 'w50_m1',
    packId: 'weekly-w50',
    category: 'sports',
    difficulty: 2,
    correctIndex: 2,
    text: {
      vi: 'Đội tuyển quốc gia nào hiện giữ kỷ lục vô địch FIFA World Cup bóng đá nam nhiều lần nhất (5 lần)?',
      en: 'Which national team holds the record for the most men’s FIFA World Cup titles (5)?',
      ja: '男子FIFAワールドカップで最多5回の優勝記録を持つ国はどこですか？',
      es: '¿Qué selección posee el récord de más títulos del Mundial masculino de la FIFA (5)?',
    },
    options: {
      vi: ['Đức', 'Argentina', 'Brazil', 'Ý'],
      en: ['Germany', 'Argentina', 'Brazil', 'Italy'],
      ja: ['ドイツ', 'アルゼンチン', 'ブラジル', 'イタリア'],
      es: ['Alemania', 'Argentina', 'Brasil', 'Italia'],
    },
    hint: {
      vi: 'Họ lên ngôi vào các năm 1958, 1962, 1970, 1994 và 2002.',
      en: 'They lifted the trophy in 1958, 1962, 1970, 1994, and 2002.',
      ja: '1958年、1962年、1970年、1994年、2002年に世界王者となりました。',
      es: 'Ganaron los torneos de 1958, 1962, 1970, 1994 y 2002.',
    },
    explanation: {
      vi: 'Brazil là đội tuyển duy nhất vô địch World Cup 5 lần và cũng là đội duy nhất góp mặt ở mọi vòng chung kết.',
      en: 'Brazil leads with 5 World Cup trophies and is the only nation to qualify for every tournament.',
      ja: 'ブラジルは最多5度の優勝を誇り、全大会に出場している唯一の国です。',
      es: 'Brasil suma 5 títulos mundiales y es la única selección presente en todas las ediciones.',
    },
  },
  {
    id: 'w50_m2',
    packId: 'weekly-w50',
    category: 'culture',
    difficulty: 2,
    correctIndex: 0,
    text: {
      vi: 'Loại hình âm nhạc truyền thống nào của Nam Bộ Việt Nam được UNESCO ghi danh Di sản văn hóa phi vật thể năm 2013?',
      en: 'Which traditional musical art of Southern Vietnam was recognized by UNESCO in 2013?',
      ja: '2013年にユネスコ無形文化遺産に登録されたベトナム南部の伝統音楽は何ですか？',
      es: '¿Qué música tradicional del sur de Vietnam fue reconocida por la UNESCO en 2013?',
    },
    options: {
      vi: ['Đờn ca tài tử', 'Quan họ Bắc Ninh', 'Ca trù', 'Nhã nhạc cung đình Huế'],
      en: ['Don ca tai tu', 'Quan ho Bac Ninh', 'Ca tru', 'Nha nhac Hue'],
      ja: ['ドン・カ・タイ・トゥ', 'クアンホ', 'カ・チュー', 'フエ宮廷雅楽'],
      es: ['Don ca tai tu', 'Quan ho Bac Ninh', 'Ca tru', 'Nha nhac de Hue'],
    },
    hint: {
      vi: 'Loại hình nhạc thính phòng dân gian gắn liền với đàn kìm, đàn tranh, đàn bầu và vùng sông nước miền Tây.',
      en: 'An intimate chamber music tradition from the Mekong Delta featuring zither and moon lute.',
      ja: 'メコンデルタ地域で親しまれる伝統的な室内楽です。',
      es: 'Música de cámara popular del delta del Mekong interpretada con cítara y laúd lunar.',
    },
    explanation: {
      vi: 'Nghệ thuật Đờn ca tài tử Nam Bộ được UNESCO công nhận ngày 5/12/2013 tại Baku, Azerbaijan.',
      en: 'Don ca tai tu of Southern Vietnam was inscribed on UNESCO’s Intangible Cultural Heritage list in December 2013.',
      ja: 'ベトナム南部のドン・カ・タイ・トゥは2013年12月にユネスコ無形文化遺産に登録されました。',
      es: 'El Don ca tai tu fue inscrito como Patrimonio Cultural Inmaterial de la Humanidad en diciembre de 2013.',
    },
  },
  {
    id: 'w50_m3',
    packId: 'weekly-w50',
    category: 'literature',
    difficulty: 2,
    correctIndex: 2,
    text: {
      vi: 'Tiểu thuyết khoa học viễn tưởng "Hai vạn dặm dưới đáy biển" là tác phẩm của nhà văn Pháp nào?',
      en: 'Which French novelist wrote the classic adventure "Twenty Thousand Leagues Under the Seas"?',
      ja: '名作SF小説『海底二万里』を書いたフランスの作家は誰ですか？',
      es: '¿Qué novelista francés escribió "Veinte mil leguas de viaje submarino"?',
    },
    options: {
      vi: ['Victor Hugo', 'Alexandre Dumas', 'Jules Verne', 'Antoine de Saint-Exupéry'],
      en: ['Victor Hugo', 'Alexandre Dumas', 'Jules Verne', 'Antoine de Saint-Exupéry'],
      ja: ['ヴィクトル・ユーゴー', 'アレクサンドル・デュマ', 'ジュール・ヴェルヌ', 'サン＝テグジュペリ'],
      es: ['Victor Hugo', 'Alexandre Dumas', 'Julio Verne', 'Antoine de Saint-Exupéry'],
    },
    hint: {
      vi: 'Ông cũng sáng tác "80 ngày vòng quanh thế giới" và tạo ra nhân vật Thuyền trưởng Nemo.',
      en: 'He also wrote "Around the World in Eighty Days" and created Captain Nemo.',
      ja: '『八十日間世界一周』の作者で、ネモ船長を生み出しました。',
      es: 'También escribió "La vuelta al mundo en ochenta días" y creó al capitán Nemo.',
    },
    explanation: {
      vi: 'Jules Verne xuất bản tác phẩm năm 1870, dự báo kỳ diệu về tàu ngầm điện Nautilus trước khi tàu ngầm hiện đại ra đời.',
      en: 'Published in 1870, Jules Verne’s Nautilus anticipated modern electric submarines decades ahead of time.',
      ja: '1870年発表の『海底二万里』は、現代の潜水艦を先取りする想像力で世界を魅了しました。',
      es: 'Publicada en 1870, la novela de Julio Verne anticipó los submarinos eléctricos modernos.',
    },
  },
  {
    id: 'w50_h1',
    packId: 'weekly-w50',
    category: 'sports',
    difficulty: 3,
    correctIndex: 1,
    text: {
      vi: 'Trong môn quần vợt, tay vợt nào cần vô địch cả 4 giải Úc Mở rộng, Pháp Mở rộng, Wimbledon và Mỹ Mở rộng trong cùng một năm dương lịch để đạt danh hiệu gì?',
      en: 'Winning the Australian Open, French Open, Wimbledon, and US Open in the same calendar year is known as what?',
      ja: 'テニスで同一年内に全豪・全仏・ウィンブルドン・全米の4大会をすべて制覇することを何と呼びますか？',
      es: 'En tenis, ¿cómo se denomina ganar los 4 torneos mayores en un mismo año natural?',
    },
    options: {
      vi: ['Masters Crown', 'Calendar Grand Slam', 'Super Tiebreak', 'Davis Sweep'],
      en: ['Masters Crown', 'Calendar Grand Slam', 'Super Tiebreak', 'Davis Sweep'],
      ja: ['マスターズクラウン', '年間グランドスラム', 'スーパータイブレーク', 'デビススイープ'],
      es: ['Corona Masters', 'Grand Slam del calendario', 'Súper Tiebreak', 'Barrido Davis'],
    },
    hint: {
      vi: 'Steffi Graf còn bổ sung thêm Huy chương Vàng Olympic 1988 để tạo nên "Golden Slam" độc nhất.',
      en: 'Steffi Graf famously added Olympic Gold in 1988 to achieve the only Golden Slam.',
      ja: 'シュテフィ・グラフは1988年に五輪金メダルも加え「年間ゴールデンスラム」を達成しました。',
      es: 'Steffi Graf añadió el oro olímpico en 1988 para lograr el único Golden Slam.',
    },
    explanation: {
      vi: 'Calendar Grand Slam (Grand Slam trong năm) là kỳ tích hiếm hoi mới chỉ có 5 tay vợt đánh đơn đạt được trong lịch sử.',
      en: 'Only five singles players in tennis history have achieved a Calendar Year Grand Slam.',
      ja: 'シングルスでの年間グランドスラム達成者はテニス史上わずか5名のみの偉業です。',
      es: 'Solo cinco tenistas individuales en la historia han conquistado un Grand Slam en un mismo año.',
    },
  },
  {
    id: 'w50_h2',
    packId: 'weekly-w50',
    category: 'culture',
    difficulty: 3,
    correctIndex: 3,
    text: {
      vi: 'Bộ phim châu Á không nói tiếng Anh nào lần đầu tiên trong lịch sử giành giải Oscar cho "Phim hay nhất" (Best Picture)?',
      en: 'Which non-English language film became the first in Oscar history to win Best Picture?',
      ja: 'アカデミー賞の歴史で初めて非英語作品として作品賞を受賞した映画はどれですか？',
      es: '¿Qué película de habla no inglesa fue la primera en ganar el Óscar a Mejor Película?',
    },
    options: {
      vi: ['Ngọa Hổ Tàng Long', 'Spirited Away', 'Roma', 'Ký Sinh Trùng (Parasite)'],
      en: ['Crouching Tiger, Hidden Dragon', 'Spirited Away', 'Roma', 'Parasite'],
      ja: ['グリーン・デスティニー', '千と千尋の神隠し', 'ROMA/ローマ', 'パラサイト 半地下の家族'],
      es: ['Tigre y dragón', 'El viaje de Chihiro', 'Roma', 'Parásitos'],
    },
    hint: {
      vi: 'Tác phẩm của đạo diễn Hàn Quốc Bong Joon-ho đoạt 4 tượng vàng Oscar năm 2020.',
      en: 'Directed by South Korea’s Bong Joon-ho, it swept four Oscars in February 2020.',
      ja: '韓国のポン・ジュノ監督が手掛け、2020年に4冠を達成しました。',
      es: 'Dirigida por el surcoreano Bong Joon-ho, arrasó con cuatro premios Óscar en 2020.',
    },
    explanation: {
      vi: 'Ký Sinh Trùng (Parasite) làm nên lịch sử tại Oscar lần thứ 92 khi giành cả Phim hay nhất lẫn Phim quốc tế xuất sắc nhất.',
      en: 'Parasite made history at the 92nd Academy Awards by winning Best Picture, Director, Original Screenplay, and International Feature.',
      ja: '『パラサイト』は第92回アカデミー賞で作品賞を含む4部門を制覇し歴史を塗り替えました。',
      es: 'Parásitos hizo historia en la 92.ª edición de los Óscar al conquistar cuatro estatuillas principales.',
    },
  },
  {
    id: 'w50_h3',
    packId: 'weekly-w50',
    category: 'literature',
    difficulty: 3,
    correctIndex: 0,
    text: {
      vi: 'Nhà văn Colombia Gabriel García Márquez là đại diện tiêu biểu nhất của dòng văn học nào với kiệt tác "Trăm năm cô đơn"?',
      en: 'Colombian Nobel laureate Gabriel García Márquez pioneered which literary movement with "One Hundred Years of Solitude"?',
      ja: '『百年の孤独』で知られるコロンビアのノーベル賞作家ガルシア＝マルケスが代表する文学思潮は何ですか？',
      es: '¿De qué corriente literaria es máximo exponente Gabriel García Márquez con "Cien años de soledad"?',
    },
    options: {
      vi: ['Chủ nghĩa hiện thực huyền ảo', 'Chủ nghĩa lãng mạn Đức', 'Chủ nghĩa hiện sinh', 'Chủ nghĩa siêu thực'],
      en: ['Magical Realism', 'German Romanticism', 'Existentialism', 'Surrealism'],
      ja: ['マジックリアリズム（魔術的リアリズム）', 'ドイツ・ロマン主義', '実存主義', 'シュルレアリスム'],
      es: ['Realismo mágico', 'Romanticismo alemán', 'Existencialismo', 'Surrealismo'],
    },
    hint: {
      vi: 'Phong cách kết hợp yếu tố kỳ ảo như điều bình thường trong đời sống hiện thực Mỹ Latinh.',
      en: 'A style weaving fantastical elements seamlessly into everyday Latin American reality.',
      ja: '日常の現実世界に幻想的な出来事を自然に織り込む文体です。',
      es: 'Integra elementos fantásticos con naturalidad dentro de la realidad cotidiana.',
    },
    explanation: {
      vi: 'Gabriel García Márquez đoạt Nobel Văn học năm 1982 và đưa Chủ nghĩa hiện thực huyền ảo (Magical Realism) vươn tầm thế giới.',
      en: 'Gabriel García Márquez won the 1982 Nobel Prize in Literature, cementing Magical Realism worldwide.',
      ja: '1982年にノーベル文学賞を受賞し、マジックリアリズムを世界文学へと押し上げました。',
      es: 'Ganador del Nobel en 1982, consolidó el realismo mágico en la literatura universal.',
    },
  },
];

export const ALL_QUESTIONS: Question[] = [
  ...BASE_QUESTIONS,
  ...EXTENDED_QUESTIONS,
  ...WAVE3_QUESTIONS,
  ...WAVE4_QUESTIONS,
  ...WAVE5_QUESTIONS,
  ...WAVE6_QUESTIONS,
  ...WAVE7_QUESTIONS,
];

export function getQuestionsForPacks(packIds: string[]): Question[] {
  const allowed = new Set(packIds.length > 0 ? packIds : ['core-classic']);
  const filtered = ALL_QUESTIONS.filter((q) => allowed.has(q.packId));
  return filtered.length >= 15 ? filtered : ALL_QUESTIONS.filter((q) => q.packId === 'core-classic');
}

export function build15QuestionRun(
  pool: Question[],
  recentIds: string[] = [],
  categoryFilter: QuestionCategory | 'all' = 'all'
): Question[] {
  const recentSet = new Set(recentIds);
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Prioritize unseen questions matching optional category filter
  const rankCandidates = (list: Question[]): Question[] => {
    const matching =
      categoryFilter === 'all' ? list : list.filter((q) => q.category === categoryFilter);
    const nonMatching =
      categoryFilter === 'all' ? [] : list.filter((q) => q.category !== categoryFilter);

    const freshMatching = shuffle(matching.filter((q) => !recentSet.has(q.id)));
    const seenMatching = shuffle(matching.filter((q) => recentSet.has(q.id)));
    const freshOther = shuffle(nonMatching.filter((q) => !recentSet.has(q.id)));
    const seenOther = shuffle(nonMatching.filter((q) => recentSet.has(q.id)));

    return [...freshMatching, ...seenMatching, ...freshOther, ...seenOther];
  };

  const pickTier = (tier: 1 | 2 | 3, count: number): Question[] => {
    const primary = rankCandidates(pool.filter((q) => q.difficulty === tier));
    const picked = primary.slice(0, count);
    if (picked.length < count) {
      const used = new Set(picked.map((q) => q.id));
      const fallback = rankCandidates(ALL_QUESTIONS.filter((q) => q.difficulty === tier));
      for (const q of fallback) {
        if (!used.has(q.id)) {
          picked.push(q);
          used.add(q.id);
          if (picked.length === count) break;
        }
      }
    }
    return picked;
  };

  return [
    ...pickTier(1, 5),
    ...pickTier(2, 5),
    ...pickTier(3, 5),
  ];
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDaily15QuestionRun(dateKey: string): Question[] {
  const rng = mulberry32(hashSeed(`tpdt-daily-${dateKey}`));
  const seededShuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const tier1 = seededShuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 1)).slice(0, 5);
  const tier2 = seededShuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 2)).slice(0, 5);
  const tier3 = seededShuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 3)).slice(0, 5);
  return [...tier1, ...tier2, ...tier3];
}

