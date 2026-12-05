import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst.tsx';
import { TRANSLATIONS } from '../data/i18n.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import { voiceNarrator } from '../lib/voiceNarrator.ts';
import { downloadOrShareWinnerCard } from '../lib/winnerCardGenerator.ts';
import type { Language, QuestionCategory } from '../types/game.ts';

interface MysteryPuzzle {
  id: string;
  category: QuestionCategory;
  clues: Record<Language, [string, string, string, string, string]>;
  options: Record<Language, [string, string, string, string]>;
  correctIndex: 0 | 1 | 2 | 3;
  fact: Record<Language, string>;
}

const MYSTERY_PUZZLES: MysteryPuzzle[] = [
  {
    id: 'mys-tesla',
    category: 'science',
    clues: {
      vi: [
        'Sinh năm 1856 tại làng Smiljan (nay thuộc Croatia) giữa một cơn bão sấm sét dữ dội.',
        'Từng làm việc ngắn ngủi cho Thomas Edison tại New York trước khi hai người tách hướng.',
        'Đơn vị đo mật độ từ thông trong hệ SI được đặt theo họ của nhà phát minh này.',
        'Là người tiên phong phát triển hệ thống điện xoay chiều (AC) và động cơ cảm ứng.',
        'Tên của ông ngày nay còn trùng với thương hiệu xe điện nổi tiếng hàng đầu thế giới.',
      ],
      en: [
        'Born in 1856 in the village of Smiljan (modern-day Croatia) during a fierce lightning storm.',
        'Briefly worked for Thomas Edison in New York before parting ways over electrical systems.',
        'The SI derived unit of magnetic flux density is named after this inventor.',
        'Pioneered the alternating current (AC) induction motor and polyphase distribution system.',
        'His surname is also shared by one of the world’s most famous electric vehicle companies.',
      ],
      ja: [
        '1856年、激しい雷雨の夜に現在のクロアチア・スミリャン村で生まれました。',
        'ニューヨークでトーマス・エジソンのもとで短期間働いた後、独立しました。',
        'SI単位系における磁束密度の単位にその姓が使われています。',
        '交流（AC）送電システムと誘導電動機の開発を先導しました。',
        'その名字は現在、世界有数の電気自動車メーカーの社名にもなっています。',
      ],
      es: [
        'Nació en 1856 en Smiljan (actual Croacia) durante una intensa tormenta eléctrica.',
        'Trabajó brevemente para Thomas Edison en Nueva York antes de seguir su propio camino.',
        'La unidad del SI para la densidad de flujo magnético lleva su apellido.',
        'Fue pionero del sistema de corriente alterna (CA) y del motor de inducción.',
        'Su apellido coincide hoy con una famosa marca mundial de vehículos eléctricos.',
      ],
    },
    options: {
      vi: ['Nikola Tesla', 'Michael Faraday', 'James Clerk Maxwell', 'Guglielmo Marconi'],
      en: ['Nikola Tesla', 'Michael Faraday', 'James Clerk Maxwell', 'Guglielmo Marconi'],
      ja: ['ニコラ・テスラ', 'マイケル・ファラデー', 'ジェームズ・マクスウェル', 'グリエルモ・マルコーニ'],
      es: ['Nikola Tesla', 'Michael Faraday', 'James Clerk Maxwell', 'Guglielmo Marconi'],
    },
    correctIndex: 0,
    fact: {
      vi: 'Nikola Tesla sở hữu khoảng 300 bằng sáng chế và đặt nền móng cho mạng lưới điện xoay chiều toàn cầu.',
      en: 'Nikola Tesla held roughly 300 patents and laid the foundation for the modern alternating-current power grid.',
      ja: 'ニコラ・テスラは約300件の特許を取得し、現代の交流電力網の礎を築きました。',
      es: 'Nikola Tesla registró cerca de 300 patentes y sentó las bases de la red eléctrica de corriente alterna.',
    },
  },
  {
    id: 'mys-halong',
    category: 'geography',
    clues: {
      vi: [
        'Quần thể này gồm khoảng 1.600 đến gần 2.000 hòn đảo đá vôi lớn nhỏ hình thành qua hàng trăm triệu năm.',
        'Từng hai lần được UNESCO công nhận là Di sản Thiên nhiên Thế giới về giá trị thẩm mỹ và địa chất.',
        'Nổi tiếng với hang Sửng Sốt, động Thiên Cung và hòn Trống Mái biểu tượng.',
        'Tên gọi theo truyền thuyết gắn liền với hình ảnh đàn rồng đáp xuống bảo vệ bờ cõi.',
        'Tọa lạc tại tỉnh Quảng Ninh, vùng Đông Bắc Việt Nam.',
      ],
      en: [
        'This seascape contains roughly 1,600 to nearly 2,000 limestone karst islands formed over millions of years.',
        'Recognized twice by UNESCO as a World Natural Heritage site for aesthetics and geology.',
        'Famous for Sung Sot Cave, Thien Cung Grotto, and the Fighting Cocks islets.',
        'Its name translates to "Descending Dragon", rooted in ancient protective legends.',
        'Located in Quang Ninh Province in northeastern Vietnam.',
      ],
      ja: [
        '数億年かけて形成された約1,600〜2,000の石灰岩の島々が点在する海域です。',
        '景観と地質学的価値によりユネスコ世界自然遺産に二度登録されました。',
        'スンソット洞窟や闘鶏岩（ホントロンマイ）などの奇岩で知られます。',
        '伝説によれば、龍が舞い降りて外敵から守ったことに由来する名前を持ちます。',
        'ベトナム北東部クアンニン省に位置する世界的な絶景です。',
      ],
      es: [
        'Reúne entre 1.600 y casi 2.000 islas e islotes kársticos de piedra caliza.',
        'Fue reconocida dos veces por la UNESCO como Patrimonio Natural de la Humanidad.',
        'Famosa por la cueva Sung Sot y los islotes de los Gallos de Pelea.',
        'Su nombre significa "Dragón Descendente" según antiguas leyendas locales.',
        'Está ubicada en la provincia de Quang Ninh, al noreste de Vietnam.',
      ],
    },
    options: {
      vi: ['Vịnh Lan Hạ', 'Vịnh Hạ Long', 'Quần thể Tràng An', 'Vịnh Nha Trang'],
      en: ['Lan Ha Bay', 'Ha Long Bay', 'Trang An Complex', 'Nha Trang Bay'],
      ja: ['ランハー湾', 'ハロン湾', 'チャンアン複合景観', 'ニャチャン湾'],
      es: ['Bahía de Lan Ha', 'Bahía de Ha Long', 'Complejo Trang An', 'Bahía de Nha Trang'],
    },
    correctIndex: 1,
    fact: {
      vi: 'Vịnh Hạ Long được UNESCO công nhận năm 1994 (thẩm mỹ) và năm 2000 (địa chất - địa mạo).',
      en: 'Ha Long Bay was inscribed by UNESCO in 1994 for natural beauty and again in 2000 for its geological value.',
      ja: 'ハロン湾は1994年に自然美、2000年に地質学的価値でユネスコ世界遺産に登録されました。',
      es: 'La Bahía de Ha Long fue inscrita por la UNESCO en 1994 por su belleza natural y en 2000 por su geología.',
    },
  },
  {
    id: 'mys-curie',
    category: 'science',
    clues: {
      vi: [
        'Tên khai sinh là Maria Salomea Skłodowska, sinh năm 1867 tại Warszawa.',
        'Cùng người bạn đời phát hiện ra hai nguyên tố phóng xạ mới là Polonium và Radium.',
        'Trong Thế chiến I, bà thiết kế các xe chụp X-quang lưu động phục vụ binh sĩ ngoài mặt trận.',
        'Là người phụ nữ đầu tiên trong lịch sử giành giải Nobel và cũng là người đầu tiên nhận 2 giải Nobel.',
        'Nhận giải Nobel ở hai lĩnh vực khoa học khác nhau: Vật lý (1903) và Hóa học (1911).',
      ],
      en: [
        'Born Maria Salomea Skłodowska in Warsaw in 1867.',
        'Co-discovered two radioactive elements: polonium and radium.',
        'During World War I, organized mobile X-ray units known as "Little Curies" for field hospitals.',
        'Became the first woman to win a Nobel Prize and the first person to win it twice.',
        'Remains the only person to win Nobel Prizes in two different sciences: Physics (1903) and Chemistry (1911).',
      ],
      ja: [
        '1867年ワルシャワ生まれ。出生名はマリア・サロメア・スクウォドフスカ。',
        '夫と共にポロニウムとラジウムの2つの放射性元素を発見しました。',
        '第一次世界大戦では前線用の移動式X線撮影車を開発・運用しました。',
        '女性初のノーベル賞受賞者であり、史上初の2度受賞者でもあります。',
        '物理学賞（1903年）と化学賞（1911年）の2分野で受賞した唯一の人物です。',
      ],
      es: [
        'Nació en Varsovia en 1867 bajo el nombre de Maria Salomea Skłodowska.',
        'Descubrió junto a su esposo dos elementos radiactivos: el polonio y el radio.',
        'En la Primera Guerra Mundial impulsó unidades móviles de rayos X para hospitales de campaña.',
        'Fue la primera mujer en ganar un Premio Nobel y la primera persona en ganarlo dos veces.',
        'Ganó el Nobel en dos ciencias distintas: Física (1903) y Química (1911).',
      ],
    },
    options: {
      vi: ['Rosalind Franklin', 'Lise Meitner', 'Marie Curie', 'Ada Lovelace'],
      en: ['Rosalind Franklin', 'Lise Meitner', 'Marie Curie', 'Ada Lovelace'],
      ja: ['ロザリンド・フランクリン', 'リーゼ・マイトナー', 'マリー・キュリー', 'エイダ・ラブレス'],
      es: ['Rosalind Franklin', 'Lise Meitner', 'Marie Curie', 'Ada Lovelace'],
    },
    correctIndex: 2,
    fact: {
      vi: 'Các cuốn sổ thí nghiệm của Marie Curie đến nay vẫn còn độ phóng xạ và được bảo quản trong hộp chì.',
      en: 'Marie Curie’s laboratory notebooks remain radioactive to this day and are kept in lead-lined boxes.',
      ja: 'マリー・キュリーの研究ノートは今も放射能を帯びており、鉛張りの箱に保管されています。',
      es: 'Los cuadernos de laboratorio de Marie Curie siguen siendo radiactivos y se guardan en cajas recubiertas de plomo.',
    },
  },
  {
    id: 'mys-eiffel',
    category: 'culture',
    clues: {
      vi: [
        'Ban đầu chỉ dự định tồn tại 20 năm rồi tháo dỡ sau kỳ Triển lãm Thế giới năm 1889.',
        'Nhờ lắp đặt ăng-ten phát sóng vô tuyến trên đỉnh mà công trình thoát khỏi lệnh phá bỏ.',
        'Vào mùa hè nắng nóng, kết cấu sắt rèn có thể giãn nở cao thêm khoảng 15 cm.',
        'Từng giữ kỷ lục công trình nhân tạo cao nhất thế giới suốt 41 năm liên tiếp.',
        'Là biểu tượng nổi tiếng nhất của thủ đô Paris, nước Pháp.',
      ],
      en: [
        'Originally intended to stand for only 20 years after the 1889 World’s Fair.',
        'Saved from demolition because its summit proved invaluable for radio transmission antennas.',
        'Thermal expansion makes its wrought-iron frame grow up to 15 cm taller in summer heat.',
        'Held the title of world’s tallest human-made structure for 41 years.',
        'Stands on the Champ de Mars as the most recognizable landmark of Paris, France.',
      ],
      ja: [
        '1889年の万国博覧会後、20年で解体される予定でした。',
        '頂上に無線アンテナを設置したことで実用価値が認められ、解体を免れました。',
        '夏の熱膨張により、鉄骨の高さは最大約15cmも伸びることがあります。',
        '41年間、世界で最も高い人工建造物として君臨しました。',
        'フランス・パリのシャン・ド・マルス公園に立つ象徴的な鉄塔です。',
      ],
      es: [
        'Originalmente debía desmontarse 20 años después de la Exposición Universal de 1889.',
        'Se salvó de la demolición gracias a su utilidad como antena de radiocomunicación.',
        'En verano, la dilatación térmica del hierro puede hacerla crecer hasta 15 cm.',
        'Fue la estructura artificial más alta del mundo durante 41 años.',
        'Es el monumento más emblemático de París, Francia.',
      ],
    },
    options: {
      vi: ['Tháp nghiêng Pisa', 'Khải Hoàn Môn', 'Cầu Tháp London', 'Tháp Eiffel'],
      en: ['Leaning Tower of Pisa', 'Arc de Triomphe', 'Tower Bridge', 'Eiffel Tower'],
      ja: ['ピサの斜塔', 'エトワール凱旋門', 'タワーブリッジ', 'エッフェル塔'],
      es: ['Torre de Pisa', 'Arco del Triunfo', 'Puente de la Torre', 'Torre Eiffel'],
    },
    correctIndex: 3,
    fact: {
      vi: 'Tháp Eiffel dùng hơn 18.000 thanh sắt và 2,5 triệu đinh tán, mất hơn 2 năm để hoàn thành.',
      en: 'Built with over 18,000 iron parts and 2.5 million rivets, the Eiffel Tower took just over 2 years to assemble.',
      ja: 'エッフェル塔は18,000以上の鉄部品と250万本のリベットでわずか2年余りで建設されました。',
      es: 'La Torre Eiffel se ensambló en poco más de dos años con 18.000 piezas de hierro y 2,5 millones de remaches.',
    },
  },
  {
    id: 'mys-turing',
    category: 'technology',
    clues: {
      vi: [
        'Năm 1936, công bố bài báo kinh điển mô tả một chiếc máy tính trừu tượng đọc-ghi trên băng giấy vô hạn.',
        'Trong Thế chiến II, dẫn dắt nhóm giải mã Hut 8 tại Bletchley Park ở Anh.',
        'Góp công quyết định phá vỡ mật mã Enigma của hải quân Đức quốc xã.',
        'Đề xuất "trò chơi bắt chước" năm 1950 để kiểm tra xem máy móc có thể thể hiện trí thông minh hay không.',
        'Giải thưởng danh giá nhất ngành Khoa học Máy tính (tương đương Nobel Tin học) mang tên ông.',
      ],
      en: [
        'In 1936, published a landmark paper defining an abstract computing machine operating on an infinite tape.',
        'Led Hut 8 at Bletchley Park during World War II.',
        'Played a decisive role in cracking the German Enigma cipher.',
        'Proposed the 1950 "imitation game" test to evaluate machine intelligence.',
        'Computer science’s highest honor — often called the Nobel Prize of Computing — bears his name.',
      ],
      ja: [
        '1936年、無限テープを扱う抽象計算機械を定義した画期的な論文を発表しました。',
        '第二次世界大戦中、英国ブレッチリー・パークの第8小屋（Hut 8）を率いました。',
        'ドイツ軍の暗号機エニグマの解読に決定的な貢献を果たしました。',
        '1950年に機械の知能を測る「模倣ゲーム」を提案しました。',
        '計算機科学の最高栄誉賞にその名が冠されています。',
      ],
      es: [
        'En 1936 publicó un artículo clave que definió una máquina abstracta con cinta infinita.',
        'Dirigió la sección Hut 8 en Bletchley Park durante la Segunda Guerra Mundial.',
        'Fue decisivo para descifrar el código Enigma.',
        'Propuso en 1950 el "juego de la imitación" para evaluar la inteligencia de las máquinas.',
        'El premio más prestigioso de la informática lleva su apellido.',
      ],
    },
    options: {
      vi: ['Alan Turing', 'John von Neumann', 'Claude Shannon', 'Tim Berners-Lee'],
      en: ['Alan Turing', 'John von Neumann', 'Claude Shannon', 'Tim Berners-Lee'],
      ja: ['アラン・チューリング', 'ジョン・フォン・ノイマン', 'クロード・シャノン', 'ティム・バーナーズ＝リー'],
      es: ['Alan Turing', 'John von Neumann', 'Claude Shannon', 'Tim Berners-Lee'],
    },
    correctIndex: 0,
    fact: {
      vi: 'Alan Turing được xem là cha đẻ của khoa học máy tính lý thuyết và trí tuệ nhân tạo hiện đại.',
      en: 'Alan Turing is widely regarded as the father of theoretical computer science and artificial intelligence.',
      ja: 'アラン・チューリングは理論計算機科学と人工知能の父と称されています。',
      es: 'Alan Turing es considerado el padre de la informática teórica y la inteligencia artificial.',
    },
  },
  {
    id: 'mys-angkor',
    category: 'history',
    clues: {
      vi: [
        'Được khởi công vào đầu thế kỷ XII dưới triều vua Suryavarman II của Đế chế Khmer.',
        'Ban đầu là đền thờ thần Vishnu của Ấn Độ giáo trước khi chuyển dần sang Phật giáo.',
        'Có tổng diện tích khuôn viên khoảng 162,6 ha — công trình tôn giáo lớn nhất thế giới.',
        'Nổi bật với 5 ngọn tháp hình búp sen tượng trưng cho đỉnh núi thần Meru.',
        'Hình bóng của quần thể đền này xuất hiện ngay chính giữa quốc kỳ Campuchia.',
      ],
      en: [
        'Built in the early 12th century under King Suryavarman II of the Khmer Empire.',
        'Originally dedicated to the Hindu god Vishnu before gradually transforming into a Buddhist temple.',
        'Spans 162.6 hectares, making it the largest religious monument in the world.',
        'Crowned by five lotus-bud towers representing Mount Meru.',
        'Its silhouette sits at the center of the national flag of Cambodia.',
      ],
      ja: [
        '12世紀前半、クメール帝国のスーリヤヴァルマン2世によって建設されました。',
        '当初はヒンドゥー教のヴィシュヌ神に捧げられ、後に仏教寺院へと移行しました。',
        '敷地約162.6ヘクタールを誇る世界最大の宗教遺跡です。',
        '須弥山を象徴する5基の蓮華形の塔が特徴的です。',
        'そのシルエットはカンボジアの国旗の中央に描かれています。',
      ],
      es: [
        'Fue construido a inicios del siglo XII bajo el rey Suryavarman II del Imperio jemer.',
        'Originalmente dedicado al dios hindú Vishnú, luego se convirtió en templo budista.',
        'Cubre 162,6 hectáreas y es el monumento religioso más grande del mundo.',
        'Destacan sus cinco torres en forma de capullo de loto que simbolizan el monte Meru.',
        'Su silueta aparece en el centro de la bandera nacional de Camboya.',
      ],
    },
    options: {
      vi: ['Đền Borobudur', 'Angkor Wat', 'Thánh địa Mỹ Sơn', 'Đền Bagan'],
      en: ['Borobudur', 'Angkor Wat', 'My Son Sanctuary', 'Bagan Temples'],
      ja: ['ボロブドゥール', 'アンコール・ワット', 'ミーソン聖域', 'バガン遺跡'],
      es: ['Borobudur', 'Angkor Wat', 'Santuario My Son', 'Templos de Bagan'],
    },
    correctIndex: 1,
    fact: {
      vi: 'Khác với nhiều ngôi đền Khmer quay mặt về hướng Đông, Angkor Wat đặc biệt quay về hướng Tây.',
      en: 'Unlike most Khmer temples that face east, Angkor Wat is famously oriented toward the west.',
      ja: '多くのクメール寺院が東向きなのに対し、アンコール・ワットは西向きに建てられています。',
      es: 'A diferencia de la mayoría de los templos jemeres orientados al este, Angkor Wat mira hacia el oeste.',
    },
  },
  {
    id: 'mys-fuji',
    category: 'nature',
    clues: {
      vi: [
        'Lần phun trào gần nhất của ngọn núi lửa tầng này diễn ra vào năm 1707 (sự kiện Hōei).',
        'Sở hữu chỏm nón đối xứng gần như hoàn hảo với chiều cao 3.776 mét.',
        'Họa sĩ Katsushika Hokusai đã vẽ loạt tranh khắc gỗ "36 cảnh" bất hủ lấy cảm hứng từ đây.',
        'Nằm cách thủ đô Tokyo khoảng 100 km về phía Tây Nam và có thể thấy rõ vào ngày quang mây.',
        'Là ngọn núi cao nhất và là biểu tượng linh thiêng của đất nước Nhật Bản.',
      ],
      en: [
        'This stratovolcano’s last confirmed eruption occurred in 1707 (the Hōei eruption).',
        'Rises to an elevation of 3,776 meters with a remarkably symmetrical snow-capped cone.',
        'Immortalized by artist Katsushika Hokusai in his woodblock series "Thirty-Six Views".',
        'Lies about 100 km southwest of Tokyo and is visible from the capital on clear days.',
        'It is the highest peak and iconic cultural symbol of Japan.',
      ],
      ja: [
        '直近の噴火は1707年の宝永大噴火として記録されている成層火山です。',
        '標高3,776メートル、ほぼ左右対称の美しい円錐形を誇ります。',
        '葛飾北斎の浮世絵連作『富嶽三十六景』の題材となりました。',
        '東京から南西約100kmに位置し、晴れた日には首都からも望めます。',
        '日本で最も高い山であり、文化と信仰の象徴です。',
      ],
      es: [
        'La última erupción confirmada de este estratovolcán ocurrió en 1707.',
        'Alcanza los 3.776 metros de altura con un cono nevado casi simétrico.',
        'Fue inmortalizado por Katsushika Hokusai en su serie "Treinta y seis vistas".',
        'Se halla a unos 100 km al suroeste de Tokio.',
        'Es el pico más alto y símbolo sagrado de Japón.',
      ],
    },
    options: {
      vi: ['Núi Kilimanjaro', 'Núi Everest', 'Núi Phú Sĩ', 'Núi Vesuvius'],
      en: ['Mount Kilimanjaro', 'Mount Everest', 'Mount Fuji', 'Mount Vesuvius'],
      ja: ['キリマンジャロ', 'エベレスト', '富士山', 'ヴェスヴィオ山'],
      es: ['Monte Kilimanjaro', 'Monte Everest', 'Monte Fuji', 'Monte Vesubio'],
    },
    correctIndex: 2,
    fact: {
      vi: 'Núi Phú Sĩ thực chất được cấu thành từ ba ngọn núi lửa chồng lên nhau qua nhiều kỷ nguyên địa chất.',
      en: 'Mount Fuji is actually composed of three separate volcanoes stacked atop one another.',
      ja: '富士山は実は異なる時代に形成された3つの火山が重なり合ってできています。',
      es: 'El Monte Fuji está formado en realidad por tres volcanes superpuestos de distintas eras.',
    },
  },
  {
    id: 'mys-dna',
    category: 'science',
    clues: {
      vi: [
        'Bức ảnh nhiễu xạ tia X nổi tiếng mang tên "Photo 51" của Rosalind Franklin đã hé lộ cấu trúc của nó.',
        'Gồm 4 loại bazơ nitơ ghép cặp đặc hiệu: A liên kết với T, còn G liên kết với C.',
        'Năm 1953, James Watson và Francis Crick công bố mô hình cấu trúc 3 chiều của phân tử này.',
        'Mang hình dạng xoắn kép giống như một chiếc thang dây xoay tròn.',
        'Là phân tử lưu trữ toàn bộ mã di truyền của hầu hết các sinh vật sống.',
      ],
      en: [
        'Rosalind Franklin’s X-ray diffraction image "Photo 51" provided vital evidence of its geometry.',
        'Uses four nucleotide bases with specific pairing: A with T, and G with C.',
        'In 1953, James Watson and Francis Crick published its three-dimensional model.',
        'Shaped like a twisted ladder known as a double helix.',
        'It is the hereditary molecule storing genetic instructions in nearly all living organisms.',
      ],
      ja: [
        'ロザリンド・フランクリンのX線回折写真「写真51」がその立体構造の鍵となりました。',
        'AとT、GとCが相補的に結びつく4種類の塩基で構成されています。',
        '1953年にワトソンとクリックが立体構造モデルを発表しました。',
        'ねじれた梯子のような「二重らせん」構造を持ちます。',
        'ほぼすべての生物の遺伝情報を担う生体分子です。',
      ],
      es: [
        'La imagen de difracción de rayos X "Foto 51" de Rosalind Franklin reveló su estructura.',
        'Se compone de cuatro bases que se emparejan de forma específica: A con T y G con C.',
        'En 1953, Watson y Crick publicaron su modelo tridimensional.',
        'Tiene forma de escalera retorcida conocida como doble hélice.',
        'Es la molécula que almacena el código genético de casi todos los seres vivos.',
      ],
    },
    options: {
      vi: ['Protein Hemoglobin', 'Phân tử ATP', 'RNA thông tin', 'Chuỗi xoắn kép DNA'],
      en: ['Hemoglobin Protein', 'ATP Molecule', 'Messenger RNA', 'DNA Double Helix'],
      ja: ['ヘモグロビン', 'ATP分子', 'メッセンジャーRNA', 'DNA二重らせん'],
      es: ['Hemoglobina', 'Molécula ATP', 'ARN mensajero', 'Doble hélice del ADN'],
    },
    correctIndex: 3,
    fact: {
      vi: 'Nếu kéo giãn toàn bộ phân tử DNA trong một tế bào người duy nhất, nó dài khoảng 2 mét.',
      en: 'If uncoiled, the DNA inside a single human cell measures roughly 2 meters in length.',
      ja: 'ヒトの細胞1個に含まれるDNAをすべて伸ばすと約2メートルにもなります。',
      es: 'Si se desenrollara todo el ADN de una sola célula humana, mediría alrededor de 2 metros.',
    },
  },
  {
    id: 'mys-voyager1',
    category: 'technology',
    clues: {
      vi: [
        'Được NASA phóng lên vũ trụ vào tháng 9 năm 1977 từ mũi Canaveral, Florida.',
        'Mang theo "Đĩa Vàng" (Golden Record) chứa lời chào bằng 55 ngôn ngữ, nhạc Bach và tiếng cá voi.',
        'Năm 1990, quay camera lại chụp bức ảnh huyền thoại "Đốm xanh mờ" (Pale Blue Dot) của Trái Đất.',
        'Tháng 8 năm 2012, trở thành vật thể nhân tạo đầu tiên vượt qua nhật quyển vào không gian liên sao.',
        'Là tàu vũ trụ ở xa Trái Đất nhất do con người từng chế tạo.',
      ],
      en: [
        'Launched by NASA in September 1977 from Cape Canaveral, Florida.',
        'Carries the Golden Record containing greetings in 55 languages, music, and Earth sounds.',
        'Turned its camera back in 1990 to capture the famous "Pale Blue Dot" portrait of Earth.',
        'In August 2012, became the first human-made object to cross into interstellar space.',
        'Remains the farthest spacecraft from Earth ever built.',
      ],
      ja: [
        '1977年9月にNASAがフロリダ州ケープカナベラルから打ち上げました。',
        '55言語の挨拶や地球の音楽・自然音を収めた「ゴールデンレコード」を搭載しています。',
        '1990年に地球を振り返り、有名な写真「ペイル・ブルー・ドット」を撮影しました。',
        '2012年8月、人類史上初めて太陽圏を脱出して星間空間に到達しました。',
        '地球から最も遠くを飛行し続けている無人宇宙探査機です。',
      ],
      es: [
        'Lanzada por la NASA en septiembre de 1977 desde Cabo Cañaveral.',
        'Lleva el Disco de Oro con saludos en 55 idiomas y sonidos de la Tierra.',
        'En 1990 tomó la famosa fotografía "Un punto azul pálido" de nuestro planeta.',
        'En agosto de 2012 fue el primer objeto humano en alcanzar el espacio interestelar.',
        'Es la nave espacial construida por el ser humano más alejada de la Tierra.',
      ],
    },
    options: {
      vi: ['Voyager 1', 'Kính viễn vọng Hubble', 'Tàu Cassini', 'New Horizons'],
      en: ['Voyager 1', 'Hubble Telescope', 'Cassini Probe', 'New Horizons'],
      ja: ['ボイジャー1号', 'ハッブル宇宙望遠鏡', 'カッシーニ探査機', 'ニュー・ホライズンズ'],
      es: ['Voyager 1', 'Telescopio Hubble', 'Sonda Cassini', 'New Horizons'],
    },
    correctIndex: 0,
    fact: {
      vi: 'Tín hiệu vô tuyến từ Voyager 1 hiện mất hơn 22 giờ di chuyển với tốc độ ánh sáng mới về tới Trái Đất.',
      en: 'Radio signals from Voyager 1 now take over 22 hours at light speed to reach Earth.',
      ja: 'ボイジャー1号からの電波は光速でも地球に届くまで22時間以上かかります。',
      es: 'Las señales de radio de la Voyager 1 tardan más de 22 horas a la velocidad de la luz en llegar a la Tierra.',
    },
  },
  {
    id: 'mys-machu',
    category: 'history',
    clues: {
      vi: [
        'Nằm ở độ cao khoảng 2.430 mét trên một sườn núi dốc giữa dãy Andes.',
        'Được xây dựng vào thế kỷ XV dưới thời hoàng đế Pachacuti bằng kỹ thuật ghép đá không cần vữa.',
        'Nhờ vị trí ẩn khuất, thành cổ này không bao giờ bị quân chinh phục Tây Ban Nha phát hiện.',
        'Nhà thám hiểm Hiram Bingham đã đưa di tích này ra ánh sáng quốc tế vào năm 1911.',
        'Là thành cổ nổi tiếng nhất của nền văn minh Inca tại đất nước Peru.',
      ],
      en: [
        'Perched 2,430 meters above sea level along a steep ridge in the Andes Mountains.',
        'Built in the 15th century under Emperor Pachacuti using dry-stone masonry without mortar.',
        'Remained hidden from Spanish conquistadors during the colonial era.',
        'Brought to international attention by explorer Hiram Bingham in 1911.',
        'It is the iconic stone citadel of the Inca Empire in Peru.',
      ],
      ja: [
        'アンデス山脈の標高約2,430メートルの急峻な尾根に築かれました。',
        '15世紀にパチャクテク皇帝のもと、漆喰を使わない精密な石組みで建設されました。',
        'スペインの征服者たちに見つかることなく密林に守られてきました。',
        '1911年に探検家ハイラム・ビンガムによって世界へ広く紹介されました。',
        'ペルーにあるインカ帝国を代表する空中都市遺跡です。',
      ],
      es: [
        'Se eleva a 2.430 metros sobre el nivel del mar en una cresta de los Andes.',
        'Fue edificada en el siglo XV bajo el emperador Pachacútec con piedra encajada sin mortero.',
        'Permaneció oculta a los conquistadores españoles durante siglos.',
        'El explorador Hiram Bingham la dio a conocer al mundo en 1911.',
        'Es la ciudadela más célebre del Imperio inca en Perú.',
      ],
    },
    options: {
      vi: ['Chichen Itza', 'Machu Picchu', 'Petra', 'Teotihuacan'],
      en: ['Chichen Itza', 'Machu Picchu', 'Petra', 'Teotihuacan'],
      ja: ['チチェン・イッツァ', 'マチュ・ピチュ', 'ペトラ遺跡', 'テオティワカン'],
      es: ['Chichén Itzá', 'Machu Picchu', 'Petra', 'Teotihuacán'],
    },
    correctIndex: 1,
    fact: {
      vi: 'Các khối đá tại Machu Picchu được đẽo khít đến mức không thể nhét vừa một lưỡi dao mỏng vào khe hở.',
      en: 'Machu Picchu’s ashlar stones are cut so tightly that not even a thin knife blade fits between them.',
      ja: 'マチュ・ピチュの石積みは剃刀の刃も通らないほど精密に組み合わされています。',
      es: 'Los bloques de piedra de Machu Picchu encajan con tanta precisión que no cabe ni la hoja de un cuchillo.',
    },
  },
  {
    id: 'mys-davinci',
    category: 'culture',
    clues: {
      vi: [
        'Thường ghi chép nhật ký khoa học bằng chữ viết ngược soi gương từ phải sang trái.',
        'Để lại hàng nghìn trang phác thảo máy bay trực thăng, xe bọc thép và giải phẫu cơ thể người.',
        'Bức bích họa "Bữa Tiệc Ly" tại Milan là một trong những kiệt tác lớn nhất của ông.',
        'Là thiên tài toàn năng tiêu biểu nhất của thời kỳ Phục Hưng tại Ý.',
        'Tác giả của bức chân dung nụ cười bí ẩn nhất thế giới — nàng Mona Lisa.',
      ],
      en: [
        'Habitually wrote his scientific notebooks in mirror-image script from right to left.',
        'Sketched visionary concepts for flying machines, armored vehicles, and human anatomy.',
        'Painted the monumental mural "The Last Supper" in Milan.',
        'Epitomizes the "Renaissance Man" polymath of 15th- and 16th-century Italy.',
        'Creator of the world’s most famous enigmatic portrait, the Mona Lisa.',
      ],
      ja: [
        '科学ノートを右から左へ書く「鏡文字」で記録していたことで知られます。',
        '飛行機械や装甲車、精密な人体解剖図など数千枚のスケッチを残しました。',
        'ミラノの壁画『最後の晩餐』を描いた巨匠です。',
        'イタリア・ルネサンスを象徴する万能の天才です。',
        '世界で最も有名な肖像画『モナ・リザ』の作者です。',
      ],
      es: [
        'Escribía sus cuadernos científicos en escritura especular de derecha a izquierda.',
        'Bocetó máquinas voladoras, carros blindados y precisos estudios de anatomía humana.',
        'Pintó el célebre mural "La Última Cena" en Milán.',
        'Es el arquetipo del genio polímata del Renacimiento italiano.',
        'Es el autor del retrato más famoso del mundo: la Mona Lisa.',
      ],
    },
    options: {
      vi: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Galileo Galilei'],
      en: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Galileo Galilei'],
      ja: ['ミケランジェロ', 'ラファエロ', 'レオナルド・ダ・ヴィンチ', 'ガリレオ・ガリレイ'],
      es: ['Miguel Ángel', 'Rafael', 'Leonardo da Vinci', 'Galileo Galilei'],
    },
    correctIndex: 2,
    fact: {
      vi: 'Leonardo da Vinci mất nhiều năm để hoàn thiện Mona Lisa và luôn mang theo bức tranh bên mình cho đến cuối đời.',
      en: 'Leonardo da Vinci worked on the Mona Lisa for years and kept the painting with him until his death in France.',
      ja: 'レオナルド・ダ・ヴィンチは『モナ・リザ』を長年手元に置いて加筆し続けました。',
      es: 'Leonardo da Vinci retocó la Mona Lisa durante años y la conservó consigo hasta su fallecimiento.',
    },
  },
  {
    id: 'mys-amazon',
    category: 'nature',
    clues: {
      vi: [
        'Lưu lượng nước đổ ra Đại Tây Dương chiếm khoảng 20% tổng lượng nước sông toàn cầu.',
        'Bắt nguồn từ dãy núi Andes ở Peru và chảy ngang qua rừng mưa nhiệt đới lớn nhất hành tinh.',
        'Trong suốt hàng nghìn km dòng chảy chính, gần như không có cây cầu nào bắc ngang qua.',
        'Là mái nhà của cá heo sông màu hồng, trăn Anaconda và cá Piranha.',
        'Là dòng sông có lưu lượng nước lớn nhất thế giới ở Nam Mỹ.',
      ],
      en: [
        'Discharges roughly 20% of all river freshwater entering Earth’s oceans.',
        'Originates high in the Peruvian Andes and winds across the planet’s largest rainforest.',
        'Remarkably, no bridges span the main channel along its entire multi-thousand-kilometer length.',
        'Home to pink river dolphins, giant anacondas, and piranhas.',
        'It is the world’s largest river by water volume, flowing through South America.',
      ],
      ja: [
        '大西洋へ注ぐ流量は世界の全河川の淡水流出量の約20%を占めます。',
        'ペルーのアンデス山脈に源を発し、地球最大の熱帯雨林を貫流します。',
        '数千キロに及ぶ本流には驚くことに1本も橋が架かっていません。',
        'ピンクカワイルカやアナコンダ、ピラニアが生息する豊かな生態系を持ちます。',
        '南アメリカを流れる世界最大の流域面積・水量を誇る大河です。',
      ],
      es: [
        'Aporta aproximadamente el 20% de toda el agua dulce fluvial que llega a los océanos.',
        'Nace en los Andes peruanos y atraviesa la selva tropical más grande del planeta.',
        'A lo largo de miles de kilómetros de su cauce principal no existe ningún puente.',
        'Es hogar de delfines rosados, anacondas y pirañas.',
        'Es el río más caudaloso del mundo, situado en Sudamérica.',
      ],
    },
    options: {
      vi: ['Sông Nile', 'Sông Mekong', 'Sông Mississippi', 'Sông Amazon'],
      en: ['Nile River', 'Mekong River', 'Mississippi River', 'Amazon River'],
      ja: ['ナイル川', 'メコン川', 'ミシシッピ川', 'アマゾン川'],
      es: ['Río Nilo', 'Río Mekong', 'Río Misisipi', 'Río Amazonas'],
    },
    correctIndex: 3,
    fact: {
      vi: 'Sông Amazon rộng tới hơn 40 km vào mùa mưa lũ và sở hữu hơn 1.100 phụ lưu.',
      en: 'During the wet season, parts of the Amazon River expand to more than 40 km wide.',
      ja: '雨季になるとアマゾン川の川幅は場所によって40km以上に広がります。',
      es: 'En época de lluvias, algunos tramos del río Amazonas superan los 40 km de ancho.',
    },
  },
  {
    id: 'mys-apollo11',
    category: 'history',
    clues: {
      vi: [
        'Tàu được phóng bởi tên lửa đẩy khổng lồ Saturn V ngày 16/7/1969.',
        'Ba phi hành gia tham gia gồm Neil Armstrong, Buzz Aldrin và Michael Collins.',
        'Mô-đun đổ bộ mang tên "Eagle" (Đại Bàng) hạ cánh xuống vùng Biển Tĩnh Lặng.',
        'Hơn 600 triệu người trên Trái Đất đã theo dõi khoảnh khắc lịch sử qua truyền hình trực tiếp.',
        'Sứ mệnh đầu tiên đưa con người đặt chân lên Mặt Trăng.',
      ],
      en: [
        'Launched aboard the colossal Saturn V rocket on July 16, 1969.',
        'Crewed by astronauts Neil Armstrong, Buzz Aldrin, and Michael Collins.',
        'Its lunar module, nicknamed "Eagle", touched down on the Sea of Tranquility.',
        'Over 600 million people watched the historic live television broadcast.',
        'The first crewed spaceflight to land humans on the Moon.',
      ],
      ja: [
        '1969年7月16日に巨大なサターンVロケットで打ち上げられました。',
        'ニール・アームストロング、バズ・オルドリン、マイケル・コリンズの3名が搭乗しました。',
        '月着陸船「イーグル」が「静かの海」に軟着陸しました。',
        '世界中で6億人以上がその歴史的瞬間を生中継で見守りました。',
        '人類初の有人月面着陸を達成したミッションです。',
      ],
      es: [
        'Despegó a bordo del gigantesco cohete Saturno V el 16 de julio de 1969.',
        'Su tripulación estuvo formada por Neil Armstrong, Buzz Aldrin y Michael Collins.',
        'El módulo lunar "Eagle" alunizó en el Mar de la Tranquilidad.',
        'Más de 600 millones de personas vieron el momento en directo por televisión.',
        'Fue la primera misión tripulada en llevar seres humanos a la Luna.',
      ],
    },
    options: {
      vi: ['Apollo 11', 'Apollo 13', 'Sputnik 1', 'Vostok 1'],
      en: ['Apollo 11', 'Apollo 13', 'Sputnik 1', 'Vostok 1'],
      ja: ['アポロ11号', 'アポロ13号', 'スプートニク1号', 'ボストーク1号'],
      es: ['Apolo 11', 'Apolo 13', 'Sputnik 1', 'Vostok 1'],
    },
    correctIndex: 0,
    fact: {
      vi: 'Khi "Eagle" hạ cánh xuống Mặt Trăng, bình nhiên liệu động cơ hạ cánh chỉ còn đủ dùng trong khoảng 25 giây.',
      en: 'When the Eagle landed on the Moon, it had roughly 25 seconds of usable descent fuel remaining.',
      ja: '着陸船イーグルが月面に降りた際、残りの降下用燃料はわずか約25秒分でした。',
      es: 'Cuando el módulo Eagle tocó la Luna, solo le quedaban unos 25 segundos de combustible de descenso.',
    },
  },
  {
    id: 'mys-www',
    category: 'technology',
    clues: {
      vi: [
        'Được đề xuất vào năm 1989 tại phòng thí nghiệm vật lý hạt CERN ở Thụy Sĩ.',
        'Kết hợp ba công nghệ nền tảng: HTML, HTTP và địa chỉ URL.',
        'Trang đầu tiên ra mắt năm 1991 chỉ có chữ đen trắng giải thích cách duyệt siêu văn bản.',
        'Cha đẻ Tim Berners-Lee quyết định tặng miễn phí công nghệ này cho toàn nhân loại năm 1993.',
        'Hệ thống thông tin siêu văn bản toàn cầu quen thuộc với tiền tố "www.".',
      ],
      en: [
        'Proposed in 1989 at the CERN particle physics laboratory in Switzerland.',
        'United three foundational building blocks: HTML, HTTP, and URLs.',
        'Its very first page went live in 1991 as plain text explaining hypertext browsing.',
        'Inventor Tim Berners-Lee released the technology royalty-free to the public in 1993.',
        'The global hypertext information system known everywhere by the prefix "www.".',
      ],
      ja: [
        '1989年にスイスの欧州原子核研究機構（CERN）で提案されました。',
        'HTML・HTTP・URLの3つの基盤技術を組み合わせた仕組みです。',
        '1991年に公開された最初のページはハイパーテキストを説明する簡素な文書でした。',
        '発明者ティム・バーナーズ＝リーは1993年にこれを無償公開しました。',
        '「www.」の接頭辞で知られる世界規模の情報システムです。',
      ],
      es: [
        'Fue propuesta en 1989 en el laboratorio de física de partículas CERN en Suiza.',
        'Unió tres tecnologías esenciales: HTML, HTTP y las direcciones URL.',
        'Su primera página apareció en 1991 explicando el concepto de hipertexto.',
        'Tim Berners-Lee la liberó gratis para toda la humanidad en 1993.',
        'Es el sistema mundial de páginas enlazadas conocido por el prefijo "www.".',
      ],
    },
    options: {
      vi: ['Giao thức Bluetooth', 'World Wide Web', 'Hệ điều hành Linux', 'Chuỗi khối Blockchain'],
      en: ['Bluetooth Protocol', 'World Wide Web', 'Linux OS', 'Blockchain'],
      ja: ['Bluetooth規格', 'World Wide Web', 'Linux OS', 'ブロックチェーン'],
      es: ['Protocolo Bluetooth', 'World Wide Web', 'Sistema Linux', 'Blockchain'],
    },
    correctIndex: 1,
    fact: {
      vi: 'Nhiều người hay nhầm Internet và World Wide Web: Internet là hạ tầng mạng, còn Web là hệ thống trang siêu văn bản chạy trên đó.',
      en: 'While often confused, the Internet is the global network infrastructure whereas the World Wide Web is the hypertext system running over it.',
      ja: 'インターネットは通信網インフラそのもので、World Wide Webはその上で動く文書システムです。',
      es: 'Internet es la red de redes, mientras que la World Wide Web es el sistema de documentos hipertexto que funciona sobre ella.',
    },
  },
  {
    id: 'mys-silkroad',
    category: 'history',
    clues: {
      vi: [
        'Bắt đầu hình thành mạnh mẽ từ thế kỷ II TCN dưới triều đại nhà Hán.',
        'Không phải một con đường duy nhất mà là mạng lưới thương mại dài hơn 6.400 km trên bộ lẫn trên biển.',
        'Các thành phố ốc đảo huyền thoại như Samarkand và Bukhara từng là trạm giao thương sầm uất.',
        'Ngoài hàng hóa quý, nơi đây còn truyền bá kỹ thuật làm giấy, la bàn, thuốc súng và nghệ thuật giữa Đông - Tây.',
        'Được đặt tên theo mặt hàng xa xỉ bậc nhất thời cổ đại xuất xứ từ Trung Hoa.',
      ],
      en: [
        'Flourished starting in the 2nd century BCE under China’s Han Dynasty.',
        'Formed a 6,400+ km network of overland and maritime trade corridors rather than one single road.',
        'Oasis hubs like Samarkand and Bukhara thrived as cultural and commercial crossroads.',
        'Carried papermaking, compasses, spices, art, and ideas between East and West.',
        'Named after ancient China’s most coveted luxury textile.',
      ],
      ja: [
        '紀元前2世紀の漢王朝時代に本格的に開かれた交易網です。',
        '1本の道ではなく、総延長6,400km以上の陸路・海路のネットワークでした。',
        'サマルカンドやブハラといったオアシス都市が中継地として栄えました。',
        '製紙法や羅針盤、香辛料、芸術や思想を東西に伝えました。',
        '古代中国の最高級織物にちなんで名付けられました。',
      ],
      es: [
        'Comenzó a expandirse en el siglo II a. C. durante la dinastía Han.',
        'Era una red de más de 6.400 km de rutas terrestres y marítimas, no un solo camino.',
        'Ciudades oasis como Samarcanda y Bujará prosperaron como grandes encrucijadas.',
        'Difundió el papel, la brújula, especias y saberes entre Oriente y Occidente.',
        'Recibe su nombre del tejido de lujo más codiciado de la antigua China.',
      ],
    },
    options: {
      vi: ['Kênh đào Suez', 'Đường mòn Hồ Chí Minh', 'Con đường Tơ lụa', 'Đường sắt Xuyên Siberia'],
      en: ['Suez Canal', 'Amber Road', 'Silk Road', 'Trans-Siberian Railway'],
      ja: ['スエズ運河', '琥珀の道', 'シルクロード', 'シベリア鉄道'],
      es: ['Canal de Suez', 'Ruta del Ámbar', 'Ruta de la Seda', 'Ferrocarril Transiberiano'],
    },
    correctIndex: 2,
    fact: {
      vi: 'Cụm từ "Con đường Tơ lụa" (Seidenstraße) thực ra chỉ mới được nhà địa lý học Đức Ferdinand von Richthofen đặt ra vào năm 1877.',
      en: 'The term "Silk Road" was actually coined in 1877 by German geographer Ferdinand von Richthofen.',
      ja: '「シルクロード」という呼称自体は1877年にドイツの地理学者リヒトホーフェンが命名しました。',
      es: 'El término "Ruta de la Seda" fue acuñado en 1877 por el geógrafo alemán Ferdinand von Richthofen.',
    },
  },
  {
    id: 'mys-giza',
    category: 'history',
    clues: {
      vi: [
        'Được xây dựng cách đây khoảng 4.500 năm từ hơn 2,3 triệu khối đá vôi và đá granite.',
        'Các cạnh đáy của công trình định hướng gần như chính xác tuyệt đối theo 4 hướng Đông - Tây - Nam - Bắc.',
        'Là lăng mộ vĩ đại của Pharaoh Khufu thuộc Vương triều thứ 4 Ai Cập cổ đại.',
        'Từng giữ danh hiệu công trình cao nhất thế giới trong suốt hơn 3.800 năm.',
        'Là kỳ quan duy nhất còn tồn tại nguyên vẹn trong Bảy Kỳ Quan Thế Giới Cổ Đại.',
      ],
      en: [
        'Constructed roughly 4,500 years ago from an estimated 2.3 million limestone and granite blocks.',
        'Its square base aligns with the four cardinal compass directions to within a fraction of a degree.',
        'Built as the monumental tomb of Fourth Dynasty Pharaoh Khufu.',
        'Stood as the tallest human-made structure on Earth for over 3,800 years.',
        'The oldest and sole surviving monument of the Seven Wonders of the Ancient World.',
      ],
      ja: [
        '約4,500年前に約230万個もの石灰岩と花崗岩のブロックで築かれました。',
        '底辺の4辺は東西南北の方角と驚異的な精度で一致しています。',
        '古代エジプト第4王朝のファラオ・クフ王の墓として建造されました。',
        '3,800年以上にわたり世界で最も高い人工建造物であり続けました。',
        '世界の七不思議の中で唯一現存する古代の記念建造物です。',
      ],
      es: [
        'Fue construida hace unos 4.500 años con más de 2,3 millones de bloques de piedra.',
        'Su base está alineada casi a la perfección con los cuatro puntos cardinales.',
        'Sirvió como tumba monumental del faraón Keops de la IV Dinastía.',
        'Fue la estructura artificial más alta del mundo durante más de 3.800 años.',
        'Es la única maravilla que sigue en pie de las Siete Maravillas del Mundo Antiguo.',
      ],
    },
    options: {
      vi: ['Đấu trường La Mã', 'Đền Parthenon', 'Tượng Nhân Sư', 'Đại Kim Tự Tháp Giza'],
      en: ['Colosseum', 'Parthenon', 'Great Sphinx', 'Great Pyramid of Giza'],
      ja: ['コロッセオ', 'パルテノン神殿', '大スフィンクス', 'ギザの大ピラミッド'],
      es: ['Coliseo de Roma', 'Partenón', 'Gran Esfinge', 'Gran Pirámide de Guiza'],
    },
    correctIndex: 3,
    fact: {
      vi: 'Ban đầu Đại Kim Tự Tháp Giza được ốp đá vôi trắng Tura đánh bóng lấp lánh dưới ánh mặt trời sa mạc.',
      en: 'Originally, the Great Pyramid was clad in polished white Tura limestone that gleamed brilliantly in the desert sun.',
      ja: '建設当時、ギザの大ピラミッドの表面は磨かれた白い石灰岩で覆われ太陽に輝いていました。',
      es: 'Originalmente estaba cubierta por piedra caliza blanca pulida que brillaba bajo el sol del desierto.',
    },
  },
];

