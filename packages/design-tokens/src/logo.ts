/**
 * Logótipo POR WHO? & WHY? — "O Fio".
 *
 * Dois pontos de interrogação lado a lado (POR WHO? e WHY?) cujos pontos são unidos por baixo por um fio em
 * forma de meia-lua: duas perguntas ligadas pela rede. Lê-se também como um rosto que sorri (curiosidade humana)
 * e como uma lua a nascer (descoberta).
 *
 * Geometria num quadrado 100×100 (funciona sozinho como ícone de app, favicon, carimbo):
 *  - "?" desenhados a traço (stroke) com pontas redondas, centros em x=31 e x=69;
 *  - pontos em (31,68) e (69,68) (conjunto opticamente centrado no quadrado);
 *  - fio = crescente preenchido entre duas curvas quadráticas que nascem e morrem nos pontos.
 * Fonte única: web, landing, mobile e PDF usam estes valores.
 */
export const LOGO_VIEWBOX = "0 0 100 100";
export const LOGO_STROKE = 8;

/** Traço de um "?" centrado em `cx`: arco superior (raio 12) e haste curva até y=48. */
export const questionPath = (cx: number) => {
  const r = 12;
  const cy = 30;
  const angle = (48 * Math.PI) / 180;
  const ex = (cx + r * Math.cos(angle)).toFixed(2);
  const ey = (cy + r * Math.sin(angle)).toFixed(2);
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${ex} ${ey} Q ${cx} 44 ${cx} 52 L ${cx} 54`;
};

export const LOGO_LEFT_X = 31;
export const LOGO_RIGHT_X = 69;
export const LOGO_DOT_Y = 68;
export const LOGO_DOT_R = 5.6;

/** O fio: crescente que liga os dois pontos por baixo (mais grosso ao centro, fino nas pontas). */
export const threadPath = `M ${LOGO_LEFT_X} ${LOGO_DOT_Y} Q 50 104 ${LOGO_RIGHT_X} ${LOGO_DOT_Y} Q 50 90 ${LOGO_LEFT_X} ${LOGO_DOT_Y} Z`;
/** Linha central do fio (para animar o "desenho" com pathLength). */
export const threadCenterline = `M ${LOGO_LEFT_X} ${LOGO_DOT_Y} Q 50 97 ${LOGO_RIGHT_X} ${LOGO_DOT_Y}`;

/** SVG completo (string) — favicons, e-mails, documentos. */
export const logoSvg = ({
  ink = "#101010",
  accent = "#00C7B7",
  background,
}: {
  ink?: string;
  accent?: string;
  background?: string;
} = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}">${
    background ? `<rect width="100" height="100" rx="22" fill="${background}"/>` : ""
  }<g fill="none" stroke="${ink}" stroke-width="${LOGO_STROKE}" stroke-linecap="round" stroke-linejoin="round"><path d="${questionPath(LOGO_LEFT_X)}"/><path d="${questionPath(LOGO_RIGHT_X)}"/></g><path d="${threadPath}" fill="${accent}"/><circle cx="${LOGO_LEFT_X}" cy="${LOGO_DOT_Y}" r="${LOGO_DOT_R}" fill="${accent}"/><circle cx="${LOGO_RIGHT_X}" cy="${LOGO_DOT_Y}" r="${LOGO_DOT_R}" fill="${accent}"/></svg>`;
