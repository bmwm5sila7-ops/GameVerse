import { GameDefinition, PageId } from '../types/game';

export const CATEGORY_NAV_ITEMS: Array<{ id: PageId; label: string; description: string }> = [
  { id: 'all', label: 'Barcha o‘yinlar', description: 'Katalogdagi barcha 2D, 3D va mantiqiy o‘yinlar' },
  { id: '2d', label: '2D o‘yinlar', description: 'Tezkor klassik va zamonaviy ikki o‘lchamli o‘yinlar' },
  { id: '3d', label: '3D o‘yinlar', description: 'Three.js asosidagi uch o‘lchamli WebGL sarguzashtlar' },
  { id: 'racing', label: 'Poyga o‘yinlari', description: 'Yuqori tezlik va reaksiya talab qiluvchi trassalar' },
  { id: 'sport', label: 'Sport o‘yinlari', description: 'Futbol, penalti va sport musobaqalari' },
  { id: 'logic', label: 'Mantiqiy o‘yinlar', description: 'Xotira, strategiya va aql charxlovchi bellashuvlar' },
  { id: 'popular', label: 'Mashhur o‘yinlar', description: 'O‘yinchilar eng ko‘p tanlayotgan top loyihalar' },
];

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_gameverse_arena_1796982323970.jpg';
export const DEFAULT_AVATAR_IMAGE = '/src/assets/images/avatar_pro_gamer_1796982327209.jpg';

/**
 * Yangi o‘yin qo‘shish uchun ushbu ro‘yxatga yangi obyekt qo‘shing
 * va `src/components/games/GamePlayerModal.tsx` ichida komponentni bog‘lang.
 */
