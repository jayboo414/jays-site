export type TarotSuit = 'Cups' | 'Pentacles' | 'Swords' | 'Wands';
export type CourtRole = 'Page' | 'Knight' | 'Queen' | 'King';

export interface TarotCard {
  id: string;
  arcana: 'Major' | 'Minor';
  numberLabel: string;
  name: string;
  suit?: TarotSuit;
  rankValue?: number; // 1..14 for Minor Arcana
  courtRole?: CourtRole;
  majorIndex?: number; // 0..21 for Major Arcana
  keywords: string[];
  message: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
}

const MAJOR_RAW: Array<{
  num: string;
  name: string;
  keywords: string[];
  message: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
}> = [
  {
    num: '0',
    name: 'The Fool',
    keywords: ['Beginnings', 'Leap of Faith', 'Wonder'],
    message: 'A brand-new chapter is opening right in front of you. Trust your curiosity, pack light, and take the first step even before the whole path is visible.',
    bgTop: '#2b6cb0',
    bgBottom: '#f6ad55',
    accent: '#fde047'
  },
  {
    num: 'I',
    name: 'The Magician',
    keywords: ['Skill', 'Manifestation', 'Focus'],
    message: 'Every tool you need is already on the table. Channel your ideas into concrete action today—your focus can turn a rough spark into something real.',
    bgTop: '#4c1d95',
    bgBottom: '#dc2626',
    accent: '#facc15'
  },
  {
    num: 'II',
    name: 'The High Priestess',
    keywords: ['Intuition', 'Mystery', 'Inner Voice'],
    message: 'Pause before rushing into noise. Quiet observation will reveal what words are hiding, and your first instinct is sharper than you think.',
    bgTop: '#1e1b4b',
    bgBottom: '#312e81',
    accent: '#a5f3fc'
  },
  {
    num: 'III',
    name: 'The Empress',
    keywords: ['Abundance', 'Creativity', 'Growth'],
    message: 'Nurture what you love and let it flourish. This is a fertile moment for art, warmth, comfort, and watching patient effort bloom.',
    bgTop: '#14532d',
    bgBottom: '#eab308',
    accent: '#fbcfe8'
  },
  {
    num: 'IV',
    name: 'The Emperor',
    keywords: ['Structure', 'Leadership', 'Stability'],
    message: 'Bring order to the chaos with clear boundaries and steady resolve. Solid foundations built now will support everything that comes next.',
    bgTop: '#7f1d1d',
    bgBottom: '#b45309',
    accent: '#fde047'
  },
  {
    num: 'V',
    name: 'The Hierophant',
    keywords: ['Tradition', 'Wisdom', 'Mentorship'],
    message: 'Lean into proven craft, shared knowledge, or a trusted mentor. Sometimes the timeless way works because it has been tested by generations.',
    bgTop: '#3b0764',
    bgBottom: '#7e22ce',
    accent: '#fcd34d'
  },
  {
    num: 'VI',
    name: 'The Lovers',
    keywords: ['Harmony', 'Choice', 'Connection'],
    message: 'Alignment of heart and values takes center stage. Choose what genuinely resonates with who you are, not just what feels convenient.',
    bgTop: '#9d174d',
    bgBottom: '#fb7185',
    accent: '#fef08a'
  },
  {
    num: 'VII',
    name: 'The Chariot',
    keywords: ['Momentum', 'Victory', 'Willpower'],
    message: 'Grip the reins and steer forward with confidence. Opposing forces can pull together when you commit to a single clear direction.',
    bgTop: '#1e3a8a',
    bgBottom: '#0284c7',
    accent: '#fde047'
  },
  {
    num: 'VIII',
    name: 'Strength',
    keywords: ['Courage', 'Patience', 'Gentle Power'],
    message: 'True strength is calm, not loud. Meet challenges with steady confidence and kindness—persistence outlasts brute force every time.',
    bgTop: '#9a3412',
    bgBottom: '#f59e0b',
    accent: '#fef9c3'
  },
  {
    num: 'IX',
    name: 'The Hermit',
    keywords: ['Reflection', 'Clarity', 'Solitude'],
    message: 'Step back from the crowd to let your own lantern shine. A little quiet time will help you spot the next milestone clearly.',
    bgTop: '#0f172a',
    bgBottom: '#334155',
    accent: '#fde68a'
  },
  {
    num: 'X',
    name: 'Wheel of Fortune',
    keywords: ['Cycles', 'Serendipity', 'Turning Point'],
    message: 'The wheel is turning in unexpected ways. Stay nimble and welcome fortunate timing—change is bringing fresh momentum.',
    bgTop: '#312e81',
    bgBottom: '#7c3aed',
    accent: '#38bdf8'
  },
  {
    num: 'XI',
    name: 'Justice',
    keywords: ['Fairness', 'Truth', 'Balance'],
    message: 'Weigh the facts honestly and honor what is right. Clear accountability and balanced decisions will set things straight.',
    bgTop: '#164e63',
    bgBottom: '#0f766e',
    accent: '#fde047'
  },
  {
    num: 'XII',
    name: 'The Hanged Man',
    keywords: ['Perspective', 'Pause', 'Letting Go'],
    message: 'Flip the problem upside down. What feels like a delay is actually giving you the exact angle you missed before.',
    bgTop: '#1e293b',
    bgBottom: '#0ea5e9',
    accent: '#fef08a'
  },
  {
    num: 'XIII',
    name: 'Death',
    keywords: ['Transformation', 'Renewal', 'Closure'],
    message: 'An old chapter has run its course so something brighter can begin. Release what no longer fits and make room for the sunrise.',
    bgTop: '#111827',
    bgBottom: '#4c1d95',
    accent: '#f9a8d4'
  },
  {
    num: 'XIV',
    name: 'Temperance',
    keywords: ['Harmony', 'Patience', 'Alchemy'],
    message: 'Blend contrasting parts of your life with a steady hand. Balance, moderation, and calm pacing are creating something stronger.',
    bgTop: '#065f46',
    bgBottom: '#0284c7',
    accent: '#fde68a'
  },
  {
    num: 'XV',
    name: 'The Devil',
    keywords: ['Temptation', 'Attachment', 'Awareness'],
    message: 'Notice any habit or worry that is holding more power over you than it deserves. The chains are looser than they look—step free.',
    bgTop: '#450a0a',
    bgBottom: '#7f1d1d',
    accent: '#fb923c'
  },
  {
    num: 'XVI',
    name: 'The Tower',
    keywords: ['Breakthrough', 'Sudden Truth', 'Reset'],
    message: 'A sudden flash clears away shaky assumptions. Though startling, the shake-up leaves open sky where you can rebuild stronger.',
    bgTop: '#1e1b4b',
    bgBottom: '#991b1b',
    accent: '#fde047'
  },
  {
    num: 'XVII',
    name: 'The Star',
    keywords: ['Hope', 'Inspiration', 'Healing'],
    message: 'Breathe out and look up—clarity, calm, and quiet optimism are returning. Keep pouring your heart into what gives you hope.',
    bgTop: '#0c4a6e',
    bgBottom: '#1d4ed8',
    accent: '#fef08a'
  },
  {
    num: 'XVIII',
    name: 'The Moon',
    keywords: ['Dreams', 'Mystery', 'Imagination'],
    message: 'Not everything is crystal clear under moonlight, and that is okay. Walk carefully, trust your instincts, and let your imagination speak.',
    bgTop: '#1e1b4b',
    bgBottom: '#4338ca',
    accent: '#e0e7ff'
  },
  {
    num: 'XIX',
    name: 'The Sun',
    keywords: ['Joy', 'Success', 'Vitality'],
    message: 'Warmth, confidence, and bright energy surround you. Share your enthusiasm freely—this is a card of clear skies and celebration.',
    bgTop: '#ea580c',
    bgBottom: '#facc15',
    accent: '#ffffff'
  },
  {
    num: 'XX',
    name: 'Judgement',
    keywords: ['Awakening', 'Calling', 'Renewal'],
    message: 'Hear the call to rise into your next level. Forgive past missteps, gather what you learned, and answer with confidence.',
    bgTop: '#3b0764',
    bgBottom: '#db2777',
    accent: '#fde047'
  },
  {
    num: 'XXI',
    name: 'The World',
    keywords: ['Completion', 'Fulfillment', 'Wholeness'],
    message: 'A major cycle comes full circle in triumph. Celebrate how far you have traveled and get ready for an even bigger horizon.',
    bgTop: '#064e3b',
    bgBottom: '#4f46e5',
    accent: '#fde047'
  }
];

