// 陳家版車站頁加料：天氣、即時影像、可以 DIY 的地方、從家當天來回（快閃）。
import { placeUrl } from '../shared/gmaps';
import { formatMinutes, trainsBetween } from '../shared/timetable';
import type { CoreData } from './data';
import { loadTimetable } from './data';
import { h, link, stationById } from './dom';
import { getHome } from './near';
import { taipeiNow } from './view';

// ---------- 即時影像（來源：bold-limit-f7ee 即時影像頁的 SPOTS 清單，挑車站附近或同鄉鎮的） ----------
export const LIVE_CAMS_PAGE = 'https://bold-limit-f7ee.bonytexleochen.workers.dev/';

interface Cam { station: string; name: string; yt?: string; url?: string }
const CAMS: Cam[] = [
  { station: '6070', name: '池上天堂路', yt: '6kUEK3LVrro' },
  { station: '7290', name: '福隆海水浴場', yt: 'wujLMSn89xY' },
  { station: '7290', name: '福隆車站', url: 'https://tw.live/cam/?id=CCTV-14-0020-100-007' },
  { station: '7360', name: '九份（開成殿）', yt: 'XSD5ptYisw8' },
  { station: '6020', name: '鹿野高台', yt: 'rvc1klNIgQc' },
  { station: '6080', name: '六十石山', yt: 'DliL9uMtPrI' },
  { station: '6110', name: '赤科山', yt: '5GTFLN9gZrc' },
  { station: '5220', name: '華源曙光觀景台', yt: 'TY4qQElcUrA' },
  { station: '0900', name: '和平島公園', yt: 'g-T8NbF9xlQ' },
  { station: '1230', name: '香山豎琴橋', yt: 'ome-2KtG5pg' },
  { station: '2220', name: '高美濕地', yt: 'fjhg3gAnMFg' },
  { station: '2250', name: '望高寮', yt: 'lhXXhDyjFtI' },
];

function camsSection(stationId: string): HTMLElement | null {
  const cams = CAMS.filter((c) => c.station === stationId);
  if (cams.length === 0) return null;
  return h('section', 'sec x-sec', undefined,
    h('h2', 'sec-title', '即時影像'),
    h('div', 'x-cams', undefined, ...cams.map((c) => {
      const href = c.yt ? `https://www.youtube.com/watch?v=${c.yt}` : (c.url ?? LIVE_CAMS_PAGE);
      const a = h('a', 'x-cam', undefined,
        c.yt ? Object.assign(h('img', 'x-cam-img'), { src: `https://i.ytimg.com/vi/${c.yt}/mqdefault_live.jpg`, alt: '', loading: 'lazy' })
          : h('div', 'x-cam-img x-cam-ph', '📷'),
        h('span', 'x-live', 'LIVE'),
        h('div', 'x-cam-name', c.name));
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    })),
    link('看全部即時影像', LIVE_CAMS_PAGE, 'chip'));
}

// ---------- 天氣（Open-Meteo，免金鑰） ----------
const WX: Record<number, string> = {
  0: '☀️ 晴', 1: '🌤️ 大致晴', 2: '⛅ 多雲', 3: '☁️ 陰', 45: '🌫️ 霧', 48: '🌫️ 霧',
  51: '🌦️ 毛毛雨', 53: '🌦️ 毛毛雨', 55: '🌦️ 毛毛雨', 61: '🌧️ 小雨', 63: '🌧️ 雨', 65: '🌧️ 大雨',
  80: '🌦️ 陣雨', 81: '🌧️ 陣雨', 82: '⛈️ 大陣雨', 95: '⛈️ 雷雨', 96: '⛈️ 雷雨', 99: '⛈️ 雷雨',
};