export const GAMES_CATALOG: GameDefinition[] = [
  {
    id: 'snake',
    title: 'Neon Ilon',
    shortDesc: 'Klassik ilon o‘yini: energiya sharlarini yig‘ing va devorga urilmang.',
    fullDesc:
      'Kengaytirilgan neon arena ichida ilonni boshqaring, oddiy va oltin energiya sharlarini to‘plang. Har bir shardan so‘ng tezlik va ochkolar ortib boradi.',
    categories: ['2d'],
    primaryCategoryLabel: '2D Arkada',
    isPopular: true,
    sourceType: 'internal',
    thumbnail: '/src/assets/images/thumb_neon_snake_1796982323612.jpg',
    accentColor: 'emerald',
    controlsHint: 'Klaviatura: W A S D yoki strelkalar · Telefon: ekran tugmalari yoki surish',
    scoreUnit: 'ball',
    higherIsBetter: true,
  },
  {
    id: 'tictactoe',
    title: 'Kiber X va O',
    shortDesc: 'Aqlli sun’iy intellekt yoki do‘stingiz bilan 3×3 strategik bellashuv.',
    fullDesc:
      'Uchta qiyinlik darajasiga ega raqib bot (Oson, O‘rta, Qiyin) yoki bir qurilmada ikki kishilik rejimda o‘ynang. G‘alabalar seriyasini qayd eting.',
    categories: ['2d', 'logic'],
    primaryCategoryLabel: 'Mantiqiy · 2D',
    isPopular: true,
    sourceType: 'internal',
    thumbnail: '/src/assets/images/thumb_cyber_tictactoe_1796982327025.jpg',
    accentColor: 'blue',
    controlsHint: 'Sichqoncha yoki barmoq bilan bo‘sh katakni bosing',
    scoreUnit: 'g‘alaba',
    higherIsBetter: true,
  },
  {
    id: 'clicker',
    title: 'Tezkor Zarba',
    shortDesc: 'Vaqtga qarshi reaksiya: 10–30 soniya ichida maksimal zarba bering.',
    fullDesc:
      'Ikki xil rejim: tezkor yadroga maksimal tezlikda bosish yoki maydonda paydo bo‘luvchi nishonlarni ovlash. Sekundiga bosish tezligingizni (CPS) sinang.',
    categories: ['2d'],
    primaryCategoryLabel: '2D Reaksiya',
    isPopular: true,
    sourceType: 'internal',
    thumbnail: '/src/assets/images/thumb_hyper_clicker_1796982325351.jpg',
    accentColor: 'emerald',
    controlsHint: 'Sichqoncha yoki barmoq bilan yadro yoki nishonlarga tezkor bosing',
    scoreUnit: 'zarba',
    higherIsBetter: true,
  },
  {
    id: 'turbo-3d',
    title: '3D Neon Trassa',
    shortDesc: 'Three.js asosidagi uch o‘lchamli poyga: to‘siqlardan qoching va energiya yig‘ing.',
    fullDesc:
      'Futuristik uch o‘lchamli uchish apparatini 3 qatorli neon shosse bo‘ylab boshqaring. Qizil to‘siqlarni aylanib o‘ting va yashil quvvat kapsulalarini to‘plang.',
    categories: ['3d', 'racing'],
    primaryCategoryLabel: '3D Poyga',
    isPopular: true,
    sourceType: 'internal',
    thumbnail: '/src/assets/images/thumb_3d_turbo_lane_1796982325277.jpg',
    accentColor: 'violet',
    controlsHint: 'Klaviatura: A/D yoki Chap/O‘ng strelka · Telefon: pastki boshqaruv tugmalari',
    scoreUnit: 'ochko',
    higherIsBetter: true,
  },
  {
    id: 'penalty-sport',
    title: 'Neon Penalti',
    shortDesc: 'Darvozabonni chalg‘iting va 5 zarbali seriyada g‘olib bo‘ling.',
    fullDesc:
      'Darvozaning 6 ta nuqtasidan birini tanlab aniq zarba yo‘llang. Chaqqon darvozabonning harakatini oldindan topib, ketma-ket gollar bilan rekord o‘rnating.',
    categories: ['sport', '2d'],
    primaryCategoryLabel: 'Sport · 2D',
    isPopular: false,
    sourceType: 'internal',
    artworkVariant: 'penalty',
    accentColor: 'emerald',
    controlsHint: 'Darvoza ichidagi nishon hududlaridan birini tanlang',
    scoreUnit: 'ochko',
    higherIsBetter: true,
  },
  {
    id: 'memory-logic',
    title: 'Kiber Xotira',
    shortDesc: 'Juft belgilarni kamroq yurish va qisqa vaqtda toping.',
    fullDesc:
      '4×4 matritsadagi yashirin neon belgilarning juftlarini eslab qoling. Xatosiz ketma-ket topilgan juftlar qo‘shimcha bonus ochkolar beradi.',
    categories: ['logic', '2d'],
    primaryCategoryLabel: 'Mantiqiy',
    isPopular: false,
    sourceType: 'internal',
    artworkVariant: 'memory',
    accentColor: 'violet',
    controlsHint: 'Kartochkalarni bosib bir xil juftlarni oching',
    scoreUnit: 'ochko',
    higherIsBetter: true,
  },
  {
    id: 'external-rally',
    title: 'Apex Drift Arena',
    shortDesc: 'Tashqi bulut serveridagi poyga simulyatori (xavfsiz ulanish tekshiruvi bilan).',
    fullDesc:
      'Tashqi o‘yin serveri orqali yuklanuvchi poyga moduli. Agar tashqi manba bloklangan yoki vaqtincha ishlamayotgan bo‘lsa, tizim aniq xabar va muqobil o‘yin taklif qiladi.',
    categories: ['racing', '3d'],
    primaryCategoryLabel: 'Poyga · Tashqi',
    isPopular: false,
    sourceType: 'external',
    externalUrl: 'https://invalid.gameverse.local/apex-drift-embed',
    fallbackGameId: 'turbo-3d',
    artworkVariant: 'external-rally',
    accentColor: 'blue',
    controlsHint: 'Tashqi server ulanishi talab qilinadi',
    scoreUnit: 'ochko',
    higherIsBetter: true,
  },
  {
    id: 'external-stadium',
    title: 'Pro Futbol Liga',
    shortDesc: 'Tashqi onlayn stadion o‘yini (xato holati himoyasi bilan).',
    fullDesc:
      'Masofaviy serverda joylashgan futbol o‘yini. Ulanish uzilganda bo‘sh ekran o‘rniga tushunarli xabar va ichki Neon Penalti o‘yiniga o‘tish imkoniyati beriladi.',
    categories: ['sport'],
    primaryCategoryLabel: 'Sport · Tashqi',
    isPopular: false,
    sourceType: 'external',
    externalUrl: 'https://invalid.gameverse.local/pro-stadium-embed',
    fallbackGameId: 'penalty-sport',
    artworkVariant: 'external-stadium',
    accentColor: 'violet',
    controlsHint: 'Tashqi server ulanishi talab qilinadi',
    scoreUnit: 'ochko',
    higherIsBetter: true,
  },
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAMES_CATALOG.find((g) => g.id === id);
}
