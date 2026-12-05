import type {
  DifficultyTier,
  Language,
  Question,
  QuestionCategory,
  QuestionPackFull,
} from '../types/game.ts';

const VALID_CATEGORIES = new Set<QuestionCategory>([
  'science',
  'history',
  'geography',
  'culture',
  'sports',
  'technology',
  'nature',
  'literature',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a clean printable exam paper (student sheet + optional answer key page)
 * and invokes the browser Print / Save-as-PDF dialog via a temporary hidden iframe.
 * Never uses window.open() so it works cleanly inside embedded iframes.
 */
export function printPackAsExamPdf(
  pack: QuestionPackFull,
  lang: Language,
  includeAnswerKey = true
): boolean {
  if (typeof document === 'undefined' || !pack.questions.length) return false;

  const labels: Record<
    Language,
    {
      examSheet: string;
      studentName: string;
      dateLabel: string;
      scoreLabel: string;
      questionsUnit: string;
      answerKeyTitle: string;
      correctPrefix: string;
    }
  > = {
    vi: {
      examSheet: 'ĐỀ KIỂM TRA TRẮC NGHIỆM',
      studentName: 'Họ và tên:',
      dateLabel: 'Ngày:',
      scoreLabel: 'Điểm:',
      questionsUnit: 'câu hỏi',
      answerKeyTitle: 'ĐÁP ÁN & GIẢI THÍCH CHI TIẾT',
      correctPrefix: 'Đáp án đúng',
    },
    en: {
      examSheet: 'MULTIPLE-CHOICE EXAM PAPER',
      studentName: 'Student Name:',
      dateLabel: 'Date:',
      scoreLabel: 'Score:',
      questionsUnit: 'questions',
      answerKeyTitle: 'ANSWER KEY & EXPLANATIONS',
      correctPrefix: 'Answer',
    },
    ja: {
      examSheet: '選択式テスト問題用紙',
      studentName: '氏名:',
      dateLabel: '日付:',
      scoreLabel: '得点:',
      questionsUnit: '問',
      answerKeyTitle: '解答・解説シート',
      correctPrefix: '正解',
    },
    es: {
      examSheet: 'EXAMEN DE OPCIÓN MÚLTIPLE',
      studentName: 'Nombre:',
      dateLabel: 'Fecha:',
      scoreLabel: 'Nota:',
      questionsUnit: 'preguntas',
      answerKeyTitle: 'CLAVE DE RESPUESTAS Y EXPLICACIONES',
      correctPrefix: 'Correcta',
    },
  };

  const t = labels[lang];
  const letters = ['A', 'B', 'C', 'D'];
  const packTitle = escapeHtml(pack.title[lang] || pack.title.vi || pack.title.en);
  const packDesc = escapeHtml(pack.description[lang] || pack.description.vi || '');

  const questionsHtml = pack.questions
    .map((q, idx) => {
      const qText = escapeHtml(q.text[lang] || q.text.vi || q.text.en);
      const opts = (q.options[lang] || q.options.vi || q.options.en)
        .map(
          (opt, oIdx) =>
            `<div class="opt"><span class="opt-letter">${letters[oIdx]}.</span> ${escapeHtml(opt)}</div>`
        )
        .join('');
      return `
        <article class="q-block">
          <div class="q-title"><span class="q-num">${idx + 1}.</span> ${qText}</div>
          <div class="opt-grid">${opts}</div>
        </article>
      `;
    })
    .join('');

  const answerKeyHtml = includeAnswerKey
    ? `
      <section class="answer-key">
        <h2>${escapeHtml(t.answerKeyTitle)} — ${packTitle}</h2>
        <div class="key-list">
          ${pack.questions
            .map((q, idx) => {
              const correctLetter = letters[q.correctIndex] || 'A';
              const correctText = escapeHtml(
                (q.options[lang] || q.options.vi || q.options.en)[q.correctIndex] || ''
              );
              const expText = escapeHtml(q.explanation[lang] || q.explanation.vi || '');
              return `
                <div class="key-row">
                  <div class="key-head"><strong>#${idx + 1}: ${correctLetter}</strong> — ${correctText}</div>
                  ${expText ? `<div class="key-exp">${expText}</div>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `
    : '';

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${packTitle}</title>
  <style>
    @page { size: A4; margin: 16mm 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-size: 12.5px;
      line-height: 1.48;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .kicker {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: #475569;
      text-transform: uppercase;
    }
    h1 {
      margin: 4px 0 4px;
      font-size: 20px;
      line-height: 1.25;
      color: #020617;
    }
    .desc {
      margin: 0 0 10px;
      font-size: 12px;
      color: #475569;
    }
    .meta-row {
      display: flex;
      gap: 18px;
      font-size: 12px;
      font-weight: 600;
      color: #1e293b;
    }
    .meta-row span {
      flex: 1;
      border-bottom: 1px dashed #94a3b8;
      padding-bottom: 2px;
    }
    .q-block {
      break-inside: avoid;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e2e8f0;
    }
    .q-title {
      font-weight: 700;
      margin-bottom: 6px;
      color: #0f172a;
    }
    .q-num {
      display: inline-block;
      min-width: 22px;
    }
    .opt-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 16px;
      padding-left: 16px;
    }
    .opt {
      font-size: 12px;
      color: #1e293b;
    }
    .opt-letter {
      font-weight: 700;
      margin-right: 4px;
    }
    .answer-key {
      page-break-before: always;
      padding-top: 6px;
    }
    .answer-key h2 {
      font-size: 15px;
      margin: 0 0 10px;
      padding-bottom: 6px;
      border-bottom: 2px solid #0f172a;
    }
    .key-row {
      break-inside: avoid;
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid #e2e8f0;
    }
    .key-head {
      font-size: 12px;
      color: #0f172a;
    }
    .key-exp {
      font-size: 11px;
      color: #475569;
      margin-top: 2px;
    }
  </style>
</head>
<body>
  <header class="header">
    <div class="kicker">${escapeHtml(t.examSheet)} · ${pack.questions.length} ${escapeHtml(t.questionsUnit)}</div>
    <h1>${packTitle}</h1>
    ${packDesc ? `<p class="desc">${packDesc}</p>` : ''}
    <div class="meta-row">
      <span>${escapeHtml(t.studentName)}</span>
      <span>${escapeHtml(t.dateLabel)}</span>
      <span>${escapeHtml(t.scoreLabel)} _____ / ${pack.questions.length}</span>
    </div>
  </header>
  <main>${questionsHtml}</main>
  ${answerKeyHtml}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  iframe.contentWindow.onafterprint = cleanup;
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // Ignore print cancellation errors
    }
    window.setTimeout(cleanup, 2500);
  }, 150);

  return true;
}

