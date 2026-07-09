import type { PartyTypeKey } from '@/types/party'

export interface PartyTheme {
  key: PartyTypeKey
  label: string
  emoji: string
  description: string
  colors: {
    primary: string       // HSL values (no hsl() wrapper)
    secondary: string
    accent: string
    gradient: string      // full CSS gradient
    gradientFrom: string  // tailwind-compatible hex
    gradientTo: string
  }
  fontClass: string
  animationType: 'confetti' | 'hearts' | 'stars' | 'reveal' | 'balloons' | 'mortarboard' | 'sparkles'
  bgPattern: string
}

export const PARTY_THEMES: Record<PartyTypeKey, PartyTheme> = {
  birthday: {
    key: 'birthday',
    label: 'Birthday',
    emoji: '🎂',
    description: 'Make their special day unforgettable',
    colors: {
      primary: '340 82% 52%',
      secondary: '45 100% 51%',
      accent: '271 76% 53%',
      gradient: 'linear-gradient(135deg, #ff6b9d 0%, #ffd93d 50%, #c77dff 100%)',
      gradientFrom: '#ff6b9d',
      gradientTo: '#c77dff',
    },
    fontClass: 'font-sans',
    animationType: 'confetti',
    bgPattern: 'bg-pink-50 dark:bg-pink-950/20',
  },
  wedding: {
    key: 'wedding',
    label: 'Wedding',
    emoji: '💍',
    description: 'Your perfect day, perfectly planned',
    colors: {
      primary: '45 60% 52%',
      secondary: '0 0% 97%',
      accent: '45 40% 40%',
      gradient: 'linear-gradient(135deg, #f5e6c8 0%, #ffffff 50%, #d4af37 100%)',
      gradientFrom: '#f5e6c8',
      gradientTo: '#d4af37',
    },
    fontClass: 'font-serif',
    animationType: 'hearts',
    bgPattern: 'bg-amber-50 dark:bg-amber-950/20',
  },
  engagement: {
    key: 'engagement',
    label: 'Engagement',
    emoji: '💎',
    description: 'Celebrate your love story',
    colors: {
      primary: '350 60% 65%',
      secondary: '340 30% 88%',
      accent: '350 50% 55%',
      gradient: 'linear-gradient(135deg, #e8b4b8 0%, #f7cac9 50%, #d4a5a5 100%)',
      gradientFrom: '#e8b4b8',
      gradientTo: '#d4a5a5',
    },
    fontClass: 'font-serif',
    animationType: 'hearts',
    bgPattern: 'bg-rose-50 dark:bg-rose-950/20',
  },
  baby_shower: {
    key: 'baby_shower',
    label: 'Baby Shower',
    emoji: '🍼',
    description: 'Welcome the little one with love',
    colors: {
      primary: '185 60% 48%',
      secondary: '45 80% 78%',
      accent: '185 50% 38%',
      gradient: 'linear-gradient(135deg, #b2ebf2 0%, #fff9c4 100%)',
      gradientFrom: '#b2ebf2',
      gradientTo: '#fff9c4',
    },
    fontClass: 'font-sans',
    animationType: 'stars',
    bgPattern: 'bg-cyan-50 dark:bg-cyan-950/20',
  },
  gender_reveal: {
    key: 'gender_reveal',
    label: 'Gender Reveal',
    emoji: '🎀',
    description: 'Blue or pink? The big reveal awaits!',
    colors: {
      primary: '220 80% 60%',
      secondary: '340 80% 70%',
      accent: '220 70% 45%',
      gradient: 'linear-gradient(135deg, #89cff0 0%, #ffb6c1 100%)',
      gradientFrom: '#89cff0',
      gradientTo: '#ffb6c1',
    },
    fontClass: 'font-sans',
    animationType: 'reveal',
    bgPattern: 'bg-sky-50 dark:bg-sky-950/20',
  },
  graduation: {
    key: 'graduation',
    label: 'Graduation',
    emoji: '🎓',
    description: 'Celebrate their incredible achievement',
    colors: {
      primary: '220 60% 30%',
      secondary: '45 90% 55%',
      accent: '220 50% 20%',
      gradient: 'linear-gradient(135deg, #1a237e 0%, #f9a825 100%)',
      gradientFrom: '#1a237e',
      gradientTo: '#f9a825',
    },
    fontClass: 'font-sans font-bold',
    animationType: 'mortarboard',
    bgPattern: 'bg-indigo-50 dark:bg-indigo-950/20',
  },
  custom: {
    key: 'custom',
    label: 'Custom Party',
    emoji: '🎉',
    description: 'Your party, your rules',
    colors: {
      primary: '262 80% 58%',
      secondary: '190 90% 50%',
      accent: '262 70% 45%',
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
      gradientFrom: '#7c3aed',
      gradientTo: '#06b6d4',
    },
    fontClass: 'font-sans',
    animationType: 'sparkles',
    bgPattern: 'bg-violet-50 dark:bg-violet-950/20',
  },
}

export function getTheme(type: PartyTypeKey): PartyTheme {
  return PARTY_THEMES[type] ?? PARTY_THEMES.custom
}

export const PARTY_TYPE_LIST = Object.values(PARTY_THEMES)
