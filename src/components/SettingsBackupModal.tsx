import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Keyboard,
  Music,
  ShieldAlert,
  Sliders,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { exportFullBackupJson, importFullBackupJson } from '../lib/offlineStorage.ts';
import { soundEngine } from '../lib/soundEngine.ts';
import type { Language } from '../types/game.ts';

interface SettingsBackupModalProps {
  lang: Language;
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  voiceRate: number;
  voiceReadOptions: boolean;
  voiceReadExplanation: boolean;
  liteMode: boolean;
  largeText: boolean;
  colorblindMode: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeSfxVolume: (v: number) => void;
  onChangeMusicVolume: (v: number) => void;
  onToggleHaptics: () => void;
  onToggleVoice: () => void;
  onChangeVoiceRate: (rate: number) => void;
  onToggleVoiceReadOptions: () => void;
  onToggleVoiceReadExplanation: () => void;
  onToggleLiteMode: () => void;
  onToggleLargeText: () => void;
  onToggleColorblindMode: () => void;
  onBackupRestored: () => void;
  onClose: () => void;
}

const UI_TEXT: Record<
  Language,
  {
    title: string;
    audioSection: string;
    sfxLabel: string;
    musicLabel: string;
    testSfx: string;
    haptics: string;
    accessSection: string;
    colorblindTitle: string;
    colorblindDesc: string;
    largeTextTitle: string;
    liteModeTitle: string;
    shortcutsSection: string;
    backupSection: string;
    backupDesc: string;
    exportBtn: string;
    importBtn: string;
    exportSuccess: string;
    importSuccess: string;
    importError: string;
    on: string;
    off: string;
    shortcuts: [string, string][];
  }
