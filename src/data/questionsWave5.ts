import type {
  DifficultyTier,
  Language,
  Question,
  QuestionCategory,
  QuestionPackMeta,
  SummitObstaclePuzzle,
  VisualSpec,
} from '../types/game.ts';

type L4 = Record<Language, string>;
type O4 = Record<Language, [string, string, string, string]>;

function makeQ(
  id: string,
  packId: string,
  category: QuestionCategory,
  difficulty: DifficultyTier,
  correctIndex: 0 | 1 | 2 | 3,
  text: L4,
  options: O4,
  hint: L4,
  explanation: L4,
  visual?: VisualSpec
): Question {
  return { id, packId, category, difficulty, correctIndex, text, options, hint, explanation, visual };
}

export const WAVE5_PACKS_META: QuestionPackMeta[] = [
  {
    id: 'weekly-w62',
    weekNumber: 62,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-04',
    questionCount: 15,
    sizeKb: 26,
    accentTag: 'culture',
    title: {
      vi: 'Tuần 62 · Audio Trivia: Giai Điệu, Hợp Âm & Mã Morse',
      en: 'Week 62 · Audio Trivia: Melodies, Chords & Morse',
      ja: '第62週・オーディオクイズ：名曲・和音＆モールス信号',
      es: 'Semana 62 · Trivia de Audio: Melodías, Acordes y Morse',
    },
    description: {
      vi: '15 câu hỏi nghe âm thanh tổng hợp trực tiếp (Web Audio Piano & Morse) hoạt động 100% Offline.',
      en: '15 live synthesized audio trivia challenges (Web Audio piano melodies, chords & Morse code) working 100% offline.',
      ja: 'Web Audioシンセによる名曲メロディ・和音・モールス信号の聴き分け15問（完全オフライン対応）。',
      es: '15 retos de audio sintetizado offline: melodías clásicas, acordes musicales y código Morse.',
    },
  },
  {
    id: 'weekly-w63',
    weekNumber: 63,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-04',
    questionCount: 15,
    sizeKb: 25,
    accentTag: 'science',
    title: {
      vi: 'Tuần 63 · Bảng Tuần Hoàn & Hóa Học Trực Quan (SVG)',
      en: 'Week 63 · Visual Periodic Table & Chemistry (SVG)',
      ja: '第63週・ビジュアル元素周期表＆化学（SVG）',
      es: 'Semana 63 · Tabla Periódica Visual y Química (SVG)',
    },
    description: {
      vi: '15 câu hỏi nhận diện nguyên tố hóa học qua thẻ nguyên tử SVG sắc nét, hợp kim và phản ứng kỳ diệu.',
      en: '15 visual periodic table element cards, atomic properties, noble gases, and chemistry breakthroughs.',
      ja: 'SVG元素カードで学ぶ周期表・原子番号・貴ガス・化学反応クイズ15問。',
      es: '15 tarjetas visuales de elementos químicos en SVG, propiedades atómicas y ciencia molecular.',
    },
  },
  {
    id: 'weekly-w64',
    weekNumber: 64,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-04',
    questionCount: 15,
    sizeKb: 25,
    accentTag: 'geography',
    title: {
      vi: 'Tuần 64 · Kỳ Quan Kiến Trúc & Di Sản Nhân Loại (SVG)',
      en: 'Week 64 · Architectural Landmarks & World Heritage',
      ja: '第64週・世界の名建築＆世界遺産ビジュアル',
      es: 'Semana 64 · Monumentos Arquitectónicos y Patrimonio',
    },
    description: {
      vi: '15 câu hỏi nhận diện hình bóng kỳ quan kiến trúc vector từ Chùa Một Cột, Tháp Eiffel đến Taj Mahal.',
      en: '15 silhouette landmark puzzles & UNESCO heritage icons from One Pillar Pagoda and Eiffel Tower to Taj Mahal.',
      ja: '一柱寺・エッフェル塔・タージマハルなど名建築シルエット＆世界遺産15問。',
      es: '15 siluetas arquitectónicas y tesoros de la UNESCO desde la Torre Eiffel hasta el Taj Mahal.',
    },
  },
  {
    id: 'weekly-w65',
    weekNumber: 65,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-04',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'technology',
    title: {
      vi: 'Tuần 65 · Kinh Tế Học, Tài Chính & Đầu Tư Hiện Đại',
      en: 'Week 65 · Economics, Finance & Modern Investing',
      ja: '第65週・経済学・金融＆現代投資リテラシー',
      es: 'Semana 65 · Economía, Finanzas e Inversión Moderna',
    },
    description: {
      vi: '15 câu hỏi về lãi kép, lạm phát, GDP, chỉ số chứng khoán, ngân hàng trung ương và tư duy tài chính.',
      en: '15 essential questions on compound interest, inflation, GDP, stock indices, central banks, and market theory.',
      ja: '複利・インフレ・GDP・株価指数・中央銀行など金融リテラシー15問。',
      es: '15 preguntas clave sobre interés compuesto, inflación, PIB, índices bursátiles y banca central.',
    },
  },
  {
    id: 'weekly-w66',
    weekNumber: 66,
    isCore: false,
    isNew: true,
    releasedAt: '2026-12-04',
    questionCount: 15,
    sizeKb: 24,
    accentTag: 'nature',
    title: {
      vi: 'Tuần 66 · Y Học, Cơ Thể Người & Dinh Dưỡng Khoa Học',
      en: 'Week 66 · Medicine, Human Anatomy & Nutrition',
      ja: '第66週・医学・人体解剖＆科学栄養学',
      es: 'Semana 66 · Medicina, Anatomía Humana y Nutrición',
    },
    description: {
      vi: '15 câu hỏi về hệ tuần hoàn, miễn dịch, thần kinh, vitamin và các phát minh y học cứu sống nhân loại.',
      en: '15 questions covering human anatomy, immunology, neuroscience, vitamins, and life-saving medical breakthroughs.',
      ja: '循環器・免疫・神経系・ビタミン・医学史の大発見をめぐる15問。',
      es: '15 preguntas sobre anatomía humana, inmunología, neurociencia, vitaminas e historia médica.',
    },
  },
];