const SUIT_THEMES: Record<
  TarotSuit,
  { bgTop: string; bgBottom: string; accent: string; element: string }
> = {
  Cups: { bgTop: '#0c4a6e', bgBottom: '#06b6d4', accent: '#bae6fd', element: 'Emotions & Relationships' },
  Pentacles: { bgTop: '#14532d', bgBottom: '#ca8a04', accent: '#fde047', element: 'Craft, Work & Prosperity' },
  Swords: { bgTop: '#1e293b', bgBottom: '#6366f1', accent: '#e2e8f0', element: 'Mind, Truth & Decisions' },
  Wands: { bgTop: '#7c2d12', bgBottom: '#ea580c', accent: '#fed7aa', element: 'Passion, Energy & Action' }
};

const RANK_MEANINGS: Record<number, { label: string; kw: string; msg: string }> = {
  1: {
    label: 'Ace',
    kw: 'Pure Spark',
    msg: 'A fresh gift and pure opening in this realm—say yes to the new beginning.'
  },
  2: {
    label: 'Two',
    kw: 'Balance',
    msg: 'Two paths or people meet in dialogue. Harmony comes from thoughtful balance.'
  },
  3: {
    label: 'Three',
    kw: 'Growth',
    msg: 'Early teamwork and creative expansion start showing visible results.'
  },
  4: {
    label: 'Four',
    kw: 'Stability',
    msg: 'Pause to appreciate solid ground and protect the peace you have built.'
  },
  5: {
    label: 'Five',
    kw: 'Challenge',
    msg: 'Friction tests your resolve—use the challenge to learn what truly matters.'
  },
  6: {
    label: 'Six',
    kw: 'Harmony',
    msg: 'Generosity, nostalgia, and smoother sailing restore your momentum.'
  },
  7: {
    label: 'Seven',
    kw: 'Strategy',
    msg: 'Stay clever and patient. Look closely before committing your next move.'
  },
  8: {
    label: 'Eight',
    kw: 'Mastery',
    msg: 'Focused effort and swift progress carry you past old limits.'
  },
  9: {
    label: 'Nine',
    kw: 'Fulfillment',
    msg: 'You are standing near the summit—take pride in your resilience.'
  },
  10: {
    label: 'Ten',
    kw: 'Culmination',
    msg: 'A full cycle reaches completion, bringing lasting lessons and closure.'
  },
  11: {
    label: 'Page',
    kw: 'Curiosity',
    msg: 'Playful curiosity and a surprising message invite you to explore and learn.'
  },
  12: {
    label: 'Knight',
    kw: 'Quest',
    msg: 'Bold momentum pushes you forward—channel that energy with purpose.'
  },
  13: {
    label: 'Queen',
    kw: 'Wisdom',
    msg: 'Lead with quiet confidence, empathy, and mastery of your inner world.'
  },
  14: {
    label: 'King',
    kw: 'Command',
    msg: 'Mature leadership and steady vision turn experience into lasting impact.'
  }
};

