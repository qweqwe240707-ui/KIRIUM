import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Check,
  ChevronRight,
  Cpu,
  Database,
  FlaskConical,
  Gauge,
  Info,
  Layers,
  History as ListClock,
  LockKeyhole,
  Monitor,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
} from 'lucide-react'
import { LockedActions, ProfileCards, recommendations } from './Dashboard'
import {
  descriptions,
  labels,
  type AnalysisTab,
  type Entry,
  type Page,
  type Preferences,
  type Translate,
} from './model'

export type PageProps = {
  page: Page
  p: Preferences
  t: Translate
  patch: (v: Partial<Preferences>) => void
  go: (page: Page) => void
  tab: AnalysisTab
  setTab: (tab: AnalysisTab) => void
  entries: Entry[]
  record: (kind: Entry['kind']) => void
  stored: boolean
}
const demoReviews = {
  gaming: [
    'Compare frame pacing on a repeated scene.',
    'Сравнить интервалы кадров в повторяемой сцене.',
  ],
  streaming: [
    'Check render and encoder headroom in a sample stream.',
    'Оценить запас ресурсов рендера и кодировщика на примере стрима.',
  ],
  work: [
    'Compare completion time on a repeatable work task.',
    'Сравнить время выполнения повторяемой рабочей задачи.',
  ],
  custom: [
    'Choose a repeatable workload and a metric for comparison.',
    'Выбрать повторяемый сценарий нагрузки и метрику для сравнения.',
  ],
} as const