> = {
  vi: {
    title: 'Âm thanh, Trợ năng & Sao lưu',
    audioSection: 'Bộ trộn âm thanh (Audio Mixer)',
    sfxLabel: 'Âm lượng Hiệu ứng (SFX)',
    musicLabel: 'Âm lượng Nhạc kịch tính',
    testSfx: 'Thử tiếng',
    haptics: 'Rung phản hồi (Haptics)',
    accessSection: 'Hiển thị & Trợ năng',
    colorblindTitle: 'Chế độ Tương phản cao / Mù màu',
    colorblindDesc: 'Thêm ký hiệu hình học ● ▲ ■ ◆ cạnh A/B/C/D và viền rõ nét',
    largeTextTitle: 'Chữ lớn (Trình chiếu / Lớp học)',
    liteModeTitle: 'Chế độ Mượt nhẹ (Giảm hiệu ứng cho máy yếu)',
    shortcutsSection: 'Phím tắt nhanh toàn ứng dụng',
    backupSection: 'Sao lưu & Khôi phục dữ liệu Offline (.json)',
    backupDesc: 'Xuất hoặc nhập toàn bộ hồ sơ cục bộ, bộ câu hỏi AI/Studio, sổ tay lỗi sai, thẻ SRS và chế độ đã ghim.',
    exportBtn: 'Tải xuống bản sao lưu (.json)',
    importBtn: 'Khôi phục từ file .json',
    exportSuccess: 'Đã xuất tệp sao lưu thành công!',
    importSuccess: 'Khôi phục dữ liệu thành công! Đã đồng bộ lại giao diện.',
    importError: 'Tệp sao lưu không hợp lệ hoặc bị hỏng.',
    on: 'Bật',
    off: 'Tắt',
    shortcuts: [
      ['1 – 4', 'Chọn nhanh đáp án A / B / C / D'],
      ['Space', 'Xác nhận hoặc sang câu tiếp theo'],
      ['Ctrl + K', 'Mở Trình khởi chạy nhanh (Quick Launcher)'],
      ['Esc', 'Đóng hộp thoại hiện tại'],
    ],
  },
  en: {
    title: 'Audio Mixer, Accessibility & Backup',
    audioSection: 'Audio Mixer',
    sfxLabel: 'Sound Effects Volume (SFX)',
    musicLabel: 'Tension Music Volume',
    testSfx: 'Test SFX',
    haptics: 'Haptic Vibration',
    accessSection: 'Display & Accessibility',
    colorblindTitle: 'High-Contrast / Colorblind-Safe Mode',
    colorblindDesc: 'Adds geometric markers ● ▲ ■ ◆ next to A/B/C/D and crisp borders',
    largeTextTitle: 'Large Text Presentation Mode',
    liteModeTitle: 'Lite Mode (Reduced motion for older devices)',
    shortcutsSection: 'Global Keyboard Shortcuts',
    backupSection: 'Offline Data Backup & Restore (.json)',
    backupDesc: 'Export or restore local profile, AI/Studio packs, mistake notebook, SRS cards, and pinned modes.',
    exportBtn: 'Download Backup (.json)',
    importBtn: 'Restore from .json File',
    exportSuccess: 'Backup file downloaded successfully!',
    importSuccess: 'Backup restored! App state reloaded cleanly.',
    importError: 'Invalid or corrupted backup JSON file.',
    on: 'On',
    off: 'Off',
    shortcuts: [
      ['1 – 4', 'Select options A / B / C / D'],
      ['Space', 'Confirm or advance to next question'],
      ['Ctrl + K', 'Open Quick Launcher'],
      ['Esc', 'Close active modal'],
    ],
  },
  ja: {
    title: 'オーディオ・アクセシビリティ・バックアップ',
    audioSection: 'オーディオミキサー',
    sfxLabel: '効果音 (SFX) 音量',
    musicLabel: '緊迫BGM 音量',
    testSfx: 'テスト音',
    haptics: '振動フィードバック',
    accessSection: '表示とアクセシビリティ',
    colorblindTitle: '高コントラスト / 色覚サポート',
    colorblindDesc: 'A/B/C/Dの横に図形記号 ● ▲ ■ ◆ と鮮明な枠線を表示',
    largeTextTitle: '大きな文字モード（教室・投影向け）',
    liteModeTitle: '軽量モード（アニメーション軽減）',
    shortcutsSection: 'キーボードショートカット',
    backupSection: 'オフラインデータのバックアップ＆復元 (.json)',
    backupDesc: 'プロフィール、AI/Studioパック、復習ノート、SRSカード、ピン留め設定を保存・復元できます。',
    exportBtn: 'バックアップをダウンロード (.json)',
    importBtn: '.json ファイルから復元',
    exportSuccess: 'バックアップを書き出しました！',
    importSuccess: 'データを復元しました！',
    importError: 'バックアップファイルが無効です。',
    on: 'オン',
    off: 'オフ',
    shortcuts: [
      ['1 – 4', '選択肢 A / B / C / D を選択'],
      ['Space', '確定または次の問題へ'],
      ['Ctrl + K', 'クイックランチャーを開く'],
      ['Esc', 'モーダルを閉じる'],
    ],
  },
  es: {
    title: 'Audio, Accesibilidad y Respaldo',
    audioSection: 'Mezclador de Audio',
    sfxLabel: 'Volumen de Efectos (SFX)',
    musicLabel: 'Volumen de Música de Tensión',
    testSfx: 'Probar',
    haptics: 'Vibración háptica',
    accessSection: 'Pantalla y Accesibilidad',
    colorblindTitle: 'Alto Contraste / Daltonismo',
    colorblindDesc: 'Añade símbolos geométricos ● ▲ ■ ◆ junto a A/B/C/D y bordes nítidos',
    largeTextTitle: 'Texto grande (Proyector / Aula)',
    liteModeTitle: 'Modo Ligero (Menos animaciones)',
    shortcutsSection: 'Atajos de Teclado',
    backupSection: 'Respaldo y Restauración Offline (.json)',
    backupDesc: 'Exporta o restaura tu perfil local, paquetes AI/Studio, cuaderno de errores, tarjetas SRS y modos fijados.',
    exportBtn: 'Descargar Respaldo (.json)',
    importBtn: 'Restaurar desde .json',
    exportSuccess: '¡Archivo de respaldo descargado!',
    importSuccess: '¡Datos restaurados correctamente!',
    importError: 'Archivo JSON inválido o dañado.',
    on: 'Activado',
    off: 'Desactivado',
    shortcuts: [
      ['1 – 4', 'Elegir opción A / B / C / D'],
      ['Space', 'Confirmar o pasar a la siguiente'],
      ['Ctrl + K', 'Abrir Lanzador Rápido'],
      ['Esc', 'Cerrar ventana actual'],
    ],
  },
};