export const WAVE5_QUESTIONS: Question[] = [
  // ================= WEEK 62: AUDIO TRIVIA (15 QUESTIONS) =================
  makeQ(
    'w62_1', 'weekly-w62', 'culture', 1, 0,
    {
      vi: 'Lắng nghe đoạn nhạc piano sau: Đây là giai điệu nổi tiếng trong tác phẩm nào của Beethoven?',
      en: 'Listen to the piano melody: Which famous Beethoven work features this theme?',
      ja: 'ピアノ旋律を聴いてください：ベートーヴェンのどの名曲の主題でしょうか？',
      es: 'Escucha la melodía al piano: ¿A qué famosa obra de Beethoven pertenece?',
    },
    {
      vi: ['Giao hưởng số 9 (Ode to Joy)', 'Ánh trăng (Moonlight Sonata)', 'Bản giao hưởng Đồng quê', 'Thư gửi Elise'],
      en: ['Symphony No. 9 (Ode to Joy)', 'Moonlight Sonata', 'Pastoral Symphony', 'Für Elise'],
      ja: ['交響曲第9番（歓喜の歌）', '月光ソナタ', '田園交響曲', 'エリーゼのために'],
      es: ['Sinfonía n.º 9 (Himno a la Alegría)', 'Sonata Claro de Luna', 'Sinfonía Pastoral', 'Para Elisa'],
    },
    {
      vi: 'Giai điệu này cũng là bài ca chính thức của Liên minh châu Âu.',
      en: 'This melody also serves as the official anthem of the European Union.',
      ja: '欧州連合（EU）の公式賛歌にも採用されています。',
      es: 'Esta melodía también es el himno oficial de la Unión Europea.',
    },
    {
      vi: 'Ode to Joy (Khải hoàn ca) nằm ở chương 4 bản Giao hưởng số 9 cung Rê thứ của Ludwig van Beethoven (1824).',
      en: 'Ode to Joy is the choral finale of Beethoven’s Symphony No. 9 in D minor, premiered in 1824.',
      ja: '「歓喜の歌」は1824年初演のベートーヴェン交響曲第9番第4楽章の主題です。',
      es: 'El Himno a la Alegría forma parte del cuarto movimiento de la Sinfonía n.º 9 de Beethoven (1824).',
    },
    { kind: 'audio', preset: 'ode_to_joy', label: 'Audio Clue · Piano Theme #1' }
  ),
  makeQ(
    'w62_2', 'weekly-w62', 'culture', 1, 1,
    {
      vi: 'Nghe chuỗi nốt piano mở đầu kinh điển này: Tên gọi phổ biến của tác phẩm là gì?',
      en: 'Listen to this iconic opening piano motif: What is the piece commonly called?',
      ja: 'この有名なピアノ導入部の曲名は何でしょう？',
      es: 'Escucha este famoso motivo inicial de piano: ¿Cómo se titula popularmente la pieza?',
    },
    {
      vi: ['Hành khúc Thổ Nhĩ Kỳ', 'Für Elise (Thư gửi Elise)', 'Hồ Thiên Nga', 'Bốn Mùa - Mùa Xuân'],
      en: ['Turkish March', 'Für Elise', 'Swan Lake', 'Four Seasons - Spring'],
      ja: ['トルコ行進曲', 'エリーゼのために', '白鳥の湖', '四季・春'],
      es: ['Marcha Turca', 'Para Elisa', 'El Lago de los Cisnes', 'La Primavera'],
    },
    {
      vi: 'Nốt mở đầu lặp đi lặp lại giữa nốt Mi (E5) và Rê thăng (D#5).',
      en: 'It opens with a famous oscillation between E5 and D#5.',
      ja: 'ミ（E5）とレ♯（D#5）の交互の旋律が特徴です。',
      es: 'Comienza con una famosa alternancia entre Mi (E5) y Re sostenido (D#5).',
    },
    {
      vi: 'Bagatelle số 25 cung La thứ (WoO 59), quen gọi là Für Elise, được Beethoven sáng tác khoảng năm 1810.',
      en: 'Bagatelle No. 25 in A minor (WoO 59), famously known as Für Elise, was composed by Beethoven around 1810.',
      ja: '「エリーゼのために」（バガテル第25番イ短調）は1810年頃に作曲されました。',
      es: 'La Bagatela n.º 25 en la menor, conocida como Para Elisa, fue compuesta por Beethoven hacia 1810.',
    },
    { kind: 'audio', preset: 'fur_elise', label: 'Audio Clue · Piano Motif #2' }
  ),
  makeQ(
    'w62_3', 'weekly-w62', 'culture', 1, 2,
    {
      vi: 'Nghe đoạn giai điệu quen thuộc sau: Mozart từng viết 12 biến tấu nổi tiếng dựa trên dân ca Pháp nào?',
      en: 'Listen to this familiar melody: Mozart wrote 12 famous variations on which tune?',
      ja: 'この親しみやすい旋律をもとにモーツァルトが12の変奏曲を書いた曲は？',
      es: 'Escucha esta conocida melodía: ¿Sobre qué tonada escribió Mozart 12 famosas variaciones?',
    },
    {
      vi: ['Frère Jacques', 'La Marseillaise', 'Twinkle, Twinkle, Little Star', 'Greensleeves'],
      en: ['Frère Jacques', 'La Marseillaise', 'Twinkle, Twinkle, Little Star', 'Greensleeves'],
      ja: ['フレール・ジャック', 'ラ・マルセイエーズ', 'きらきら星', 'グリーンスリーヴス'],
      es: ['Frère Jacques', 'La Marsellesa', 'Estrellita dónde estás (Twinkle)', 'Greensleeves'],
    },
    {
      vi: 'Bài hát thiếu nhi về những ngôi sao lấp lánh trên bầu trời đêm.',
      en: 'A nursery rhyme about shining stars in the night sky.',
      ja: '夜空に輝く星を歌った童謡です。',
      es: 'Una canción infantil sobre estrellas brillantes en el cielo.',
    },
    {
      vi: 'Giai điệu dân ca Pháp "Ah! vous dirai-je, maman" là nền tảng cho Twinkle, Twinkle, Little Star và bản biến tấu K.265 của Mozart.',
      en: 'The French melody "Ah! vous dirai-je, maman" became Twinkle, Twinkle, Little Star and inspired Mozart’s K.265 variations.',
      ja: 'フランス民謡「ああ、お母さん聞いて」は「きらきら星」として知られ、モーツァルトの変奏曲K.265の主題です。',
      es: 'La melodía francesa "Ah! vous dirai-je, maman" dio origen a Estrellita y a las variaciones K.265 de Mozart.',
    },
    { kind: 'audio', preset: 'twinkle', label: 'Audio Clue · Nursery Melody' }
  ),
  makeQ(
    'w62_4', 'weekly-w62', 'technology', 1, 0,
    {
      vi: 'Lắng nghe tín hiệu mã Morse (3 ngắn - 3 dài - 3 ngắn): Đây là mã cấp cứu quốc tế nào?',
      en: 'Listen to the Morse signal (3 short - 3 long - 3 short): Which international distress code is this?',
      ja: 'モールス信号（短3・長3・短3）を聴いてください：どの国際遭難信号でしょう？',
      es: 'Escucha la señal Morse (3 cortos - 3 largos - 3 cortos): ¿Qué código internacional de auxilio es?',
    },
    {
      vi: ['SOS', 'MAYDAY', 'CQD', 'PAN-PAN'],
      en: ['SOS', 'MAYDAY', 'CQD', 'PAN-PAN'],
      ja: ['SOS', 'メーデー', 'CQD', 'パンパン'],
      es: ['SOS', 'MAYDAY', 'CQD', 'PAN-PAN'],
    },
    {
      vi: 'Được viết thành · · · — — — · · · và cực kỳ dễ nhận ra qua sóng radio.',
      en: 'Written as · · · — — — · · · for instant recognition over noisy radio.',
      ja: '「・・・ーーー・・・」と表記される最も有名な遭難信号です。',
      es: 'Se escribe · · · — — — · · · para reconocerse fácilmente por radio.',
    },
    {
      vi: 'SOS (· · · — — — · · ·) được quy chuẩn hóa quốc tế năm 1906 vì tiết tấu đối xứng rõ ràng, không thể nhầm lẫn.',
      en: 'SOS (· · · — — — · · ·) was adopted internationally in 1906 purely for its unmistakable rhythmic pattern.',
      ja: 'SOSは覚えやすく誤認されにくい連続符号として1906年に国際基準となりました。',
      es: 'SOS fue adoptado internacionalmente en 1906 por su ritmo inconfundible en telegrafía.',
    },
    { kind: 'audio', preset: 'morse_sos', label: 'Audio Clue · Morse Signal #1' }
  ),
  makeQ(
    'w62_5', 'weekly-w62', 'culture', 1, 3,
    {
      vi: 'Nghe giai điệu quen thuộc này: Bản nhạc nào được hát nhiều nhất thế giới trong các dịp kỷ niệm cá nhân?',
      en: 'Listen to this universal tune: Which celebratory song is played here?',
      ja: 'この世界中で愛されるお祝いのメロディは何の曲でしょう？',
      es: 'Escucha esta melodía universal: ¿Qué canción de celebración suena aquí?',
    },
    {
      vi: ['Auld Lang Syne', 'Jingle Bells', 'We Are the Champions', 'Happy Birthday to You'],
      en: ['Auld Lang Syne', 'Jingle Bells', 'We Are the Champions', 'Happy Birthday to You'],
      ja: ['蛍の光', 'ジングルベル', '伝説のチャンピオン', 'ハッピー・バースデー・トゥ・ユー'],
      es: ['Auld Lang Syne', 'Jingle Bells', 'We Are the Champions', 'Cumpleaños Feliz'],
    },
    {
      vi: 'Thường vang lên ngay trước khoảnh khắc thổi nến bánh kem.',
      en: 'Always sung right before blowing out candles on a cake.',
      ja: 'ケーキのろうそくを吹き消す直前に歌われます。',
      es: 'Se canta justo antes de soplar las velas del pastel.',
    },
    {
      vi: 'Giai điệu "Happy Birthday to You" bắt nguồn từ bài "Good Morning to All" do hai chị em nhà Hill sáng tác năm 1893.',
      en: 'The melody of "Happy Birthday to You" originated from "Good Morning to All", composed by Patty and Mildred Hill in 1893.',
      ja: '原曲は1893年にヒル姉妹が作曲した「Good Morning to All」です。',
      es: 'La melodía de Cumpleaños Feliz proviene de "Good Morning to All", escrita por las hermanas Hill en 1893.',
    },
    { kind: 'audio', preset: 'happy_birthday', label: 'Audio Clue · Celebration Tune' }
  ),
  makeQ(
    'w62_6', 'weekly-w62', 'culture', 2, 1,
    {
      vi: 'Lắng nghe 4 nốt mở đầu hùng tráng ("ta-ta-ta-TAAA"): Đây là mở đầu bản giao hưởng nào?',
      en: 'Listen to the dramatic 4-note opening ("da-da-da-DUM"): Which symphony opens with this motif?',
      ja: '「ジャジャジャジャーン」の4音で始まる交響曲はどれでしょう？',
      es: 'Escucha el dramático motivo de 4 notas ("ta-ta-ta-TAA"): ¿Qué sinfonía comienza así?',
    },
    {
      vi: ['Giao hưởng số 40 (Mozart)', 'Giao hưởng số 5 (Beethoven)', 'Giao hưởng Thế giới mới (Dvořák)', 'Giao hưởng Định mệnh (Tchaikovsky)'],
      en: ['Symphony No. 40 (Mozart)', 'Symphony No. 5 (Beethoven)', 'New World Symphony (Dvořák)', 'Symphony No. 4 (Tchaikovsky)'],
      ja: ['交響曲第40番（モーツァルト）', '交響曲第5番「運命」（ベートーヴェン）', '新世界より（ドヴォルザーク）', '交響曲第4番（チャイコフスキー）'],
      es: ['Sinfonía n.º 40 (Mozart)', 'Sinfonía n.º 5 (Beethoven)', 'Sinfonía del Nuevo Mundo', 'Sinfonía n.º 4 (Chaikovski)'],
    },
    {
      vi: 'Còn được mệnh danh là "Bản giao hưởng Định mệnh" cung Đô thứ.',
      en: 'Composed in C minor and famously described as "fate knocking at the door".',
      ja: 'ハ短調で書かれ、「運命が扉を叩く音」として知られます。',
      es: 'Compuesta en do menor, descrita como "el destino llamando a la puerta".',
    },
    {
      vi: 'Giao hưởng số 5 cung Đô thứ Op. 67 của Beethoven (1808) sở hữu mô-típ 4 nốt nổi tiếng bậc nhất lịch sử âm nhạc.',
      en: 'Beethoven’s Symphony No. 5 in C minor, Op. 67 (1808), features arguably the most recognizable four-note motif in music.',
      ja: '1808年初演のベートーヴェン交響曲第5番ハ短調は音楽史上最も有名な4音動機を持ちます。',
      es: 'La Quinta Sinfonía en do menor de Beethoven (1808) posee uno de los motivos más célebres de la historia.',
    },
    { kind: 'audio', preset: 'fifth_symphony', label: 'Audio Clue · Dramatic Motif' }
  ),
  makeQ(
    'w62_7', 'weekly-w62', 'culture', 2, 0,
    {
      vi: 'Nghe chuỗi hợp âm Baroque du dương này: Ai là tác giả bản "Canon in D" bất hủ?',
      en: 'Listen to this serene Baroque progression: Who composed the timeless "Canon in D"?',
      ja: 'この美しいバロック旋律「カノン（ニ長調）」の作曲者は誰でしょう？',
      es: 'Escucha esta progresión barroca: ¿Quién compuso el inmortal "Canon en Re mayor"?',
    },
    {
      vi: ['Johann Pachelbel', 'Antonio Vivaldi', 'Johann Sebastian Bach', 'George Frideric Handel'],
      en: ['Johann Pachelbel', 'Antonio Vivaldi', 'Johann Sebastian Bach', 'George Frideric Handel'],
      ja: ['ヨハン・パッヘルベル', 'アントニオ・ヴィヴァルディ', 'J.S.バッハ', 'G.F.ヘンデル'],
      es: ['Johann Pachelbel', 'Antonio Vivaldi', 'Johann Sebastian Bach', 'Georg Friedrich Händel'],
    },
    {
      vi: 'Nhà soạn nhạc người Đức sống thế kỷ 17, tên bắt đầu bằng chữ P.',
      en: 'A 17th-century German Baroque composer whose surname begins with P.',
      ja: '17世紀ドイツのバロック作曲家です。',
      es: 'Compositor barroco alemán del siglo XVII cuyo apellido empieza con P.',
    },
    {
      vi: 'Johann Pachelbel sáng tác Canon cung Rê trưởng khoảng năm 1680; vòng hòa âm của tác phẩm truyền cảm hứng cho hàng trăm bản pop hiện đại.',
      en: 'Johann Pachelbel wrote Canon in D around 1680; its chord progression underlies hundreds of modern pop songs.',
      ja: 'パッヘルベルのカノンは1680年頃の作曲で、現代ポップスのコード進行にも多大な影響を与えました。',
      es: 'Johann Pachelbel compuso el Canon en Re hacia 1680 y su progresión inspira cientos de canciones pop.',
    },
    { kind: 'audio', preset: 'canon_d', label: 'Audio Clue · Baroque Canon' }
  ),
  makeQ(
    'w62_8', 'weekly-w62', 'culture', 2, 0,
    {
      vi: 'Lắng nghe hợp âm 3 nốt (Đô - Mi - Sol) vang lên cùng lúc: Đây là loại hợp âm nào?',
      en: 'Listen to this 3-note chord (C - E - G) sounding bright and resolved: What chord quality is it?',
      ja: '明るく安定した響きの3和音（ド・ミ・ソ）を聴いてください：何和音でしょう？',
      es: 'Escucha este acorde brillante de 3 notas (Do - Mi - Sol): ¿Qué tipo de tríada es?',
    },
    {
      vi: ['Hợp âm Trưởng (Major Triad)', 'Hợp âm Thứ (Minor Triad)', 'Hợp âm Giảm (Diminished)', 'Hợp âm Tăng (Augmented)'],
      en: ['Major Triad', 'Minor Triad', 'Diminished Triad', 'Augmented Triad'],
      ja: ['長三和音（メジャートライアド）', '短三和音（マイナートライアド）', '減三和音', '増三和音'],
      es: ['Tríada Mayor', 'Tríada Menor', 'Tríada Disminuida', 'Tríada Aumentada'],
    },
    {
      vi: 'Khoảng cách từ nốt gốc lên nốt giữa là quãng 3 trưởng (4 nửa cung), tạo cảm giác tươi sáng.',
      en: 'A major third (4 semitones) from the root gives it a bright, uplifting mood.',
      ja: '根音から長3度（4半音）上で、明るく晴れやかな響きになります。',
      es: 'Tiene una tercera mayor (4 semitonos) desde la tónica, produciendo un sonido alegre.',
    },
    {
      vi: 'Hợp âm Trưởng (C - E - G) gồm nốt gốc, quãng 3 trưởng (+4 bán cung) và quãng 5 đúng (+7 bán cung).',
      en: 'A major triad combines a root, a major third (+4 semitones), and a perfect fifth (+7 semitones).',
      ja: '長三和音は根音・長3度・完全5度から構成される最も基本的な和音です。',
      es: 'Una tríada mayor se forma con la tónica, una tercera mayor y una quinta justa.',
    },
    { kind: 'audio', preset: 'major_triad', label: 'Audio Clue · Triad Quality #1' }
  ),
  makeQ(
    'w62_9', 'weekly-w62', 'culture', 2, 1,
    {
      vi: 'Nghe hợp âm có sắc thái trầm lắng, man mác buồn (La - Đô - Mi): Đây là hợp âm gì?',
      en: 'Listen to this melancholic, introspective 3-note chord (A - C - E): What chord quality is it?',
      ja: '少し物悲しい響きの3和音（ラ・ド・ミ）を聴いてください：何和音でしょう？',
      es: 'Escucha este acorde melancólico de 3 notas (La - Do - Mi): ¿Qué tipo de acorde es?',
    },
    {
      vi: ['Hợp âm Trưởng (Major)', 'Hợp âm Thứ (Minor)', 'Hợp âm Treo (Sus4)', 'Hợp âm Quãng 5 (Power)'],
      en: ['Major Triad', 'Minor Triad', 'Suspended 4th (Sus4)', 'Power Chord'],
      ja: ['長三和音（メジャー）', '短三和音（マイナー）', 'サスフォー（Sus4）', 'パワーコード'],
      es: ['Tríada Mayor', 'Tríada Menor', 'Acorde Sus4', 'Power Chord'],
    },
    {
      vi: 'Nốt giữa chỉ cách nốt gốc 3 nửa cung (quãng 3 thứ), tạo màu sắc sâu lắng.',
      en: 'Its middle note sits a minor third (3 semitones) above the root.',
      ja: '根音から短3度（3半音）上が特徴で、哀愁を帯びた響きです。',
      es: 'La nota central está a una tercera menor (3 semitonos) de la tónica.',
    },
    {
      vi: 'Hợp âm La thứ (A - C - E) là hợp âm thứ tự nhiên không có dấu thăng giáng, mang âm sắc trầm ấm.',
      en: 'A minor (A - C - E) uses a minor third (+3 semitones) and perfect fifth (+7 semitones), evoking a darker tone.',
      ja: '短三和音は根音・短3度・完全5度で構成され、切なさや深みを表現します。',
      es: 'La menor (La - Do - Mi) combina tercera menor y quinta justa para lograr su carácter melancólico.',
    },
    { kind: 'audio', preset: 'minor_triad', label: 'Audio Clue · Triad Quality #2' }
  ),
  makeQ(
    'w62_10', 'weekly-w62', 'culture', 2, 2,
    {
      vi: 'Lắng nghe âm giai 5 nốt mang đậm âm hưởng Á Đông này: Tên gọi chuyên môn của nó là gì?',
      en: 'Listen to this 5-note scale iconic in East Asian and folk music: What is it called?',
      ja: '東アジアの伝統音楽や民謡に象徴的な5音音階の名前は何でしょう？',
      es: 'Escucha esta escala de 5 notas típica de la música tradicional asiática: ¿Cómo se llama?',
    },
    {
      vi: ['Âm giai Chromatic (12 nốt)', 'Âm giai Toàn cung (Whole-tone)', 'Âm giai Ngũ cung (Pentatonic)', 'Âm giai Dorian'],
      en: ['Chromatic Scale', 'Whole-tone Scale', 'Pentatonic Scale', 'Dorian Mode'],
      ja: ['半音階（クロマチック）', '全音音階（ホールトーン）', '五音音階（ペンタトニック）', 'ドリア旋法'],
      es: ['Escala Cromática', 'Escala de Tonos Enteros', 'Escala Pentatónica', 'Modo Dórico'],
    },
    {
      vi: 'Tiền tố "Penta-" trong tiếng Hy Lạp có nghĩa là số 5 (Hò - Xự - Xang - Xê - Cống).',
      en: 'The Greek prefix "penta-" means five (five notes per octave).',
      ja: 'ギリシャ語の「ペンタ（5）」に由来します。',
      es: 'El prefijo griego "penta-" significa cinco notas por octava.',
    },
    {
      vi: 'Âm giai Ngũ cung (Pentatonic: C-D-E-G-A) xuất hiện phổ biến trong âm nhạc dân tộc Việt Nam, Nhật Bản, Trung Hoa và nhạc Blues.',
      en: 'The Pentatonic scale (C-D-E-G-A) eliminates dissonant semitones and underpins Vietnamese, Japanese, Chinese folk, and Blues music.',
      ja: 'ペンタトニック（五音音階）は半音を含まず調和しやすいため、アジアの伝統音楽やブルースで広く使われます。',
      es: 'La escala pentatónica carece de semitonos tensos y es base de la música tradicional asiática y el blues.',
    },
    { kind: 'audio', preset: 'pentatonic', label: 'Audio Clue · Traditional Scale' }
  ),
  makeQ(
    'w62_11', 'weekly-w62', 'science', 3, 2,
    {
      vi: 'Nghe hai nốt cách nhau đúng 1 quãng tám (C4 lên C5): Tần số âm thanh thay đổi theo tỷ lệ nào?',
      en: 'Listen to two notes exactly one octave apart (C4 to C5): What is their frequency ratio?',
      ja: 'ちょうど1オクターブ離れた2音（C4→C5）の周波数比はいくつでしょう？',
      es: 'Escucha dos notas separadas por una octava exacta (Do4 a Do5): ¿Cuál es su relación de frecuencia?',
    },
    {
      vi: ['3 : 2 (tăng 1,5 lần)', '4 : 3 (tăng 1,33 lần)', '2 : 1 (tăng gấp đôi)', '5 : 4 (tăng 1,25 lần)'],
      en: ['3 : 2 (1.5×)', '4 : 3 (1.33×)', '2 : 1 (double)', '5 : 4 (1.25×)'],
      ja: ['3 : 2（1.5倍）', '4 : 3（1.33倍）', '2 : 1（2倍）', '5 : 4（1.25倍）'],
      es: ['3 : 2 (1,5×)', '4 : 3 (1,33×)', '2 : 1 (el doble)', '5 : 4 (1,25×)'],
    },
    {
      vi: 'Nếu nốt La4 (A4) chuẩn hòa nhạc là 440 Hz thì nốt La5 (A5) là 880 Hz.',
      en: 'If concert A4 vibrates at 440 Hz, then A5 vibrates at 880 Hz.',
      ja: '基準音のA4が440Hzのとき、1オクターブ上のA5は880Hzです。',
      es: 'Si La4 vibra a 440 Hz, entonces La5 vibra a 880 Hz.',
    },
    {
      vi: 'Tăng một quãng tám luôn nhân đôi tần số dao động (tỷ lệ 2:1); ví dụ C4 ≈ 261,63 Hz và C5 ≈ 523,25 Hz.',
      en: 'Going up one octave always doubles the acoustic frequency (2:1 ratio), e.g., C4 (261.63 Hz) to C5 (523.25 Hz).',
      ja: '1オクターブ上がるごとに周波数は正確に2倍（2:1）になります。',
      es: 'Subir una octava siempre duplica la frecuencia acústica (relación 2:1).',
    },
    { kind: 'audio', preset: 'octave_jump', label: 'Audio Clue · Acoustic Interval' }
  ),
  makeQ(
    'w62_12', 'weekly-w62', 'technology', 3, 1,
    {
      vi: 'Lắng nghe mã Morse gồm hai chữ cái (— — —  và  — · —): Từ viết tắt 2 chữ cái nào được phát ra?',
      en: 'Listen to this 2-letter Morse message (— — —  and  — · —): Which 2-letter word is transmitted?',
      ja: '2文字のモールス信号（――― と ―・―）が示す略語は何でしょう？',
      es: 'Escucha este mensaje Morse de 2 letras (— — —  y  — · —): ¿Qué palabra de 2 letras se transmite?',
    },
    {
      vi: ['HI', 'OK', 'NO', 'GO'],
      en: ['HI', 'OK', 'NO', 'GO'],
      ja: ['HI', 'OK', 'NO', 'GO'],
      es: ['HI', 'OK', 'NO', 'GO'],
    },
    {
      vi: 'Chữ cái đầu gồm 3 gạch dài (O), chữ thứ hai là gạch-chấm-gạch (K).',
      en: 'Three dashes represent O, followed by dash-dot-dash for K.',
      ja: '長音3つは「O」、長・短・長は「K」を表します。',
      es: 'Tres rayas corresponden a la O, seguidas de raya-punto-raya para la K.',
    },
    {
      vi: 'Trong bảng mã Morse quốc tế, O là (— — —) và K là (— · —), ghép thành tín hiệu xác nhận "OK".',
      en: 'In International Morse Code, O is (— — —) and K is (— · —), spelling the universal confirmation "OK".',
      ja: '国際モールス符号でOは「―――」、Kは「―・―」で「OK」になります。',
      es: 'En código Morse internacional, O es (— — —) y K es (— · —), formando "OK".',
    },
    { kind: 'audio', preset: 'morse_ok', label: 'Audio Clue · Morse Signal #2' }
  ),
  makeQ(
    'w62_13', 'weekly-w62', 'science', 3, 0,
    {
      vi: 'Theo chuẩn quốc tế ISO 16, nốt La giữa (A4) dùng để lên dây dàn nhạc giao hưởng có tần số chuẩn là bao nhiêu?',
      en: 'Under the ISO 16 international standard, what is the tuning frequency of concert pitch A4?',
      ja: '国際規格ISO 16で定められた基準音A4（ラ）の周波数は何Hzでしょう？',
      es: 'Según la norma internacional ISO 16, ¿cuál es la frecuencia estándar de afinación de La4?',
    },
    {
      vi: ['440 Hz', '432 Hz', '400 Hz', '512 Hz'],
      en: ['440 Hz', '432 Hz', '400 Hz', '512 Hz'],
      ja: ['440 Hz', '432 Hz', '400 Hz', '512 Hz'],
      es: ['440 Hz', '432 Hz', '400 Hz', '512 Hz'],
    },
    {
      vi: 'Con số này cũng xuất hiện trong tên gọi phổ biến "A440".',
      en: 'This exact number gives concert pitch its nickname "A440".',
      ja: 'チューナーの初期設定として最も一般的な数値です。',
      es: 'Este número da nombre al famoso estándar conocido como "La 440".',
    },
    {
      vi: 'ISO 16 quy định chuẩn hòa âm quốc tế A4 = 440 Hz (dao động 440 chu kỳ mỗi giây) từ năm 1955.',
      en: 'Standardized in 1955 under ISO 16, concert A4 is set to 440 cycles per second (440 Hz).',
      ja: '1955年に国際標準化され、A4＝440Hzが世界中の基準音となっています。',
      es: 'Estandarizado en 1955 por ISO 16, La4 corresponde exactamente a 440 Hz.',
    },
    { kind: 'audio', preset: 'major_triad', label: 'Audio Clue · Concert Pitch Reference' }
  ),
  makeQ(
    'w62_14', 'weekly-w62', 'culture', 3, 3,
    {
      vi: 'Trong hệ thống điều luật bình quân 12 cung (12-TET) của piano hiện đại, một quãng tám được chia thành bao nhiêu nửa cung bằng nhau?',
      en: 'In modern 12-tone equal temperament (12-TET), how many equal semitones divide one octave?',
      ja: '現代ピアノの12平均律では、1オクターブはいくつの等しい半音に分割されますか？',
      es: 'En el temperamento igual moderno (12-TET), ¿en cuántos semitonos iguales se divide una octava?',
    },
    {
      vi: ['7 nửa cung', '8 nửa cung', '10 nửa cung', '12 nửa cung'],
      en: ['7 semitones', '8 semitones', '10 semitones', '12 semitones'],
      ja: ['7半音', '8半音', '10半音', '12半音'],
      es: ['7 semitonos', '8 semitonos', '10 semitonos', '12 semitonos'],
    },
    {
      vi: 'Đếm số phím trắng (7) cộng phím đen (5) trong một nhóm lặp lại trên đàn piano.',
      en: 'Count the 7 white keys plus 5 black keys in one repeating piano pattern.',
      ja: 'ピアノの白鍵7個＋黒鍵5個の合計と同じです。',
      es: 'Suma las 7 teclas blancas y 5 negras de cada bloque del piano.',
    },
    {
      vi: 'Một quãng tám trong 12-TET gồm 12 nửa cung, mỗi nửa cung kế tiếp có tần số nhân với căn bậc 12 của 2 (≈ 1,05946).',
      en: 'One octave in 12-TET splits into 12 semitones, each multiplying frequency by the 12th root of 2 (≈ 1.05946).',
      ja: '12平均律では1オクターブを12等分し、隣り合う半音の周波数比は2の12乗根になります。',
      es: 'Una octava en 12-TET consta de 12 semitonos cuya razón de frecuencia es la raíz duodécima de 2.',
    },
    { kind: 'audio', preset: 'octave_jump', label: 'Audio Clue · Piano Octave' }
  ),
  makeQ(
    'w62_15', 'weekly-w62', 'culture', 3, 2,
    {
      vi: 'Nhạc cụ nào trong dàn nhạc giao hưởng thường thổi nốt La (A4) để cả dàn nhạc cùng căn chỉnh dây trước buổi diễn?',
      en: 'Which orchestral instrument traditionally sounds the tuning A4 for the entire symphony orchestra?',
      ja: 'オーケストラの開演前、全体のチューニング基準音（A）を吹く楽器はどれ？',
      es: '¿Qué instrumento da tradicionalmente la nota La de afinación a toda la orquesta sinfónica?',
    },
    {
      vi: ['Violin chính', 'Sáo Flute', 'Kèn Oboe', 'Kèn Trumpet'],
      en: ['Concertmaster Violin', 'Flute', 'Oboe', 'Trumpet'],
      ja: ['第1ヴァイオリン', 'フルート', 'オーボエ', 'トランペット'],
      es: ['Primer Violín', 'Flauta', 'Oboe', 'Trompeta'],
    },
    {
      vi: 'Nhạc cụ hơi dăm kép bằng gỗ có âm sắc xuyên thấu và cao độ rất ổn định.',
      en: 'A double-reed woodwind with a penetrating, pitch-stable tone.',
      ja: 'ダブルリードの木管楽器で、音程が安定し遠くまで通る音色を持ちます。',
      es: 'Un instrumento de viento-madera de doble lengüeta con afinación muy estable.',
    },
    {
      vi: 'Kèn Oboe có cao độ ít bị lệch bởi nhiệt độ và âm sắc giàu họa âm dễ nghe nhất giữa khán phòng nên được chọn làm chuẩn lên dây.',
      en: 'The oboe’s pitch is relatively stable and rich in clear harmonics, making it easy for every section of the orchestra to hear.',
      ja: 'オーボエは音程調整幅が小さく倍音が明確なため、伝統的に基準音を担います。',
      es: 'El oboe tiene un tono penetrante y estable que permite a todos los músicos afinar con precisión.',
    },
    { kind: 'audio', preset: 'ode_to_joy', label: 'Audio Clue · Symphony Tuning' }
  ),

  // ================= WEEK 63: VISUAL PERIODIC TABLE (15 QUESTIONS) =================
  makeQ(
    'w63_1', 'weekly-w63', 'science', 1, 1,
    {
      vi: 'Quan sát thẻ nguyên tố SVG: Nguyên tố kim loại quý có ký hiệu Au và số hiệu 79 này là gì?',
      en: 'Inspect the element card: Which precious metal has symbol Au and atomic number 79?',
      ja: '元素カードを見てください：元素記号Au・原子番号79の貴金属は何でしょう？',
      es: 'Observa la ficha atómica: ¿Qué metal precioso tiene símbolo Au y número atómico 79?',
    },
    {
      vi: ['Bạc (Silver)', 'Vàng (Gold)', 'Bạch kim (Platinum)', 'Đồng (Copper)'],
      en: ['Silver', 'Gold', 'Platinum', 'Copper'],
      ja: ['銀（シルバー）', '金（ゴールド）', '白金（プラチナ）', '銅（カッパー）'],
      es: ['Plata', 'Oro', 'Platino', 'Cobre'],
    },
    {
      vi: 'Ký hiệu Au bắt nguồn từ tiếng Latin "Aurum", nghĩa là "ánh bình minh rực rỡ".',
      en: 'The symbol Au comes from Latin "Aurum", meaning shining dawn.',
      ja: 'ラテン語の「アウルム（輝く夜明け）」に由来します。',
      es: 'El símbolo Au proviene del latín "Aurum", que significa amanecer brillante.',
    },
    {
      vi: 'Vàng (Au, Z = 79) là kim loại chuyển tiếp cực dẻo, dẫn điện xuất sắc và gần như không bị oxy hóa.',
      en: 'Gold (Au, Z = 79) is a highly malleable transition metal prized for its corrosion resistance and conductivity.',
      ja: '金（Au、原子番号79）は極めて展延性が高く、腐食しない貴金属です。',
      es: 'El oro (Au, Z = 79) es un metal de transición muy maleable y resistente a la corrosión.',
    },
    { kind: 'element', atomicNumber: 79, symbol: 'Au', mass: '196.97', group: 'Transition Metal' }
  ),
  makeQ(
    'w63_2', 'weekly-w63', 'science', 1, 0,
    {
      vi: 'Nguyên tố nhẹ nhất vũ trụ với số hiệu nguyên tử bằng 1 này là gì?',
      en: 'Which element is the lightest and most abundant in the universe with atomic number 1?',
      ja: '原子番号1で宇宙に最も多く存在する最軽量の元素は何でしょう？',
      es: '¿Cuál es el elemento más ligero y abundante del universo, con número atómico 1?',
    },
    {
      vi: ['Hydro (Hydrogen)', 'Heli (Helium)', 'Oxy (Oxygen)', 'Liti (Lithium)'],
      en: ['Hydrogen', 'Helium', 'Oxygen', 'Lithium'],
      ja: ['水素（Hydrogen）', 'ヘリウム（Helium）', '酸素（Oxygen）', 'リチウム（Lithium）'],
      es: ['Hidrógeno', 'Helio', 'Oxígeno', 'Litio'],
    },
    {
      vi: 'Chiếm khoảng 75% khối lượng vật chất thông thường của vũ trụ và tạo nên nước cùng Oxy.',
      en: 'Makes up ~75% of normal matter in the cosmos and combines with oxygen to form water.',
      ja: '酸素と結びついて水（H2O）を作ります。',
      es: 'Constituye ~75% de la materia normal y forma el agua junto con el oxígeno.',
    },
    {
      vi: 'Hydro (H, Z = 1) chỉ gồm 1 proton và 1 electron ở đồng vị phổ biến nhất, là nhiên liệu nhiệt hạch của các ngôi sao.',
      en: 'Hydrogen (H, Z = 1) fuels stellar fusion inside stars like our Sun.',
      ja: '水素（H）は太陽などの恒星で核融合反応の燃料となります。',
      es: 'El hidrógeno (H, Z = 1) es el combustible principal de la fusión nuclear en las estrellas.',
    },
    { kind: 'element', atomicNumber: 1, symbol: 'H', mass: '1.008', group: 'Reactive Nonmetal' }
  ),
  makeQ(
    'w63_3', 'weekly-w63', 'science', 1, 2,
    {
      vi: 'Nguyên tố có ký hiệu Fe (Z = 26) đóng vai trò vận chuyển oxy trong hồng cầu người là gì?',
      en: 'Which element (symbol Fe, Z = 26) enables hemoglobin in red blood cells to carry oxygen?',
      ja: '記号Fe（原子番号26）で赤血球の酸素運搬に不可欠な元素は？',
      es: '¿Qué elemento (símbolo Fe, Z = 26) permite a la hemoglobina transportar oxígeno?',
    },
    {
      vi: ['Flo (Fluorine)', 'Kẽm (Zinc)', 'Sắt (Iron)', 'Canxi (Calcium)'],
      en: ['Fluorine', 'Zinc', 'Iron', 'Calcium'],
      ja: ['フッ素', '亜鉛', '鉄（アイアン）', 'カルシウム'],
      es: ['Flúor', 'Zinc', 'Hierro', 'Calcio'],
    },
    {
      vi: 'Ký hiệu Fe xuất phát từ tiếng Latin "Ferrum"; cũng là thành phần chính của thép.',
      en: 'Symbol Fe comes from Latin "Ferrum"; it is the backbone of steel.',
      ja: 'ラテン語「Ferrum」に由来し、鋼鉄の主成分です。',
      es: 'Proviene del latín "Ferrum" y es la base del acero.',
    },
    {
      vi: 'Sắt (Fe, Z = 26) chiếm phần lớn lõi Trái Đất và tạo màu đỏ đặc trưng cho máu người nhờ phân tử heme.',
      en: 'Iron (Fe, Z = 26) dominates Earth’s core and gives blood its red color inside hemoglobin.',
      ja: '鉄は地球の核の主成分であり、血液の赤い色の元でもあります。',
      es: 'El hierro forma la mayor parte del núcleo terrestre y da color rojo a la sangre.',
    },
    { kind: 'element', atomicNumber: 26, symbol: 'Fe', mass: '55.845', group: 'Transition Metal' }
  ),
  makeQ(
    'w63_4', 'weekly-w63', 'science', 1, 3,
    {
      vi: 'Nguyên tố số 6 trong bảng tuần hoàn — nền tảng tạo nên kim cương, than chì và mọi sự sống hữu cơ — là gì?',
      en: 'Element #6 forms diamonds, graphite, and the molecular backbone of all known life. What is it?',
      ja: 'ダイヤモンドや黒鉛、そしてすべての有機生命の骨格となる原子番号6の元素は？',
      es: 'El elemento n.º 6 forma el diamante, el grafito y la base de toda la vida orgánica. ¿Cuál es?',
    },
    {
      vi: ['Canxi (Ca)', 'Clo (Cl)', 'Đồng (Cu)', 'Cacbon (C)'],
      en: ['Calcium (Ca)', 'Chlorine (Cl)', 'Copper (Cu)', 'Carbon (C)'],
      ja: ['カルシウム（Ca）', '塩素（Cl）', '銅（Cu）', '炭素（C）'],
      es: ['Calcio (Ca)', 'Cloro (Cl)', 'Cobre (Cu)', 'Carbono (C)'],
    },
    {
      vi: 'Có khả năng tạo 4 liên kết cộng hóa trị bền vững với vô số nguyên tử khác.',
      en: 'Capable of forming four stable covalent bonds to build vast molecular chains.',
      ja: '4本の共有結合を作り、無数の有機化合物を生み出します。',
      es: 'Forma cuatro enlaces covalentes estables para crear cadenas moleculares complejas.',
    },
    {
      vi: 'Cacbon (C, Z = 6) tạo nên cả graphene siêu bền, kim cương cứng nhất tự nhiên và chuỗi ADN của sinh vật.',
      en: 'Carbon (C, Z = 6) forms diamond, graphene, and the organic chemistry of DNA and proteins.',
      ja: '炭素はダイヤモンドやグラフェンからDNAまであらゆる物質の骨格となります。',
      es: 'El carbono (C, Z = 6) estructura tanto el diamante y el grafeno como el ADN.',
    },
    { kind: 'element', atomicNumber: 6, symbol: 'C', mass: '12.011', group: 'Reactive Nonmetal' }
  ),
  makeQ(
    'w63_5', 'weekly-w63', 'science', 1, 0,
    {
      vi: 'Nguyên tố số 8 này chiếm khoảng 21% thể tích khí quyển Trái Đất và duy trì sự hô hấp. Đó là gì?',
      en: 'Element #8 makes up ~21% of Earth’s atmosphere and sustains aerobic life. What is it?',
      ja: '地球大気の約21%を占め、呼吸に欠かせない原子番号8の元素は？',
      es: 'El elemento n.º 8 constituye ~21% de la atmósfera terrestre y sostiene la respiración. ¿Cuál es?',
    },
    {
      vi: ['Oxy (Oxygen)', 'Nitơ (Nitrogen)', 'Argon (Argon)', 'Neon (Neon)'],
      en: ['Oxygen', 'Nitrogen', 'Argon', 'Neon'],
      ja: ['酸素（O）', '窒素（N）', 'アルゴン（Ar）', 'ネオン（Ne）'],
      es: ['Oxígeno', 'Nitrógeno', 'Argón', 'Neón'],
    },
    {
      vi: 'Ở dạng O₃ trên tầng bình lưu, nó tạo thành lớp lá chắn tia cực tím bảo vệ Trái Đất.',
      en: 'As O₃ in the stratosphere, it forms the protective ozone layer.',
      ja: '成層圏ではO₃（オゾン）として紫外線を遮ります。',
      es: 'En forma de O₃ en la estratosfera conforma la capa de ozono.',
    },
    {
      vi: 'Oxy (O, Z = 8) là nguyên tố phong phú nhất trong vỏ Trái Đất (khoảng 46% khối lượng).',
      en: 'Oxygen (O, Z = 8) is also the most abundant element in Earth’s crust by mass (~46%).',
      ja: '酸素は地殻中で質量比約46%と最も多い元素でもあります。',
      es: 'El oxígeno (O, Z = 8) es también el elemento más abundante en la corteza terrestre.',
    },
    { kind: 'element', atomicNumber: 8, symbol: 'O', mass: '15.999', group: 'Reactive Nonmetal' }
  ),
  makeQ(
    'w63_6', 'weekly-w63', 'science', 2, 1,
    {
      vi: 'Quan sát thẻ nguyên tố Na (Z = 11): Khi kết hợp với Clo (Cl), nguyên tố kim loại kiềm này tạo ra chất quen thuộc nào?',
      en: 'Inspect element Na (Z = 11): When bonded with Chlorine (Cl), which everyday substance does it form?',
      ja: '元素Na（原子番号11）が塩素（Cl）と結びつくと、身近な何の物質になりますか？',
      es: 'Observa el elemento Na (Z = 11): Al combinarse con cloro (Cl), ¿qué sustancia cotidiana forma?',
    },
    {
      vi: ['Đường mía', 'Muối ăn (NaCl)', 'Giấm ăn', 'Baking soda'],
      en: ['Table sugar', 'Table salt (NaCl)', 'Vinegar', 'Baking soda'],
      ja: ['砂糖', '食塩（NaCl）', 'お酢', '重曹'],
      es: ['Azúcar', 'Sal de mesa (NaCl)', 'Vinagre', 'Bicarbonato'],
    },
    {
      vi: 'Na là Natri (Sodium), phản ứng cực mạnh với nước ở dạng nguyên chất.',
      en: 'Na is Sodium, an alkali metal that reacts vigorously with water.',
      ja: 'Naはナトリウムで、水と激しく反応するアルカリ金属です。',
      es: 'Na es sodio, un metal alcalino que reacciona vigorosamente con el agua.',
    },
    {
      vi: 'Natri (Na, từ tiếng Latin "Natrium") kết hợp với Clo tạo Natri Clorua (NaCl) — muối ăn thiết yếu.',
      en: 'Sodium (Na, from Latin "Natrium") bonds with chlorine to produce sodium chloride (NaCl), everyday table salt.',
      ja: 'ナトリウムと塩素がイオン結合してできる塩化ナトリウム（NaCl）が食塩です。',
      es: 'El sodio (Na) y el cloro forman cloruro de sodio (NaCl), la sal común.',
    },
    { kind: 'element', atomicNumber: 11, symbol: 'Na', mass: '22.990', group: 'Alkali Metal' }
  ),
  makeQ(
    'w63_7', 'weekly-w63', 'technology', 2, 2,
    {
      vi: 'Thẻ nguyên tố Si (Z = 14) đại diện cho vật liệu bán dẫn cốt lõi đặt tên cho "Thung lũng công nghệ" nào?',
      en: 'Element Si (Z = 14) is the foundational semiconductor behind which famous tech hub?',
      ja: '半導体の中核素材である元素Si（原子番号14）が名前の由来となったIT聖地は？',
      es: 'El elemento Si (Z = 14) es el semiconductor esencial que da nombre a qué famoso centro tecnológico?',
    },
    {
      vi: ['Thung lũng Vàng', 'Thung lũng Titanium', 'Thung lũng Silicon', 'Thung lũng Graphene'],
      en: ['Golden Valley', 'Titanium Valley', 'Silicon Valley', 'Graphene Valley'],
      ja: ['ゴールデンバレー', 'チタンバレー', 'シリコンバレー', 'グラフェンバレー'],
      es: ['Valle Dorado', 'Valle del Titanio', 'Silicon Valley', 'Valle del Grafeno'],
    },
    {
      vi: 'Nằm ở phía nam vịnh San Francisco, California, quê hương của ngành vi mạch.',
      en: 'Located in southern San Francisco Bay, California, birthplace of microchips.',
      ja: '米国カリフォルニア州サンフランシスコ湾南部に位置します。',
      es: 'Ubicado al sur de la bahía de San Francisco, cuna de los microchips.',
    },
    {
      vi: 'Silic (Silicon, Z = 14) là nguyên tố phổ biến thứ 2 trong vỏ Trái Đất và là chất liệu chế tạo wafer bán dẫn.',
      en: 'Silicon (Si, Z = 14) is the second most abundant element in Earth’s crust and powers modern microchip wafers.',
      ja: 'ケイ素（シリコン）は地殻で2番目に多い元素であり、現代の集積回路の基盤です。',
      es: 'El silicio (Si, Z = 14) es el segundo elemento más abundante de la corteza y base de los circuitos integrados.',
    },
    { kind: 'element', atomicNumber: 14, symbol: 'Si', mass: '28.085', group: 'Metalloid' }
  ),
  makeQ(
    'w63_8', 'weekly-w63', 'science', 2, 0,
    {
      vi: 'Nguyên tố kim loại duy nhất ở thể lỏng tại nhiệt độ phòng chuẩn (25°C) với ký hiệu Hg là gì?',
      en: 'Which element (symbol Hg, Z = 80) is the only metal that is liquid at standard room temperature?',
      ja: '常温（25℃）で液体として存在する唯一の金属元素Hg（原子番号80）は何でしょう？',
      es: '¿Qué elemento (símbolo Hg, Z = 80) es el único metal líquido a temperatura ambiente estándar?',
    },
    {
      vi: ['Thủy ngân (Mercury)', 'Gali (Gallium)', 'Chì (Lead)', 'Thiếc (Tin)'],
      en: ['Mercury', 'Gallium', 'Lead', 'Tin'],
      ja: ['水銀（マーキュリー）', 'ガリウム', '鉛（リード）', 'スズ（ティン）'],
      es: ['Mercurio', 'Galio', 'Plomo', 'Estaño'],
    },
    {
      vi: 'Ký hiệu Hg đến từ "Hydrargyrum" nghĩa là "bạc lỏng", từng dùng trong nhiệt kế cổ điển.',
      en: 'Symbol Hg derives from "Hydrargyrum" (liquid silver), historically used in thermometers.',
      ja: '「液体の銀」を意味するギリシャ語由来で、古くは体温計に使われました。',
      es: 'Hg deriva de "Hydrargyrum" (plata líquida), usado históricamente en termómetros.',
    },
    {
      vi: 'Thủy ngân (Hg, Z = 80) nóng chảy ở -38,83°C nên luôn ở dạng lỏng tại nhiệt độ phòng.',
      en: 'Mercury (Hg, Z = 80) melts at -38.83°C, making it the only liquid metal at room temperature.',
      ja: '水銀の融点は-38.83℃であるため、常温で液体となります。',
      es: 'El mercurio funde a -38,83 °C, siendo el único metal líquido a temperatura ambiente.',
    },
    { kind: 'element', atomicNumber: 80, symbol: 'Hg', mass: '200.59', group: 'Transition Metal' }
  ),
  makeQ(
    'w63_9', 'weekly-w63', 'science', 2, 3,
    {
      vi: 'Khí hiếm Neon (Ne, Z = 10) phát ra ánh sáng màu đặc trưng nào khi có dòng điện cao áp chạy qua trong ống thủy tinh?',
      en: 'What signature color does pure Neon gas (Ne, Z = 10) emit when electrified inside a glass discharge tube?',
      ja: '純粋なネオンガス（Ne、原子番号10）に高電圧をかけて放電すると、何色に光るでしょう？',
      es: '¿Qué color característico emite el gas neón puro (Ne, Z = 10) al recibir una descarga eléctrica?',
    },
    {
      vi: ['Xanh lam đậm', 'Tím oải hương', 'Xanh lục bảo', 'Đỏ cam rực rỡ'],
      en: ['Deep blue', 'Lavender purple', 'Emerald green', 'Vibrant reddish-orange'],
      ja: ['深い青色', '紫色', 'エメラルドグリーン', '鮮やかな赤橙色'],
      es: ['Azul profundo', 'Violeta', 'Verde esmeralda', 'Rojo anaranjado brillante'],
    },
    {
      vi: 'Các màu xanh hay vàng trên bảng hiệu "đèn neon" thực chất dùng khí Argon hoặc lớp phủ huỳnh quang.',
      en: 'Blue and green "neon signs" actually use argon gas or phosphor coatings.',
      ja: '青や緑の看板はアルゴンや蛍光塗料が使われています。',
      es: 'Los letreros azules o verdes en realidad usan argón o recubrimientos fluorescentes.',
    },
    {
      vi: 'Khí Neon tinh khiết luôn phát ra ánh sáng đỏ cam rực rỡ đặc trưng nhờ quang phổ phát xạ nguyên tử của nó.',
      en: 'Pure neon gas exclusively emits a vivid reddish-orange glow due to its atomic emission spectrum.',
      ja: '純粋なネオンの発光スペクトルは鮮やかな赤橙色のみを生み出します。',
      es: 'El neón puro emite exclusivamente un resplandor rojo anaranjado intenso por su espectro atómico.',
    },
    { kind: 'element', atomicNumber: 10, symbol: 'Ne', mass: '20.180', group: 'Noble Gas' }
  ),
  makeQ(
    'w63_10', 'weekly-w63', 'technology', 2, 1,
    {
      vi: 'Nguyên tố kim loại nhẹ nhất bảng tuần hoàn (Li, Z = 3) là trái tim của loại pin sạc nào trên smartphone và xe điện?',
      en: 'The lightest metal on the periodic table (Li, Z = 3) powers which modern rechargeable batteries?',
      ja: '周期表で最も軽い金属（Li、原子番号3）はスマホやEVの何電池に使われていますか？',
      es: 'El metal más ligero de la tabla periódica (Li, Z = 3) impulsa qué baterías recargables modernas?',
    },
    {
      vi: ['Pin Axit-Chì', 'Pin Lithium-ion', 'Pin Kẽm-Cacbon', 'Pin Thủy ngân'],
      en: ['Lead-acid battery', 'Lithium-ion battery', 'Zinc-carbon battery', 'Mercury cell'],
      ja: ['鉛蓄電池', 'リチウムイオン電池', 'マンガン乾電池', '水銀電池'],
      es: ['Batería de plomo-ácido', 'Batería de iones de litio', 'Pila de zinc-carbono', 'Pila de mercurio'],
    },
    {
      vi: 'Giải Nobel Hóa học 2019 vinh danh 3 nhà khoa học phát triển công nghệ pin này.',
      en: 'The 2019 Nobel Prize in Chemistry honored the pioneers of this battery technology.',
      ja: '2019年のノーベル化学賞（吉野彰氏ら）の対象となった技術です。',
      es: 'El Premio Nobel de Química de 2019 premió a sus creadores.',
    },
    {
      vi: 'Liti (Li, Z = 3) có mật độ năng lượng cao và khối lượng cực nhẹ, giúp pin Lithium-ion cách mạng hóa thiết bị di động và xe điện.',
      en: 'Lithium’s low density and high electrochemical potential made Lithium-ion batteries ideal for phones and EVs.',
      ja: 'リチウムは軽量かつ高エネルギー密度で、モバイル機器やEV革命を支えています。',
      es: 'La baja densidad y alto potencial electroquímico del litio revolucionaron teléfonos y vehículos eléctricos.',
    },
    { kind: 'element', atomicNumber: 3, symbol: 'Li', mass: '6.94', group: 'Alkali Metal' }
  ),
  makeQ(
    'w63_11', 'weekly-w63', 'science', 3, 2,
    {
      vi: 'Ký hiệu W (Z = 74) thuộc về kim loại có nhiệt độ nóng chảy cao nhất trong mọi nguyên tố tinh khiết (~3.422°C). Đó là gì?',
      en: 'Symbol W (Z = 74) belongs to the pure metal with the highest melting point (~3,422°C). What is it?',
      ja: '記号W（原子番号74）で純金属中最高の融点（約3,422℃）を持つ元素は？',
      es: 'El símbolo W (Z = 74) corresponde al metal puro con el punto de fusión más alto (~3.422 °C). ¿Cuál es?',
    },
    {
      vi: ['Titan (Titanium)', 'Platin (Platinum)', 'Vonfram (Tungsten)', 'Crom (Chromium)'],
      en: ['Titanium', 'Platinum', 'Tungsten', 'Chromium'],
      ja: ['チタン', 'プラチナ', 'タングステン（ウォルフラム）', 'クロム'],
      es: ['Titanio', 'Platino', 'Tungsteno (Wolframio)', 'Cromo'],
    },
    {
      vi: 'Chữ W đến từ tên tiếng Đức "Wolfram"; từng dùng làm dây tóc bóng đèn sợi đốt.',
      en: 'W comes from "Wolfram"; famously used in incandescent light bulb filaments.',
      ja: 'ドイツ語名「ウォルフラム」に由来し、白熱電球のフィラメントに使われました。',
      es: 'La W viene de "Wolframio" y se usaba en los filamentos de bombillas incandescentes.',
    },
    {
      vi: 'Vonfram / Tungsten (W, Z = 74) chịu nhiệt cực đỉnh với điểm nóng chảy 3.422°C, ứng dụng trong hàng không vũ trụ và công nghiệp.',
      en: 'Tungsten (W, Z = 74) melts at an extraordinary 3,422°C, unmatched by any other pure metal.',
      ja: 'タングステンは融点3,422℃を誇り、耐熱合金や航空宇宙分野で活躍します。',
      es: 'El tungsteno o wolframio funde a 3.422 °C, el valor más alto entre los metales puros.',
    },
    { kind: 'element', atomicNumber: 74, symbol: 'W', mass: '183.84', group: 'Transition Metal' }
  ),
  makeQ(
    'w63_12', 'weekly-w63', 'science', 3, 0,
    {
      vi: 'Nguyên tố có ký hiệu K (Z = 19) rất giàu trong chuối và thiết yếu cho xung thần kinh là gì?',
      en: 'Element K (Z = 19), abundant in bananas and essential for nerve impulses, is called what?',
      ja: '記号K（原子番号19）でバナナに多く含まれ神経伝達に必須の元素は？',
      es: 'El elemento K (Z = 19), abundante en los plátanos y vital para los impulsos nerviosos, ¿cuál es?',
    },
    {
      vi: ['Kali (Potassium)', 'Krypton', 'Coban (Cobalt)', 'Kẽm (Zinc)'],
      en: ['Potassium', 'Krypton', 'Cobalt', 'Zinc'],
      ja: ['カリウム（Potassium）', 'クリプトン', 'コバルト', '亜鉛'],
      es: ['Potasio', 'Kriptón', 'Cobalto', 'Zinc'],
    },
    {
      vi: 'Chữ K xuất phát từ tiếng Neo-Latin "Kalium".',
      en: 'The symbol K comes from Neo-Latin "Kalium".',
      ja: 'ラテン語の「Kalium」が記号Kの由来です。',
      es: 'El símbolo K procede del neolatín "Kalium".',
    },
    {
      vi: 'Kali (K, Z = 19) cùng Natri điều hòa bơm Na⁺/K⁺ trên màng tế bào, giúp tim đập đều và dẫn truyền tín hiệu thần kinh.',
      en: 'Potassium (K, Z = 19) works with sodium in the Na⁺/K⁺ pump to regulate heartbeat and nerve signals.',
      ja: 'カリウムはナトリウムとともに細胞の電位バランスや心拍・神経伝達を支えます。',
      es: 'El potasio (K) regula junto con el sodio los impulsos nerviosos y el ritmo cardíaco.',
    },
    { kind: 'element', atomicNumber: 19, symbol: 'K', mass: '39.098', group: 'Alkali Metal' }
  ),
  makeQ(
    'w63_13', 'weekly-w63', 'science', 3, 3,
    {
      vi: 'Nguyên tố phóng xạ nặng U (Z = 92) được đặt tên theo hành tinh nào trong Hệ Mặt Trời?',
      en: 'Heavy radioactive element Uranium (U, Z = 92) was named after which Solar System planet?',
      ja: '放射性元素ウラン（U、原子番号92）は太陽系のどの惑星にちなんで名付けられたでしょう？',
      es: 'El elemento radiactivo uranio (U, Z = 92) recibió su nombre en honor a qué planeta?',
    },
    {
      vi: ['Sao Thổ (Saturn)', 'Sao Hải Vương (Neptune)', 'Sao Diêm Vương (Pluto)', 'Sao Thiên Vương (Uranus)'],
      en: ['Saturn', 'Neptune', 'Pluto', 'Uranus'],
      ja: ['土星', '海王星', '冥王星', '天王星'],
      es: ['Saturno', 'Neptuno', 'Plutón', 'Urano'],
    },
    {
      vi: 'Hành tinh thứ 7 tính từ Mặt Trời, vừa được phát hiện năm 1781 trước khi tìm ra Urani 8 năm.',
      en: 'The 7th planet from the Sun, discovered just 8 years before Uranium in 1789.',
      ja: 'ウラン発見（1789年）の8年前に見つかった第7惑星です。',
      es: 'El séptimo planeta desde el Sol, descubierto 8 años antes que el uranio.',
    },
    {
      vi: 'Nhà hóa học Martin Heinrich Klaproth phát hiện Urani năm 1789 và đặt tên theo Sao Thiên Vương (Uranus).',
      en: 'Martin Heinrich Klaproth discovered Uranium in 1789 and named it after the newly discovered planet Uranus.',
      ja: '1789年にクラプロートが発見し、1781年発見の天王星（Uranus）にちなみ命名しました。',
      es: 'Martin Heinrich Klaproth descubrió el uranio en 1789 y lo nombró por el planeta Urano.',
    },
    { kind: 'element', atomicNumber: 92, symbol: 'U', mass: '238.03', group: 'Actinide' }
  ),
  makeQ(
    'w63_14', 'weekly-w63', 'science', 3, 1,
    {
      vi: 'Nguyên tố có độ dẫn điện và dẫn nhiệt cao nhất trong tất cả kim loại (ký hiệu Ag, Z = 47) là gì?',
      en: 'Which metal (symbol Ag, Z = 47) has the highest electrical and thermal conductivity of any element?',
      ja: '全金属中で最高の電気伝導率と熱伝導率を持つ元素Ag（原子番号47）は？',
      es: '¿Qué metal (símbolo Ag, Z = 47) posee la mayor conductividad eléctrica y térmica?',
    },
    {
      vi: ['Vàng (Au)', 'Bạc (Silver)', 'Đồng (Cu)', 'Nhôm (Al)'],
      en: ['Gold (Au)', 'Silver (Ag)', 'Copper (Cu)', 'Aluminum (Al)'],
      ja: ['金（Au）', '銀（Ag）', '銅（Cu）', 'アルミニウム（Al）'],
      es: ['Oro (Au)', 'Plata (Ag)', 'Cobre (Cu)', 'Aluminio (Al)'],
    },
    {
      vi: 'Tên Latin là "Argentum" — cũng là nguồn gốc tên quốc gia Argentina.',
      en: 'Its Latin name "Argentum" also inspired the country name Argentina.',
      ja: 'ラテン語の「Argentum」はアルゼンチンの国名の由来でもあります。',
      es: 'Su nombre latino "Argentum" dio origen al nombre de Argentina.',
    },
    {
      vi: 'Bạc (Ag, Z = 47) dẫn điện tốt hơn cả đồng lẫn vàng, dù đồng được dùng phổ biến hơn trong dây dẫn do giá thành hợp lý.',
      en: 'Silver (Ag, Z = 47) surpasses both copper and gold in electrical and thermal conductivity.',
      ja: '銀は銅や金をも上回る最高の電気・熱伝導率を誇ります。',
      es: 'La plata (Ag) supera tanto al cobre como al oro en conductividad eléctrica y térmica.',
    },
    { kind: 'element', atomicNumber: 47, symbol: 'Ag', mass: '107.87', group: 'Transition Metal' }
  ),
  makeQ(
    'w63_15', 'weekly-w63', 'science', 3, 0,
    {
      vi: 'Nguyên tố số 2 (He) được phát hiện lần đầu tiên ở đâu trước cả khi tìm thấy trên Trái Đất?',
      en: 'Where was Helium (He, Z = 2) first detected before ever being isolated on Earth?',
      ja: 'ヘリウム（He、原子番号2）は地球上で見つかる前に、どこで最初に発見されたでしょう？',
      es: '¿Dónde se detectó por primera vez el helio (He, Z = 2) antes de hallarse en la Tierra?',
    },
    {
      vi: ['Trong quang phổ Mặt Trời', 'Trong miệng núi lửa Vesuvius', 'Trong thiên thạch Nam Cực', 'Trong băng Bắc Cực'],
      en: ['In the Sun’s light spectrum', 'Inside Mount Vesuvius', 'In an Antarctic meteorite', 'In Arctic glacial ice'],
      ja: ['太陽光のスペクトル中', 'ヴェスヴィオ火山の噴気', '南極の隕石', '北極の氷床'],
      es: ['En el espectro de luz del Sol', 'En el volcán Vesubio', 'En un meteorito antártico', 'En el hielo ártico'],
    },
    {
      vi: 'Tên "Helium" bắt nguồn từ thần Mặt Trời Helios trong thần thoại Hy Lạp.',
      en: 'Its name comes from Helios, the Greek god of the Sun.',
      ja: 'ギリシャ神話の太陽神ヘリオスに由来します。',
      es: 'Su nombre proviene de Helios, el dios griego del Sol.',
    },
    {
      vi: 'Năm 1868, các nhà thiên văn phát hiện vạch quang phổ màu vàng lạ khi quan sát nhật thực Mặt Trời — 27 năm trước khi Heli được tách trên Trái Đất.',
      en: 'In 1868 astronomers spotted a yellow spectral line during a solar eclipse—27 years before Helium was found on Earth.',
      ja: '1868年の日食観測で未知の黄色スペクトル線として発見され、地球上での単離はその27年後でした。',
      es: 'En 1868 se detectó en el espectro solar durante un eclipse, 27 años antes de aislarlo en la Tierra.',
    },
    { kind: 'element', atomicNumber: 2, symbol: 'He', mass: '4.0026', group: 'Noble Gas' }
  ),

  // ================= WEEK 64: ARCHITECTURAL LANDMARKS (15 QUESTIONS) =================
  makeQ(
    'w64_1', 'weekly-w64', 'geography', 1, 2,
    {
      vi: 'Nhìn hình bóng kiến trúc SVG: Công trình biểu tượng bằng sắt rèn này được xây cho Triển lãm Thế giới 1889 tại đâu?',
      en: 'Look at the SVG silhouette: Where was this wrought-iron lattice tower built for the 1889 World’s Fair?',
      ja: 'シルエットを見てください：1889年の万博のために建てられたこの鉄塔はどこにあるでしょう？',
      es: 'Observa la silueta SVG: ¿Dónde se construyó esta torre de hierro para la Exposición de 1889?',
    },
    {
      vi: ['London, Anh', 'Tokyo, Nhật Bản', 'Paris, Pháp', 'Rome, Ý'],
      en: ['London, UK', 'Tokyo, Japan', 'Paris, France', 'Rome, Italy'],
      ja: ['イギリス・ロンドン', '日本・東京', 'フランス・パリ', 'イタリア・ローマ'],
      es: ['Londres, Reino Unido', 'Tokio, Japón', 'París, Francia', 'Roma, Italia'],
    },
    {
      vi: 'Mang tên kỹ sư Gustave Eiffel và nằm trên công viên Champ de Mars bên sông Seine.',
      en: 'Named after engineer Gustave Eiffel, standing beside the River Seine.',
      ja: 'ギュスターヴ・エッフェルにちなんで名付けられ、セーヌ川沿いに建ちます。',
      es: 'Lleva el nombre del ingeniero Gustave Eiffel junto al río Sena.',
    },
    {
      vi: 'Tháp Eiffel tại Paris hoàn thành năm 1889 nhân kỷ niệm 100 năm Cách mạng Pháp và giữ kỷ lục công trình cao nhất thế giới suốt 41 năm.',
      en: 'Completed in Paris in 1889 for the French Revolution centennial, the Eiffel Tower held the world height record for 41 years.',
      ja: 'パリのエッフェル塔は1889年に完成し、41年間世界最高の建築物でした。',
      es: 'La Torre Eiffel de París se inauguró en 1889 y fue la estructura más alta del mundo durante 41 años.',
    },
    { kind: 'landmark', landmark: 'eiffel' }
  ),
  makeQ(
    'w64_2', 'weekly-w64', 'history', 1, 0,
    {
      vi: 'Quan sát hình bóng kỳ quan cổ đại SVG: Quần thể Kim Tự Tháp vĩ đại này tọa lạc gần thành phố nào của Ai Cập?',
      en: 'Observe the ancient wonder silhouette: Near which Egyptian city does the Great Pyramid complex stand?',
      ja: '古代の驚異のシルエットを見てください：この大ピラミッド群はエジプトのどの都市近郊にありますか？',
      es: 'Observa esta maravilla antigua: ¿Cerca de qué ciudad egipcia se alza el complejo de las Grandes Pirámides?',
    },
    {
      vi: ['Giza (ngoại ô Cairo)', 'Alexandria', 'Luxor', 'Aswan'],
      en: ['Giza (greater Cairo)', 'Alexandria', 'Luxor', 'Aswan'],
      ja: ['ギザ（カイロ近郊）', 'アレクサンドリア', 'ルクソール', 'アスワン'],
      es: ['Guiza (cerca de El Cairo)', 'Alejandría', 'Lúxor', 'Asuán'],
    },
    {
      vi: 'Kỳ quan duy nhất trong Bảy kỳ quan thế giới cổ đại vẫn còn tồn tại nguyên vẹn đến ngày nay.',
      en: 'The only one of the Seven Wonders of the Ancient World still standing.',
      ja: '古代世界の七不思議の中で唯一現存する建造物です。',
      es: 'La única de las Siete Maravillas del Mundo Antiguo que sigue en pie.',
    },
    {
      vi: 'Đại Kim Tự Tháp Giza (Khufu) được xây dựng khoảng năm 2560 TCN từ hơn 2,3 triệu khối đá vôi nặng hàng tấn.',
      en: 'The Great Pyramid of Giza (Khufu) was built around 2560 BCE using roughly 2.3 million limestone blocks.',
      ja: 'ギザの大ピラミッドは紀元前2560年頃に約230万個の石材で築かれました。',
      es: 'La Gran Pirámide de Guiza fue construida hacia el 2560 a. C. con más de 2,3 millones de bloques.',
    },
    { kind: 'landmark', landmark: 'pyramid' }
  ),
  makeQ(
    'w64_3', 'weekly-w64', 'culture', 1, 1,
    {
      vi: 'Nhìn hình bóng kiến trúc cẩm thạch trắng này: Lăng mộ Taj Mahal nằm tại thành phố nào của Ấn Độ?',
      en: 'Look at this white marble silhouette: In which Indian city is the Taj Mahal located?',
      ja: '白大理石の霊廟シルエットを見てください：タージ・マハルはインドのどの都市にありますか？',
      es: 'Observa esta silueta de mármol blanco: ¿En qué ciudad de la India se encuentra el Taj Mahal?',
    },
    {
      vi: ['New Delhi', 'Agra', 'Mumbai', 'Jaipur'],
      en: ['New Delhi', 'Agra', 'Mumbai', 'Jaipur'],
      ja: ['ニューデリー', 'アーグラ', 'ムンバイ', 'ジャイプル'],
      es: ['Nueva Delhi', 'Agra', 'Bombay', 'Jaipur'],
    },
    {
      vi: 'Nằm bên bờ nam sông Yamuna, cách thủ đô New Delhi khoảng 200 km về phía đông nam.',
      en: 'Sits on the southern bank of the Yamuna River, about 200 km southeast of Delhi.',
      ja: 'ヤムナー川南岸に位置するムガル帝国の旧都です。',
      es: 'Se alza a orillas del río Yamuna, a unos 200 km al sureste de Delhi.',
    },
    {
      vi: 'Hoàng đế Mughal Shah Jahan khởi công Taj Mahal năm 1632 tại Agra để tưởng nhớ hoàng hậu Mumtaz Mahal.',
      en: 'Mughal emperor Shah Jahan commissioned the Taj Mahal in Agra in 1632 in memory of Empress Mumtaz Mahal.',
      ja: 'ムガル皇帝シャー・ジャハーンが愛妃ムムターズ・マハルのためアーグラに建立しました。',
      es: 'El emperador mogol Shah Jahan mandó construir el Taj Mahal en Agra en 1632.',
    },
    { kind: 'landmark', landmark: 'taj' }
  ),
  makeQ(
    'w64_4', 'weekly-w64', 'culture', 1, 3,
    {
      vi: 'Biểu tượng kiến trúc cổng đỏ trong hình SVG đại diện cho tín ngưỡng truyền thống nào của Nhật Bản?',
      en: 'What traditional Japanese sacred structure is depicted by this iconic vermilion gate silhouette?',
      ja: 'この朱色の門のシルエットは日本の伝統的な何という建造物でしょう？',
      es: '¿Qué estructura sagrada tradicional japonesa representa esta icónica puerta bermellón?',
    },
    {
      vi: ['Chùa Tháp Pagoda', 'Lâu đài Tenshu', 'Cầu Kintaikyo', 'Cổng Torii (Thần đạo Shinto)'],
      en: ['Pagoda Tower', 'Tenshu Castle', 'Kintaikyo Bridge', 'Torii Gate (Shinto)'],
      ja: ['五重塔', '天守閣', '錦帯橋', '鳥居（神道）'],
      es: ['Pagoda', 'Castillo Tenshu', 'Puente Kintaikyo', 'Puerta Torii (Sintoísmo)'],
    },
    {
      vi: 'Đánh dấu ranh giới thiêng liêng giữa thế giới phàm tục và đền thờ Thần đạo (Shinto).',
      en: 'Marks the sacred threshold transitioning into a Shinto shrine.',
      ja: '俗界と神域を分ける神社の入り口の門です。',
      es: 'Marca el umbral sagrado de entrada a un santuario sintoísta.',
    },
    {
      vi: 'Cổng Torii nổi tiếng nhất nằm tại đền Itsukushima (Miyajima) nổi trên mặt biển và đền Fushimi Inari (Kyoto) với hàng nghìn cổng son.',
      en: 'Famous Torii gates include the floating gate at Itsukushima Shrine and the thousands lining Kyoto’s Fushimi Inari.',
      ja: '厳島神社の大鳥居や伏見稲荷大社の千本鳥居は世界的に有名です。',
      es: 'Destacan la puerta flotante de Itsukushima y las miles de puertas de Fushimi Inari en Kioto.',
    },
    { kind: 'landmark', landmark: 'torii' }
  ),
  makeQ(
    'w64_5', 'weekly-w64', 'history', 1, 0,
    {
      vi: 'Quan sát hình bóng mái cong trên một cột trụ giữa hồ: Di tích biểu tượng ngàn năm của Hà Nội này có tên cổ là gì?',
      en: 'Observe this pavilion resting on a single stone pillar over water: What is this iconic Hanoi landmark?',
      ja: '池の中の1本の柱に立つハノイの象徴的な歴史建造物は何でしょう？',
      es: 'Observa este pabellón sobre un solo pilar en un estanque: ¿Qué emblemático monumento de Hanói es?',
    },
    {
      vi: ['Chùa Một Cột (Diên Hựu Tự)', 'Văn Miếu Quốc Tử Giám', 'Tháp Rùa Hồ Gươm', 'Chùa Thiên Mụ'],
      en: ['One Pillar Pagoda (Diên Hựu)', 'Temple of Literature', 'Turtle Tower', 'Thiên Mụ Pagoda'],
      ja: ['一柱寺（ディエンフウ寺）', '文廟', '亀の塔', 'ティエンムー寺'],
      es: ['Pagoda del Pilar Único', 'Templo de la Literatura', 'Torre de la Tortuga', 'Pagoda Thien Mu'],
    },
    {
      vi: 'Được vua Lý Thái Tông cho xây dựng năm 1049 với dáng dấp như một đóa sen vươn lên từ mặt hồ.',
      en: 'Built in 1049 under Emperor Lý Thái Tông to resemble a lotus blossom rising from water.',
      ja: '1049年に李太宗が水面に咲く蓮の花を模して建立しました。',
      es: 'Construida en 1049 por el emperador Lý Thái Tông imitando una flor de loto sobre el agua.',
    },
    {
      vi: 'Chùa Một Cột (Chùa Diên Hựu) xây năm 1049 thời nhà Lý, là kiệt tác kiến trúc biểu trưng cho hoa sen thanh cao của Thăng Long - Hà Nội.',
      en: 'One Pillar Pagoda (Diên Hựu Temple, 1049) is one of Vietnam’s most iconic architectural treasures.',
      ja: '一柱寺は1049年建立のベトナム屈指の建築遺産で、ハノイの象徴です。',
      es: 'La Pagoda del Pilar Único (1049) es una de las joyas arquitectónicas más emblemáticas de Vietnam.',
    },
    { kind: 'landmark', landmark: 'onepillar' }
  ),
  makeQ(
    'w64_6', 'weekly-w64', 'history', 2, 1,
    {
      vi: 'Nhìn hình bóng đấu trường vòm đá cổ đại này: Công trình Đấu trường La Mã (Colosseum) có sức chứa ước tính bao nhiêu khán giả?',
      en: 'Look at this arched amphitheater silhouette: Approximately how many spectators could Rome’s Colosseum hold?',
      ja: 'この古代円形闘技場（コロッセオ）の推定収容人数は約何人でしょう？',
      es: 'Observa la silueta del Coliseo de Roma: ¿Cuántos espectadores podía albergar aproximadamente?',
    },
    {
      vi: ['Khoảng 10.000 người', 'Khoảng 50.000 – 80.000 người', 'Khoảng 200.000 người', 'Khoảng 5.000 người'],
      en: ['About 10,000', 'About 50,000 – 80,000', 'About 200,000', 'About 5,000'],
      ja: ['約1万人', '約5万〜8万人', '約20万人', '約5千人'],
      es: ['Unos 10.000', 'Entre 50.000 y 80.000', 'Unos 200.000', 'Unos 5.000'],
    },
    {
      vi: 'Tương đương với một sân vận động bóng đá cỡ lớn hiện đại ngày nay!',
      en: 'Comparable to a major modern football stadium today.',
      ja: '現代の大型サッカースタジアムと同等の規模でした。',
      es: 'Equivalente a un gran estadio de fútbol moderno.',
    },
    {
      vi: 'Khánh thành năm 80 SCN dưới triều Hoàng đế Titus, Colosseum chứa từ 50.000 đến 80.000 khán giả với 80 cửa thoát hiểm thông minh.',
      en: 'Inaugurated in 80 CE, the Flavian Amphitheatre (Colosseum) seated 50,000–80,000 people with ingenious crowd-flow arches.',
      ja: '西暦80年完成のコロッセオは5万〜8万人を収容し、多数のアーチ通路で数分で退場できたとされます。',
      es: 'Inaugurado en el año 80 d. C., el Coliseo albergaba entre 50.000 y 80.000 espectadores.',
    },
    { kind: 'landmark', landmark: 'colosseum' }
  ),
  makeQ(
    'w64_7', 'weekly-w64', 'geography', 2, 2,
    {
      vi: 'Quần thể đền đài tôn giáo lớn nhất thế giới — Angkor Wat — nằm ở quốc gia Đông Nam Á nào?',
      en: 'Angkor Wat, the largest religious monument in the world, is located in which Southeast Asian nation?',
      ja: '世界最大の宗教建築群「アンコール・ワット」は東南アジアのどの国にありますか？',
      es: 'Angkor Wat, el mayor monumento religioso del mundo, ¿en qué país del Sudeste Asiático se encuentra?',
    },
    {
      vi: ['Thái Lan', 'Lào', 'Campuchia', 'Myanmar'],
      en: ['Thailand', 'Laos', 'Cambodia', 'Myanmar'],
      ja: ['タイ', 'ラオス', 'カンボジア', 'ミャンマー'],
      es: ['Tailandia', 'Laos', 'Camboya', 'Birmania'],
    },
    {
      vi: 'Hình bóng 5 ngọn tháp của ngôi đền còn được in trang trọng ngay giữa quốc kỳ nước này.',
      en: 'Its silhouette appears prominently at the center of that country’s national flag.',
      ja: 'この国の国旗の中央にも描かれています。',
      es: 'Su silueta aparece en el centro de la bandera nacional de ese país.',
    },
    {
      vi: 'Angkor Wat tại Siem Reap (Campuchia) được vua Suryavarman II xây đầu thế kỷ 12 trên diện tích hơn 162 hecta.',
      en: 'Built in the early 12th century in Siem Reap, Cambodia, Angkor Wat spans over 162 hectares.',
      ja: 'カンボジアのシェムリアップにあり、12世紀初頭にスールヤヴァルマン2世が建造しました。',
      es: 'Construido en Siem Reap, Camboya, en el siglo XII, Angkor Wat abarca más de 162 hectáreas.',
    },
    { kind: 'landmark', landmark: 'onepillar' }
  ),
  makeQ(
    'w64_8', 'weekly-w64', 'geography', 2, 0,
    {
      vi: 'Thành phố đá màu hồng cổ đại Petra — nổi tiếng với mặt tiền Kho Báu Al-Khazneh tạc thẳng vào vách núi — thuộc quốc gia nào?',
      en: 'The rose-red rock-cut city of Petra, famous for Al-Khazneh carved into sandstone cliffs, lies in which country?',
      ja: '砂岩の崖に直接彫られた「バラ色の古代都市ペトラ」はどの国にありますか？',
      es: 'La antigua ciudad excavada en roca rosada de Petra, ¿en qué país se encuentra?',
    },
    {
      vi: ['Jordan', 'Ai Cập', 'Maroc', 'Oman'],
      en: ['Jordan', 'Egypt', 'Morocco', 'Oman'],
      ja: ['ヨルダン', 'エジプト', 'モロッコ', 'オマーン'],
      es: ['Jordania', 'Egipto', 'Marruecos', 'Omán'],
    },
    {
      vi: 'Từng là kinh đô giàu có của vương quốc Nabataea cổ đại ở Trung Đông.',
      en: 'Once the thriving capital of the ancient Nabataean Kingdom in the Middle East.',
      ja: '古代ナバテア王国の首都として隊商交易で栄えました。',
      es: 'Fue la próspera capital del antiguo reino nabateo en Oriente Medio.',
    },
    {
      vi: 'Petra nằm ở miền nam Jordan, nổi tiếng với hệ thống dẫn nước kỳ diệu giữa sa mạc và được bình chọn là một trong Bảy Kỳ quan Thế giới Mới.',
      en: 'Petra in southern Jordan was the Nabataean capital and is celebrated as one of the New Seven Wonders of the World.',
      ja: 'ヨルダン南部のペトラは新・世界七不思議にも選ばれた世界遺産です。',
      es: 'Petra, en el sur de Jordania, forma parte de las Nuevas Siete Maravillas del Mundo.',
    },
    { kind: 'landmark', landmark: 'pyramid' }
  ),
  makeQ(
    'w64_9', 'weekly-w64', 'culture', 2, 3,
    {
      vi: 'Vương cung thánh đường Sagrada Família tại Barcelona — xây dựng suốt hơn 140 năm — là kiệt tác của kiến trúc sư nào?',
      en: 'Barcelona’s iconic Sagrada Família, under construction for over 140 years, was designed by which architect?',
      ja: 'バルセロナで140年以上建設が続くサグラダ・ファミリアを設計した建築家は？',
      es: 'La emblemática Sagrada Familia de Barcelona, en construcción desde hace más de 140 años, ¿de qué arquitecto es obra?',
    },
    {
      vi: ['Le Corbusier', 'Frank Lloyd Wright', 'Zaha Hadid', 'Antoni Gaudí'],
      en: ['Le Corbusier', 'Frank Lloyd Wright', 'Zaha Hadid', 'Antoni Gaudí'],
      ja: ['ル・コルビュジエ', 'フランク・ロイド・ライト', 'ザハ・ハディド', 'アントニ・ガウディ'],
      es: ['Le Corbusier', 'Frank Lloyd Wright', 'Zaha Hadid', 'Antoni Gaudí'],
    },
    {
      vi: 'Bậc thầy trường phái Hiện đại Catalan với những đường cong lấy cảm hứng từ thiên nhiên.',
      en: 'The master of Catalan Modernism famous for nature-inspired organic curves.',
      ja: '自然界の曲線を建築に取り入れたカタルーニャの巨匠です。',
      es: 'Maestro del modernismo catalán inspirado en las formas orgánicas de la naturaleza.',
    },
    {
      vi: 'Antoni Gaudí dành hơn 40 năm cuối đời cho Sagrada Família với những cột trụ phân nhánh như thân cây trong rừng.',
      en: 'Antoni Gaudí devoted over 40 years to the Sagrada Família, modeling its interior columns after branching forest trees.',
      ja: 'アントニ・ガウディは晩年の40年以上をこの大聖堂の設計に捧げました。',
      es: 'Antoni Gaudí dedicó más de 40 años a la Sagrada Familia y sus columnas inspiradas en bosques.',
    },
    { kind: 'landmark', landmark: 'eiffel' }
  ),
  makeQ(
    'w64_10', 'weekly-w64', 'geography', 2, 1,
    {
      vi: 'Thánh địa Machu Picchu trên đỉnh núi Andes (cao hơn 2.400m) được xây dựng bởi nền văn minh cổ đại nào?',
      en: 'High in the Andes at 2,430 meters, the citadel of Machu Picchu was built by which ancient civilization?',
      ja: 'アンデス山脈の標高2,430mに築かれた空中都市マチュ・ピチュはどの文明の遺跡でしょう？',
      es: 'A 2.430 metros en los Andes, la ciudadela de Machu Picchu fue construida por qué civilización?',
    },
    {
      vi: ['Văn minh Maya', 'Đế chế Inca', 'Đế chế Aztec', 'Văn minh Olmec'],
      en: ['Maya Civilization', 'Inca Empire', 'Aztec Empire', 'Olmec Civilization'],
      ja: ['マヤ文明', 'インカ帝国', 'アステカ帝国', 'オルメカ文明'],
      es: ['Civilización Maya', 'Imperio Inca', 'Imperio Azteca', 'Civilización Olmeca'],
    },
    {
      vi: 'Nằm tại Peru hiện đại, nổi tiếng với kỹ thuật ghép đá không cần vữa khít đến mức không lọt lưỡi dao.',
      en: 'Located in modern-day Peru, renowned for mortar-free ashlar stonework.',
      ja: '現在のペルーに位置し、カミソリの刃も通さない精密な石組みで知られます。',
      es: 'Situada en el actual Perú, célebre por sus muros de piedra ensamblados sin mortero.',
    },
    {
      vi: 'Đế chế Inca xây dựng Machu Picchu vào thế kỷ 15 dưới triều vua Pachacuti như một khu bảo tồn hoàng gia và thiên văn.',
      en: 'Built in the 15th century under Inca emperor Pachacuti, Machu Picchu showcases extraordinary dry-stone engineering.',
      ja: '15世紀にインカ皇帝パチャクテクのもとで築かれた王家の聖域です。',
      es: 'Construida en el siglo XV bajo el emperador inca Pachacútec, es una cumbre de la ingeniería andina.',
    },
    { kind: 'landmark', landmark: 'pyramid' }
  ),
  makeQ(
    'w64_11', 'weekly-w64', 'culture', 3, 2,
    {
      vi: 'Kỹ sư kiến trúc nào thiết kế Nhà hát Opera Sydney với mái vòm cánh buồm bê tông nổi tiếng thế giới?',
      en: 'Which Danish architect designed the iconic sail-like shells of the Sydney Opera House?',
      ja: 'ヨットの帆のような屋根が特徴的なシドニー・オペラハウスを設計したデンマーク人建築家は？',
      es: '¿Qué arquitecto danés diseñó las icónicas velas de la Ópera de Sídney?',
    },
    {
      vi: ['Norman Foster', 'Renzo Piano', 'Jørn Utzon', 'I. M. Pei'],
      en: ['Norman Foster', 'Renzo Piano', 'Jørn Utzon', 'I. M. Pei'],
      ja: ['ノーマン・フォスター', 'レンゾ・ピアノ', 'ヨーン・ウツソン', 'イオ・ミン・ペイ'],
      es: ['Norman Foster', 'Renzo Piano', 'Jørn Utzon', 'I. M. Pei'],
    },
    {
      vi: 'Tất cả mái vỏ sò của công trình đều được cắt từ cùng một hình cầu hình học thống nhất.',
      en: 'Every iconic shell roof derives mathematically from sections of a single sphere.',
      ja: 'すべての貝殻状の屋根は単一の球面から切り出された幾何学構造です。',
      es: 'Todas sus bóvedas en forma de vela se derivan geométricamente de una misma esfera.',
    },
    {
      vi: 'Kiến trúc sư Đan Mạch Jørn Utzon thắng giải thiết kế năm 1957 và được trao giải Pritzker năm 2003 nhờ kiệt tác này.',
      en: 'Danish architect Jørn Utzon won the 1957 competition and received the 2003 Pritzker Prize for this 20th-century icon.',
      ja: 'ヨーン・ウツソンは2003年に建築界のノーベル賞・プリツカー賞を受賞しました。',
      es: 'Jørn Utzon ganó el concurso en 1957 y recibió el Premio Pritzker en 2003 por esta obra maestra.',
    },
    { kind: 'landmark', landmark: 'eiffel' }
  ),
  makeQ(
    'w64_12', 'weekly-w64', 'history', 3, 0,
    {
      vi: 'Ngôi đền cổ đại nào tại Rome sở hữu mái vòm bê tông không cốt thép lớn nhất thế giới suốt gần 2.000 năm?',
      en: 'Which ancient Roman temple still boasts the world’s largest unreinforced concrete dome after nearly 2,000 years?',
      ja: '約2,000年経った今も世界最大の無筋コンクリートドームを誇るローマの神殿は？',
      es: '¿Qué templo romano antiguo conserva la mayor cúpula de hormigón sin armar del mundo tras casi 2.000 años?',
    },
    {
      vi: ['Đền Pantheon', 'Đền Parthenon', 'Đấu trường Colosseum', 'Cung điện Nero'],
      en: ['The Pantheon', 'The Parthenon', 'The Colosseum', 'Domus Aurea'],
      ja: ['パンテオン', 'パルテノン神殿', 'コロッセオ', 'ドムス・アウレア'],
      es: ['El Panteón', 'El Partenón', 'El Coliseo', 'Domus Aurea'],
    },
    {
      vi: 'Đỉnh mái vòm có lỗ tròn mở thiên nhiên (Oculus) đường kính gần 9 mét lấy ánh sáng mặt trời.',
      en: 'Its dome is crowned by an open circular Oculus nearly 9 meters wide.',
      ja: '天井の中央には直径約9mの天窓（オクルス）が空いています。',
      es: 'Su cúpula culmina en un óculo circular abierto de casi 9 metros de diámetro.',
    },
    {
      vi: 'Đền Pantheon (hoàn thiện khoảng năm 125 SCN thời Hoàng đế Hadrian) dùng đá bọt siêu nhẹ ở phần đỉnh để giữ vững mái vòm đường kính 43,3 mét.',
      en: 'Completed under Hadrian (~125 CE), the Pantheon used progressively lighter volcanic pumice toward its 43.3-meter dome crown.',
      ja: 'パンテオンは上部ほど軽い火山軽石を配合する高度な技術で直径43.3mのドームを支えています。',
      es: 'El Panteón de Roma usa piedra pómez ligera en la parte superior para sostener su cúpula de 43,3 m.',
    },
    { kind: 'landmark', landmark: 'colosseum' }
  ),
  makeQ(
    'w64_13', 'weekly-w64', 'geography', 3, 3,
    {
      vi: 'Hagia Sophia tại Istanbul — nổi tiếng với mái vòm treo trên 4 cung buồm (pendentives) — ban đầu được xây dưới đế chế nào?',
      en: 'Istanbul’s Hagia Sophia, renowned for its dome supported by four pendentives, was built under which empire?',
      ja: 'イスタンブールの名建築アヤソフィアは当初どの帝国によって建設されたでしょう？',
      es: 'Santa Sofía en Estambul, célebre por su cúpula sobre pechinas, ¿bajo qué imperio fue construida?',
    },
    {
      vi: ['Đế chế Ba Tư', 'Đế chế Ottoman', 'Đế chế Mông Cổ', 'Đế chế Đông La Mã (Byzantine)'],
      en: ['Persian Empire', 'Ottoman Empire', 'Mongol Empire', 'Byzantine Empire'],
      ja: ['ペルシャ帝国', 'オスマン帝国', 'モンゴル帝国', 'ビザンツ帝国（東ローマ）'],
      es: ['Imperio Persa', 'Imperio Otomano', 'Imperio Mongol', 'Imperio Bizantino'],
    },
    {
      vi: 'Khánh thành năm 537 SCN dưới triều Hoàng đế Justinian I tại Constantinople.',
      en: 'Inaugurated in 537 CE under Emperor Justinian I in Constantinople.',
      ja: '537年、ユスティニアヌス1世の命によりコンスタンティノープルに建設されました。',
      es: 'Inaugurada en 537 d. C. bajo el emperador Justiniano I en Constantinopla.',
    },
    {
      vi: 'Hagia Sophia là kiệt tác kiến trúc Byzantine năm 537 SCN, sau đó trở thành hình mẫu cho hàng loạt thánh đường thời Ottoman.',
      en: 'Built in 537 CE as the crowning jewel of Byzantine architecture, Hagia Sophia later inspired Ottoman mosque domes.',
      ja: 'ビザンツ建築の最高傑作であり、後のオスマン帝国時代のモスク建築の模範となりました。',
      es: 'Obra cumbre de la arquitectura bizantina (537 d. C.), sirvió de modelo para mezquitas otomanas.',
    },
    { kind: 'landmark', landmark: 'taj' }
  ),
  makeQ(
    'w64_14', 'weekly-w64', 'technology', 3, 1,
    {
      vi: 'Tòa tháp chọc trời cao nhất thế giới hiện nay Burj Khalifa (828 m) sử dụng mặt bằng hình chữ Y lấy cảm hứng từ loài hoa sa mạc nào?',
      en: 'The world’s tallest skyscraper Burj Khalifa (828 m) uses a Y-shaped footprint inspired by which desert flower?',
      ja: '世界最高層ビル「ブルジュ・ハリファ（828m）」のY字型平面はどの砂漠の花に着想を得たでしょう？',
      es: 'El rascacielos más alto del mundo, el Burj Khalifa (828 m), basa su planta en Y en qué flor del desierto?',
    },
    {
      vi: ['Hoa hồng sa mạc', 'Hoa Hymenocallis (Huệ nhện)', 'Hoa xương rồng Saguaro', 'Hoa oải hương Ả Rập'],
      en: ['Desert Rose', 'Hymenocallis (Spider Lily)', 'Saguaro Cactus Bloom', 'Arabian Lavender'],
      ja: ['砂漠のバラ', 'ヒメノカリス（スパイダーリリー）', 'サワロサボテン', 'アラビアンラベンダー'],
      es: ['Rosa del desierto', 'Hymenocallis (Lirio araña)', 'Flor de saguaro', 'Lavanda árabe'],
    },
    {
      vi: 'Cấu trúc 3 cánh xoắn bậc thang giúp phá vỡ xoáy gió mạnh ở độ cao trên 800 mét.',
      en: 'Its 3-winged stepped spiral confuses wind vortices at extreme altitudes.',
      ja: '3枚の翼が階段状に後退することで高高度の風渦を分散させます。',
      es: 'Sus tres alas escalonadas rompen los vórtices del viento a gran altura.',
    },
    {
      vi: 'Kiến trúc sư Adrian Smith thiết kế lõi 3 cánh hình hoa Hymenocallis giúp Burj Khalifa chống chịu sức gió khắc nghiệt tại Dubai.',
      en: 'Architect Adrian Smith modeled Burj Khalifa’s buttressed Y-core after the Hymenocallis flower for wind stability.',
      ja: 'ヒメノカリスの花弁構造を応用したY字コアが超高層での卓越した耐風性を実現しています。',
      es: 'Su núcleo en Y inspirado en la flor Hymenocallis ofrece estabilidad aerodinámica excepcional.',
    },
    { kind: 'landmark', landmark: 'eiffel' }
  ),
  makeQ(
    'w64_15', 'weekly-w64', 'culture', 3, 2,
    {
      vi: 'Lâu đài Himeji (Nhật Bản) — di sản UNESCO hiếm hoi chưa từng bị tàn phá bởi chiến tranh — có biệt danh nổi tiếng là gì?',
      en: 'Japan’s UNESCO-listed Himeji Castle, preserved intact for over 400 years, bears which poetic nickname?',
      ja: '400年以上戦火を免れた世界遺産・姫路城の美しい別名は何でしょう？',
      es: 'El castillo japonés de Himeji, intacto desde hace más de 400 años, ¿qué apodo poético recibe?',
    },
    {
      vi: ['Lâu đài Phượng Hoàng', 'Lâu đài Rồng Đen', 'Lâu đài Hạc Trắng (Shirasagi-jō)', 'Lâu đài Hoa Anh Đào'],
      en: ['Phoenix Castle', 'Black Dragon Castle', 'White Heron Castle (Shirasagi-jō)', 'Sakura Castle'],
      ja: ['鳳凰城', '黒龍城', '白鷺城（しらさぎじょう）', '桜城'],
      es: ['Castillo del Fénix', 'Castillo del Dragón Negro', 'Castillo de la Garza Blanca', 'Castillo del Cerezo'],
    },
    {
      vi: 'Tường vữa trắng muốt chống cháy kết hợp mái ngói bay lượn tựa cánh chim đang cất cánh.',
      en: 'Its brilliant fireproof white plaster walls resemble a graceful white bird taking flight.',
      ja: '白漆喰の壁と重なる屋根が羽を広げた鳥のように見えることに由来します。',
      es: 'Sus muros de yeso blanco ignífugo recuerdan a un ave blanca desplegando las alas.',
    },
    {
      vi: 'Lâu đài Himeji được gọi là Bạch Lộ Thành (Shirasagi-jō — Lâu đài Hạc Trắng), là đỉnh cao kiến trúc thành quách gỗ Nhật Bản.',
      en: 'Himeji Castle is famously called White Heron Castle (Shirasagi-jō) for its soaring white-plastered silhouette.',
      ja: '白漆喰の優美な姿から「白鷺城」と呼ばれ、日本初のユネスコ世界文化遺産の一つです。',
      es: 'Llamado Castillo de la Garza Blanca (Shirasagi-jō), es la cumbre de la arquitectura feudal japonesa.',
    },
    { kind: 'landmark', landmark: 'torii' }
  ),

  // ================= WEEK 65: ECONOMICS & MODERN FINANCE (15 QUESTIONS) =================
  makeQ(
    'w65_1', 'weekly-w65', 'technology', 1, 0,
    {
      vi: 'Chỉ số kinh tế vĩ mô GDP đo lường điều gì trong phạm vi một quốc gia trong một giai đoạn nhất định?',
      en: 'What does the macroeconomic indicator GDP (Gross Domestic Product) measure?',
      ja: 'マクロ経済指標「GDP（国内総生産）」は何を測定するものでしょう？',
      es: '¿Qué mide el indicador macroeconómico PIB (Producto Interior Bruto)?',
    },
    {
      vi: ['Tổng giá trị hàng hóa và dịch vụ cuối cùng sản xuất trong lãnh thổ', 'Tổng số tiền mặt trong ngân hàng', 'Tổng giá trị xuất khẩu thuần', 'Tổng thu thuế của chính phủ'],
      en: ['Total market value of final goods & services produced domestically', 'Total cash stored in banks', 'Net export balance only', 'Total government tax revenue'],
      ja: ['国内で新たに生産された財・サービスの付加価値総額', '銀行の現金残高総額', '純輸出額のみ', '政府の税収総額'],
      es: ['Valor total de bienes y servicios finales producidos en un país', 'Efectivo total en bancos', 'Solo las exportaciones netas', 'Recaudación fiscal total'],
    },
    {
      vi: 'Chữ D là "Domestic" — tức tính mọi giá trị tạo ra bên trong biên giới quốc gia.',
      en: 'The "D" stands for Domestic—everything produced within the country’s borders.',
      ja: 'Dは「Domestic（国内）」を意味します。',
      es: 'La "I" corresponde a Interior: lo producido dentro de las fronteras.',
    },
    {
      vi: 'GDP (Tổng sản phẩm quốc nội) phản ánh quy mô và tốc độ tăng trưởng sản xuất hàng hóa, dịch vụ cuối cùng trong lãnh thổ một nước.',
      en: 'GDP measures the total monetary value of all finished goods and services produced inside a country over a period.',
      ja: 'GDPは一定期間に国内で生み出された付加価値の総計で、経済規模の代表的指標です。',
      es: 'El PIB refleja el valor monetario total de los bienes y servicios finales producidos en un país.',
    }
  ),
  makeQ(
    'w65_2', 'weekly-w65', 'technology', 1, 1,
    {
      vi: 'Hiện tượng mức giá chung của hàng hóa tăng liên tục khiến sức mua của đồng tiền giảm đi gọi là gì?',
      en: 'What is the sustained rise in general price levels that erodes the purchasing power of money called?',
      ja: '物価水準が持続的に上昇し、お金の購買力が低下する現象を何と呼ぶでしょう？',
      es: '¿Cómo se llama el aumento sostenido del nivel general de precios que reduce el poder adquisitivo?',
    },
    {
      vi: ['Giảm phát (Deflation)', 'Lạm phát (Inflation)', 'Suy thoái (Recession)', 'Khấu hao (Depreciation)'],
      en: ['Deflation', 'Inflation', 'Recession', 'Depreciation'],
      ja: ['デフレ（デフレーション）', 'インフレ（インフレーション）', 'リセッション', '減価償却'],
      es: ['Deflación', 'Inflación', 'Recesión', 'Depreciación'],
    },
    {
      vi: 'Thường được đo lường thông qua Chỉ số giá tiêu dùng (CPI).',
      en: 'Commonly tracked using the Consumer Price Index (CPI).',
      ja: '主に消費者物価指数（CPI）によって測定されます。',
      es: 'Se suele medir mediante el Índice de Precios al Consumo (IPC).',
    },
    {
      vi: 'Lạm phát (Inflation) làm mỗi đơn vị tiền mua được ít hàng hóa hơn; các ngân hàng trung ương thường đặt mục tiêu lạm phát nhẹ quanh 2%/năm.',
      en: 'Inflation reduces purchasing power over time; many central banks target mild inflation around 2% per year.',
      ja: 'インフレは通貨の購買力を下げます。多くの中央銀行は年2%前後の緩やかなインフレを目標とします。',
      es: 'La inflación reduce el poder adquisitivo; muchos bancos centrales buscan mantenerla cerca del 2% anual.',
    }
  ),
  makeQ(
    'w65_3', 'weekly-w65', 'technology', 1, 2,
    {
      vi: 'Theo "Quy tắc 72" trong tài chính cá nhân, với lãi suất kép 8%/năm, số tiền đầu tư sẽ tăng gấp đôi sau khoảng bao nhiêu năm?',
      en: 'Using the finance "Rule of 72", roughly how many years does it take an investment at 8% compound interest to double?',
      ja: '金融の「72の法則」によると、年利8%の複利運用で資産が2倍になるのは約何年後でしょう？',
      es: 'Según la "Regla del 72", ¿en cuántos años aproximados se duplica una inversión al 8% de interés compuesto anual?',
    },
    {
      vi: ['6 năm', '7,2 năm', '9 năm', '12 năm'],
      en: ['6 years', '7.2 years', '9 years', '12 years'],
      ja: ['6年', '7.2年', '9年', '12年'],
      es: ['6 años', '7,2 años', '9 años', '12 años'],
    },
    {
      vi: 'Chỉ cần lấy 72 chia cho tỷ suất sinh lời hàng năm (tính theo %).',
      en: 'Simply divide 72 by the annual percentage return rate.',
      ja: '72を年利率（%）で割るだけで概算できます。',
      es: 'Basta con dividir 72 entre la tasa anual porcentual.',
    },
    {
      vi: '72 ÷ 8 = 9 năm! Quy tắc 72 là công thức nhẩm kinh điển giúp ước lượng sức mạnh của lãi suất kép.',
      en: '72 ÷ 8 = 9 years! The Rule of 72 offers a rapid mental shortcut for compound growth.',
      ja: '72 ÷ 8 ＝ 約9年。複利の効果を直感的に見積もる有名な経験則です。',
      es: '72 ÷ 8 = 9 años. La Regla del 72 permite calcular rápidamente el poder del interés compuesto.',
    }
  ),
  makeQ(
    'w65_4', 'weekly-w65', 'technology', 1, 0,
    {
      vi: 'Trong thị trường chứng khoán, thuật ngữ "Thị trường Bò tót" (Bull Market) mô tả xu hướng nào?',
      en: 'In financial markets, what trend does the term "Bull Market" describe?',
      ja: '株式市場で「ブルマーケット（強気相場）」とはどのような傾向を指しますか？',
      es: 'En los mercados financieros, ¿qué tendencia describe un "Mercado Alcista" (Bull Market)?',
    },
    {
      vi: ['Giá cổ phiếu tăng trưởng kéo dài và tâm lý lạc quan', 'Giá giảm mạnh trên 20%', 'Thị trường đi ngang không biến động', 'Thị trường đóng cửa nghỉ lễ'],
      en: ['Sustained rising asset prices and investor optimism', 'Prices falling over 20%', 'Flat sideways trading', 'Holiday market closure'],
      ja: ['株価が持続的に上昇する強気傾向', '20%以上の大幅下落', '横ばいの膠着状態', '祝日の休場'],
      es: ['Subida sostenida de precios y optimismo inversor', 'Caída superior al 20%', 'Mercado lateral sin cambios', 'Cierre por festivo'],
    },
    {
      vi: 'Hãy tưởng tượng cách con bò tót húc cặp sừng hướng từ dưới lên trên!',
      en: 'Think of how a bull thrusts its horns upward when charging.',
      ja: '雄牛が角を下から上へ突き上げる姿に由来します。',
      es: 'Piensa en cómo un toro embiste con los cuernos hacia arriba.',
    },
    {
      vi: 'Bull Market (Bò húc lên) biểu trưng cho giai đoạn tăng giá mạnh, đối lập với Bear Market (Gấu vả xuống — giá giảm trên 20%).',
      en: 'A Bull Market signals sustained upward momentum, opposite to a Bear Market (down ≥20% from highs).',
      ja: '強気相場をブル（雄牛）、20%以上下落する弱気相場をベア（熊）と呼びます。',
      es: 'Un mercado alcista (bull) refleja subidas sostenidas, frente al bajista (bear, caídas ≥20%).',
    }
  ),
  makeQ(
    'w65_5', 'weekly-w65', 'technology', 1, 3,
    {
      vi: 'Câu tục ngữ tài chính "Đừng bỏ tất cả trứng vào một giỏ" nhấn mạnh nguyên tắc quản trị rủi ro nào?',
      en: 'The investing maxim "Don’t put all your eggs in one basket" illustrates which risk principle?',
      ja: '投資の格言「卵を一つのかごに盛るな」が教えるリスク管理の原則は？',
      es: 'El refrán financiero "No pongas todos los huevos en la misma cesta" ilustra qué principio?',
    },
    {
      vi: ['Đòn bẩy tài chính', 'Bán khống', 'Giao dịch tần suất cao', 'Đa dạng hóa danh mục (Diversification)'],
      en: ['Financial leverage', 'Short selling', 'High-frequency trading', 'Portfolio diversification'],
      ja: ['レバレッジ取引', '空売り', '高頻度取引', '分散投資（ダイバーシフィケーション）'],
      es: ['Apalancamiento', 'Venta en corto', 'Trading de alta frecuencia', 'Diversificación de cartera'],
    },
    {
      vi: 'Phân bổ vốn vào nhiều loại tài sản và ngành nghề khác nhau để giảm thiệt hại khi một mã sụt giảm.',
      en: 'Spreading capital across uncorrelated assets so one downturn does not wipe you out.',
      ja: '異なる資産や業種に分けて投資し、損失リスクを抑える考え方です。',
      es: 'Repartir el capital en activos distintos para amortiguar caídas individuales.',
    },
    {
      vi: 'Đa dạng hóa danh mục (Diversification) giúp giảm rủi ro phi hệ thống mà vẫn duy trì tiềm năng sinh lời dài hạn.',
      en: 'Diversification reduces unsystematic risk across asset classes while preserving long-term return potential.',
      ja: '分散投資は個別銘柄リスクを抑えつつ長期的なリターンを安定させる基本戦略です。',
      es: 'La diversificación reduce el riesgo específico manteniendo el potencial de retorno a largo plazo.',
    }
  ),
  makeQ(
    'w65_6', 'weekly-w65', 'technology', 2, 1,
    {
      vi: 'Trong kinh tế học, khái niệm "Chi phí cơ hội" (Opportunity Cost) có nghĩa là gì?',
      en: 'In economics, what does "Opportunity Cost" mean?',
      ja: '経済学における「機会費用（オポチュニティ・コスト）」の意味は？',
      es: 'En economía, ¿qué significa el concepto de "Coste de oportunidad"?',
    },
    {
      vi: ['Tổng hóa đơn chi tiêu hằng tháng', 'Giá trị của phương án tốt nhất tiếp theo bị bỏ lỡ khi đưa ra lựa chọn', 'Phí giao dịch ngân hàng', 'Thuế thu nhập doanh nghiệp'],
      en: ['Total monthly expenses', 'The value of the next-best alternative forgone when making a choice', 'Bank transaction fees', 'Corporate income tax'],
      ja: ['毎月の総支出額', 'ある選択をしたことで諦めた次善の選択肢の価値', '銀行振込手数料', '法人所得税'],
      es: ['Gastos mensuales totales', 'El valor de la mejor alternativa descartada al tomar una decisión', 'Comisiones bancarias', 'Impuesto de sociedades'],
    },
    {
      vi: 'Ví dụ: chọn đi học đại học toàn thời gian đồng nghĩa bạn tạm từ bỏ mức lương đi làm trong 4 năm đó.',
      en: 'For example, attending college full-time means forgoing the salary you could have earned during those years.',
      ja: '例えば進学を選ぶと、その期間に働いて得られたはずの収入が機会費用になります。',
      es: 'Por ejemplo, estudiar a tiempo completo implica renunciar al salario que ganarías trabajando.',
    },
    {
      vi: 'Chi phí cơ hội đo lường cái giá thực sự của mọi quyết định phân bổ nguồn lực hữu hạn (thời gian, tiền bạc).',
      en: 'Opportunity cost captures the true trade-off behind every decision involving scarce time or capital.',
      ja: '限られた時間や資金を配分する際、選ばなかった最良案の価値こそが機会費用です。',
      es: 'El coste de oportunidad refleja el verdadero sacrificio de cada decisión con recursos limitados.',
    }
  ),
  makeQ(
    'w65_7', 'weekly-w65', 'technology', 2, 0,
    {
      vi: 'Chỉ số chứng khoán S&P 500 của Hoa Kỳ theo dõi biến động của khoảng bao nhiêu công ty niêm yết vốn hóa lớn hàng đầu?',
      en: 'The US S&P 500 stock index tracks the performance of roughly how many leading large-cap companies?',
      ja: '米国の代表的株価指数「S&P 500」は約何社の大手上場企業を対象にしていますか？',
      es: 'El índice bursátil estadounidense S&P 500 sigue el desempeño de cuántas grandes empresas cotizadas?',
    },
    {
      vi: ['500 công ty hàng đầu Mỹ', '30 công ty công nghiệp', '100 công ty công nghệ', '2.000 công ty vốn hóa nhỏ'],
      en: ['500 leading US companies', '30 industrial firms', '100 tech companies', '2,000 small-cap firms'],
      ja: ['米国の主要500社', '工業株30社', 'ハイテク100社', '小型株2,000社'],
      es: ['500 empresas líderes de EE. UU.', '30 empresas industriales', '100 empresas tecnológicas', '2.000 pequeñas empresas'],
    },
    {
      vi: 'Con số ngay trong tên gọi của chỉ số, chiếm khoảng 80% tổng vốn hóa thị trường chứng khoán Hoa Kỳ.',
      en: 'The number is right in the name and covers ~80% of total US equity market value.',
      ja: '米国株式市場の時価総額の約80%をカバーする指標です。',
      es: 'El número figura en su nombre y abarca ~80% de la capitalización bursátil estadounidense.',
    },
    {
      vi: 'S&P 500 (Standard & Poor’s 500) là thước đo chuẩn mực nhất cho sức khỏe thị trường chứng khoán Hoa Kỳ.',
      en: 'Standard & Poor’s 500 is the most widely watched benchmark of the broader US stock market.',
      ja: 'S&P 500は米国経済・株式市場全体を表す最も権威あるベンチマークです。',
      es: 'El S&P 500 es el referente más seguido para medir la bolsa estadounidense.',
    }
  ),
  makeQ(
    'w65_8', 'weekly-w65', 'technology', 2, 2,
    {
      vi: 'Quỹ ETF (Exchange-Traded Fund) khác với quỹ mở truyền thống ở điểm nổi bật nào?',
      en: 'What distinguishes an ETF (Exchange-Traded Fund) from a traditional mutual fund?',
      ja: 'ETF（上場投資信託）が従来の投資信託と最も大きく異なる点は？',
      es: '¿Qué diferencia principalmente a un ETF (fondo cotizado) de un fondo mutuo tradicional?',
    },
    {
      vi: ['Chỉ dành cho ngân hàng trung ương', 'Chỉ đầu tư vào vàng vật chất', 'Được mua bán trực tiếp trên sàn chứng khoán theo giá thời gian thực trong phiên', 'Không bao giờ có biến động giá'],
      en: ['Only open to central banks', 'Only invests in physical gold', 'Trades intraday on stock exchanges at real-time market prices', 'Never fluctuates in price'],
      ja: ['中央銀行専用である', '現物金のみに投資する', '証券取引所で取引時間中にリアルタイム売買できる', '価格が一切変動しない'],
      es: ['Solo para bancos centrales', 'Solo invierte en oro físico', 'Cotiza y se negocia en bolsa en tiempo real durante la sesión', 'Nunca varía de precio'],
    },
    {
      vi: 'Ngay trong tên gọi tiếng Anh: "Exchange-Traded" nghĩa là giao dịch trên sàn.',
      en: 'Look at the name itself: "Exchange-Traded".',
      ja: '「上場（Exchange-Traded）」という言葉がヒントです。',
      es: 'El propio nombre "cotizado en bolsa" revela su funcionamiento.',
    },
    {
      vi: 'ETF cho phép nhà đầu tư nắm giữ cả một rổ cổ phiếu/trái phiếu chỉ bằng một mã chứng khoán với phí quản lý thấp và thanh khoản tức thì.',
      en: 'ETFs combine broad index diversification with low fees and real-time exchange liquidity.',
      ja: 'ETFは低コストで指数全体に分散投資でき、株式と同様にリアルタイムで売買可能です。',
      es: 'Los ETF combinan diversificación de índices, bajas comisiones y liquidez bursátil inmediata.',
    }
  ),
  makeQ(
    'w65_9', 'weekly-w65', 'history', 2, 1,
    {
      vi: 'Ai được tôn vinh là "Cha đẻ của Kinh tế học hiện đại" với tác phẩm kinh điển "Sự giàu có của các quốc gia" (1776)?',
      en: 'Who is celebrated as the "Father of Modern Economics" for his 1776 classic "The Wealth of Nations"?',
      ja: '1776年の名著『国富論』で「近代経済学の父」と呼ばれる人物は？',
      es: '¿Quién es considerado el "Padre de la Economía Moderna" por su obra "La riqueza de las naciones" (1776)?',
    },
    {
      vi: ['John Maynard Keynes', 'Adam Smith', 'Milton Friedman', 'David Ricardo'],
      en: ['John Maynard Keynes', 'Adam Smith', 'Milton Friedman', 'David Ricardo'],
      ja: ['J.M.ケインズ', 'アダム・スミス', 'ミルトン・フリードマン', 'デヴィッド・リカード'],
      es: ['John Maynard Keynes', 'Adam Smith', 'Milton Friedman', 'David Ricardo'],
    },
    {
      vi: 'Triết gia người Scotland nổi tiếng với hình ảnh ẩn dụ "Bàn tay vô hình" (Invisible Hand).',
      en: 'The Scottish philosopher famous for the "Invisible Hand" metaphor.',
      ja: '「神の見えざる手」の概念を提唱したスコットランドの思想家です。',
      es: 'Filósofo escocés célebre por la metáfora de la "mano invisible".',
    },
    {
      vi: 'Adam Smith xuất bản The Wealth of Nations năm 1776, đặt nền móng cho phân công lao động và cơ chế tự điều tiết của thị trường.',
      en: 'Adam Smith’s 1776 treatise laid the foundations of free-market economics, specialization, and division of labor.',
      ja: 'アダム・スミスは分業と市場の自動調整機能を体系化し近代経済学の礎を築きました。',
      es: 'Adam Smith sentó en 1776 las bases de la economía clásica y la división del trabajo.',
    }
  ),
  makeQ(
    'w65_10', 'weekly-w65', 'technology', 2, 0,
    {
      vi: 'Tỷ số P/E (Price-to-Earnings) của một cổ phiếu được tính bằng công thức nào?',
      en: 'How is a stock’s P/E (Price-to-Earnings) valuation ratio calculated?',
      ja: '株式評価指標「PER（株価収益率）」の計算式はどれでしょう？',
      es: '¿Cómo se calcula la relación PER (Precio/Beneficio) de una acción?',
    },
    {
      vi: ['Thị giá cổ phiếu chia cho Lợi nhuận trên mỗi cổ phiếu (EPS)', 'Doanh thu chia cho Tổng tài sản', 'Tổng nợ chia cho Vốn chủ sở hữu', 'Cổ tức chia cho Lạm phát'],
      en: ['Share Price divided by Earnings Per Share (EPS)', 'Revenue divided by Total Assets', 'Total Debt divided by Equity', 'Dividend divided by Inflation'],
      ja: ['株価 ÷ 1株当たり純利益（EPS）', '売上高 ÷ 総資産', '総負債 ÷ 自己資本', '配当金 ÷ インフレ率'],
      es: ['Precio por acción dividido entre el Beneficio por Acción (BPA)', 'Ingresos entre activos totales', 'Deuda entre patrimonio neto', 'Dividendo entre inflación'],
    },
    {
      vi: 'Cho biết nhà đầu tư sẵn sàng trả bao nhiêu đồng cho 1 đồng lợi nhuận ròng hàng năm của doanh nghiệp.',
      en: 'Shows how many dollars investors pay for every $1 of annual net earnings.',
      ja: '1円の年間利益に対して株価が何倍まで買われているかを示します。',
      es: 'Indica cuántos años de beneficios actuales paga el mercado por la acción.',
    },
    {
      vi: 'P/E = Giá cổ phiếu / EPS là thước đo định giá phổ biến nhất giúp so sánh mức đắt rẻ tương đối giữa các doanh nghiệp cùng ngành.',
      en: 'P/E = Market Price / EPS helps investors compare relative valuation across companies in the same sector.',
      ja: 'PER＝株価÷EPSは、同業他社との割安・割高を比較する最も基本的な指標です。',
      es: 'PER = Precio / BPA es la métrica de valoración más utilizada para comparar empresas.',
    }
  ),
  makeQ(
    'w65_11', 'weekly-w65', 'technology', 3, 2,
    {
      vi: 'Trong kinh tế học vĩ mô, hiện tượng "Đình lạm" (Stagflation) là sự kết hợp nan giải giữa hai yếu tố nào?',
      en: 'In macroeconomics, "Stagflation" is the painful combination of which two conditions?',
      ja: 'マクロ経済学で「スタグフレーション」とはどの2つの現象が同時発生する状態でしょう？',
      es: 'En macroeconomía, ¿qué dos fenómenos problemáticos combina la "estanflación"?',
    },
    {
      vi: ['Tăng trưởng nóng và Giảm phát', 'Thặng dư ngân sách và Lãi suất 0%', 'Kinh tế đình trệ (thất nghiệp cao) đi kèm Lạm phát cao', 'Xuất khẩu cao và Đồng nội tệ tăng giá'],
      en: ['Booming growth and Deflation', 'Budget surplus and Zero rates', 'Stagnant growth (high unemployment) alongside High Inflation', 'High exports and Strong currency'],
      ja: ['高成長とデフレ', '財政黒字とゼロ金利', '景気停滞（高失業）と高インフレの同時発生', '輸出急増と通貨高'],
      es: ['Fuerte crecimiento y deflación', 'Superávit fiscal y tipos al 0%', 'Estancamiento económico (alto desempleo) con alta inflación', 'Altas exportaciones y moneda fuerte'],
    },
    {
      vi: 'Từ ghép giữa "Stagnation" (đình trệ) và "Inflation" (lạm phát), từng ám ảnh thế giới thập niên 1970.',
      en: 'A portmanteau of "Stagnation" and "Inflation", famously striking in the 1970s oil shocks.',
      ja: '停滞（スタグネーション）＋インフレーションの合成語です。',
      es: 'Fusión de "estancamiento" e "inflación", muy recordada en los años 70.',
    },
    {
      vi: 'Đình lạm đặt ngân hàng trung ương vào thế tiến thoái lưỡng nan: tăng lãi suất chống lạm phát sẽ làm kinh tế suy yếu thêm, còn hạ lãi suất lại thổi bùng giá cả.',
      en: 'Stagflation traps central banks: raising rates fights inflation but deepens unemployment, while cutting rates fuels prices.',
      ja: '金融引き締めは景気をさらに悪化させ、緩和はインフレを加速させるため政策対応が極めて困難です。',
      es: 'La estanflación complica a los bancos centrales porque combatir la inflación frena aún más el empleo.',
    }
  ),
  makeQ(
    'w65_12', 'weekly-w65', 'technology', 3, 1,
    {
      vi: 'Trong định luật Gresham kinh điển của tiền tệ học, "Đồng tiền xấu đuổi đồng tiền tốt" nghĩa là gì?',
      en: 'In monetary economics, what does Gresham’s Law ("Bad money drives out good") describe?',
      ja: '貨幣論の「グレシャムの法則（悪貨は良貨を駆逐する）」は何を意味しますか？',
      es: 'En economía monetaria, ¿qué describe la Ley de Gresham ("La moneda mala desplaza a la buena")?',
    },
    {
      vi: ['Tiền giấy luôn đắt hơn tiền xu', 'Người dân giữ lại tiền có giá trị thực cao hơn và mang tiêu loại tiền kém giá trị hơn', 'Ngân hàng luôn thu hồi tiền mới', 'Tiền tệ không thể dùng để tích trữ'],
      en: ['Paper bills always beat coins', 'People hoard higher-intrinsic-value currency and spend debased currency', 'Banks recall newly printed bills', 'Money cannot store value'],
      ja: ['紙幣は常に硬貨より優れる', '人々は実質価値の高い良貨を貯め込み、価値の低い悪貨ばかりを流通に使う', '銀行は新札を必ず回収する', '貨幣は価値保存できない'],
      es: ['Los billetes siempre superan a las monedas', 'La gente atesora la moneda de mayor valor real y gasta la de menor calidad', 'Los bancos retiran billetes nuevos', 'El dinero no sirve como reserva'],
    },
    {
      vi: 'Khi hai đồng xu cùng mệnh giá nhưng một đồng chứa nhiều bạc nguyên chất hơn, bạn sẽ giữ đồng nào ở nhà?',
      en: 'If two coins share the same face value but one holds more pure silver, which one do you keep in your vault?',
      ja: '同じ額面で銀含有量が多い硬貨と少ない硬貨があれば、どちらを手元に残すでしょう？',
      es: 'Si dos monedas valen lo mismo pero una contiene más plata pura, ¿cuál guardarías en casa?',
    },
    {
      vi: 'Khi pháp luật ấn định tỷ giá cố định giữa hai loại tiền có giá trị thực khác nhau, tiền tốt bị cất giữ còn tiền xấu tràn ngập lưu thông.',
      en: 'When two currencies are legally pegged at equal face value, people hoard the "good" money and circulate the "bad".',
      ja: '額面が同じなら、実質価値の高い貨幣は退蔵され、市場には悪貨だけが残ります。',
      es: 'Con paridad legal fija, las personas guardan el dinero "bueno" y solo gastan el "malo".',
    }
  ),
  makeQ(
    'w65_13', 'weekly-w65', 'technology', 3, 0,
    {
      vi: 'Hệ số Gini (từ 0 đến 1) được các nhà kinh tế sử dụng để đo lường chỉ tiêu xã hội nào?',
      en: 'Economists use the Gini Coefficient (ranging from 0 to 1) to measure which societal metric?',
      ja: '経済学で0〜1の値で表される「ジニ係数」は何を測る指標でしょう？',
      es: '¿Qué métrica social miden los economistas mediante el Coeficiente de Gini (de 0 a 1)?',
    },
    {
      vi: ['Mức độ bất bình đẳng thu nhập hoặc tài sản', 'Tỷ lệ biết chữ của dân số', 'Tốc độ tăng trưởng dân số', 'Mức độ ô nhiễm khí thải carbon'],
      en: ['Income or wealth inequality', 'Adult literacy rate', 'Population growth rate', 'Carbon emission intensity'],
      ja: ['所得や資産の格差（不平等度）', '成人の識字率', '人口増加率', '炭素排出強度'],
      es: ['Desigualdad de ingresos o riqueza', 'Tasa de alfabetización', 'Crecimiento demográfico', 'Intensidad de emisiones'],
    },
    {
      vi: 'Hệ số bằng 0 biểu thị bình đẳng tuyệt đối, còn tiến gần 1 biểu thị chênh lệch giàu nghèo cực lớn.',
      en: '0 represents perfect equality; 1 represents maximal concentration of wealth.',
      ja: '0が完全平等、1に近づくほど格差が大きいことを示します。',
      es: '0 indica igualdad perfecta y 1 máxima concentración de la riqueza.',
    },
    {
      vi: 'Hệ số Gini do nhà thống kê người Ý Corrado Gini đề xuất năm 1912 dựa trên đường cong Lorenz.',
      en: 'Developed by Italian statistician Corrado Gini in 1912 from the Lorenz curve, it quantifies income distribution.',
      ja: '1912年にイタリアの統計学者コッラド・ジニがローレンツ曲線から考案しました。',
      es: 'Creado por Corrado Gini en 1912 a partir de la curva de Lorenz para medir la desigualdad.',
    }
  ),
  makeQ(
    'w65_14', 'weekly-w65', 'technology', 3, 3,
    {
      vi: 'Trong Lý thuyết Trò chơi và kinh tế học, nhà toán học nào nhận giải Nobel Kinh tế 1994 nhờ khái niệm "Cân bằng Nash"?',
      en: 'Which mathematician won the 1994 Nobel Prize in Economics for Game Theory’s "Nash Equilibrium"?',
      ja: 'ゲーム理論の「ナッシュ均衡」で1994年ノーベル経済学賞を受賞した数学者は？',
      es: '¿Qué matemático ganó el Nobel de Economía en 1994 por el "Equilibrio de Nash" en teoría de juegos?',
    },
    {
      vi: ['Alan Turing', 'Paul Samuelson', 'Daniel Kahneman', 'John Forbes Nash Jr.'],
      en: ['Alan Turing', 'Paul Samuelson', 'Daniel Kahneman', 'John Forbes Nash Jr.'],
      ja: ['アラン・チューリング', 'ポール・サミュエルソン', 'ダニエル・カーネマン', 'ジョン・フォーブス・ナッシュ'],
      es: ['Alan Turing', 'Paul Samuelson', 'Daniel Kahneman', 'John Forbes Nash Jr.'],
    },
    {
      vi: 'Cuộc đời đầy cảm hứng của ông được chuyển thể thành bộ phim đoạt giải Oscar "A Beautiful Mind" (2001).',
      en: 'His life inspired the Academy Award-winning film "A Beautiful Mind" (2001).',
      ja: '映画『ビューティフル・マインド』のモデルとなった天才数学者です。',
      es: 'Su vida inspiró la película ganadora del Óscar "Una mente maravillosa" (2001).',
    },
    {
      vi: 'Cân bằng Nash mô tả trạng thái mà không người chơi nào có thể thu lợi thêm bằng cách đơn phương thay đổi chiến lược của riêng mình.',
      en: 'A Nash Equilibrium occurs when no participant can improve their payoff by unilaterally changing strategy.',
      ja: '他の参加者の戦略を前提に、誰も単独で戦略を変えて得をできない安定状態がナッシュ均衡です。',
      es: 'El Equilibrio de Nash ocurre cuando ningún jugador gana cambiando unilateralmente su estrategia.',
    }
  ),
  makeQ(
    'w65_15', 'weekly-w65', 'technology', 3, 2,
    {
      vi: 'Khi ngân hàng trung ương tăng mạnh lãi suất điều hành, tác động lý thuyết trực tiếp lên giá trái phiếu chính phủ đang lưu hành là gì?',
      en: 'When a central bank sharply raises interest rates, what is the immediate theoretical impact on existing bond prices?',
      ja: '中央銀行が政策金利を大幅に引き上げると、既発国債の市場価格は理論上どう動きますか？',
      es: 'Cuando un banco central sube bruscamente los tipos de interés, ¿qué ocurre teóricamente con el precio de los bonos ya emitidos?',
    },
    {
      vi: ['Giá trái phiếu cũ tăng mạnh', 'Giá trái phiếu cũ không đổi', 'Giá trái phiếu cũ giảm xuống', 'Trái phiếu cũ bị hủy bỏ'],
      en: ['Existing bond prices surge', 'Existing bond prices stay unchanged', 'Existing bond prices fall', 'Existing bonds are canceled'],
      ja: ['既発債の価格は急騰する', '価格は変化しない', '既発債の価格は下落する', '既発債は無効になる'],
      es: ['Los bonos existentes suben mucho', 'Su precio no cambia', 'El precio de los bonos existentes baja', 'Los bonos se cancelan'],
    },
    {
      vi: 'Trái phiếu mới phát hành trả lãi cao hơn khiến trái phiếu cũ có lãi suất cố định thấp trở nên kém hấp dẫn hơn.',
      en: 'Newly issued bonds pay higher coupons, making older lower-coupon bonds less attractive unless discounted.',
      ja: '高金利の新発債が出るため、低い固定利回りの既発債は値引きしないと売れなくなります。',
      es: 'Los bonos nuevos pagan más interés, así que los antiguos deben venderse con descuento.',
    },
    {
      vi: 'Giá trái phiếu và lợi suất thị trường luôn có mối quan hệ nghịch biến: lãi suất tăng thì giá trái phiếu đang lưu hành giảm.',
      en: 'Bond prices and interest rates move inversely: rising yields push existing fixed-coupon bond prices down.',
      ja: '債券価格と金利は逆相関関係にあり、金利上昇時は既発債価格が下落します。',
      es: 'El precio de los bonos y los tipos de interés se mueven de forma inversa.',
    }
  ),

  // ================= WEEK 66: MEDICINE, ANATOMY & NUTRITION (15 QUESTIONS) =================
  makeQ(
    'w66_1', 'weekly-w66', 'nature', 1, 1,
    {
      vi: 'Cơ quan nào lớn nhất trên cơ thể con người (tính theo diện tích bề mặt và trọng lượng tổng thể)?',
      en: 'Which organ is the largest in the human body by surface area and overall mass?',
      ja: '面積と重量の両面で人体最大の器官はどれでしょう？',
      es: '¿Cuál es el órgano más grande del cuerpo humano por superficie y peso?',
    },
    {
      vi: ['Gan', 'Da', 'Phổi', 'Ruột non'],
      en: ['Liver', 'Skin', 'Lungs', 'Small intestine'],
      ja: ['肝臓', '皮膚', '肺', '小腸'],
      es: ['Hígado', 'La piel', 'Pulmones', 'Intestino delgado'],
    },
    {
      vi: 'Bao bọc toàn bộ cơ thể, điều hòa thân nhiệt và là hàng rào miễn dịch đầu tiên.',
      en: 'Wraps the entire body, regulates temperature, and acts as our first immune barrier.',
      ja: '全身を覆い、体温調節と免疫の第一防衛線を担います。',
      es: 'Recubre todo el cuerpo, regula la temperatura y es nuestra primera barrera defensiva.',
    },
    {
      vi: 'Da người trưởng thành có diện tích khoảng 1,8 – 2 m² và nặng từ 3 đến 4,5 kg; còn cơ quan nội tạng lớn nhất là gan.',
      en: 'Adult skin spans ~2 square meters and weighs 3–4.5 kg, while the liver is the largest internal organ.',
      ja: '成人の皮膚は約1.8〜2平方メートルあり人体最大。なお内臓最大は肝臓です。',
      es: 'La piel adulta mide casi 2 m² y es el órgano más grande; el hígado es el mayor órgano interno.',
    }
  ),
  makeQ(
    'w66_2', 'weekly-w66', 'nature', 1, 0,
    {
      vi: 'Nhóm máu nào được mệnh danh là "người hiến hồng cầu phổ thông" (có thể truyền cấp cứu cho hầu hết nhóm máu ABO khác)?',
      en: 'Which blood type is known as the "universal red-cell donor" in emergency transfusions?',
      ja: '緊急時にほぼすべてのABO血液型へ赤血球を輸血できる「万能供血型」はどれでしょう？',
      es: '¿Qué grupo sanguíneo se conoce como "donante universal" de glóbulos rojos en emergencias?',
    },
    {
      vi: ['Nhóm máu O âm (O-)', 'Nhóm máu AB dương (AB+)', 'Nhóm máu A dương (A+)', 'Nhóm máu B âm (B-)'],
      en: ['Type O Negative (O-)', 'Type AB Positive (AB+)', 'Type A Positive (A+)', 'Type B Negative (B-)'],
      ja: ['O型 Rhマイナス（O-）', 'AB型 Rhプラス（AB+）', 'A型 Rhプラス（A+）', 'B型 Rhマイナス（B-）'],
      es: ['Grupo O negativo (O-)', 'Grupo AB positivo (AB+)', 'Grupo A positivo (A+)', 'Grupo B negativo (B-)'],
    },
    {
      vi: 'Hồng cầu của nhóm này không mang kháng nguyên A, B hay yếu tố Rh(D) trên bề mặt.',
      en: 'Its red blood cells carry none of the A, B, or Rh(D) surface antigens.',
      ja: '赤血球表面にA・B・Rh抗原がいずれも存在しません。',
      es: 'Sus glóbulos rojos carecen de antígenos A, B y Rh(D) en su superficie.',
    },
    {
      vi: 'Nhóm O- không có kháng nguyên A, B, D nên ít gây phản ứng ngưng kết hồng cầu; ngược lại AB+ là nhóm nhận hồng cầu phổ thông.',
      en: 'Because O- red cells lack A, B, and Rh antigens, they rarely trigger immune rejection; AB+ is the universal recipient.',
      ja: 'O型Rh-は万能供血型、逆にAB型Rh+はすべての赤血球を受け取れる万能受血型です。',
      es: 'O- es el donante universal de eritrocitos al no tener antígenos A, B ni Rh; AB+ es el receptor universal.',
    }
  ),
  makeQ(
    'w66_3', 'weekly-w66', 'nature', 1, 2,
    {
      vi: 'Ánh nắng mặt trời buổi sớm giúp da người tự tổng hợp loại vitamin nào cực kỳ quan trọng cho hấp thụ Canxi và xương chắc khỏe?',
      en: 'Morning sunlight enables human skin to synthesize which vitamin vital for calcium absorption and strong bones?',
      ja: '日光を浴びることで皮膚で合成され、カルシウム吸収と骨の健康に欠かせないビタミンは？',
      es: 'La luz solar permite que la piel sintetice qué vitamina clave para absorber el calcio y fortalecer los huesos?',
    },
    {
      vi: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin B12'],
      en: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin B12'],
      ja: ['ビタミンA', 'ビタミンC', 'ビタミンD', 'ビタミンB12'],
      es: ['Vitamina A', 'Vitamina C', 'Vitamina D', 'Vitamina B12'],
    },
    {
      vi: 'Thường được gọi thân mật là "Vitamin Ánh Nắng" (Sunshine Vitamin).',
      en: 'Often nicknamed the "Sunshine Vitamin".',
      ja: '「太陽のビタミン」とも呼ばれます。',
      es: 'Conocida popularmente como la "vitamina del sol".',
    },
    {
      vi: 'Tia UVB chuyển hóa tiền chất cholesterol dưới da thành Vitamin D3, giúp ruột non hấp thụ hiệu quả Canxi và Photpho.',
      en: 'UVB rays convert skin cholesterol precursors into Vitamin D3, regulating calcium and bone mineralization.',
      ja: '紫外線UVBの作用で皮膚内にビタミンD3が作られ、骨の形成と免疫機能を支えます。',
      es: 'Los rayos UVB sintetizan vitamina D3 en la piel, esencial para la salud ósea e inmunitaria.',
    }
  ),
  makeQ(
    'w66_4', 'weekly-w66', 'nature', 1, 3,
    {
      vi: 'Bộ xương của một người trưởng thành bình thường có tổng cộng bao nhiêu chiếc xương?',
      en: 'How many bones make up a typical adult human skeleton?',
      ja: '標準的な成人の骨格は全部で何本の骨から構成されているでしょう？',
      es: '¿Cuántos huesos componen el esqueleto de un ser humano adulto promedio?',
    },
    {
      vi: ['156 xương', '186 xương', '300 xương', '206 xương'],
      en: ['156 bones', '186 bones', '300 bones', '206 bones'],
      ja: ['156本', '186本', '300本', '206本'],
      es: ['156 huesos', '186 huesos', '300 huesos', '206 huesos'],
    },
    {
      vi: 'Trẻ sơ sinh có khoảng 270–300 xương sụn, sau đó nhiều xương liền khớp lại khi lớn lên.',
      en: 'Babies are born with ~270–300 bones that gradually fuse into this adult count.',
      ja: '新生児は約270〜300本ありますが、成長とともに癒合します。',
      es: 'Los bebés nacen con casi 300 huesos que se fusionan al crecer hasta esta cifra.',
    },
    {
      vi: 'Người trưởng thành có 206 xương; xương dài nhất là xương đùi (femur) và xương nhỏ nhất là xương bàn đạp (stapes) trong tai giữa.',
      en: 'Adults have 206 bones: the femur (thigh) is the longest and the stapes in the middle ear is the smallest.',
      ja: '成人の骨は206本。最長は大腿骨、最小は中耳のアブミ骨です。',
      es: 'El esqueleto adulto tiene 206 huesos: el fémur es el más largo y el estribo del oído el más pequeño.',
    }
  ),
  makeQ(
    'w66_5', 'weekly-w66', 'nature', 1, 0,
    {
      vi: 'Trái tim con người có bao nhiêu ngăn (buồng tim) bơm máu tuần hoàn liên tục?',
      en: 'How many chambers does the human heart have to pump blood continuously?',
      ja: '人間の心臓は血液を循環させるためにいくつの部屋に分かれていますか？',
      es: '¿Cuántas cámaras tiene el corazón humano para bombear la sangre?',
    },
    {
      vi: ['4 ngăn (2 tâm nhĩ, 2 tâm thất)', '2 ngăn', '3 ngăn', '6 ngăn'],
      en: ['4 chambers (2 atria, 2 ventricles)', '2 chambers', '3 chambers', '6 chambers'],
      ja: ['4部屋（2心房・2心室）', '2部屋', '3部屋', '6部屋'],
      es: ['4 cámaras (2 aurículas y 2 ventrículos)', '2 cámaras', '3 cámaras', '6 cámaras'],
    },
    {
      vi: 'Nửa phải nhận máu tĩnh mạch đưa lên phổi; nửa trái bơm máu giàu oxy đi khắp cơ thể.',
      en: 'The right half pumps blood to the lungs; the left half pumps oxygen-rich blood to the body.',
      ja: '右心系が肺へ、左心系が全身へ血液を送り出します。',
      es: 'El lado derecho envía sangre a los pulmones y el izquierdo al resto del cuerpo.',
    },
    {
      vi: 'Tim người gồm 4 ngăn tách biệt máu giàu oxy và nghèo oxy, đập trung bình hơn 100.000 lần mỗi ngày.',
      en: 'The 4-chambered heart separates oxygenated and deoxygenated blood, beating roughly 100,000 times daily.',
      ja: '2心房2心室の4部屋構造により動脈血と静脈血を完全に分け、1日約10万回拍動します。',
      es: 'Sus 4 cámaras separan la sangre oxigenada de la venosa, latiendo unas 100.000 veces al día.',
    }
  ),
  makeQ(
    'w66_6', 'weekly-w66', 'science', 2, 2,
    {
      vi: 'Tuyến nội tiết nào sản xuất hormone Insulin giúp điều hòa lượng đường glucose trong máu?',
      en: 'Which organ produces the hormone Insulin to regulate blood glucose levels?',
      ja: '血糖値を下げるホルモン「インスリン」を分泌する臓器はどれでしょう？',
      es: '¿Qué órgano produce la hormona insulina para regular la glucosa en sangre?',
    },
    {
      vi: ['Tuyến giáp', 'Thận', 'Tuyến tụy (Pancreas)', 'Lá lách'],
      en: ['Thyroid gland', 'Kidneys', 'Pancreas', 'Spleen'],
      ja: ['甲状腺', '腎臓', '膵臓（すいぞう）', '脾臓'],
      es: ['Tiroides', 'Riñones', 'Páncreas', 'Bazo'],
    },
    {
      vi: 'Các tế bào beta nằm trong "tiểu đảo Langerhans" thuộc cơ quan này đảm nhiệm tiết Insulin.',
      en: 'Beta cells inside its "Islets of Langerhans" secrete insulin.',
      ja: 'ランゲルハンス島のβ細胞がインスリンを作ります。',
      es: 'Las células beta de los islotes de Langerhans segregan esta hormona.',
    },
    {
      vi: 'Tuyến tụy tiết Insulin để đưa đường glucose vào tế bào tạo năng lượng, giữ đường huyết luôn ổn định.',
      en: 'The pancreas releases insulin so cells can absorb glucose for energy, preventing hyperglycemia.',
      ja: '膵臓から分泌されるインスリンが細胞へのブドウ糖取り込みを促します。',
      es: 'El páncreas libera insulina para que las células absorban glucosa y mantengan estable la glucemia.',
    }
  ),
  makeQ(
    'w66_7', 'weekly-w66', 'history', 2, 1,
    {
      vi: 'Năm 1928, bác sĩ Alexander Fleming tình cờ phát hiện ra loại kháng sinh đầu tiên cứu sống hàng trăm triệu người nào?',
      en: 'In 1928, Alexander Fleming accidentally discovered which life-saving first true antibiotic?',
      ja: '1928年にアレクサンダー・フレミングが偶然発見した世界初の抗生物質は？',
      es: 'En 1928, ¿qué primer antibiótico salvavidas descubrió por accidente Alexander Fleming?',
    },
    {
      vi: ['Aspirin', 'Penicillin', 'Streptomycin', 'Quinine'],
      en: ['Aspirin', 'Penicillin', 'Streptomycin', 'Quinine'],
      ja: ['アスピリン', 'ペニシリン', 'ストレプトマイシン', 'キニーネ'],
      es: ['Aspirina', 'Penicilina', 'Estreptomicina', 'Quinina'],
    },
    {
      vi: 'Được tiết ra từ một loại nấm mốc xanh (Penicillium) rơi vào đĩa nuôi cấy vi khuẩn.',
      en: 'Produced by a blue-green mold (Penicillium) that contaminated a Petri dish.',
      ja: '培養皿に生えたアオカビ（ペニシリウム）から発見されました。',
      es: 'Producido por un moho verdeazulado (Penicillium) en una placa de cultivo.',
    },
    {
      vi: 'Penicillin mở ra kỷ nguyên kháng sinh hiện đại và mang lại giải Nobel Y sinh năm 1945 cho Fleming, Florey và Chain.',
      en: 'Penicillin ushered in the antibiotic era, earning Fleming, Florey, and Chain the 1945 Nobel Prize in Medicine.',
      ja: 'ペニシリンは感染症治療に革命をもたらし、1945年ノーベル生理学・医学賞を受賞しました。',
      es: 'La penicilina inauguró la era antibiótica y valió el Nobel de Medicina en 1945.',
    }
  ),
  makeQ(
    'w66_8', 'weekly-w66', 'nature', 2, 0,
    {
      vi: 'Phần nào của não bộ chịu trách nhiệm chính trong việc giữ thăng bằng, tư thế và phối hợp vận động tinh tế?',
      en: 'Which region of the brain primarily coordinates balance, posture, and fine motor movements?',
      ja: '平衡感覚・姿勢の維持・精密な運動協調を主に司る脳の部位はどれでしょう？',
      es: '¿Qué región del cerebro coordina principalmente el equilibrio, la postura y la motricidad fina?',
    },
    {
      vi: ['Tiểu não (Cerebellum)', 'Tuyến yên', 'Thân não', 'Đồi thị'],
      en: ['Cerebellum', 'Pituitary gland', 'Brainstem', 'Thalamus'],
      ja: ['小脳（セレベラム）', '脳下垂体', '脳幹', '視床'],
      es: ['Cerebelo', 'Hipófisis', 'Tronco encefálico', 'Tálamo'],
    },
    {
      vi: 'Nằm phía sau và dưới đại não, dù chỉ chiếm ~10% thể tích nhưng chứa hơn một nửa số tế bào thần kinh của não.',
      en: 'Tucked at the back base of the skull, packing over half the brain’s neurons into 10% of its volume.',
      ja: '後頭部の下側にあり、脳全体の約10%の体積に半数以上の神経細胞が詰まっています。',
      es: 'Situado en la parte posterior inferior, concentra más de la mitad de las neuronas del encéfalo.',
    },
    {
      vi: 'Tiểu não (Cerebellum — nghĩa là "bộ não nhỏ") giúp bạn đi xe đạp, chơi piano hay giữ thăng bằng mượt mà.',
      en: 'The cerebellum ("little brain") fine-tunes balance, timing, and skilled movements like playing piano or cycling.',
      ja: '小脳は自転車の運転や楽器演奏などの滑らかな協調運動を支えています。',
      es: 'El cerebelo ("pequeño cerebro") perfecciona el equilibrio y movimientos precisos como tocar un instrumento.',
    }
  ),
  makeQ(
    'w66_9', 'weekly-w66', 'nature', 2, 3,
    {
      vi: 'Thiếu hụt trầm trọng Vitamin C trong chế độ ăn (thường gặp ở thủy thủ thời xưa) gây ra căn bệnh nào?',
      en: 'Severe Vitamin C deficiency—notorious among historic long-voyage sailors—causes which disease?',
      ja: 'かつて大航海時代の船員を苦しめた深刻なビタミンC欠乏症の病名は？',
      es: 'La deficiencia grave de vitamina C, temida por antiguos marineros, provoca qué enfermedad?',
    },
    {
      vi: ['Bệnh còi xương (Rickets)', 'Bệnh tê phù (Beriberi)', 'Bệnh bướu cổ', 'Bệnh Scorbut (Scurvy)'],
      en: ['Rickets', 'Beriberi', 'Goiter', 'Scurvy'],
      ja: ['くる病', '脚気（かっけ）', '甲状腺腫', '壊血病（かいけつびょう）'],
      es: ['Raquitismo', 'Beriberi', 'Bocio', 'Escorbuto'],
    },
    {
      vi: 'Triệu chứng điển hình là chảy máu chân răng, chậm lành vết thương; được phòng ngừa dễ dàng bằng cam, chanh.',
      en: 'Causes bleeding gums and fatigue; cured easily by citrus fruits like lemons and limes.',
      ja: '歯茎の出血や倦怠感を引き起こし、柑橘類の摂取で劇的に改善します。',
      es: 'Produce encías sangrantes y se previene fácilmente con cítricos.',
    },
    {
      vi: 'Vitamin C (axit ascorbic) cần thiết để tổng hợp collagen; bác sĩ James Lind chứng minh nước cam chanh chữa khỏi Scorbut từ năm 1747.',
      en: 'Vitamin C is essential for collagen synthesis; James Lind’s 1747 citrus trial was one of history’s first clinical studies.',
      ja: 'ビタミンCはコラーゲン合成に不可欠で、1747年の柑橘類実験は近代臨床試験の先駆けとなりました。',
      es: 'La vitamina C es vital para el colágeno; James Lind demostró en 1747 que los cítricos curaban el escorbuto.',
    }
  ),
  makeQ(
    'w66_10', 'weekly-w66', 'nature', 2, 1,
    {
      vi: 'Bộ phận nào trong tế bào sống được mệnh danh là "nhà máy năng lượng" vì sản sinh phần lớn phân tử ATP?',
      en: 'Which organelle inside living cells is nicknamed the "powerhouse of the cell" for generating ATP?',
      ja: 'ATPを大量に生産することから「細胞の発電所」と呼ばれる細胞小器官は？',
      es: '¿Qué orgánulo celular se apoda "la central energética de la célula" por producir ATP?',
    },
    {
      vi: ['Ribosome', 'Ti thể (Mitochondria)', 'Bộ máy Golgi', 'Lysosome'],
      en: ['Ribosome', 'Mitochondria', 'Golgi apparatus', 'Lysosome'],
      ja: ['リボソーム', 'ミトコンドリア', 'ゴルジ体', 'リソソーム'],
      es: ['Ribosoma', 'Mitocondria', 'Aparato de Golgi', 'Lisosoma'],
    },
    {
      vi: 'Đặc biệt thú vị là bào quan này còn sở hữu bộ ADN riêng di truyền theo dòng mẹ!',
      en: 'Remarkably, it carries its own circular DNA inherited almost exclusively from your mother.',
      ja: '独自のDNA（mtDNA）を持ち、母親から子へ受け継がれます。',
      es: 'Posee su propio ADN circular heredado por vía materna.',
    },
    {
      vi: 'Ti thể thực hiện quá trình hô hấp tế bào hiếu khí, chuyển hóa dưỡng chất thành ATP cung cấp năng lượng cho mọi hoạt động sống.',
      en: 'Mitochondria perform aerobic respiration, converting nutrients into ATP to power cellular life.',
      ja: 'ミトコンドリアは好気呼吸によってATPを合成し、生命活動のエネルギーを供給します。',
      es: 'Las mitocondrias realizan la respiración aeróbica generando el ATP que impulsa la célula.',
    }
  ),
  makeQ(
    'w66_11', 'weekly-w66', 'science', 3, 0,
    {
      vi: 'Mức huyết áp tâm thu / tâm trương lý tưởng của người trưởng thành khỏe mạnh khi nghỉ ngơi là khoảng bao nhiêu mmHg?',
      en: 'What is the classic normal resting blood pressure benchmark (systolic / diastolic) for a healthy adult?',
      ja: '健康な成人の安静時における理想的な正常血圧（収縮期/拡張期）の目安は？',
      es: '¿Cuál es el valor de referencia normal de presión arterial en reposo (sistólica/diastólica) en un adulto sano?',
    },
    {
      vi: ['Dưới 120 / 80 mmHg', '150 / 100 mmHg', '90 / 40 mmHg', '180 / 110 mmHg'],
      en: ['Below 120 / 80 mmHg', '150 / 100 mmHg', '90 / 40 mmHg', '180 / 110 mmHg'],
      ja: ['120 / 80 mmHg 未満', '150 / 100 mmHg', '90 / 40 mmHg', '180 / 110 mmHg'],
      es: ['Por debajo de 120 / 80 mmHg', '150 / 100 mmHg', '90 / 40 mmHg', '180 / 110 mmHg'],
    },
    {
      vi: 'Số trên đo áp lực khi tim co bóp đẩy máu; số dưới đo áp lực khi tim giãn nghỉ giữa hai nhịp.',
      en: 'The top number measures pressure during a heartbeat; the bottom measures resting pressure between beats.',
      ja: '上が心臓収縮時、下が拡張時の血管内圧を表します。',
      es: 'El primer número mide la presión al latir el corazón y el segundo en reposo entre latidos.',
    },
    {
      vi: 'Theo Hiệp hội Tim mạch Hoa Kỳ (AHA), huyết áp bình thường tối ưu là dưới 120/80 mmHg.',
      en: 'According to major cardiology guidelines (AHA/WHO), normal adult blood pressure is under 120/80 mmHg.',
      ja: '国際的な高血圧ガイドラインでは120/80 mmHg未満が正常血圧の基準とされます。',
      es: 'Según las guías cardiológicas internacionales, la presión óptima es inferior a 120/80 mmHg.',
    }
  ),
  makeQ(
    'w66_12', 'weekly-w66', 'nature', 3, 2,
    {
      vi: 'Giai đoạn giấc ngủ nào gắn liền với những giấc mơ sống động nhất và quá trình củng cố ký ức cảm xúc?',
      en: 'Which sleep stage is most strongly linked to vivid dreaming and emotional memory consolidation?',
      ja: '最も鮮明な夢を見て記憶や感情の整理が行われる睡眠段階は何でしょう？',
      es: '¿Qué fase del sueño está más asociada a los sueños vívidos y la consolidación de la memoria?',
    },
    {
      vi: ['Ngủ nông giai đoạn N1', 'Ngủ sóng chậm N3', 'Giấc ngủ REM (Chuyển động mắt nhanh)', 'Trạng thái bán tỉnh'],
      en: ['Stage N1 light sleep', 'Stage N3 slow-wave sleep', 'REM Sleep (Rapid Eye Movement)', 'Hypnagogic state'],
      ja: ['浅いノンレム睡眠 N1', '深い徐波睡眠 N3', 'レム睡眠（急速眼球運動）', '入眠幻覚期'],
      es: ['Sueño ligero N1', 'Sueño profundo N3', 'Sueño REM (Movimiento ocular rápido)', 'Estado hipnagógico'],
    },
    {
      vi: 'Viết tắt tiếng Anh 3 chữ cái mô tả nhãn cầu di chuyển nhanh dưới mí mắt đang nhắm.',
      en: 'Its 3-letter acronym describes rapid eye movements beneath closed eyelids.',
      ja: 'まぶたの下で眼球が素早く動くことに由来する3文字略称です。',
      es: 'Sus siglas en inglés describen el movimiento rápido de los ojos bajo los párpados.',
    },
    {
      vi: 'Trong giấc ngủ REM, hoạt động não gần giống khi thức nhưng cơ bắp tạm thời bất động (atonia) để cơ thể không hành động theo giấc mơ.',
      en: 'During REM sleep, brainwaves resemble wakefulness while temporary muscle atonia prevents acting out dreams.',
      ja: 'レム睡眠中は脳が活発に記憶を統合する一方、骨格筋は弛緩して体を安全に保ちます。',
      es: 'Durante el sueño REM el cerebro está muy activo integrando recuerdos mientras los músculos descansan.',
    }
  ),
  makeQ(
    'w66_13', 'weekly-w66', 'science', 3, 1,
    {
      vi: 'Cơ quan nội tạng duy nhất của người có khả năng tự tái tạo lại khối lượng ban đầu ngay cả khi bị cắt bỏ tới 70% là gì?',
      en: 'Which internal human organ is uniquely capable of regenerating back to full mass even after up to 70% removal?',
      ja: '最大約70%を切除しても元の大きさへ再生できる人体唯一の内部臓器は？',
      es: '¿Qué órgano interno humano es el único capaz de regenerarse casi por completo tras perder hasta un 70%?',
    },
    {
      vi: ['Tim', 'Gan (Liver)', 'Phổi', 'Tuyến tụy'],
      en: ['Heart', 'Liver', 'Lungs', 'Pancreas'],
      ja: ['心臓', '肝臓', '肺', '膵臓'],
      es: ['Corazón', 'Hígado', 'Pulmones', 'Páncreas'],
    },
    {
      vi: 'Khả năng kỳ diệu này giúp kỹ thuật hiến một phần cơ quan từ người sống trở thành hiện thực trong y học.',
      en: 'This remarkable trait makes living-donor partial transplants medically possible.',
      ja: 'この再生能力により生体部分移植が可能になっています。',
      es: 'Esta capacidad permite los trasplantes parciales de donante vivo.',
    },
    {
      vi: 'Các tế bào gan (hepatocytes) có thể phân chia nhanh chóng để phục hồi chức năng lọc độc và trao đổi chất trong vài tuần.',
      en: 'Hepatocytes rapidly divide to restore liver mass and metabolic detoxification within weeks.',
      ja: '肝細胞が速やかに増殖し、数週間で機能と体積を回復させます。',
      es: 'Los hepatocitos se dividen con rapidez para restaurar la masa y función del hígado en pocas semanas.',
    }
  ),
  makeQ(
    'w66_14', 'weekly-w66', 'science', 3, 3,
    {
      vi: 'Chất dẫn truyền thần kinh nào đóng vai trò trung tâm trong hệ thống khen thưởng, động lực và cảm giác hứng khởi khi đạt mục tiêu?',
      en: 'Which neurotransmitter plays the central role in the brain’s reward, motivation, and goal-pursuit circuit?',
      ja: '脳の報酬系・やる気・目標達成時の高揚感に中心的役割を果たす神経伝達物質は？',
      es: '¿Qué neurotransmisor desempeña un papel central en el circuito cerebral de recompensa y motivación?',
    },
    {
      vi: ['Melatonin', 'Cortisol', 'Histamine', 'Dopamine'],
      en: ['Melatonin', 'Cortisol', 'Histamine', 'Dopamine'],
      ja: ['メラトニン', 'コルチゾール', 'ヒスタミン', 'ドーパミン'],
      es: ['Melatonina', 'Cortisol', 'Histamina', 'Dopamina'],
    },
    {
      vi: 'Sự thiếu hụt chất này ở vùng chất đen của não cũng liên quan trực tiếp đến bệnh Parkinson.',
      en: 'Loss of neurons producing this chemical in the substantia nigra causes Parkinson’s disease.',
      ja: '脳の黒質でこの物質が不足するとパーキンソン病の原因となります。',
      es: 'Su déficit en la sustancia negra cerebral está vinculado a la enfermedad de Parkinson.',
    },
    {
      vi: 'Dopamine điều phối động lực học tập, phần thưởng và kiểm soát vận động tinh tế của hệ thần kinh trung ương.',
      en: 'Dopamine drives motivation, reinforcement learning, and smooth motor control across the nervous system.',
      ja: 'ドーパミンは学習意欲・報酬予測・滑らかな運動制御に欠かせない物質です。',
      es: 'La dopamina impulsa la motivación, el aprendizaje por refuerzo y el control motor.',
    }
  ),
  makeQ(
    'w66_15', 'weekly-w66', 'science', 3, 0,
    {
      vi: 'Mạch máu mang máu giàu oxy rời khỏi tâm thất trái đi nuôi toàn bộ cơ thể được gọi là động mạch lớn nhất nào?',
      en: 'What is the body’s largest artery, carrying oxygen-rich blood directly out of the left ventricle?',
      ja: '左心室から酸素豊富な血液を全身へ送り出す人体最大の動脈は何でしょう？',
      es: '¿Cuál es la arteria más grande del cuerpo humano, encargada de llevar sangre oxigenada desde el ventrículo izquierdo?',
    },
    {
      vi: ['Động mạch chủ (Aorta)', 'Tĩnh mạch chủ trên', 'Động mạch phổi', 'Động mạch cảnh'],
      en: ['Aorta', 'Superior vena cava', 'Pulmonary artery', 'Carotid artery'],
      ja: ['大動脈（アオルタ）', '上大静脈', '肺動脈', '頸動脈'],
      es: ['Arteria aorta', 'Vena cava superior', 'Arteria pulmonar', 'Arteria carótida'],
    },
    {
      vi: 'Có đường kính khoảng 2,5–3 cm ở người trưởng thành, uốn thành một cung lớn trên đỉnh tim.',
      en: 'Roughly 2.5–3 cm wide in adults, forming a prominent arch atop the heart.',
      ja: '直径約2.5〜3cmで心臓の上部で大きな弓（大動脈弓）を描きます。',
      es: 'Mide unos 2,5–3 cm de diámetro y forma un arco sobre el corazón.',
    },
    {
      vi: 'Động mạch chủ (Aorta) có thành đàn hồi cực dày để chịu áp lực bơm máu trực tiếp từ tâm thất trái và phân nhánh đi khắp cơ thể.',
      en: 'The aorta’s thick elastic walls withstand high systolic pressure and branch to nourish every organ.',
      ja: '大動脈は強靭な弾性壁を持ち、左心室からの高圧血流を受け止めて全身へ分岐します。',
      es: 'La aorta posee paredes elásticas gruesas que resisten la presión sistólica y distribuyen sangre a todo el cuerpo.',
    }
  ),
];