const entryLabels = {
  benchmark: ['Benchmark sample', 'Пример замера'],
  plan: ['Plan simulation', 'Симуляция плана'],
  checkpoint: ['Restore point simulation', 'Симуляция точки'],
} as const
function EntryList({
  entries,
  t,
  p,
}: {
  entries: Entry[]
  t: Translate
  p: Preferences
}) {
  return entries.length ? (
    <ul className="entries">
      {entries.map((e) => (
        <li key={e.id}>
          <FlaskConical />
          <div>
            <b>{t(entryLabels[e.kind])}</b>
            <small>Demo · {t(labels[e.profile])}</small>
          </div>
          <time dateTime={new Date(e.time).toISOString()}>
            {new Date(e.time).toLocaleTimeString(p.lang)}
          </time>
        </li>
      ))}
    </ul>
  ) : (
    <p className="empty-note">
      {t('No entries in this session.', 'В этой сессии пока нет записей.')}
    </p>
  )
}
function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="notice" role="status">
      <Info />
      {children}
    </div>
  )
}
function Analysis({ p, t, tab, setTab, record }: PageProps) {
  const [outcome, setOutcome] = useState<'sample' | 'missing'>('sample')
  const [state, setState] = useState<'idle' | 'loading' | 'result' | 'error'>(
    'idle',
  )
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current)
    },
    [],
  )
  const demo = p.source === 'demo'
  function run() {
    setState('loading')
    timer.current = setTimeout(() => {
      if (outcome === 'sample') {
        setState('result')
        record('benchmark')
      } else setState('error')
    }, 420)
  }
  return (
    <>
      <div className="switch-row">
        {(['benchmarks', 'hardware'] as const).map((key) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {key === 'hardware' ? <Cpu /> : <Activity />}
            {key === 'hardware'
              ? t('Hardware', 'Оборудование')
              : t('Benchmarks', 'Замеры')}
          </button>
        ))}
      </div>
      {tab === 'hardware' ? (
        <section className="tile detail">
          <h2>
            <Monitor />
            {t('Hardware inventory', 'Оборудование системы')}
          </h2>
          <dl>
            {[
              ['GPU', 'NVIDIA GeForce RTX 5060'],
              ['CPU', 'AMD Ryzen · 8C / 16T'],
              ['RAM', '32 GB DDR5'],
              [t('Display', 'Дисплей'), '1920 × 1080 · 200 Hz'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{demo ? v : t('No data', 'Нет данных')}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : (
        <section className="tile detail">
          <h2>
            <Timer />
            {t('Frame delivery', 'Интервалы кадров')}
          </h2>
          <p>
            {t(
              'Inspect an offline benchmark fixture. Input figures illustrate software timing only.',
              'Просмотр демонстрационного замера. Задержка иллюстрирует только программный интервал.',
            )}
          </p>
          {demo && (
            <label className="field">
              {t('Demo scenario', 'Демо-сценарий')}
              <select
                value={outcome}
                disabled={state === 'loading'}
                onChange={(e) => {
                  setOutcome(e.target.value as typeof outcome)
                  setState('idle')
                }}
              >
                <option value="sample">
                  {t('Frame capture', 'Запись кадров')}
                </option>
                <option value="missing">
                  {t('Missing capture', 'Запись отсутствует')}
                </option>
              </select>
            </label>
          )}
          <button
            className="primary"
            disabled={!demo || state === 'loading'}
            onClick={run}
          >
            <Activity />
            {t('Load demo capture', 'Открыть демо-замер')}
          </button>
          <div aria-live="polite" aria-busy={state === 'loading'}>
            {state === 'result' && demo ? (
              <dl>
                <div>
                  <dt>{t('Sample frame time', 'Пример времени кадра')}</dt>
                  <dd>6.8 ms</dd>
                </div>
                <div>
                  <dt>
                    {t(
                      'Sample software interval',
                      'Пример программного интервала',
                    )}
                  </dt>
                  <dd>4.2 ms</dd>
                </div>
              </dl>
            ) : (
              <p className="empty-note">
                {!demo
                  ? t(
                      'No data · Core disconnected',
                      'Нет данных · Ядро отключено',
                    )
                  : state === 'loading'
                    ? t('Loading sample…', 'Загрузка примера…')
                    : state === 'error'
                      ? t(
                          'Demo error · Capture is missing. Select Frame capture to retry.',
                          'Демо-ошибка · Запись отсутствует. Выберите запись кадров и повторите.',
                        )
                      : t('No capture loaded.', 'Замер не загружен.')}
              </p>
            )}
          </div>
        </section>
      )}
    </>
  )
}
function Settings({ p, t, patch, stored }: PageProps) {
  return (
    <section className="tile detail">
      <h2>
        <SlidersHorizontal />
        {t('Local preferences', 'Локальные настройки')}
      </h2>
      <label className="field">
        {t('Appearance', 'Оформление')}
        <select
          value={p.theme}
          onChange={(e) =>
            patch({ theme: e.target.value as Preferences['theme'] })
          }
        >
          <option value="dark">
            {t('Aurora Glass · Dark', 'Aurora Glass · Тёмная')}
          </option>
          <option value="light">
            {t('Rose Quartz · Light', 'Rose Quartz · Светлая')}
          </option>
        </select>
      </label>
      <label className="field">
        {t('Language', 'Язык')}
        <select
          value={p.lang}
          onChange={(e) =>
            patch({ lang: e.target.value as Preferences['lang'] })
          }
        >
          <option value="en">English</option>
          <option value="ru">Русский</option>
        </select>
      </label>
      <label className="field">
        {t('Data source', 'Источник данных')}
        <select
          value={p.source}
          onChange={(e) =>
            patch({ source: e.target.value as Preferences['source'] })
          }
        >
          <option value="demo">{t('Demo samples', 'Демо-примеры')}</option>
          <option value="empty">
            {t('Disconnected · No data', 'Без подключения · Нет данных')}
          </option>
        </select>
      </label>
      <label className="field">
        {t('Reduce motion', 'Уменьшить анимацию')}
        <input
          type="checkbox"
          checked={p.quiet}
          onChange={(e) => patch({ quiet: e.target.checked })}
        />
      </label>
      <Notice>
        {stored
          ? t(
              'Preferences saved on this device.',
              'Настройки сохранены на этом устройстве.',
            )
          : t(
              'Storage unavailable · Preferences last for this session.',
              'Хранилище недоступно · Настройки действуют в этой сессии.',
            )}
      </Notice>
    </section>
  )
}
export function Pages(props: PageProps) {
  const { page, p, t, patch, go, entries, record } = props
  const demo = p.source === 'demo'
  const [filter, setFilter] = useState('all')
  const [result, setResult] = useState<
    null | 'checkpoint' | Preferences['profile']
  >(null)
  const [safetyTab, setSafetyTab] = useState('baseline')
  const [open, setOpen] = useState<number | null>(null)
  switch (page) {
    case 'analyze':
      return <Analysis {...props} />
    case 'settings':
      return <Settings {...props} />
    case 'profiles':
      return (
        <>
          <section className="tile detail">
            <h2>
              <Layers />
              {t('Select a profile', 'Выберите профиль')}
            </h2>
            <div className="profile-picker">
              <ProfileCards
                p={p}
                t={t}
                select={(profile) => patch({ profile })}
                all
              />
            </div>
          </section>
          <section className="tile detail">
            <h2>{t(labels[p.profile])}</h2>
            <p>{t(descriptions[p.profile])}</p>
            <dl>
              <div>
                <dt>{t('Selected applications', 'Выбранные приложения')}</dt>
                <dd>{t('None selected', 'Ничего не выбрано')}</dd>
              </div>
              <div>
                <dt>{t('System policy', 'Системная политика')}</dt>
                <dd>{t('Preview only', 'Только просмотр')}</dd>
              </div>
            </dl>
          </section>
        </>
      )
    case 'history':
      return (
        <section className="tile detail">
          <h2>
            <ListClock />
            {t('Session history', 'История сессии')}
          </h2>
          <label className="field">
            {t('Event filter', 'Фильтр событий')}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">{t('All events', 'Все события')}</option>
              {Object.entries(entryLabels).map(([v, n]) => (
                <option key={v} value={v}>
                  {t(n)}
                </option>
              ))}
            </select>
          </label>
          <EntryList
            {...{ p, t }}
            entries={entries.filter(
              (e) => filter === 'all' || e.kind === filter,
            )}
          />
        </section>
      )
    case 'safety':
      return (
        <>
          <section className="tile detail">
            <h2>
              <ShieldCheck />
              {t('System protection', 'Защита системы')}
            </h2>
            <p>
              {t(
                'A Windows restore point covers selected system files and settings. Personal files need a separate backup.',
                'Точка Windows охватывает часть системных файлов и настроек. Для личных файлов нужна отдельная резервная копия.',
              )}
            </p>
            <div className="commands">
              <button disabled>
                <Database />
                {t('Create Restore Point', 'Создать точку восстановления')}
              </button>
              <button
                disabled={!demo}
                className="primary"
                onClick={() => {
                  record('checkpoint')
                  setResult('checkpoint')
                  setSafetyTab('history')
                }}
              >
                <FlaskConical />
                {t('Simulate restore point', 'Симулировать точку')}
              </button>
            </div>
            {result && (
              <Notice>
                {t(
                  'Demo event recorded. No Windows restore point was created.',
                  'Демо-событие записано. Точка Windows не создавалась.',
                )}
              </Notice>
            )}
          </section>
          <section className="tile detail">
            <div className="switch-row">
              <button
                aria-pressed={safetyTab === 'baseline'}
                onClick={() => setSafetyTab('baseline')}
              >
                {t('Original state', 'Исходное состояние')}
              </button>
              <button
                aria-pressed={safetyTab === 'history'}
                onClick={() => setSafetyTab('history')}
              >
                {t('Point history', 'История точек')}
              </button>
            </div>
            {safetyTab === 'history' ? (
              <EntryList
                {...{ t, p }}
                entries={entries.filter((e) => e.kind === 'checkpoint')}
              />
            ) : (
              <dl>
                <div>
                  <dt>{t('Verified restore point', 'Проверенная точка')}</dt>
                  <dd>{t('No data', 'Нет данных')}</dd>
                </div>
                <div>
                  <dt>{t('System writes', 'Запись в систему')}</dt>
                  <dd>
                    <LockKeyhole />
                    {t('Locked', 'Заблокирована')}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </>
      )
    case 'optimize':
      return (
        <>
          <section className="tile detail">
            <h2>
              <Gauge />
              {t('Optimization preview', 'Предпросмотр оптимизации')}
            </h2>
            <p>
              {t(
                'Inspect the example plan for the selected profile. Simulation records an event in this session.',
                'Просмотрите пример плана выбранного профиля. Симуляция добавит событие в историю сессии.',
              )}
            </p>
            {demo && (
              <ol className="plan-preview">
                <li>
                  {t(
                    'Select a baseline for the sample profile.',
                    'Выбрать исходный замер для демо-профиля.',
                  )}{' '}
                  · {t(labels[p.profile])}
                </li>
                <li>{t(demoReviews[p.profile])}</li>
                <li>
                  {t(
                    'Review the comparison conditions before considering a change.',
                    'Проверить условия сравнения перед оценкой изменений.',
                  )}
                </li>
              </ol>
            )}
            <div className="commands">
              <LockedActions t={t} />
              <button
                className="primary"
                disabled={!demo}
                onClick={() => {
                  record('plan')
                  setResult(p.profile)
                }}
              >
                <FlaskConical />
                {t('Simulate plan', 'Симулировать план')}
              </button>
            </div>
            {result && result !== 'checkpoint' && (
              <Notice>
                {t('Demo plan completed', 'Демо-план завершён')} ·{' '}
                {t(labels[result])} ·{' '}
                {t('Zero system writes', 'Системных записей: 0')}
              </Notice>
            )}
          </section>
          <section className="tile detail">
            <h2>
              <Check />
              {t('Recommendations', 'Рекомендации')}
            </h2>
            {demo ? (
              recommendations.map((r, i) => (
                <div className="disclosure" key={i}>
                  <button
                    aria-expanded={open === i}
                    onClick={() => setOpen(open === i ? null : i)}
                  >
                    {t(r.title)}
                    <ChevronRight />
                  </button>
                  {open === i && <p>{t(r.desc)}</p>}
                </div>
              ))
            ) : (
              <p>{t('No data', 'Нет данных')}</p>
            )}
            <button className="text-button" onClick={() => go('safety')}>
              {t('Review safety controls', 'Перейти к защите')} <ChevronRight />
            </button>
          </section>
        </>
      )
    default:
      return null
  }
}
