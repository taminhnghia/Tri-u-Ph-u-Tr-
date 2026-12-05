import React, { useState } from 'react';
import { BookOpen, Cloud, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Language } from '../types/game.ts';

interface LegalAboutModalProps {
  lang: Language;
  onClose: () => void;
}

type ModalSection = 'about' | 'privacy' | 'changelog';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    tabAbout: string;
    tabPrivacy: string;
    tabChangelog: string;
    close: string;
    aboutHeading: string;
    aboutBody: string;
    aboutHighlights: string[];
    privacyHeading: string;
    privacyItems: { title: string; body: string }[];
    changelogHeading: string;
    releases: { version: string; date: string; notes: string[] }[];
  }
> = {
  vi: {
    title: 'Giới Thiệu & Quyền Riêng Tư',
    subtitle: 'Triệu Phú Đấu Trí · Phiên bản phát hành v2.0',
    tabAbout: 'Giới thiệu',
    tabPrivacy: 'Quyền riêng tư',
    tabChangelog: 'Nhật ký cập nhật',
    close: 'Đóng',
    aboutHeading: 'Đấu Trường Tri Thức Đa Chế Độ — Online & Offline',
    aboutBody:
      'Triệu Phú Đấu Trí kết hợp trải nghiệm sân khấu Ai Là Triệu Phú cổ điển cùng hệ sinh thái đấu trường tốc độ, phòng thi thử chấm điểm 10, thẻ nhớ SRS và công cụ tạo bộ đề Quiz Studio dành cho cả người chơi giải trí lẫn giáo viên, học sinh.',
    aboutHighlights: [
      'Hơn 15 chế độ đấu trí: Ghế Nóng 15 câu, Tháp Tri Thức 10 tầng, Thật/Giả 1P & 2P, Giải Mã Từ Khóa, Blitz 60s, Phòng Thi Thử, Đấu Trường Multiplayer thời gian thực.',
      'Hoạt động ngoại tuyến (PWA): tải sẵn gói câu hỏi về thiết bị để chơi không cần mạng và sao lưu dữ liệu qua tệp JSON.',
      'Hỗ trợ 4 ngôn ngữ (Tiếng Việt, English, 日本語, Español), chế độ chữ lớn, chế độ thân thiện mù màu và điều khiển bằng phím tắt.',
    ],
    privacyHeading: 'Minh bạch dữ liệu & Lưu trữ ưu tiên cục bộ',
    privacyItems: [
      {
        title: '1. Lưu trữ cục bộ (Local-First)',
        body: 'Hồ sơ khách, lịch sử thi đấu, sổ tay lỗi sai, thẻ nhớ SRS và cài đặt âm thanh được lưu trực tiếp trong trình duyệt (localStorage) trên thiết bị của bạn. Bạn có thể xuất hoặc xóa bản sao lưu bất cứ lúc nào trong mục Cài đặt & Sao lưu.',
      },
      {
        title: '2. Đồng bộ đám mây tự nguyện (Firebase)',
        body: 'Khi bạn chọn đăng nhập Google, chỉ hồ sơ tiến trình chơi, vật phẩm, thành tựu, bang hội và thứ hạng bảng xếp hạng công khai (không chứa email) mới được đồng bộ qua Firebase Firestore với quy tắc bảo mật theo chủ sở hữu.',
      },
      {
        title: '3. Tính năng tạo câu hỏi & giải thích thông minh',
        body: 'Nội dung chủ đề hoặc ghi chú bạn gửi để tạo bộ đề hay xem giải thích chỉ được xử lý tức thời để tạo câu hỏi và không dùng để thu thập thông tin cá nhân.',
      },
      {
        title: '4. Quyền thiết bị',
        body: 'Ứng dụng không yêu cầu quyền vị trí hay camera. Micro chỉ được kích hoạt khi bạn chủ động nhấn nút Trả lời bằng giọng nói trong Ghế Nóng.',
      },
    ],
    changelogHeading: 'Lịch sử phát hành nổi bật',
    releases: [
      {
        version: 'v2.0 — Production Release',
        date: 'Phát hành mới nhất',
        notes: [
          'Tách mã nguồn động (Code Splitting) giúp tải trang đầu nhanh hơn đáng kể.',
          'Đồng bộ giới hạn 30 câu hỏi cho bộ đề cộng đồng Quiz Studio (CSV & Cloud Share).',
          'Bổ sung hướng dẫn khởi đầu nhanh cho người chơi mới, xác nhận khi rời trận dài và thông báo cập nhật PWA.',
          'Tăng cường bảo mật máy chủ (giới hạn tốc độ chống spam, giới hạn gói WebSocket, tiêu đề bảo mật).',
        ],
      },
      {
        version: 'v1.9 — Study & Arena Expansion',
        date: 'Bản cập nhật lớn',
        notes: [
          'Ra mắt Tháp Tri Thức 10 Tầng (Roguelike Relics), Thật Hay Giả 1P/2P chia đôi màn hình và Giải Mã Từ Khóa (Wordle).',
          'Bổ sung Bản đồ nhiệt học tập 8 tuần, đồng hồ tập trung Pomodoro tích hợp và xuất đề thi PDF/CSV.',
        ],
      },
    ],
  },
  en: {
    title: 'About & Privacy Policy',
    subtitle: 'Millionaire Arena · Release v2.0',
    tabAbout: 'About',
    tabPrivacy: 'Privacy',
    tabChangelog: 'Release Notes',
    close: 'Close',
    aboutHeading: 'Multi-Mode Trivia & Study Arena — Online & Offline',
    aboutBody:
      'Millionaire Arena blends the classic 15-level hot-seat experience with high-speed blitz rounds, roguelike towers, graded mock exams, SRS flashcards, and Quiz Studio for solo players, classrooms, and friends.',
    aboutHighlights: [
      '15+ trivia and study modes: 15-Level Hot Seat, 10-Floor Knowledge Spire, 1P/2P Split-Screen True or False, Trivia Wordle, Mock Exam Hall, and real-time Multiplayer.',
      'Offline-first PWA: download question packs to play without internet and export/import full JSON backups anytime.',
      'Full 4-language support (VI, EN, JA, ES), large-text accessibility, colorblind-safe mode, and keyboard shortcuts.',
    ],
    privacyHeading: 'Data Transparency & Local-First Storage',
    privacyItems: [
      {
        title: '1. Local-First Storage',
        body: 'Guest profiles, match history, mistake notebook, SRS review schedules, and audio preferences stay locally in your browser storage. You can export or restore your backup anytime via Settings & Backup.',
      },
      {
        title: '2. Optional Cloud Sync (Firebase)',
        body: 'If you sign in with Google, your game stats, inventory, achievements, clan membership, and public leaderboard rank (with zero email exposure) sync securely via owner-scoped Firestore rules.',
      },
      {
        title: '3. Smart Quiz Generation & Explanations',
        body: 'Topics or study notes you submit to generate practice decks or explanations are processed on demand to return quiz content and are not used to collect personal identity data.',
      },
      {
        title: '4. Device Permissions',
        body: 'The app never requests camera or GPS location. Microphone access is only requested if you explicitly activate Hands-Free Voice Answer in Solo Hot Seat.',
      },
    ],
    changelogHeading: 'Recent Release Highlights',
    releases: [
      {
        version: 'v2.0 — Production Release',
        date: 'Latest',
        notes: [
          'Added lazy code-splitting across arenas and modals for much faster initial startup.',
          'Aligned Quiz Studio Shared Decks to support up to 30 questions across CSV import, server, and Firestore rules.',
          'Added 10-second first-time onboarding, in-app exit confirmation for long runs, and one-tap PWA update prompts.',
          'Hardened backend security with per-IP rate limiting, WebSocket payload caps, and immutable asset caching.',
        ],
      },
      {
        version: 'v1.9 — Study & Arena Expansion',
        date: 'Major Update',
        notes: [
          'Launched 10-Floor Knowledge Spire (Roguelike Relics), 1P/2P Split-Screen True or False, and Trivia Wordle.',
          'Added 8-week Study Consistency Heatmap, built-in Pomodoro Focus timer, and printable PDF/CSV exam exports.',
        ],
      },
    ],
  },
  ja: {
    title: 'アプリ情報・プライバシー',
    subtitle: 'ミリオネアアリーナ · リリース v2.0',
    tabAbout: '概要',
    tabPrivacy: 'プライバシー',
    tabChangelog: '更新履歴',
    close: '閉じる',
    aboutHeading: 'オンライン＆オフライン対応の多機能クイズアリーナ',
    aboutBody:
      'クラシックな15問ミリオネア形式に加え、高速電撃戦、10階知識の塔、模擬試験、SRS単語帳、Quiz Studioを1つに統合した学習・対戦プラットフォームです。',
    aboutHighlights: [
      '15種類以上の対戦・学習モードを搭載（ソロ15問、知識の塔、2P分割画面○×、キーワード解読、模擬試験、リアルタイム対戦）。',
      'オフライン対応PWA：問題パックを端末に保存して圏外でもプレイ可能。JSONバックアップにも対応。',
      '4言語対応、文字拡大、色覚サポート、キーボード操作を標準搭載。',
    ],
    privacyHeading: 'データの取り扱いとプライバシー',
    privacyItems: [
      {
        title: '1. ローカル優先ストレージ',
        body: 'ゲストデータ、対戦履歴、復習ノート、音声設定はブラウザ内に保存されます。設定画面からいつでもJSON形式で出力・復元できます。',
      },
      {
        title: '2. 任意のクラウド同期（Firebase）',
        body: 'Googleログイン時のみ、成績・アイテム・実績・クラン・公開ランキング（メールアドレス非公開）を所有者制限付きのFirestoreルールで安全に同期します。',
      },
      {
        title: '3. 問題生成・解説機能',
        body: '入力されたトピックやノートは問題生成・解説の応答作成のみに使用され、個人情報の収集には使用しません。',
      },
      {
        title: '4. 端末権限',
        body: 'カメラや位置情報は使用しません。マイクは音声回答機能を有効にした場合のみ使用します。',
      },
    ],
    changelogHeading: '主なリリース内容',
    releases: [
      {
        version: 'v2.0 — プロダクションリリース',
        date: '最新',
        notes: [
          'コード分割により初回起動速度を大幅に最適化。',
          'Quiz Studio共有デッキの上限を30問に統一。',
          '初回オンボーディング、途中終了確認、PWA更新バナーを追加。',
          'サーバーのレート制限、WebSocket上限、セキュリティヘッダーを強化。',
        ],
      },
      {
        version: 'v1.9 — 学習＆アリーナ拡張',
        date: '大型更新',
        notes: [
          '知識の塔（10階）、1P/2P ○×バトル、キーワード解読を追加。',
          '8週間学習ヒートマップ、ポモドーロタイマー、PDF/CSV出力を搭載。',
        ],
      },
    ],
  },
  es: {
    title: 'Acerca de y Privacidad',
    subtitle: 'Arena Millonaria · Versión v2.0',
    tabAbout: 'Acerca de',
    tabPrivacy: 'Privacidad',
    tabChangelog: 'Novedades',
    close: 'Cerrar',
    aboutHeading: 'Arena de Trivia y Estudio — Online y Sin Conexión',
    aboutBody:
      'Arena Millonaria combina el clásico reto de 15 preguntas con rondas relámpago, torres roguelike, exámenes simulados, tarjetas SRS y Quiz Studio para jugadores, docentes y estudiantes.',
    aboutHighlights: [
      'Más de 15 modos de juego y estudio: Silla Caliente 15 niveles, Torre del Saber, Verdadero/Falso 1P y 2P, Wordle de Trivia, Examen Simulado y Multijugador en vivo.',
      'PWA sin conexión: descarga paquetes de preguntas para jugar sin internet y respalda tu progreso en JSON.',
      'Soporte completo en 4 idiomas, texto grande, modo daltónico y atajos de teclado.',
    ],
    privacyHeading: 'Transparencia de Datos y Almacenamiento Local',
    privacyItems: [
      {
        title: '1. Almacenamiento Local Primero',
        body: 'Tu perfil invitado, historial, cuaderno de errores, repasos SRS y ajustes de audio se guardan en el navegador. Puedes exportar o restaurar copias JSON cuando quieras.',
      },
      {
        title: '2. Sincronización Opcional (Firebase)',
        body: 'Al iniciar sesión con Google, solo tu progreso, inventario, logros, clan y clasificación pública (sin exponer tu correo) se sincronizan bajo reglas estrictas por propietario.',
      },
      {
        title: '3. Generación Inteligente de Preguntas',
        body: 'Los temas o apuntes que envías se procesan al instante para crear preguntas y explicaciones, sin recopilar datos personales.',
      },
      {
        title: '4. Permisos del Dispositivo',
        body: 'Nunca solicitamos cámara ni ubicación GPS. El micrófono solo se usa si activas manualmente la respuesta por voz.',
      },
    ],
    changelogHeading: 'Notas de la Versión',
    releases: [
      {
        version: 'v2.0 — Lanzamiento de Producción',
        date: 'Actual',
        notes: [
          'Carga diferida (Code Splitting) de arenas y modales para un inicio mucho más rápido.',
          'Límite sincronizado de 30 preguntas en mazos compartidos de Quiz Studio.',
          'Bienvenida inicial de 10 segundos, confirmación al salir de partidas largas y aviso de actualización PWA.',
          'Refuerzo del servidor con límites por IP, tope WebSocket y cabeceras de seguridad.',
        ],
      },
      {
        version: 'v1.9 — Expansión de Estudio y Arena',
        date: 'Actualización mayor',
        notes: [
          'Torre del Saber (10 pisos), Verdadero/Falso 1P y 2P en pantalla dividida, y Wordle de Trivia.',
          'Mapa de calor de 8 semanas, temporizador Pomodoro integrado y exportación PDF/CSV.',
        ],
      },
    ],
  },
};

