import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('all seven destinations, history navigation and English/Russian local preferences', async ({
  page,
}) => {
  await page.goto('/')
  const nav = page.getByRole('navigation')
  for (const name of [
    'Analyze',
    'Optimize',
    'Profiles',
    'History',
    'Safety',
    'Settings',
  ]) {
    await nav.getByRole('link', { name, exact: true }).click()
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  }
  await page
    .getByRole('combobox', { name: 'Language', exact: true })
    .selectOption('ru')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Сменить тему' }).click()
  await expect(page.locator('.frame')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page.locator('.frame')).toHaveAttribute('data-quiet', 'true')
  await expect(page.getByLabel('Оформление')).toHaveValue('light')
  await nav.getByRole('link', { name: 'Обзор' }).click()
  await expect(
    page.getByRole('heading', { name: 'Быстрые профили' }),
  ).toBeVisible()
  await page.goBack()
  await expect(
    page.getByRole('heading', { name: 'Настройки', level: 1 }),
  ).toBeVisible()
})

test('dashboard shortcuts and keyboard profile selection persist including Custom', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Streaming Stable/ }).focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('combobox', { name: 'Active Profile' }),
  ).toHaveValue('streaming')
  await page.getByRole('link', { name: 'Profiles', exact: true }).click()
  await page.getByRole('button', { name: /Custom Personal/ }).click()
  await page.reload()
  await expect(
    page.getByRole('button', { name: /Custom Personal/ }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await page.getByRole('button', { name: /GPU Load/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Hardware inventory' }),
  ).toBeVisible()
})

test('benchmark loading, fixture failure, retry and session history', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Frame Time .*ms/ }).click()
  await page.getByLabel('Demo scenario').selectOption('missing')
  await page.getByRole('button', { name: 'Load demo capture' }).click()
  await expect(page.getByText('Loading sample…')).toBeVisible()
  await expect(page.getByText(/Demo error/)).toBeVisible()
  await page.getByLabel('Demo scenario').selectOption('sample')
  await page.getByRole('button', { name: 'Load demo capture' }).click()
  await expect(page.getByText('Sample frame time')).toBeVisible()
  await page.getByRole('link', { name: 'History' }).click()
  await expect(page.locator('.entries li')).toHaveCount(1)
  await expect(page.locator('.entries')).toContainText('Demo · Gaming')
})

test('simulations only, checkpoint and plan are distinct and filterable', async ({
  page,
}) => {
  const external: string[] = []
  page.on('request', (req) => {
    if (
      !req.url().startsWith('http://127.0.0.1:4173/') &&
      !req.url().startsWith('data:')
    )
      external.push(req.url())
  })
  await page.goto('/')
  await expect(
    page.getByRole('button', { name: 'Optimize System' }),
  ).toBeDisabled()
  await expect(
    page.getByRole('button', { name: 'Create Restore Point' }),
  ).toBeDisabled()
  await page.getByRole('link', { name: 'Safety' }).click()
  await expect(
    page.getByRole('button', { name: 'Create Restore Point' }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'Simulate restore point' }).click()
  await expect(page.getByRole('status')).toContainText(
    'No Windows restore point was created',
  )
  await expect(page.locator('.entries li')).toHaveCount(1)
  await page.getByRole('button', { name: 'Original state' }).click()
  await expect(page.getByText('No data', { exact: true }).last()).toBeVisible()
  await page.getByRole('link', { name: 'Optimize', exact: true }).click()
  await page.getByRole('button', { name: 'Simulate plan' }).click()
  await expect(page.getByRole('status')).toContainText('Zero system writes')
  await page.getByRole('button', { name: 'Compare frame times' }).click()
  await expect(page.getByText(/Repeat the same scene/)).toBeVisible()
  await page.getByRole('link', { name: 'History' }).click()
  await expect(page.locator('.entries li')).toHaveCount(2)
  await page.getByLabel('Event filter').selectOption('checkpoint')
  await expect(page.locator('.entries li')).toHaveCount(1)
  await expect(page.locator('.entries li')).toContainText(
    'Restore point simulation',
  )
  await page.reload()
  await expect(page.getByText('No entries in this session.')).toBeVisible()
  expect(external).toEqual([])
})