const CLUE_POINTS = [500, 400, 300, 200, 100];
const ROUNDS_PER_MATCH = 6;

interface FiveClueMysteryArenaProps {
  lang: Language;
  playerName: string;
  bestScore: number;
  liteMode?: boolean;
  onComplete: (result: {
    mode: '1p' | '2p';
    score: number;
    p2Score: number;
    solvedCount: number;
    totalRounds: number;
    goldEarned: number;
    xpEarned: number;
    detail: string;
  }) => void;
  onExit: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    solo1p: string;
    pass2p: string;
    p2Label: string;
    startBtn: string;
    clueLabel: string;
    nextClue: string;
    allCluesOpen: string;
    currentReward: string;
    wrongPenalty: string;
    solved: string;
    missed: string;
    nextMystery: string;
    finishMatch: string;
    victory: string;
    playAgain: string;
    backHome: string;
    shareCard: string;
    bestLabel: string;
    turnOf: string;
    tie: string;
    wins: string;
    keysHint: string;
  }
> = {
  vi: {
    title: 'Lật 5 Dữ Kiện — Thám Tử Tri Thức',
    subtitle: 'Đoán đúng càng sớm khi mở ít manh mối, điểm thưởng càng khủng (500 → 100 điểm). Chơi 1P hoặc đối kháng 2P Pass & Play!',
    solo1p: '1 Người Chơi (6 Bí Ẩn)',
    pass2p: '2 Người Chơi (Pass & Play)',
    p2Label: 'Tên người chơi 2',
    startBtn: 'Bắt đầu phá án',
    clueLabel: 'Dữ kiện',
    nextClue: 'Mở dữ kiện kế tiếp (-100đ)',
    allCluesOpen: 'Đã mở hết 5 dữ kiện',
    currentReward: 'Thưởng nếu đoán đúng',
    wrongPenalty: 'Sai! -75đ & mở thêm manh mối',
    solved: 'Chính xác! Phá án thành công',
    missed: 'Hết cơ hội! Đáp án bí ẩn là:',
    nextMystery: 'Bí ẩn tiếp theo',
    finishMatch: 'Xem tổng kết',
    victory: 'Hoàn Thành Vụ Án Tri Thức!',
    playAgain: 'Chơi lại bộ mới',
    backHome: 'Về sảnh chính',
    shareCard: 'Tải Thẻ Chiến Tích',
    bestLabel: 'Kỷ lục 1P',
    turnOf: 'Lượt của',
    tie: 'Hòa điểm kịch tính!',
    wins: 'chiến thắng!',
    keysHint: 'Phím tắt: 1–4 / A–D để đoán · N để mở thêm dữ kiện',
  },
  en: {
    title: '5-Clue Mystery — Knowledge Detective',
    subtitle: 'Guess early with fewer clues for up to 500 pts (500 → 100 pts). Play 1P Solo or 2P Pass & Play!',
    solo1p: '1P Solo (6 Mysteries)',
    pass2p: '2P Pass & Play',
    p2Label: 'Player 2 Name',
    startBtn: 'Start Investigation',
    clueLabel: 'Clue',
    nextClue: 'Reveal Next Clue (-100 pts)',
    allCluesOpen: 'All 5 clues revealed',
    currentReward: 'Current Solve Value',
    wrongPenalty: 'Wrong! -75 pts & next clue revealed',
    solved: 'Brilliant! Mystery Solved',
    missed: 'Out of clues! The answer was:',
    nextMystery: 'Next Mystery',
    finishMatch: 'View Summary',
    victory: 'Mystery Run Complete!',
    playAgain: 'Play New Set',
    backHome: 'Back to Home',
    shareCard: 'Save Winner Card',
    bestLabel: '1P Best',
    turnOf: 'Turn:',
    tie: 'Epic Draw!',
    wins: 'wins!',
    keysHint: 'Shortcuts: 1–4 / A–D to guess · N for next clue',
  },
  ja: {
    title: '5つの手がかりミステリー',
    subtitle: '少ないヒントで正解するほど高得点（500→100点）。1人プレイまたは2人交互対戦に対応！',
    solo1p: '1人プレイ（全6問）',
    pass2p: '2人対戦（パス＆プレイ）',
    p2Label: 'プレイヤー2の名前',
    startBtn: '推理をスタート',
    clueLabel: 'ヒント',
    nextClue: '次のヒントを開く（-100点）',
    allCluesOpen: '5つのヒントをすべて公開済み',
    currentReward: '現在の正解ポイント',
    wrongPenalty: '不正解！-75点＆次のヒント公開',
    solved: '見事正解！謎を解明しました',
    missed: '残念！正解はこちら：',
    nextMystery: '次のミステリーへ',
    finishMatch: '結果を見る',
    victory: 'ミステリー全問完了！',
    playAgain: '新しいセットで再戦',
    backHome: 'ホームへ戻る',
    shareCard: '戦績カードを保存',
    bestLabel: '1Pベスト',
    turnOf: '手番：',
    tie: '白熱の引き分け！',
    wins: 'の勝利！',
    keysHint: 'キー操作：1〜4 / A〜Dで回答・Nで次のヒント',
  },
  es: {
    title: 'Misterio de 5 Pistas',
    subtitle: 'Adivina con menos pistas para ganar hasta 500 pts (500 → 100 pts). ¡Modo 1P o 2P por turnos!',
    solo1p: '1 Jugador (6 Misterios)',
    pass2p: '2 Jugadores (Turnos)',
    p2Label: 'Nombre Jugador 2',
    startBtn: 'Comenzar Misterio',
    clueLabel: 'Pista',
    nextClue: 'Ver siguiente pista (-100 pts)',
    allCluesOpen: 'Las 5 pistas están abiertas',
    currentReward: 'Recompensa actual',
    wrongPenalty: '¡Incorrecto! -75 pts y nueva pista',
    solved: '¡Brillante! Misterio resuelto',
    missed: '¡Sin pistas! La respuesta era:',
    nextMystery: 'Siguiente misterio',
    finishMatch: 'Ver resumen',
    victory: '¡Ronda de Misterios Completada!',
    playAgain: 'Jugar nuevo set',
    backHome: 'Volver al inicio',
    shareCard: 'Guardar Tarjeta',
    bestLabel: 'Récord 1P',
    turnOf: 'Turno de',
    tie: '¡Empate épico!',
    wins: '¡gana!',
    keysHint: 'Atajos: 1–4 / A–D para elegir · N para siguiente pista',
  },
};