export const SettingsBackupModal: React.FC<SettingsBackupModalProps> = ({
  lang,
  soundEnabled,
  musicEnabled,
  sfxVolume,
  musicVolume,
  hapticsEnabled,
  voiceEnabled,
  voiceRate,
  voiceReadOptions,
  voiceReadExplanation,
  liteMode,
  largeText,
  colorblindMode,
  onToggleSound,
  onToggleMusic,
  onChangeSfxVolume,
  onChangeMusicVolume,
  onToggleHaptics,
  onToggleVoice,
  onChangeVoiceRate,
  onToggleVoiceReadOptions,
  onToggleVoiceReadExplanation,
  onToggleLiteMode,
  onToggleLargeText,
  onToggleColorblindMode,
  onBackupRestored,
  onClose,
}) => {
  const ui = UI_TEXT[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleExport = () => {
    const json = exportFullBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trieu-phu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    soundEngine.playCorrect();
    setStatusMsg({ kind: 'ok', text: ui.exportSuccess });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importFullBackupJson(text);
      if (res.ok) {
        soundEngine.playVictory();
        onBackupRestored();
        setStatusMsg({ kind: 'ok', text: `${ui.importSuccess} (${res.restoredKeys})` });
      } else {
        soundEngine.playWrong();
        setStatusMsg({ kind: 'err', text: res.error || ui.importError });
      }
    } catch {
      soundEngine.playWrong();
      setStatusMsg({ kind: 'err', text: ui.importError });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0A1429] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
              <Sliders className="h-5 w-5" />
            </span>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">{ui.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Audio Mixer */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Volume2 className="h-4 w-4" />
              {ui.audioSection}
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-white">{ui.sfxLabel}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs text-amber-300">
                      {Math.round(sfxVolume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCorrect();
                      }}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      {ui.testSfx}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        soundEnabled
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {soundEnabled ? ui.on : ui.off}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sfxVolume * 100)}
                  onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-1.5 font-semibold text-white">
                    <Music className="h-4 w-4 text-cyan-300" />
                    {ui.musicLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs text-cyan-300">
                      {Math.round(musicVolume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMusic}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        musicEnabled
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {musicEnabled ? ui.on : ui.off}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                  className="h-2 w-full cursor-pointer accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-sm text-slate-200">{ui.haptics}</span>
                <button
                  type="button"
                  onClick={onToggleHaptics}
                  className={`min-h-[34px] rounded-xl px-3.5 py-1 text-xs font-bold ${
                    hapticsEnabled
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {hapticsEnabled ? ui.on : ui.off}
                </button>
              </div>

              {/* Voice MC Reading Controls + Auto-Ducking */}
              <div className="space-y-3 border-t border-white/10 pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {lang === 'vi' ? 'MC Đọc câu hỏi & Tự giảm nhạc nền' : 'Voice MC & Auto Music Ducking'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {lang === 'vi'
                        ? 'Nhạc căng thẳng tự giảm còn 28% lúc MC đang đọc để nghe rõ chữ.'
                        : 'Tension music automatically ducks to 28% while the MC speaks.'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleVoice}
                    className={`min-h-[34px] shrink-0 rounded-xl px-3.5 py-1 text-xs font-bold ${
                      voiceEnabled
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {voiceEnabled ? ui.on : ui.off}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    {lang === 'vi' ? 'Tốc độ đọc MC' : 'MC Speech Speed'}
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/60 p-1">
                    {[1.0, 1.15, 1.25].map((speed) => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => onChangeVoiceRate(speed)}
                        className={`min-h-[30px] rounded-lg px-2.5 font-mono-num text-xs font-bold transition-colors ${
                          Math.abs(voiceRate - speed) < 0.04
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {speed.toFixed(2).replace(/\.00$/, '.0')}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    {lang === 'vi' ? 'Phạm vi đọc câu hỏi' : 'Question Read Scope'}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleVoiceReadOptions}
                    className="min-h-[34px] rounded-xl border border-white/15 bg-white/5 px-3 py-1 font-semibold text-amber-300 hover:bg-white/10"
                  >
                    {voiceReadOptions
                      ? lang === 'vi'
                        ? 'Đọc câu hỏi + cả 4 đáp án'
                        : 'Question + All 4 Options'
                      : lang === 'vi'
                        ? 'Chỉ đọc câu hỏi (Tốc độ cao)'
                        : 'Question Only (Fast)'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    {lang === 'vi' ? 'Tự đọc giải thích sau khi chốt đáp án' : 'Auto-read Explanation After Reveal'}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleVoiceReadExplanation}
                    className={`min-h-[34px] rounded-xl px-3.5 py-1 text-xs font-bold ${
                      voiceReadExplanation
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {voiceReadExplanation ? ui.on : ui.off}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Accessibility */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Eye className="h-4 w-4" />
              {ui.accessSection}
            </h3>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{ui.colorblindTitle}</div>
                  <div className="text-xs text-slate-400">{ui.colorblindDesc}</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleColorblindMode}
                  className={`min-h-[36px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    colorblindMode
                      ? 'bg-cyan-400 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  {colorblindMode ? ui.on : ui.off}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="text-sm font-semibold text-white">{ui.largeTextTitle}</div>
                <button
                  type="button"
                  onClick={onToggleLargeText}
                  className={`min-h-[36px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    largeText
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  {largeText ? ui.on : ui.off}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="text-sm font-semibold text-white">{ui.liteModeTitle}</div>
                <button
                  type="button"
                  onClick={onToggleLiteMode}
                  className={`min-h-[36px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    liteMode
                      ? 'bg-emerald-400 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  {liteMode ? ui.on : ui.off}
                </button>
              </div>
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Keyboard className="h-4 w-4" />
              {ui.shortcutsSection}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ui.shortcuts.map(([keys, desc]) => (
                <div
                  key={keys}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs"
                >
                  <span className="text-slate-300">{desc}</span>
                  <kbd className="font-mono-num shrink-0 rounded-md border border-white/20 bg-slate-800 px-2 py-0.5 font-bold text-amber-300">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          {/* JSON Backup & Restore */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              {ui.backupSection}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{ui.backupDesc}</p>

            <div className="mt-3.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 sm:text-sm"
              >
                <Download className="h-4 w-4" />
                {ui.exportBtn}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10 sm:text-sm"
              >
                <Upload className="h-4 w-4" />
                {ui.importBtn}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {statusMsg && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  statusMsg.kind === 'ok'
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
                }`}
              >
                {statusMsg.kind === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