function weatherSection(lat: number, lng: number): HTMLElement {
  const box = h('div', 'x-wx', '天氣讀取中…');
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}`
    + '&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max'
    + '&timezone=Asia%2FTaipei&forecast_days=2';
  fetch(url).then((r) => r.json()).then((j: {
    current: { temperature_2m: number; weather_code: number };
    daily: { temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] };
  }) => {
    const d = j.daily;
    const day = (i: number, label: string) => h('div', 'x-wx-day', undefined,
      h('span', 'x-wx-label', label),
      document.createTextNode(` ${Math.round(d.temperature_2m_min[i])}–${Math.round(d.temperature_2m_max[i])}°　降雨 ${d.precipitation_probability_max[i] ?? '-'}%`));
    box.replaceChildren(
      h('div', 'x-wx-now', `${WX[j.current.weather_code] ?? ''}　${Math.round(j.current.temperature_2m)}°C`),
      day(0, '今天'), day(1, '明天'));
  }).catch(() => box.replaceChildren(document.createTextNode('天氣暫時讀不到')));
  return h('section', 'sec x-sec', undefined, h('h2', 'sec-title', '天氣'), box);
}

// ---------- 可以 DIY 的地方（女兒喜歡手作；從觀光資料裡挑） ----------
const DIY_RE = /觀光工廠|DIY|手作體驗|手做體驗|親子體驗|彩繪體驗|捏陶|陶藝體驗/;

function diySection(data: CoreData, stationId: string): HTMLElement | null {
  const items = (data.nearby[stationId] ?? [])
    .map((e) => ({ e, p: data.pois.get(e.poiId) }))
    .filter(({ p }) => p && DIY_RE.test(`${p.name} ${p.desc ?? ''}`))
    .slice(0, 6);
  if (items.length === 0) return null;
  return h('section', 'sec x-sec', undefined,
    h('h2', 'sec-title', `可以 DIY 的地方（${items.length}）`),
    ...items.map(({ e, p }) => h('div', 'x-row', undefined,
      h('div', 'x-row-text', undefined,
        h('div', 'x-row-name', p!.name),
        h('div', 'x-row-sub', `走路約 ${Math.max(1, Math.round(e.m / 80))} 分鐘（${(e.m / 1000).toFixed(1)} 公里）・出發前先查要不要預約`)),
      link('看地圖', placeUrl(p!), 'poi-btn'))));
}

// ---------- 快閃：從家當天來回 ----------
/** 從家騎車到板橋站要幾分鐘（土城 → 板橋約 15 分鐘） */
const RIDE_MIN = 15;
/** 最早幾點出發（分鐘）、最晚幾點要到家（含隔天凌晨不算） */
const EARLIEST_DEP = 5 * 60;

function quickTripSection(data: CoreData, stationId: string): HTMLElement | null {
  const home = getHome(data);
  if (!home || home === stationId) return null;
  const homeName = stationById(data, home)?.name ?? '家';
  const box = h('div', 'x-qt', '計算中…');
  const dates = data.meta.timetableDates;
  const today = taipeiNow().date;
  const date = dates.includes(today) ? today : dates[0];
  if (!date) return null;
  loadTimetable(date).then((tt) => {
    const go = trainsBetween(tt, home, stationId, EARLIEST_DEP)[0];
    const back = trainsBetween(tt, stationId, home, 0).filter((j) => j.arrMin < 24 * 60).at(-1);
    if (!go || !back || back.depMin <= go.arrMin) {
      box.replaceChildren(document.createTextNode(`沒有${homeName}直達這站又能當天直達回來的車，要轉車或住一晚`));
      return;
    }
    const stay = back.depMin - go.arrMin;
    const leave = go.depMin - RIDE_MIN;
    box.replaceChildren(
      h('div', 'x-qt-big', `最多可以待 ${Math.floor(stay / 60)} 小時 ${stay % 60} 分`),
      h('div', 'x-qt-line', `去：${formatMinutes(leave)} 出門（騎車 ${RIDE_MIN} 分）→ ${homeName} ${formatMinutes(go.depMin)} ${go.typeName} ${go.trainNo} 次 → ${formatMinutes(go.arrMin)} 到`),
      h('div', 'x-qt-line', `回：${formatMinutes(back.depMin)} ${back.typeName} ${back.trainNo} 次 → ${formatMinutes(back.arrMin)} 到${homeName}（最後一班直達）`),
      h('div', 'x-qt-note', `以 ${date} 時刻表算，只算直達車。`));
  }).catch(() => box.replaceChildren(document.createTextNode('時刻表讀不到')));
  return h('section', 'sec x-sec', undefined, h('h2', 'sec-title', `快閃：${homeName}當天來回`), box);
}

/** 車站頁要加的區塊（依序：快閃、天氣、即時影像、DIY）。 */
export function stationExtras(data: CoreData, stationId: string): (HTMLElement | null)[] {
  const st = stationById(data, stationId);
  return [
    quickTripSection(data, stationId),
    st ? weatherSection(st.lat, st.lng) : null,
    camsSection(stationId),
    diySection(data, stationId),
  ];
}

// ---------- 連到家庭旅行網頁、問 AI（網頁內小視窗，Gemini 回答） ----------
export const FAMILY_TRIPS_URL = 'https://family-trips.bonytexleochen.workers.dev/';
const ASK_API = 'https://vocab-ai.bonytexleochen.workers.dev/ask';

function claudeUrl(q: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(q)}`;
}

