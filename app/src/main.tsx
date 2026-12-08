import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  ChevronDown,
  History,
  House,
  Layers,
  Monitor,
  Moon,
  Settings,
  ShieldPlus,
  SlidersHorizontal,
  Sun,
} from 'lucide-react'
import { Logo, Ribbon } from './Art'
import { Dashboard } from './Dashboard'
import { Pages } from './Pages'
import {
  labels,
  pages,
  preferences,
  storageKey,
  type AnalysisTab,
  type Entry,
  type Page,
  type Preferences,
  type Translate,
} from './model'
import './style.css'

const icons = {
  dashboard: House,
  analyze: Activity,
  optimize: SlidersHorizontal,
  profiles: Layers,
  history: History,
  safety: ShieldPlus,
  settings: Settings,
}
function locationPage(): Page {
  return pages.find((key) => key === location.hash.slice(1)) ?? 'dashboard'
}
function App() {
  const [p, setP] = useState(preferences),
    [page, setPage] = useState(locationPage)
  const [tab, setTab] = useState<AnalysisTab>('benchmarks'),
    [entries, setEntries] = useState<Entry[]>([])
  const [stored, setStored] = useState(true),
    [hidden, setHidden] = useState(document.hidden)
  const main = useRef<HTMLElement>(null),
    content = useRef<HTMLDivElement>(null),
    nextId = useRef(0)
  const t: Translate = (...args) => {
    const pair = args.length === 1 ? args[0] : args
    return pair[p.lang === 'en' ? 0 : 1]
  }
  function patch(change: Partial<Preferences>) {
    const apply = () => setP((old) => ({ ...old, ...change }))
    if (
      change.theme &&
      change.theme !== p.theme &&
      document.startViewTransition &&
      !hidden &&
      !p.quiet &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => flushSync(apply))
    } else {
      apply()
    }
  }
  function go(target: Page) {
    location.hash = target
  }
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(p))
      setStored(true)
    } catch {
      setStored(false)
    }
    document.documentElement.lang = p.lang
    document.documentElement.dataset.theme = p.theme
  }, [p])
  useEffect(() => {
    const hash = () => {
      setPage(locationPage())
      main.current?.focus()
      main.current?.scrollTo(0, 0)
    }
    const visible = () => setHidden(document.hidden)
    window.addEventListener('hashchange', hash)
    document.addEventListener('visibilitychange', visible)
    return () => {
      window.removeEventListener('hashchange', hash)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [])
  useEffect(() => {
    if (
      !('startViewTransition' in document) &&
      !hidden &&
      !p.quiet &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const animation = content.current?.animate(
        [{ opacity: 0.42 }, { opacity: 1 }],
        { duration: 210, easing: 'ease-out' },
      )
      return () => animation?.cancel()
    }
  }, [p.theme, p.quiet, hidden])
  function record(kind: Entry['kind']) {
    if (p.source !== 'demo') return
    const event = {
      id: ++nextId.current,
      time: Date.now(),
      kind,
      profile: p.profile,
    }
    setEntries((list) => [event, ...list])
  }
  return (
    <div className="frame" data-theme={p.theme} data-quiet={p.quiet || hidden}>
      <aside>
        <Logo light={p.theme === 'light'} />
        <nav aria-label={t('Main navigation', 'Основная навигация')}>
          {pages.map((key) => {
            const Icon = icons[key]
            return (
              <a
                key={key}
                href={'#' + key}
                aria-label={t(labels[key])}
                aria-current={page === key ? 'page' : undefined}
              >
                <Icon />
                <span>{t(labels[key])}</span>
              </a>
            )
          })}
        </nav>
        <Ribbon variant={p.theme === 'light' ? 'fall' : 'rise'} />
      </aside>
      <main ref={main} tabIndex={-1}>
        <div className="tools">
          <label className="source-control">
            <Monitor />
            <span className={'source-dot ' + p.source} />
            <select
              aria-label={t('Data mode', 'Режим данных')}
              value={p.source}
              onChange={(e) =>
                patch({ source: e.target.value as Preferences['source'] })
              }
            >
              <option value="demo">
                {t('PC Status · DEMO', 'Статус ПК · ДЕМО')}
              </option>
              <option value="empty">{t('No data', 'Нет данных')}</option>
            </select>
            <ChevronDown />
          </label>
          <button
            className="theme-toggle"
            aria-label={t('Switch theme', 'Сменить тему')}
            aria-pressed={p.theme === 'light'}
            onClick={() =>
              patch({ theme: p.theme === 'light' ? 'dark' : 'light' })
            }
          >
            <Moon />
            <Sun />
          </button>
        </div>
        <div ref={content} className="content">
          {page === 'dashboard' ? (
            <Dashboard
              {...{ p, t, go }}
              select={(profile) => patch({ profile })}
              analyze={(key) => {
                setTab(key)
                go('analyze')
              }}
            />
          ) : (
            <div className="inner-page">
              <h1>{t(labels[page])}</h1>
              <Pages
                key={page + p.source}
                {...{
                  p,
                  t,
                  go,
                  patch,
                  page,
                  tab,
                  setTab,
                  entries,
                  record,
                  stored,
                }}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
