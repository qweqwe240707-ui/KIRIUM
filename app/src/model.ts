export const pages = [
  'dashboard',
  'analyze',
  'optimize',
  'profiles',
  'history',
  'safety',
  'settings',
] as const
export const profiles = ['gaming', 'streaming', 'work', 'custom'] as const
export type Page = (typeof pages)[number]
export type Profile = (typeof profiles)[number]
export type Language = 'en' | 'ru'
export type Translate = (
  ...args: [string, string] | [readonly [string, string]]
) => string
export type Preferences = {
  theme: 'dark' | 'light'
  lang: Language
  source: 'demo' | 'empty'
  profile: Profile
  quiet: boolean
}
export const storageKey = 'kirium.ui.v009'
export function preferences(): Preferences {
  const defaults: Preferences = {
    theme: 'dark',
    lang: navigator.language.startsWith('ru') ? 'ru' : 'en',
    source: 'demo',
    profile: 'gaming',
    quiet: false,
  }
  try {
    const p = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return {
      theme: p.theme === 'light' ? 'light' : 'dark',
      lang: p.lang === 'en' || p.lang === 'ru' ? p.lang : defaults.lang,
      source: p.source === 'empty' ? 'empty' : 'demo',
      profile: profiles.includes(p.profile) ? p.profile : 'gaming',
      quiet: p.quiet === true,
    }
  } catch {
    return defaults
  }
}
export const labels = {
  dashboard: ['Dashboard', 'Обзор'],
  analyze: ['Analyze', 'Анализ'],
  optimize: ['Optimize', 'Оптимизация'],
  profiles: ['Profiles', 'Профили'],
  history: ['History', 'История'],
  safety: ['Safety', 'Защита'],
  settings: ['Settings', 'Настройки'],
  gaming: ['Gaming', 'Игры'],
  streaming: ['Streaming', 'Стриминг'],
  work: ['Work', 'Работа'],
  custom: ['Custom', 'Свой профиль'],
} as const
export const descriptions = {
  gaming: ['Max FPS · Low latency', 'Макс. FPS · Низкая задержка'],
  streaming: ['Stable · High quality', 'Стабильность · Качество'],
  work: ['Balanced · Productive', 'Баланс · Продуктивность'],
  custom: ['Personal workflow', 'Свой сценарий'],
} as const
// Illustration only. No sampler, process launcher or native bridge in v0.0.9.
export const sample = {
  frame: [
    7, 6, 6, 7, 6, 6, 5, 6, 7, 6, 6, 7, 6, 6, 9, 6, 7, 6, 7, 6, 6, 5, 6, 7, 6,
    6, 7, 6, 7, 11, 7, 6, 7, 6, 7, 6, 7, 8, 7, 6, 6, 7, 6, 6, 8, 6, 6, 7,
  ],
  input: [
    4, 4.2, 4.4, 4.1, 3.8, 4, 4.2, 4.1, 4, 4.3, 4.6, 4.7, 4.5, 4.3, 4.4, 4.1,
    3.9, 4.1, 4.5, 4.6, 4.4, 4.2, 4.5, 4.8, 4.7, 4.4, 4.2, 4.2, 4.1, 4.2, 4.1,
    4.2,
  ],
}
export type Entry = {
  id: number
  time: number
  kind: 'plan' | 'checkpoint' | 'benchmark'
  profile: Profile
}
export type AnalysisTab = 'benchmarks' | 'hardware'
export type DashboardProps = {
  p: Preferences
  t: Translate
  go: (page: Page) => void
  select: (profile: Profile) => void
  analyze: (tab: AnalysisTab) => void
}