/** 開小視窗：上面是目前畫面資訊，輸入問題按「問」，Gemini 在視窗裡回答。 */
export function openAskDialog(ctx: string, q: string): void {
  const input = h('textarea', 'x-dlg-input') as HTMLTextAreaElement;
  input.value = q;
  input.rows = 3;
  const out = h('div', 'x-dlg-out');
  const send = h('button', 'btn-primary x-dlg-send', '問 Gemini') as HTMLButtonElement;
  const close = h('button', 'x-dlg-close', '關閉') as HTMLButtonElement;
  const claude = h('a', 'x-dlg-claude', '改到 Claude 問（會跳出去）') as HTMLAnchorElement;
  claude.target = '_blank';
  claude.rel = 'noopener';
  const syncClaude = () => { claude.href = claudeUrl(`${ctx}\n${input.value}`); };
  syncClaude();
  input.addEventListener('input', syncClaude);
  const box = h('div', 'x-dlg', undefined,
    h('div', 'x-dlg-head', undefined, h('b', undefined, '問 AI'), close),
    h('div', 'x-dlg-ctx', ctx),
    input, send, out, claude);
  const back = h('div', 'x-dlg-back', undefined, box);
  const done = () => back.remove();
  close.addEventListener('click', done);
  back.addEventListener('click', (e) => { if (e.target === back) done(); });
  send.addEventListener('click', async () => {
    const question = input.value.trim();
    if (!question) return;
    send.disabled = true;
    out.textContent = 'Gemini 思考中…（約 5–20 秒）';
    try {
      const r = await fetch(ASK_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: question, ctx }) });
      const j = (await r.json()) as { answer?: string; error?: string };
      out.textContent = (j.answer ?? j.error ?? '沒有回答').split('**').join('');
    } catch {
      out.textContent = '連不上，請稍後再試';
    } finally {
      send.disabled = false;
    }
  });
  document.body.append(back);
  input.focus();
}

/** 「問 AI」按鈕：點了在網頁裡開小視窗。 */
export function askAiRow(q: string, ctx: string): HTMLElement {
  const b = h('button', 'x-ai-btn', '✨ 問 AI（不用跳出去）') as HTMLButtonElement;
  b.type = 'button';
  b.addEventListener('click', () => openAskDialog(ctx, q));
  return h('div', 'x-ai', undefined, h('div', 'x-ai-row', undefined, b));
}

export function stationAskQuestion(): string {
  return '車站附近走路能到的地方，有什麼推薦（吃的、玩的、適合帶小學生的）？';
}

/** 首頁下方：我的旅行＋問 AI */
export function homeLinks(): HTMLElement {
  const trips = h('a', 'x-ai-btn x-trips', '🧳 我的旅行') as HTMLAnchorElement;
  trips.href = FAMILY_TRIPS_URL;
  trips.target = '_blank';
  trips.rel = 'noopener';
  return h('div', 'x-home-links', undefined, trips,
    askAiRow('想搭台鐵出去玩一天，有什麼推薦的車站和玩法？', '坐火車逛逛首頁（從板橋出發）'));
}