function shufflePuzzles(): MysteryPuzzle[] {
  const arr = [...MYSTERY_PUZZLES];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, ROUNDS_PER_MATCH);
}

export const FiveClueMysteryArena: React.FC<FiveClueMysteryArenaProps> = ({
  lang,
  playerName,
  bestScore,
  liteMode = false,
  onComplete,
  onExit,
}) => {
  const t = TRANSLATIONS[lang];
  const c = COPY[lang];

  const [phase, setPhase] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [playMode, setPlayMode] = useState<'1p' | '2p'>('1p');
  const [p2Name, setP2Name] = useState(lang === 'vi' ? 'Người chơi 2' : 'Player 2');
  const [voiceOn, setVoiceOn] = useState(false);

  const [deck, setDeck] = useState<MysteryPuzzle[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [revealedCount, setRevealedCount] = useState(1);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [roundOutcome, setRoundOutcome] = useState<'active' | 'solved' | 'missed'>('active');
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [activeTurn, setActiveTurn] = useState<0 | 1>(0);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [summarySaved, setSummarySaved] = useState(false);

  const currentPuzzle = deck[roundIdx] ?? null;
  const currentPoints = CLUE_POINTS[Math.min(4, revealedCount - 1)] ?? 100;

  const speakClue = useCallback(
    (text: string) => {
      if (!voiceOn) return;
      voiceNarrator.speak(text, lang);
    },
    [voiceOn, lang]
  );

  const startNewGame = useCallback(() => {
    const selected = shufflePuzzles();
    setDeck(selected);
    setRoundIdx(0);
    setRevealedCount(1);
    setEliminated([]);
    setRoundOutcome('active');
    setLastFeedback(null);
    setActiveTurn(0);
    setScores([0, 0]);
    setSolvedCount(0);
    setSummarySaved(false);
    setShowConfetti(false);
    setPhase('playing');
    soundEngine.playMilestone();
    if (selected[0] && voiceOn) {
      voiceNarrator.speak(selected[0].clues[lang][0], lang);
    }
  }, [lang, voiceOn]);

  const handleRevealNextClue = useCallback(() => {
    if (roundOutcome !== 'active' || !currentPuzzle || revealedCount >= 5) return;
    const nextCount = revealedCount + 1;
    setRevealedCount(nextCount);
    setLastFeedback(null);
    soundEngine.playClick();
    speakClue(currentPuzzle.clues[lang][nextCount - 1]);
  }, [currentPuzzle, lang, revealedCount, roundOutcome, speakClue]);

  const handleGuess = useCallback(
    (optIdx: number) => {
      if (roundOutcome !== 'active' || !currentPuzzle) return;
      if (eliminated.includes(optIdx)) return;

      if (optIdx === currentPuzzle.correctIndex) {
        soundEngine.playCorrect();
        setScores((prev) => {
          const next: [number, number] = [...prev];
          next[activeTurn] += currentPoints;
          return next;
        });
        setSolvedCount((prev) => prev + 1);
        setRoundOutcome('solved');
        setLastFeedback(
          `${c.solved} (+${currentPoints}${playMode === '2p' ? ` · ${activeTurn === 0 ? playerName : p2Name}` : ''})`
        );
        speakClue(currentPuzzle.fact[lang]);
      } else {
        soundEngine.playWrong();
        setEliminated((prev) => [...prev, optIdx]);
        setScores((prev) => {
          const next: [number, number] = [...prev];
          next[activeTurn] = Math.max(0, next[activeTurn] - 75);
          return next;
        });
        if (revealedCount < 5) {
          const nextCount = revealedCount + 1;
          setRevealedCount(nextCount);
          setLastFeedback(c.wrongPenalty);
          if (playMode === '2p') {
            setActiveTurn((tTurn) => (tTurn === 0 ? 1 : 0));
          }
          speakClue(currentPuzzle.clues[lang][nextCount - 1]);
        } else {
          setRoundOutcome('missed');
          setLastFeedback(null);
          speakClue(currentPuzzle.fact[lang]);
        }
      }
    },
    [
      activeTurn,
      c.solved,
      c.wrongPenalty,
      currentPoints,
      currentPuzzle,
      eliminated,
      lang,
      p2Name,
      playMode,
      playerName,
      revealedCount,
      roundOutcome,
      speakClue,
    ]
  );

  const handleAdvanceRound = useCallback(() => {
    voiceNarrator.stop();
    if (roundIdx + 1 >= deck.length) {
      setPhase('summary');
      const finalP1 = scores[0];
      const finalP2 = scores[1];
      if (finalP1 >= 1000 || (playMode === '2p' && finalP1 !== finalP2)) {
        soundEngine.playVictory();
        setShowConfetti(true);
      } else {
        soundEngine.playMilestone();
      }
      if (!summarySaved) {
        setSummarySaved(true);
        const topScore = playMode === '2p' ? Math.max(finalP1, finalP2) : finalP1;
        const goldEarned = Math.max(60, Math.round(topScore * 0.14) + solvedCount * 20);
        const xpEarned = Math.max(30, solvedCount * 20 + Math.round(topScore / 50));
        const detail =
          playMode === '2p'
            ? `${playerName} ${finalP1} vs ${p2Name} ${finalP2}`
            : `${solvedCount}/${deck.length} · ${finalP1} pts`;
        onComplete({
          mode: playMode,
          score: finalP1,
          p2Score: finalP2,
          solvedCount,
          totalRounds: deck.length,
          goldEarned,
          xpEarned,
          detail,
        });
      }
      return;
    }

    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    setRevealedCount(1);
    setEliminated([]);
    setRoundOutcome('active');
    setLastFeedback(null);
    if (playMode === '2p') {
      setActiveTurn((nextIdx % 2) as 0 | 1);
    }
    soundEngine.playClick();
    if (deck[nextIdx] && voiceOn) {
      voiceNarrator.speak(deck[nextIdx].clues[lang][0], lang);
    }
  }, [deck, lang, onComplete, p2Name, playMode, playerName, roundIdx, scores, solvedCount, summarySaved, voiceOn]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (roundOutcome === 'active') {
        if (key === '1' || key === 'a') handleGuess(0);
        else if (key === '2' || key === 'b') handleGuess(1);
        else if (key === '3' || key === 'c') handleGuess(2);
        else if (key === '4' || key === 'd') handleGuess(3);
        else if (key === 'n') handleRevealNextClue();
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        handleAdvanceRound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAdvanceRound, handleGuess, handleRevealNextClue, phase, roundOutcome]);

  useEffect(() => {
    return () => {
      voiceNarrator.stop();
    };
  }, []);

  const summaryGold = useMemo(() => {
    const topScore = playMode === '2p' ? Math.max(scores[0], scores[1]) : scores[0];
    return Math.max(60, Math.round(topScore * 0.14) + solvedCount * 20);
  }, [playMode, scores, solvedCount]);

  if (phase === 'lobby') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0E1A30] border border-white/10 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {c.backHome}
          </button>
          <div className="text-xs font-mono-num text-[#F2C964]">
            {c.bestLabel}: {bestScore.toLocaleString()} pts
          </div>
        </div>

        <section className="rounded-3xl bg-[#0E1A30] border border-violet-400/30 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-300">
              <Search className="w-4 h-4" />
              500 → 400 → 300 → 200 → 100 PTS
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">{c.title}</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{c.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPlayMode('1p')}
              className={`rounded-2xl p-4 text-left border transition-colors space-y-1 ${
                playMode === '1p'
                  ? 'bg-violet-500/15 border-violet-400 text-white'
                  : 'bg-[#060D1C] border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-bold text-sm">
                <User className="w-4 h-4 text-violet-300" />
                {c.solo1p}
              </div>
              <p className="text-xs text-slate-400">
                {lang === 'vi'
                  ? 'Chinh phục 6 bí ẩn liên tiếp, đạt điểm tối đa 3.000đ.'
                  : 'Solve 6 curated mysteries in a row for up to 3,000 pts.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlayMode('2p')}
              className={`rounded-2xl p-4 text-left border transition-colors space-y-1 ${
                playMode === '2p'
                  ? 'bg-violet-500/15 border-violet-400 text-white'
                  : 'bg-[#060D1C] border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-bold text-sm">
                <Users className="w-4 h-4 text-[#E5B84B]" />
                {c.pass2p}
              </div>
              <p className="text-xs text-slate-400">
                {lang === 'vi'
                  ? 'Đoán sai nhường lượt + mở thêm dữ kiện cho đối thủ!'
                  : 'Wrong guesses pass the turn & unlock the next clue for your rival!'}
              </p>
            </button>
          </div>

          {playMode === '2p' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">{c.p2Label}</label>
              <input
                type="text"
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value.slice(0, 24))}
                className="w-full min-h-[44px] rounded-xl bg-[#060D1C] border border-white/15 px-4 text-sm text-white focus:outline-none focus:border-violet-400"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap ${
                voiceOn
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/10 bg-[#060D1C] text-slate-300'
              }`}
            >
              {voiceOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Voice MC: {voiceOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={startNewGame}
              className="min-h-[48px] px-7 rounded-xl bg-[#E5B84B] hover:bg-[#F2C964] text-[#060D1C] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {c.startBtn}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'summary') {
    const winnerHeadline =
      playMode === '2p'
        ? scores[0] === scores[1]
          ? c.tie
          : `${scores[0] > scores[1] ? playerName : p2Name} ${c.wins}`
        : c.victory;
    const primaryScore = playMode === '2p' ? Math.max(scores[0], scores[1]) : scores[0];

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12 space-y-6">
        {!liteMode && <ConfettiBurst active={showConfetti} />}
        <section className="rounded-3xl bg-[#0E1A30] border border-[#E5B84B]/35 p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E5B84B]/15 border border-[#E5B84B]/40 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-[#F2C964]" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">{winnerHeadline}</h2>
            <p className="text-xs text-slate-400">
              {c.title} · {solvedCount}/{deck.length}
            </p>
          </div>

          {playMode === '2p' ? (
            <div className="grid grid-cols-2 gap-3">
              <div
                className={`rounded-2xl p-4 border ${
                  scores[0] >= scores[1]
                    ? 'bg-[#E5B84B]/10 border-[#E5B84B]/45'
                    : 'bg-[#060D1C] border-white/10'
                }`}
              >
                <div className="text-xs text-slate-400 truncate">{playerName}</div>
                <div className="font-mono-num text-2xl font-bold text-[#F2C964]">
                  {scores[0].toLocaleString()}
                </div>
              </div>
              <div
                className={`rounded-2xl p-4 border ${
                  scores[1] >= scores[0]
                    ? 'bg-[#E5B84B]/10 border-[#E5B84B]/45'
                    : 'bg-[#060D1C] border-white/10'
                }`}
              >
                <div className="text-xs text-slate-400 truncate">{p2Name}</div>
                <div className="font-mono-num text-2xl font-bold text-violet-300">
                  {scores[1].toLocaleString()}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#060D1C] border border-white/10 p-5 space-y-1">
              <div className="text-xs text-slate-400">{lang === 'vi' ? 'Tổng điểm phá án' : 'Total Detective Score'}</div>
              <div className="font-mono-num text-4xl font-bold text-[#F2C964]">
                {scores[0].toLocaleString()} pts
              </div>
              <div className="text-xs font-mono-num text-emerald-300">
                +{summaryGold} Gold · {c.bestLabel}: {Math.max(bestScore, scores[0]).toLocaleString()}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                void downloadOrShareWinnerCard(
                  {
                    lang,
                    playerName:
                      playMode === '2p' && scores[1] > scores[0] ? p2Name : playerName,
                    modeTitle: c.title,
                    headline: winnerHeadline,
                    scoreValue: `${primaryScore.toLocaleString()} PTS`,
                    accentHex: '#A78BFA',
                    stats: [
                      { label: lang === 'vi' ? 'Giải mã' : 'Solved', value: `${solvedCount}/${deck.length}` },
                      { label: 'Gold', value: `+${summaryGold}` },
                      { label: c.bestLabel, value: `${Math.max(bestScore, primaryScore)}` },
                    ],
                  },
                  'five-clue-mystery'
                );
              }}
              className="min-h-[44px] px-4 rounded-xl border border-violet-400/45 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              {c.shareCard}
            </button>
            <button
              type="button"
              onClick={startNewGame}
              className="min-h-[44px] px-5 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs sm:text-sm hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {c.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-4 rounded-xl bg-[#060D1C] border border-white/15 text-slate-200 hover:text-white text-xs font-semibold whitespace-nowrap"
            >
              {c.backHome}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!currentPuzzle) return null;

  const clues = currentPuzzle.clues[lang];
  const options = currentPuzzle.options[lang];
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7 space-y-5">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#0E1A30] border border-white/10 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {c.backHome}
        </button>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num">
          <span className="text-slate-300">
            #{roundIdx + 1}/{deck.length} · {t.categories[currentPuzzle.category]}
          </span>
          {playMode === '1p' ? (
            <span className="px-3 py-1.5 rounded-lg bg-[#0E1A30] border border-[#E5B84B]/35 text-[#F2C964] font-bold">
              {scores[0].toLocaleString()} pts
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1.5 rounded-lg border font-bold ${
                  activeTurn === 0
                    ? 'bg-[#E5B84B]/20 border-[#E5B84B] text-[#F2C964]'
                    : 'bg-[#0E1A30] border-white/10 text-slate-400'
                }`}
              >
                {playerName}: {scores[0]}
              </span>
              <span
                className={`px-3 py-1.5 rounded-lg border font-bold ${
                  activeTurn === 1
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-[#0E1A30] border-white/10 text-slate-400'
                }`}
              >
                {p2Name}: {scores[1]}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !voiceOn;
              setVoiceOn(next);
              if (!next) voiceNarrator.stop();
            }}
            className="min-h-[36px] min-w-[36px] rounded-lg bg-[#0E1A30] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center"
            aria-label="Toggle Voice MC"
          >
            {voiceOn ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Reward Meter & Turn Indicator */}
      <div className="rounded-2xl bg-[#0E1A30] border border-violet-400/25 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#F2C964]" />
          <div>
            <div className="text-[11px] text-slate-400">{c.currentReward}</div>
            <div className="font-mono-num text-lg font-bold text-[#F2C964]">
              +{currentPoints} pts
            </div>
          </div>
        </div>

        {playMode === '2p' && roundOutcome === 'active' && (
          <div className="text-xs font-semibold text-violet-200">
            {c.turnOf} <span className="text-white">{activeTurn === 0 ? playerName : p2Name}</span>
          </div>
        )}

        <button
          type="button"
          disabled={roundOutcome !== 'active' || revealedCount >= 5}
          onClick={handleRevealNextClue}
          className="min-h-[42px] px-4 rounded-xl bg-violet-500/20 border border-violet-400/45 text-violet-100 hover:bg-violet-500/30 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Eye className="w-4 h-4" />
          {revealedCount >= 5 ? c.allCluesOpen : c.nextClue}
        </button>
      </div>

      {/* 5 Progressive Clues Board */}
      <div className="space-y-2.5">
        {clues.map((clueText, idx) => {
          const isOpen = idx < revealedCount || roundOutcome !== 'active';
          return (
            <div
              key={idx}
              className={`rounded-2xl border px-4 py-3.5 transition-all flex items-start gap-3 ${
                isOpen
                  ? 'bg-[#11203B] border-violet-400/35 text-white'
                  : 'bg-[#081224] border-white/8 text-slate-500'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold shrink-0 ${
                  isOpen
                    ? 'bg-violet-500/25 text-violet-200 border border-violet-400/40'
                    : 'bg-[#060D1C] text-slate-600 border border-white/10'
                }`}
              >
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11px] mb-0.5">
                  <span className={isOpen ? 'text-violet-300 font-semibold' : 'text-slate-600'}>
                    {c.clueLabel} #{idx + 1}
                  </span>
                  <span className="font-mono-num text-slate-400">{CLUE_POINTS[idx]} pts</span>
                </div>
                {isOpen ? (
                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed">{clueText}</p>
                ) : (
                  <p className="text-xs italic text-slate-600 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    {lang === 'vi' ? 'Chưa lật — mở để nhận thêm gợi ý dễ hơn' : 'Locked — reveal for an easier hint'}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback / Fact Banner */}
      {(lastFeedback || roundOutcome !== 'active') && (
        <div
          className={`rounded-2xl border p-4 space-y-2 ${
            roundOutcome === 'solved'
              ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-100'
              : roundOutcome === 'missed'
                ? 'bg-rose-950/40 border-rose-400/40 text-rose-100'
                : 'bg-amber-950/35 border-amber-400/35 text-amber-100'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-bold flex items-center gap-2">
              {roundOutcome === 'solved' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>
                {roundOutcome === 'missed'
                  ? `${c.missed} ${options[currentPuzzle.correctIndex]}`
                  : lastFeedback}
              </span>
            </div>
            {roundOutcome !== 'active' && (
              <button
                type="button"
                onClick={handleAdvanceRound}
                className="min-h-[40px] px-4 rounded-xl bg-[#E5B84B] text-[#060D1C] font-bold text-xs hover:bg-[#F2C964] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {roundIdx + 1 >= deck.length ? c.finishMatch : c.nextMystery}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
          {roundOutcome !== 'active' && (
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {currentPuzzle.fact[lang]}
            </p>
          )}
        </div>
      )}

      {/* 4 Answer Choices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt, idx) => {
          const isEliminated = eliminated.includes(idx);
          const isCorrect = idx === currentPuzzle.correctIndex;
          let cls =
            'bg-[#0E1A30] border-white/15 text-white hover:border-violet-400/60 hover:bg-[#132442]';
          if (roundOutcome !== 'active') {
            if (isCorrect) {
              cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
            } else if (isEliminated) {
              cls = 'bg-rose-950/30 border-rose-500/30 text-slate-500 line-through';
            } else {
              cls = 'bg-[#081224] border-white/5 text-slate-500';
            }
          } else if (isEliminated) {
            cls = 'bg-rose-950/25 border-rose-500/30 text-slate-500 line-through cursor-not-allowed';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={roundOutcome !== 'active' || isEliminated}
              onClick={() => handleGuess(idx)}
              className={`min-h-[60px] rounded-2xl border px-4 py-3 text-left flex items-center gap-3 transition-colors ${cls}`}
            >
              <span className="w-8 h-8 rounded-lg bg-[#060D1C] border border-white/10 font-mono-num font-bold text-xs text-[#F2C964] flex items-center justify-center shrink-0">
                {letters[idx]}
              </span>
              <span className="text-sm sm:text-base font-semibold">{opt}</span>
            </button>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-slate-500">{c.keysHint}</p>
    </div>
  );
};