test('disconnected source never renders fixtures or enables writes or simulation', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Data mode').selectOption('empty')
  for (const theme of ['dark', 'light']) {
    if (theme === 'light')
      await page.getByRole('button', { name: 'Switch theme' }).click()
    await expect(page.locator('.frame')).toHaveAttribute('data-theme', theme)
    await expect(page.locator('.gauge.large strong')).toHaveText('—')
    await expect(page.locator('.chart path')).toHaveCount(0)
    await expect(page.locator('.dashboard')).not.toContainText('RTX 5060')
    await expect(
      page.getByRole('button', { name: 'Create Restore Point' }),
    ).toBeDisabled()
  }
  await page.reload()
  await expect(page.getByLabel('Data mode')).toHaveValue('empty')
  for (const [link, action] of [
    ['Safety', 'Simulate restore point'],
    ['Optimize', 'Simulate plan'],
    ['Analyze', 'Load demo capture'],
  ]) {
    await page.getByRole('link', { name: link, exact: true }).click()
    await expect(page.getByRole('button', { name: action })).toBeDisabled()
  }
})

test('invalid saved preferences and inaccessible storage have a usable fallback', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('kirium.ui.v009', '{'))
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Performance Dashboard' }),
  ).toBeVisible()
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked')
    }
  })
  await page.goto('/#settings')
  await page.reload()
  await expect(page.getByRole('status')).toContainText('Storage unavailable')
  await page
    .getByRole('combobox', { name: 'Language', exact: true })
    .selectOption('ru')
  await expect(
    page.getByRole('heading', { name: 'Настройки', level: 1 }),
  ).toBeVisible()
})

test('native host exposes zero system capabilities and packages no sidecar or shell', () => {
  const config = JSON.parse(readFileSync('src-tauri/tauri.conf.json', 'utf8'))
  expect(config.app.security.capabilities).toEqual([
    { identifier: 'ui-only', windows: ['main'], permissions: [] },
  ])
  expect(config.app.security.csp).toContain("connect-src 'none'")
  expect(config.bundle.externalBin).toBeUndefined()
  expect(config.bundle.resources).toBeUndefined()
  const main = readFileSync('src-tauri/src/main.rs', 'utf8')
  expect(main).not.toMatch(
    /\.invoke_handler\(|\.plugin\(|Command::new|#\[tauri::command\]/,
  )
})

for (const [theme, width, height, dpr] of [
  ['dark', 1110, 683, 1],
  ['light', 859, 541, 1],
  ...(['dark', 'light'] as const).flatMap((theme) =>
    [1, 1.25, 1.5].map((dpr) => [theme, 1920 / dpr, 1080 / dpr, dpr] as const),
  ),
] as const) {
  test(`layout ${theme} ${width}×${height} DPR ${dpr}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      locale: 'en-US',
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    await page.goto('http://127.0.0.1:4173')
    if (theme === 'light')
      await page.getByRole('button', { name: 'Switch theme' }).click()
    await expect(page.locator('.frame')).toHaveAttribute('data-theme', theme)
    await expect(page.locator('.profile-cards button')).toHaveCount(3)
    const area = await page
      .locator('main')
      .evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth }))
    expect(area.scroll).toBeLessThanOrEqual(area.width + 1)
    const bounds = await page.locator('.bottom-grid').boundingBox()
    const frame = await page.locator('main').boundingBox()
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
      frame!.y + frame!.height + 1,
    )
    await info.attach('dashboard', {
      body: await page.screenshot(),
      contentType: 'image/png',
    })
    await context.close()
  })
}