export const SUMMIT_OBSTACLE_PUZZLES: SummitObstaclePuzzle[] = [
  {
    id: 'obs_paris_eiffel',
    visual: { kind: 'landmark', landmark: 'eiffel' },
    keyword: {
      vi: 'THÁP EIFFEL',
      en: 'EIFFEL TOWER',
      ja: 'エッフェル塔',
      es: 'TORRE EIFFEL',
    },
    keywordOptions: {
      vi: ['THÁP EIFFEL', 'THÁP TOKYO', 'CẦU CỔNG VÀNG', 'TƯỢNG NỮ THẦN TỰ DO'],
      en: ['EIFFEL TOWER', 'TOKYO TOWER', 'GOLDEN GATE BRIDGE', 'STATUE OF LIBERTY'],
      ja: ['エッフェル塔', '東京タワー', 'ゴールデンゲートブリッジ', '自由の女神'],
      es: ['TORRE EIFFEL', 'TORRE DE TOKIO', 'PUENTE GOLDEN GATE', 'ESTATUA DE LA LIBERTAD'],
    },
    correctKeywordIndex: 0,
    clues: [
      {
        question: {
          vi: 'Thủ đô nước Pháp nằm bên dòng sông thơ mộng nào?',
          en: 'Which famous river flows through the capital of France?',
          ja: 'フランスの首都パリを流れる有名な川は何でしょう？',
          es: '¿Qué famoso río atraviesa la capital de Francia?',
        },
        options: {
          vi: ['Sông Seine', 'Sông Thames', 'Sông Danube', 'Sông Rhine'],
          en: ['River Seine', 'River Thames', 'River Danube', 'River Rhine'],
          ja: ['セーヌ川', 'テムズ川', 'ドナウ川', 'ライン川'],
          es: ['Río Sena', 'Río Támesis', 'Río Danubio', 'Río Rin'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'SÔNG SEINE', en: 'SEINE', ja: 'セーヌ川', es: 'RÍO SENA' },
      },
      {
        question: {
          vi: 'Công trình này được khánh thành vào năm nào nhân dịp Triển lãm Thế giới Paris?',
          en: 'In which year did it open for the Paris World’s Fair?',
          ja: 'パリ万国博覧会のために何年に完成したでしょう？',
          es: '¿En qué año se inauguró para la Exposición Universal de París?',
        },
        options: {
          vi: ['1865', '1889', '1905', '1920'],
          en: ['1865', '1889', '1905', '1920'],
          ja: ['1865年', '1889年', '1905年', '1920年'],
          es: ['1865', '1889', '1905', '1920'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'NĂM 1889', en: 'YEAR 1889', ja: '1889年', es: 'AÑO 1889' },
      },
      {
        question: {
          vi: 'Vật liệu kim loại chính tạo nên kết cấu giàn mắt cáo của công trình này là gì?',
          en: 'What primary metal forms its iconic lattice structure?',
          ja: 'この塔の格子構造に使われている主な金属は何でしょう？',
          es: '¿Qué metal principal forma su estructura de celosía?',
        },
        options: {
          vi: ['Nhôm', 'Đồng thau', 'Sắt rèn (Puddled Iron)', 'Titanium'],
          en: ['Aluminum', 'Brass', 'Wrought Iron', 'Titanium'],
          ja: ['アルミニウム', '真鍮', '錬鉄（アイアン）', 'チタン'],
          es: ['Aluminio', 'Latón', 'Hierro forjado', 'Titanio'],
        },
        correctIndex: 2,
        revealedWord: { vi: 'SẮT RÈN', en: 'WROUGHT IRON', ja: '錬鉄構造', es: 'HIERRO' },
      },
      {
        question: {
          vi: 'Kỹ sư Gustave Eiffel còn tham gia thiết kế khung sắt bên trong công trình nổi tiếng nào ở Mỹ?',
          en: 'Gustave Eiffel also engineered the internal iron skeleton of which US monument?',
          ja: 'ギュスターヴ・エッフェルは米国のどの像の内部鉄骨も設計したでしょう？',
          es: 'Gustave Eiffel también diseñó la estructura interna de qué monumento en EE. UU.?',
        },
        options: {
          vi: ['Tượng Nữ thần Tự do', 'Đài tưởng niệm Lincoln', 'Nhà Trắng', 'Tòa nhà Empire State'],
          en: ['Statue of Liberty', 'Lincoln Memorial', 'White House', 'Empire State Building'],
          ja: ['自由の女神像', 'リンカーン記念堂', 'ホワイトハウス', 'エンパイア・ステート・ビル'],
          es: ['Estatua de la Libertad', 'Monumento a Lincoln', 'Casa Blanca', 'Empire State'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'GUSTAVE EIFFEL', en: 'G. EIFFEL', ja: 'エッフェル', es: 'G. EIFFEL' },
      },
    ],
    explanation: {
      vi: 'Tháp Eiffel (Paris, 1889) cao 330m tính cả ăng-ten, là biểu tượng kiến trúc sắt vĩ đại nhất nước Pháp.',
      en: 'Standing 330m tall in Paris since 1889, the Eiffel Tower is France’s supreme architectural icon.',
      ja: '1889年完成のエッフェル塔はアンテナ含め高さ330m、パリの象徴です。',
      es: 'La Torre Eiffel (París, 1889) mide 330 m y es el icono más célebre de Francia.',
    },
  },
  {
    id: 'obs_gold_au',
    visual: { kind: 'element', atomicNumber: 79, symbol: 'Au', mass: '196.97', group: 'Transition Metal' },
    keyword: {
      vi: 'NGUYÊN TỐ VÀNG (Au)',
      en: 'GOLD (Au)',
      ja: '金（ゴールド・Au）',
      es: 'ORO (Au)',
    },
    keywordOptions: {
      vi: ['NGUYÊN TỐ BẠC (Ag)', 'NGUYÊN TỐ VÀNG (Au)', 'BẠCH KIM (Pt)', 'ĐỒNG ĐỎ (Cu)'],
      en: ['SILVER (Ag)', 'GOLD (Au)', 'PLATINUM (Pt)', 'COPPER (Cu)'],
      ja: ['銀（Ag）', '金（Au）', '白金（Pt）', '銅（Cu）'],
      es: ['PLATA (Ag)', 'ORO (Au)', 'PLATINO (Pt)', 'COBRE (Cu)'],
    },
    correctKeywordIndex: 1,
    clues: [
      {
        question: {
          vi: 'Số hiệu nguyên tử (Z) của kim loại quý có màu ánh kim rực rỡ này là bao nhiêu?',
          en: 'What is the atomic number (Z) of this luminous precious metal?',
          ja: 'この輝く貴金属の原子番号（Z）はいくつでしょう？',
          es: '¿Cuál es el número atómico (Z) de este metal precioso brillante?',
        },
        options: {
          vi: ['47', '79', '80', '92'],
          en: ['47', '79', '80', '92'],
          ja: ['47', '79', '80', '92'],
          es: ['47', '79', '80', '92'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'Z = 79', en: 'ATOMIC 79', ja: '原子番号79', es: 'Z = 79' },
      },
      {
        question: {
          vi: 'Đơn vị nào dùng để đo độ tinh khiết của kim loại này trong ngành kim hoàn (24 là nguyên chất)?',
          en: 'Which unit measures its purity in jewelry (24 = pure)?',
          ja: '宝飾品でこの金属の純度（24が純粋）を表す単位は？',
          es: '¿Qué unidad mide su pureza en joyería (24 = puro)?',
        },
        options: {
          vi: ['Karat (K)', 'Joule', 'Kelvin', 'Hertz'],
          en: ['Karat (K)', 'Joule', 'Kelvin', 'Hertz'],
          ja: ['カラット（K・金）', 'ジュール', 'ケルビン', 'ヘルツ'],
          es: ['Quilate (K)', 'Julio', 'Kelvin', 'Hercio'],
        },
        correctIndex: 0,
        revealedWord: { vi: '24 KARAT', en: '24 KARAT', ja: '24金（K）', es: '24 QUILATES' },
      },
      {
        question: {
          vi: 'Hiện tượng thiên văn dữ dội nào trong vũ trụ tạo ra phần lớn kim loại nặng quý hiếm này?',
          en: 'Which cosmic event forges most of the universe’s supply of this heavy metal?',
          ja: '宇宙でこの重元素の多くを生み出す劇的な天文現象は？',
          es: '¿Qué evento cósmico forja gran parte de este metal pesado en el universo?',
        },
        options: {
          vi: ['Gió Mặt Trời', 'Sao chổi va chạm', 'Va chạm hai sao neutron (Kilonova)', 'Nhật thực toàn phần'],
          en: ['Solar wind', 'Comet impact', 'Neutron star collision (Kilonova)', 'Total solar eclipse'],
          ja: ['太陽風', '彗星衝突', '中性子星合体（キロノバ）', '皆既日食'],
          es: ['Viento solar', 'Choque de cometas', 'Fusión de estrellas de neutrones', 'Eclipse solar'],
        },
        correctIndex: 2,
        revealedWord: { vi: 'KILONOVA', en: 'KILONOVA', ja: '中性子星合体', es: 'KILONOVA' },
      },
      {
        question: {
          vi: 'Ký hiệu hóa học Au bắt nguồn từ chữ Latin cổ nào mang nghĩa "ánh bình minh"?',
          en: 'Its symbol Au derives from which Latin word meaning "shining dawn"?',
          ja: '記号Auの語源となった「輝く夜明け」を意味するラテン語は？',
          es: '¿De qué palabra latina ("amanecer brillante") proviene el símbolo Au?',
        },
        options: {
          vi: ['Argentum', 'Ferrum', 'Cuprum', 'Aurum'],
          en: ['Argentum', 'Ferrum', 'Cuprum', 'Aurum'],
          ja: ['Argentum', 'Ferrum', 'Cuprum', 'Aurum'],
          es: ['Argentum', 'Ferrum', 'Cuprum', 'Aurum'],
        },
        correctIndex: 3,
        revealedWord: { vi: 'AURUM (Au)', en: 'AURUM (Au)', ja: 'AURUM', es: 'AURUM' },
      },
    ],
    explanation: {
      vi: 'Vàng (Au, Z = 79) ra đời từ những vụ va chạm sao neutron siêu năng lượng, cực dẻo và là chuẩn mực dự trữ quý giá của nhân loại.',
      en: 'Gold (Au, Z = 79) is forged in kilonova neutron star mergers and prized across science, electronics, and finance.',
      ja: '金（Au・原子番号79）は中性子星合体で生成され、電子部品から金融準備まで幅広く活躍します。',
      es: 'El oro (Au, Z = 79) nace en fusiones de estrellas de neutrones y es vital en electrónica y finanzas.',
    },
  },
  {
    id: 'obs_hanoi_pagoda',
    visual: { kind: 'landmark', landmark: 'onepillar' },
    keyword: {
      vi: 'CHÙA MỘT CỘT',
      en: 'ONE PILLAR PAGODA',
      ja: '一柱寺（ハノイ）',
      es: 'PAGODA DEL PILAR ÚNICO',
    },
    keywordOptions: {
      vi: ['CHÙA THIÊN MỤ', 'CHÙA HƯƠNG', 'CHÙA MỘT CỘT', 'VĂN MIẾU QUỐC TỬ GIÁM'],
      en: ['THIEN MU PAGODA', 'PERFUME PAGODA', 'ONE PILLAR PAGODA', 'TEMPLE OF LITERATURE'],
      ja: ['ティエンムー寺', '香寺', '一柱寺', '文廟'],
      es: ['PAGODA THIEN MU', 'PAGODA DEL PERFUME', 'PAGODA DEL PILAR ÚNICO', 'TEMPLO DE LA LITERATURA'],
    },
    correctKeywordIndex: 2,
    clues: [
      {
        question: {
          vi: 'Di tích này tọa lạc tại thành phố thủ đô ngàn năm văn hiến nào của Việt Nam?',
          en: 'In which thousand-year-old capital city of Vietnam is this landmark located?',
          ja: 'この歴史建造物はベトナムのどの古都・首都にありますか？',
          es: '¿En qué milenaria capital de Vietnam se encuentra este monumento?',
        },
        options: {
          vi: ['Huế', 'Hà Nội', 'Đà Nẵng', 'TP. Hồ Chí Minh'],
          en: ['Hue', 'Hanoi', 'Da Nang', 'Ho Chi Minh City'],
          ja: ['フエ', 'ハノイ', 'ダナン', 'ホーチミン市'],
          es: ['Hué', 'Hanói', 'Da Nang', 'Ciudad Ho Chi Minh'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'HÀ NỘI', en: 'HANOI', ja: 'ハノイ', es: 'HANÓI' },
      },
      {
        question: {
          vi: 'Công trình có tạo hình thanh thoát giống loài hoa biểu tượng nào vươn lên từ mặt hồ?',
          en: 'Which symbolic flower rising above water inspired its silhouette?',
          ja: '水面に咲くどの象徴的な花を模した建築でしょう？',
          es: '¿Qué flor simbólica sobre el agua inspiró su arquitectura?',
        },
        options: {
          vi: ['Hoa Sen', 'Hoa Đào', 'Hoa Mai', 'Hoa Cúc'],
          en: ['Lotus Blossom', 'Peach Blossom', 'Apricot Blossom', 'Chrysanthemum'],
          ja: ['蓮の花（ロータス）', '桃の花', '梅の花', '菊の花'],
          es: ['Flor de Loto', 'Flor de Melocotón', 'Flor de Albaricoque', 'Crisantemo'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'HOA SEN', en: 'LOTUS', ja: '蓮の花', es: 'FLOR DE LOTO' },
      },
      {
        question: {
          vi: 'Triều đại phong kiến nào của Việt Nam đã cho xây dựng ngôi chùa vào năm 1049?',
          en: 'Which Vietnamese dynasty built this iconic pavilion in 1049?',
          ja: '1049年にこの寺院を建立したベトナムの王朝は？',
          es: '¿Qué dinastía vietnamita mandó construirla en 1049?',
        },
        options: {
          vi: ['Nhà Trần', 'Nhà Lê sơ', 'Nhà Lý', 'Nhà Nguyễn'],
          en: ['Trần Dynasty', 'Lê Dynasty', 'Lý Dynasty', 'Nguyễn Dynasty'],
          ja: ['陳朝', '黎朝', '李朝', '阮朝'],
          es: ['Dinastía Trần', 'Dinastía Lê', 'Dinastía Lý', 'Dinastía Nguyễn'],
        },
        correctIndex: 2,
        revealedWord: { vi: 'NHÀ LÝ (1049)', en: 'LÝ DYNASTY', ja: '李朝1049年', es: 'DINASTÍA LÝ' },
      },
      {
        question: {
          vi: 'Tên chữ Hán cổ của ngôi chùa mang ý nghĩa "phúc lành dài lâu" là gì?',
          en: 'What is its traditional name meaning "Long-Lasting Happiness"?',
          ja: '「長く続く幸福」を意味するこの寺の古称は？',
          es: '¿Cuál es su nombre tradicional que significa "Felicidad Duradera"?',
        },
        options: {
          vi: ['Trấn Quốc Tự', 'Diên Hựu Tự', 'Bái Đính Tự', 'Vĩnh Nghiêm Tự'],
          en: ['Trấn Quốc', 'Diên Hựu', 'Bái Đính', 'Vĩnh Nghiêm'],
          ja: ['鎮国寺', '延祐寺（ディエンフウ）', 'バイディン寺', 'ヴィンギエム寺'],
          es: ['Trấn Quốc', 'Diên Hựu', 'Bái Đính', 'Vĩnh Nghiêm'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'DIÊN HỰU TỰ', en: 'DIÊN HỰU', ja: '延祐寺', es: 'DIÊN HỰU' },
      },
    ],
    explanation: {
      vi: 'Chùa Một Cột (Diên Hựu Tự, 1049) tựa như đóa sen vàng tỏa ngát trên mặt hồ Linh Chiểu, là biểu tượng văn hóa bất hủ của Hà Nội.',
      en: 'One Pillar Pagoda (Diên Hựu, 1049) rises like a lotus flower on a single pillar, symbolizing Hanoi’s thousand-year heritage.',
      ja: '1049年李朝建立の一柱寺は蓮の花を象ったハノイ不朽の文化遺産です。',
      es: 'La Pagoda del Pilar Único (1049) emerge como una flor de loto y simboliza el legado milenario de Hanói.',
    },
  },
  {
    id: 'obs_saturn_orbit',
    visual: { kind: 'orbit', highlightIndex: 5 },
    keyword: {
      vi: 'SAO THỔ (SATURN)',
      en: 'PLANET SATURN',
      ja: '土星（サターン）',
      es: 'PLANETA SATURNO',
    },
    keywordOptions: {
      vi: ['SAO MỘC (JUPITER)', 'SAO HỎA (MARS)', 'SAO THIÊN VƯƠNG', 'SAO THỔ (SATURN)'],
      en: ['JUPITER', 'MARS', 'URANUS', 'SATURN'],
      ja: ['木星', '火星', '天王星', '土星'],
      es: ['JÚPITER', 'MARTE', 'URANO', 'SATURNO'],
    },
    correctKeywordIndex: 3,
    clues: [
      {
        question: {
          vi: 'Hành tinh khí khổng lồ này đứng thứ mấy tính từ Mặt Trời?',
          en: 'Which orbital position from the Sun does this gas giant occupy?',
          ja: 'この巨大ガス惑星は太陽から何番目に位置しますか？',
          es: '¿Qué posición orbital desde el Sol ocupa este gigante gaseoso?',
        },
        options: {
          vi: ['Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'],
          en: ['4th', '5th', '6th', '7th'],
          ja: ['4番目', '5番目', '6番目', '7番目'],
          es: ['4.º', '5.º', '6.º', '7.º'],
        },
        correctIndex: 2,
        revealedWord: { vi: 'THỨ 6 TỪ MẶT TRỜI', en: '6TH PLANET', ja: '第6惑星', es: '6.º PLANETA' },
      },
      {
        question: {
          vi: 'Vệ tinh lớn nhất của nó (có khí quyển dày đặc và hồ metan lỏng) tên là gì?',
          en: 'What is its largest moon, famous for a dense atmosphere and liquid methane lakes?',
          ja: '濃い大気とメタンの湖を持つ最大の衛星は何でしょう？',
          es: '¿Cómo se llama su mayor luna, con atmósfera densa y lagos de metano líquido?',
        },
        options: {
          vi: ['Titan', 'Europa', 'Ganymede', 'Phobos'],
          en: ['Titan', 'Europa', 'Ganymede', 'Phobos'],
          ja: ['タイタン', 'エウロパ', 'ガニメデ', 'フォボス'],
          es: ['Titán', 'Europa', 'Ganímedes', 'Fobos'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'VỆ TINH TITAN', en: 'MOON TITAN', ja: '衛星タイタン', es: 'LUNA TITÁN' },
      },
      {
        question: {
          vi: 'Đặc điểm nổi bật bậc nhất bao quanh xích đạo hành tinh này được cấu tạo chủ yếu từ gì?',
          en: 'What primarily composes its dazzling equatorial ring system?',
          ja: '赤道を取り巻く美しい環の主成分は何でしょう？',
          es: '¿De qué están compuestos principalmente sus brillantes anillos ecuatoriales?',
        },
        options: {
          vi: ['Dung nham nóng chảy', 'Băng nước và mảnh đá bụi', 'Mây khí Clo', 'Kim loại sắt lỏng'],
          en: ['Molten lava', 'Water ice & rocky particles', 'Chlorine clouds', 'Liquid iron'],
          ja: ['溶岩', '氷と岩石の粒子', '塩素ガス雲', '液体鉄'],
          es: ['Lava fundida', 'Hielo de agua y partículas rocosas', 'Nubes de cloro', 'Hierro líquido'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'VÀNH ĐAI BĂNG', en: 'ICY RINGS', ja: '氷のリング', es: 'ANILLOS DE HIELO' },
      },
      {
        question: {
          vi: 'Tàu vũ trụ nào đã quay quanh hành tinh này suốt 13 năm (2004–2017) để gửi về ảnh tuyệt đẹp?',
          en: 'Which NASA/ESA spacecraft orbited this planet for 13 years (2004–2017)?',
          ja: '2004〜2017年の13年間この惑星を周回探査した探査機は？',
          es: '¿Qué sonda espacial orbitó este planeta durante 13 años (2004–2017)?',
        },
        options: {
          vi: ['Cassini-Huygens', 'New Horizons', 'Curiosity', 'Juno'],
          en: ['Cassini-Huygens', 'New Horizons', 'Curiosity', 'Juno'],
          ja: ['カッシーニ・ホイヘンス', 'ニュー・ホライズンズ', 'キュリオシティ', 'ジュノー'],
          es: ['Cassini-Huygens', 'New Horizons', 'Curiosity', 'Juno'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'CASSINI', en: 'CASSINI', ja: 'カッシーニ', es: 'CASSINI' },
      },
    ],
    explanation: {
      vi: 'Sao Thổ là hành tinh thứ 6 tính từ Mặt Trời, nổi tiếng với hệ vành đai băng rực rỡ và khối lượng riêng nhẹ hơn cả nước!',
      en: 'Saturn is the 6th planet from the Sun, celebrated for its dazzling ice rings and an average density lower than liquid water.',
      ja: '土星は太陽系第6惑星で、美しい氷の環を持ち平均密度は水より軽いのが特徴です。',
      es: 'Saturno es el sexto planeta desde el Sol, célebre por sus anillos de hielo y su densidad menor que el agua.',
    },
  },
  {
    id: 'obs_beethoven_ninth',
    visual: { kind: 'audio', preset: 'ode_to_joy', label: 'Secret Audio Clue · Ode to Joy' },
    keyword: {
      vi: 'LUDWIG VAN BEETHOVEN',
      en: 'LUDWIG VAN BEETHOVEN',
      ja: 'ルートヴィヒ・ヴァン・ベートーヴェン',
      es: 'LUDWIG VAN BEETHOVEN',
    },
    keywordOptions: {
      vi: ['LUDWIG VAN BEETHOVEN', 'WOLFGANG A. MOZART', 'JOHANN S. BACH', 'FRÉDÉRIC CHOPIN'],
      en: ['LUDWIG VAN BEETHOVEN', 'WOLFGANG A. MOZART', 'JOHANN S. BACH', 'FRÉDÉRIC CHOPIN'],
      ja: ['ベートーヴェン', 'モーツァルト', 'バッハ', 'ショパン'],
      es: ['LUDWIG VAN BEETHOVEN', 'WOLFGANG A. MOZART', 'JOHANN S. BACH', 'FRÉDÉRIC CHOPIN'],
    },
    correctKeywordIndex: 0,
    clues: [
      {
        question: {
          vi: 'Thiên tài âm nhạc này sinh năm 1770 tại thành phố Bonn thuộc quốc gia nào?',
          en: 'This musical genius was born in 1770 in Bonn, in which country?',
          ja: '1770年にボンで生まれたこの音楽の巨匠の出身国は？',
          es: 'Este genio musical nació en 1770 en Bonn, ¿en qué país?',
        },
        options: {
          vi: ['Đức (Germany)', 'Áo', 'Pháp', 'Ý'],
          en: ['Germany', 'Austria', 'France', 'Italy'],
          ja: ['ドイツ', 'オーストリア', 'フランス', 'イタリア'],
          es: ['Alemania', 'Austria', 'Francia', 'Italia'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'BONN, ĐỨC', en: 'BONN, GERMANY', ja: 'ドイツ・ボン', es: 'BONN, ALEMANIA' },
      },
      {
        question: {
          vi: 'Ông đã hoàn thành bao nhiêu bản Giao hưởng trọn vẹn trong sự nghiệp lẫy lừng của mình?',
          en: 'How many completed Symphonies did he leave to the world?',
          ja: '彼が生涯で完成させた交響曲は全部で何曲でしょう？',
          es: '¿Cuántas sinfonías completas compuso a lo largo de su vida?',
        },
        options: {
          vi: ['5 bản', '9 bản', '41 bản', '104 bản'],
          en: ['5', '9', '41', '104'],
          ja: ['5曲', '9曲', '41曲', '104曲'],
          es: ['5', '9', '41', '104'],
        },
        correctIndex: 1,
        revealedWord: { vi: '9 GIAO HƯỞNG', en: '9 SYMPHONIES', ja: '交響曲全9曲', es: '9 SINFONÍAS' },
      },
      {
        question: {
          vi: 'Nghịch cảnh sức khỏe khắc nghiệt nào ông phải đối mặt nhưng vẫn sáng tác nên những kiệt tác vĩ đại nhất?',
          en: 'Which profound sensory loss did he endure while composing his greatest masterpieces?',
          ja: '晩年、どの感覚を失いながらも最高傑作を生み出し続けたでしょう？',
          es: '¿Qué pérdida sensorial sufrió mientras componía sus mayores obras maestras?',
        },
        options: {
          vi: ['Mất thính giác (Điếc)', 'Mất thị giác', 'Liệt cánh tay', 'Mất giọng nói'],
          en: ['Profound deafness', 'Blindness', 'Arm paralysis', 'Loss of speech'],
          ja: ['難聴・失聴', '失明', '腕の麻痺', '失声'],
          es: ['Sordera profunda', 'Ceguera', 'Parálisis', 'Pérdida del habla'],
        },
        correctIndex: 0,
        revealedWord: { vi: 'VƯỢT QUA ĐIẾC', en: 'DEAF GENIUS', ja: '聴力喪失の克服', es: 'GENIO SORDO' },
      },
      {
        question: {
          vi: 'Giai điệu chương cuối bản Giao hưởng số 9 của ông phổ nhạc từ bài thơ "Ode to Joy" của nhà thơ nào?',
          en: 'His Symphony No. 9 finale sets the poem "Ode to Joy" by which German poet?',
          ja: '交響曲第9番の歌詞『歓喜に寄す』を書いたドイツの詩人は？',
          es: '¿Qué poeta alemán escribió el poema "Oda a la Alegría" musicalizado en su Novena Sinfonía?',
        },
        options: {
          vi: ['Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Rilke'],
          en: ['Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Rilke'],
          ja: ['ゲーテ', 'フリードリヒ・シラー', 'ハイネ', 'リルケ'],
          es: ['Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Rainer Rilke'],
        },
        correctIndex: 1,
        revealedWord: { vi: 'ODE TO JOY', en: 'ODE TO JOY', ja: '歓喜の歌', es: 'ODA A LA ALEGRÍA' },
      },
    ],
    explanation: {
      vi: 'Ludwig van Beethoven (1770–1827) sáng tác bản Giao hưởng số 9 (Ode to Joy) khi đã mất hoàn toàn thính giác, trở thành tượng đài ý chí bất diệt.',
      en: 'Ludwig van Beethoven composed Symphony No. 9 (Ode to Joy) while profoundly deaf—a towering triumph of human creativity.',
      ja: 'ベートーヴェンは完全に聴力を失った状態で交響曲第9番を完成させ、人類不朽の遺産を遺しました。',
      es: 'Ludwig van Beethoven compuso su Novena Sinfonía completamente sordo, legado eterno de superación humana.',
    },
  },
];