const SUIT_NUANCE: Record<TarotSuit, string> = {
  Cups: 'Follow what feels authentic in your heart and connections.',
  Pentacles: 'Steady, practical steps will pay off in tangible ways.',
  Swords: 'Cut through confusion with clear thinking and honest words.',
  Wands: 'Bring bold enthusiasm and creative fire to what excites you.'
};

const COURT_ROLES: Record<number, CourtRole> = {
  11: 'Page',
  12: 'Knight',
  13: 'Queen',
  14: 'King'
};

export function buildTarotDeck(): TarotCard[] {
  const major: TarotCard[] = MAJOR_RAW.map((m, idx) => ({
    id: `major-${idx}`,
    arcana: 'Major',
    numberLabel: m.num,
    name: m.name,
    majorIndex: idx,
    keywords: m.keywords,
    message: m.message,
    bgTop: m.bgTop,
    bgBottom: m.bgBottom,
    accent: m.accent
  }));

  const minor: TarotCard[] = [];
  const suits: TarotSuit[] = ['Cups', 'Pentacles', 'Swords', 'Wands'];

  for (const suit of suits) {
    const theme = SUIT_THEMES[suit];
    for (let r = 1; r <= 14; r++) {
      const rank = RANK_MEANINGS[r];
      const courtRole = COURT_ROLES[r];
      minor.push({
        id: `minor-${suit.toLowerCase()}-${r}`,
        arcana: 'Minor',
        numberLabel: r <= 10 ? String(r) : rank.label[0],
        name: `${rank.label} of ${suit}`,
        suit,
        rankValue: r,
        courtRole,
        keywords: [suit, rank.kw, theme.element.split('&')[0].trim()],
        message: `${rank.msg} ${SUIT_NUANCE[suit]}`,
        bgTop: theme.bgTop,
        bgBottom: theme.bgBottom,
        accent: theme.accent
      });
    }
  }

  return [...major, ...minor];
}

export const TAROT_DECK: TarotCard[] = buildTarotDeck();