/**
 * RFC-4180 compliant CSV row parser handling quoted fields, escaped quotes (""),
 * commas inside quotes, and both CRLF and LF line endings.
 */
function parseCsvRows(rawCsv: string): string[][] {
  const cleaned = rawCsv.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      if (cleaned[i + 1] === '\n') i += 1;
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }
  return rows;
}

function parseCorrectIndex(raw: string): 0 | 1 | 2 | 3 {
  const norm = raw.trim().toUpperCase();
  if (norm === 'A' || norm === '1' || norm === '0') return 0;
  if (norm === 'B' || norm === '2') return 1;
  if (norm === 'C' || norm === '3') return 2;
  if (norm === 'D' || norm === '4') return 3;
  return 0;
}

/**
 * Parses CSV columns:
 * Question, OptionA, OptionB, OptionC, OptionD, Correct(A-D or 1-4), [Category], [Difficulty 1-3], [Hint], [Explanation]
 */
export function parseQuestionsFromCsv(
  rawCsv: string,
  packId: string,
  defaultCategory: QuestionCategory = 'science'
): { questions: Question[]; skippedRows: number } {
  const rows = parseCsvRows(rawCsv);
  if (rows.length === 0) return { questions: [], skippedRows: 0 };

  const questions: Question[] = [];
  let skippedRows = 0;

  // Auto-skip header row if first cell looks like "question" / "câu hỏi" / "問題" / "pregunta"
  const firstCell = (rows[0][0] || '').toLowerCase();
  const startIdx =
    firstCell.includes('question') ||
    firstCell.includes('câu hỏi') ||
    firstCell.includes('cau hoi') ||
    firstCell.includes('問題') ||
    firstCell.includes('pregunta')
      ? 1
      : 0;

  for (let i = startIdx; i < rows.length && questions.length < 60; i++) {
    const cols = rows[i];
    const qText = (cols[0] || '').trim();
    const optA = (cols[1] || '').trim();
    const optB = (cols[2] || '').trim();
    const optC = (cols[3] || '').trim();
    const optD = (cols[4] || '').trim();
    if (!qText || !optA || !optB || !optC || !optD) {
      skippedRows += 1;
      continue;
    }

    const correctIndex = parseCorrectIndex(cols[5] || 'A');
    const rawCat = (cols[6] || '').trim().toLowerCase() as QuestionCategory;
    const category: QuestionCategory = VALID_CATEGORIES.has(rawCat) ? rawCat : defaultCategory;
    const rawDiff = Number(cols[7]);
    const difficulty: DifficultyTier =
      rawDiff === 1 || rawDiff === 2 || rawDiff === 3
        ? rawDiff
        : i - startIdx < 5
          ? 1
          : i - startIdx < 10
            ? 2
            : 3;
    const hint = (cols[8] || '').trim() || `Chú ý kiến thức thuộc chủ đề ${category}.`;
    const explanation =
      (cols[9] || '').trim() || `Đáp án đúng là ${['A', 'B', 'C', 'D'][correctIndex]}.`;

    const optsTuple: [string, string, string, string] = [optA, optB, optC, optD];
    questions.push({
      id: `${packId}-csv-${Date.now().toString(36)}-${i}`,
      packId,
      category,
      difficulty,
      text: { vi: qText, en: qText, ja: qText, es: qText },
      options: { vi: optsTuple, en: optsTuple, ja: optsTuple, es: optsTuple },
      correctIndex,
      hint: { vi: hint, en: hint, ja: hint, es: hint },
      explanation: { vi: explanation, en: explanation, ja: explanation, es: explanation },
    });
  }

  return { questions, skippedRows };
}

