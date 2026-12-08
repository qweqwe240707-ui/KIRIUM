import {
  Activity,
  AudioWaveform,
  Box,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleCheck,
  Cpu,
  Crosshair,
  Database,
  Gamepad2,
  CircuitBoard as Gpu,
  Info,
  Laptop,
  Layers,
  MemoryStick,
  Monitor,
  Mouse,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Chart, Gauge, Ribbon } from './Art'
import {
  descriptions,
  labels,
  profiles,
  sample,
  type DashboardProps,
  type Profile,
  type Translate,
} from './model'

export const profileIcons = {
  gaming: Gamepad2,
  streaming: Radio,
  work: Laptop,
  custom: BriefcaseBusiness,
}
export function ProfileCards({
  p,
  t,
  select,
  all = false,
}: Pick<DashboardProps, 'p' | 't' | 'select'> & { all?: boolean }) {
  const choices = all ? profiles : profiles.slice(0, 3)
  return (
    <div className="profile-cards">
      {choices.map((key) => {
        const Icon = profileIcons[key],
          active = p.profile === key
        return (
          <button
            key={key}
            className={'profile-card ' + key}
            aria-pressed={active}
            onClick={() => select(key)}
          >
            <Ribbon variant="card" />
            <Icon className="profile-icon" />
            <span>
              <b>{t(labels[key])}</b>
              <small>{t(descriptions[key])}</small>
            </span>
            {active && (
              <i className="selected-dot">
                <Check />
              </i>
            )}
          </button>
        )
      })}
    </div>
  )
}
export function LockedActions({ t }: { t: Translate }) {
  const reason = t(
    'Locked in development build',
    'Заблокировано в сборке разработки',
  )
  return (
    <div className="locked-actions" title={reason}>
      <button disabled>
        <Database />
        {t('Create Restore Point', 'Создать точку')}
      </button>
      <button className="accent" disabled>
        <Zap />
        {t('Optimize System', 'Оптимизировать')}
      </button>
    </div>
  )
}

export const recommendations = [
  {
    title: ['Review adaptive sync', 'Проверить адаптивную синхронизацию'],
    desc: [
      'Check display compatibility and frame pacing.',
      'Сверьте совместимость дисплея и интервалы кадров.',
    ],
    tag: ['Display', 'Дисплей'],
  },
  {
    title: ['Compare frame times', 'Сравнить время кадра'],
    desc: [
      'Repeat the same scene under matched conditions.',
      'Повторите сцену в одинаковых условиях.',
    ],
    tag: ['Performance', 'Нагрузка'],
  },
  {
    title: ['Review graphics settings', 'Изучить настройки графики'],
    desc: [
      'Check render settings for the selected profile.',
      'Проверьте параметры рендера для профиля.',
    ],
    tag: ['Stability', 'Стабильность'],
  },
] as const