export const LegalAboutModal: React.FC<LegalAboutModalProps> = ({ lang, onClose }) => {
  const t = COPY[lang];
  const [section, setSection] = useState<ModalSection>('about');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/30 bg-[#0B152A] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">{t.title}</h2>
            <p className="mt-0.5 text-xs text-slate-400">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex gap-2 border-b border-white/10 bg-[#070F20] px-5 py-2.5">
          {(
            [
              { id: 'about', label: t.tabAbout, icon: <BookOpen className="h-3.5 w-3.5" /> },
              { id: 'privacy', label: t.tabPrivacy, icon: <ShieldCheck className="h-3.5 w-3.5" /> },
              { id: 'changelog', label: t.tabChangelog, icon: <Sparkles className="h-3.5 w-3.5" /> },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#E5B84B] text-[#060D1C]'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-sm text-slate-200">
          {section === 'about' && (
            <>
              <div className="rounded-xl border border-amber-400/20 bg-[#101F3C] p-4">
                <h3 className="font-display text-base font-bold text-[#F2C964]">
                  {t.aboutHeading}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-300">{t.aboutBody}</p>
              </div>
              <ul className="space-y-2.5">
                {t.aboutHighlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#081124] px-3.5 py-3 text-xs leading-relaxed text-slate-300"
                  >
                    <span className="mt-0.5 font-mono font-bold text-[#E5B84B]">
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {section === 'privacy' && (
            <>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Cloud className="h-4 w-4" />
                <span>{t.privacyHeading}</span>
              </div>
              <div className="space-y-3">
                {t.privacyItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-[#081124] p-3.5"
                  >
                    <h4 className="text-xs font-bold text-white">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'changelog' && (
            <>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C964]">
                {t.changelogHeading}
              </h3>
              <div className="space-y-3">
                {t.releases.map((rel) => (
                  <div
                    key={rel.version}
                    className="rounded-xl border border-white/10 bg-[#081124] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {rel.version}
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">{rel.date}</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                      {rel.notes.map((n, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#E5B84B]">•</span>
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-white/10 bg-[#070F20] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#E5B84B] px-5 text-xs font-extrabold text-[#060D1C] hover:bg-[#F2C964]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
