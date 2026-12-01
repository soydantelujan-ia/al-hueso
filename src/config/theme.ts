import type { DeckColor } from '../types/game';

export interface DeckColorStyle {
  id: DeckColor;
  label: string;
  swatch: string;
  pillBg: string;
  pillText: string;
  borderActive: string;
  cardBgActive: string;
  badgeBg: string;
}

export const DECK_COLORS: Record<DeckColor, DeckColorStyle> = {
  sage: {
    id: 'sage',
    label: 'Verde Salvia',
    swatch: '#5F8D6B',
    pillBg: 'bg-[#E9F3EC]',
    pillText: 'text-[#355A40]',
    borderActive: 'border-[#5F8D6B]',
    cardBgActive: 'bg-[#EEF5F0]',
    badgeBg: 'bg-[#5F8D6B]',
  },
  terracotta: {
    id: 'terracotta',
    label: 'Terracota Suave',
    swatch: '#C86D51',
    pillBg: 'bg-[#FAEDE8]',
    pillText: 'text-[#8C3D26]',
    borderActive: 'border-[#C86D51]',
    cardBgActive: 'bg-[#FCF2EE]',
    badgeBg: 'bg-[#C86D51]',
  },
  amber: {
    id: 'amber',
    label: 'Ámbar / Mostaza',
    swatch: '#C98A2C',
    pillBg: 'bg-[#FCF3E1]',
    pillText: 'text-[#855511]',
    borderActive: 'border-[#C98A2C]',
    cardBgActive: 'bg-[#FDF7EB]',
    badgeBg: 'bg-[#C98A2C]',
  },
  coral: {
    id: 'coral',
    label: 'Coral Suave',
    swatch: '#D46872',
    pillBg: 'bg-[#FCECEF]',
    pillText: 'text-[#8E353E]',
    borderActive: 'border-[#D46872]',
    cardBgActive: 'bg-[#FDF1F3]',
    badgeBg: 'bg-[#D46872]',
  },
  sky: {
    id: 'sky',
    label: 'Celeste Mate',
    swatch: '#4E8098',
    pillBg: 'bg-[#EAF3F7]',
    pillText: 'text-[#2D5569]',
    borderActive: 'border-[#4E8098]',
    cardBgActive: 'bg-[#EFF6FA]',
    badgeBg: 'bg-[#4E8098]',
  },
  lavender: {
    id: 'lavender',
    label: 'Lavanda',
    swatch: '#7E6BA8',
    pillBg: 'bg-[#F1EEF8]',
    pillText: 'text-[#4F3F75]',
    borderActive: 'border-[#7E6BA8]',
    cardBgActive: 'bg-[#F5F3FA]',
    badgeBg: 'bg-[#7E6BA8]',
  },
};

export const DECK_COLOR_LIST = Object.values(DECK_COLORS);

export const CUSTOM_DECK_ICONS = ['🎯', '⚽', '💼', '🎬', '🎲', '🧉', '🌟', '🎸', '✈️', '🍕'];