export function buildSampleCsvTemplate(lang: Language): string {
  if (lang === 'vi') {
    return [
      'Question,OptionA,OptionB,OptionC,OptionD,Correct,Category,Difficulty,Hint,Explanation',
      '"Hành tinh nào được mệnh danh là Hành tinh Đỏ?",Sao Kim,Sao Hỏa,Sao Mộc,Sao Thổ,B,science,1,"Bề mặt giàu oxit sắt.","Sao Hỏa có màu đỏ đặc trưng nhờ bụi oxit sắt phủ khắp bề mặt."',
      '"Thủ đô của Nhật Bản là thành phố nào?",Osaka,Kyoto,Tokyo,Sapporo,C,geography,1,"Nằm ở vùng Kanto.","Tokyo là thủ đô và trung tâm kinh tế lớn nhất Nhật Bản."',
      '"Ai là tác giả Truyện Kiều?",Nguyễn Trãi,Nguyễn Du,Hồ Xuân Hương,Xuân Diệu,B,literature,1,"Đại thi hào dân tộc thế kỷ 18.","Nguyễn Du sáng tác Truyện Kiều gồm 3.254 câu thơ lục bát."',
    ].join('\n');
  }
  return [
    'Question,OptionA,OptionB,OptionC,OptionD,Correct,Category,Difficulty,Hint,Explanation',
    '"Which planet is known as the Red Planet?",Venus,Mars,Jupiter,Saturn,B,science,1,"Its surface is rich in iron oxide.","Mars appears red because of iron oxide dust across its surface."',
    '"What is the capital city of Japan?",Osaka,Kyoto,Tokyo,Sapporo,C,geography,1,"Located in the Kanto region.","Tokyo is the capital and most populous metropolis of Japan."',
    '"Who formulated the laws of motion?",Nikola Tesla,Isaac Newton,Marie Curie,Galileo,B,science,2,"Published Principia in 1687.","Isaac Newton laid the foundations of classical mechanics."',
  ].join('\n');
}