export function Dashboard({ p, t, go, select, analyze }: DashboardProps) {
  const light = p.theme === 'light',
    demo = p.source === 'demo',
    none = t('No data', 'Нет данных')
  const val = (v: string) => (demo ? v : '—')
  const metrics = [
    {
      Icon: light ? Gamepad2 : Crosshair,
      name: t('FPS Stability', 'Стабильность FPS'),
      v: '99.1%',
    },
    {
      Icon: light ? Activity : SlidersHorizontal,
      name: light
        ? t('Frame Time', 'Время кадра')
        : t('Frame-Time Consistency', 'Равномерность кадров'),
      v: light ? '6.8 ms' : '98.7%',
    },
    { Icon: Mouse, name: t('Input Latency', 'Задержка ввода'), v: '4.2 ms' },
    {
      Icon: light ? ShieldCheck : Box,
      name: t('System Safety', 'Защита системы'),
      v: t('Demo status', 'Демо-статус'),
    },
  ]
  const metricList = (
    <div className="metrics">
      {metrics.map(({ Icon, name, v }) => (
        <div key={name}>
          <Icon />
          <span>{name}</span>
          <b>{val(v)}</b>
        </div>
      ))}
    </div>
  )
  const ring = (
    <Gauge large value={demo ? 96 : null}>
      <span>{t('Performance Health', 'Состояние системы')}</span>
      <strong>
        {val('96')}
        {demo && <em>%</em>}
      </strong>
      <small>{demo ? t('Excellent', 'Отлично') : none}</small>
    </Gauge>
  )
  const profileTitle = light
    ? t('Quick Profiles', 'Быстрые профили')
    : t('Active Profile', 'Активный профиль')
  const memory = (
    <div className="memory tile">
      <h3>
        <MemoryStick />
        {t('Memory', 'Память')}
      </h3>
      <div className="ram">
        <b>{val('11.8')}</b> {demo ? ' / 32 GB' : none}
      </div>
      <div className="ram-progress">
        <div className="ram-track">
          <i style={{ width: demo ? '37%' : '0%' }} />
        </div>
        {demo && <small>37%</small>}
      </div>
    </div>
  )
  return (
    <div className="dashboard">
      {light ? (
        <section className="light-hero">
          {ring}
          <div className="hero-text">
            <Ribbon variant="crest" />
            <small className="overline">
              {t('PC PERFORMANCE CENTER', 'ЦЕНТР ПРОИЗВОДИТЕЛЬНОСТИ')}
            </small>
            <h1>
              {demo
                ? t('Demo PC is in Excellent Shape', 'Демо-ПК в отличной форме')
                : t('Performance Dashboard', 'Обзор производительности')}
            </h1>
            <p>
              {demo
                ? t(
                    'Sample performance, frame delivery and latency.',
                    'Демонстрационные показатели кадров и задержки.',
                  )
                : t('Waiting for measurements.', 'Ожидание измерений.')}
            </p>
            {metricList}
          </div>
        </section>
      ) : (
        <header className="dark-heading">
          <h1>{t('Performance Dashboard', 'Обзор производительности')}</h1>
          <p>
            {t(
              'System health, performance and optimization for Gaming, Streaming and Work',
              'Состояние системы и производительность для игр, стриминга и работы',
            )}
          </p>
        </header>
      )}
      <div className="upper-grid">
        {!light && (
          <section className="health tile">
            {ring}
            {metricList}
          </section>
        )}
        <section className="quick tile">
          <div className="quick-header">
            <h2>{profileTitle}</h2>
            {!light && (
              <label className="current-profile">
                <Gamepad2 />
                <select
                  aria-label={profileTitle}
                  value={p.profile}
                  onChange={(e) => select(e.target.value as Profile)}
                >
                  {profiles.map((key) => (
                    <option key={key} value={key}>
                      {t(labels[key])}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="quick-body">
            <ProfileCards {...{ p, t, select }} />
            {light && (
              <button className="manage" onClick={() => go('profiles')}>
                {t('Manage Profiles', 'Все профили')} <ChevronRight />
              </button>
            )}
          </div>
        </section>
      </div>
      <div className="action-strip tile">
        {light ? <Layers /> : <Info />}
        <div>
          {light && <h3>{t('Optimize Your PC', 'Оптимизация ПК')}</h3>}
          <span>
            {light
              ? t(
                  'Development build · Simulation available in Optimize.',
                  'Сборка разработки · Симуляция в разделе оптимизации.',
                )
              : t(
                  'System changes are locked. Open Safety to simulate a restore point.',
                  'Запись заблокирована. Симуляция точки доступна в разделе защиты.',
                )}
          </span>
        </div>
        <LockedActions t={t} />
      </div>
      <section className="instruments">
        {(['frame', 'input'] as const).map((key, i) => {
          const Icon = i ? Mouse : Activity,
            title = i
              ? t('Input Lag', 'Задержка ввода')
              : t('Frame Time', 'Время кадра')
          return (
            <button
              key={key}
              className={'tile signal signal-' + key}
              onClick={() => analyze('benchmarks')}
            >
              <h3>
                <Icon />
                {title}
              </h3>
              <div className="reading">
                {val(i ? '4.2' : '6.8')}
                <small> {demo ? 'ms' : ''}</small>
              </div>
              <small className="caption">
                {light
                  ? demo
                    ? t('Illustrative sample', 'Демонстрационные данные')
                    : none
                  : t('Avg', 'Ср.')}
              </small>
              <div className="plot">
                <div className="scale">
                  <span>{i ? 10 : 16} ms</span>
                  <span>{i ? 5 : 8} ms</span>
                  <span>0 ms</span>
                </div>
                <Chart points={demo ? sample[key] : null} max={i ? 10 : 16} />
              </div>
              <small className="axis">
                {t('Last 60 seconds', 'Последние 60 секунд')}
              </small>
            </button>
          )
        })}
        {(['GPU', 'CPU'] as const).map((name, i) => (
          <button
            className="tile processor"
            key={name}
            onClick={() => analyze('hardware')}
          >
            <h3>
              {i ? <Cpu /> : <Gpu />}
              {name}
              {!light && t(' Load', ' · нагрузка')}
            </h3>
            <div className="proc-body">
              <Gauge value={demo ? (i ? 42 : 67) : null}>
                <b>{val(i ? '42%' : '67%')}</b>
                <small>
                  {demo
                    ? light
                      ? t('Load', 'Нагрузка')
                      : i
                        ? '≈ 4.8 GHz'
                        : '≈ 2775 MHz'
                    : none}
                </small>
              </Gauge>
              {light && (
                <div className="proc-spec">
                  <span>{val(i ? '8C / 16T' : 'RTX 5060')}</span>
                  <span>{val(i ? '4.8 GHz' : '2,775 MHz')}</span>
                  <span>{val(i ? '63 °C' : '67 °C')}</span>
                </div>
              )}
            </div>
          </button>
        ))}
        {!light && memory}
      </section>
      <section className="bottom-grid">
        {light && (
          <>
            <div className="memory-area">{memory}</div>
            <button
              className="tile safety-preview"
              onClick={() => go('safety')}
            >
              <h3>
                <ShieldCheck />
                {t('System Safety', 'Защита системы')}
              </h3>
              <b>
                <CircleCheck />
                {demo ? t('Demo status', 'Демо-статус') : none}
              </b>
              <small>
                {t(
                  'Development build · System writes locked',
                  'Сборка разработки · Запись заблокирована',
                )}
              </small>
            </button>
            <button
              className="tile display"
              onClick={() => analyze('hardware')}
            >
              <Monitor />
              <span>
                <b>
                  {demo
                    ? t('Mi Monitor', 'Монитор Mi')
                    : t('Display', 'Дисплей')}
                </b>
                <small>{demo ? '1920 × 1080 · 200 Hz · SDR' : none}</small>
              </span>
              <ChevronRight />
            </button>
          </>
        )}
        <section className="tile recommendations">
          <header>
            <Sparkles />
            <div>
              <h3>
                {t(
                  'Optimization Recommendations',
                  'Рекомендации по оптимизации',
                )}
              </h3>
              {!light && (
                <small>
                  {t(
                    'Review performance, stability and responsiveness.',
                    'Проверьте производительность, стабильность и отзывчивость.',
                  )}
                </small>
              )}
            </div>
            <button
              aria-label={t('View recommendations', 'Смотреть рекомендации')}
              onClick={() => go('optimize')}
            >
              <span>{t('View all', 'Все')}</span>
              <ChevronRight />
            </button>
          </header>
          {demo ? (
            recommendations.map((r, i) => (
              <button
                className="rec-row"
                key={r.title[0]}
                onClick={() => go('optimize')}
              >
                <i>{i === 2 && light ? '' : <Check />}</i>
                <span>
                  <b>{t(r.title)}</b>
                  <small>{t(r.desc)}</small>
                </span>
                <em>{t(r.tag)}</em>
              </button>
            ))
          ) : (
            <p className="empty-note">{none}</p>
          )}
        </section>
        {!light && (
          <button className="tile overview" onClick={() => analyze('hardware')}>
            <h3>
              <Monitor />
              {t('System Overview', 'Сведения о системе')}
            </h3>
            <ul>
              {[Gpu, Cpu, MemoryStick, Monitor].map((Icon, i) => (
                <li key={i}>
                  <Icon />
                  {demo
                    ? [
                        'NVIDIA GeForce RTX 5060',
                        'AMD Ryzen · 8C / 16T',
                        '32 GB DDR5',
                        'Mi Monitor · 1920 × 1080, 200 Hz',
                      ][i]
                    : ['GPU', 'CPU', 'RAM', t('Display', 'Дисплей')][i] +
                      ' · ' +
                      none}
                </li>
              ))}
            </ul>
            <footer>
              <AudioWaveform />
              {demo
                ? t(
                    'Sample system configuration',
                    'Демонстрационная конфигурация',
                  )
                : none}
            </footer>
          </button>
        )}
      </section>
    </div>
  )
}
