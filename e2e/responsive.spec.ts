import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const pages = [
  { name: 'landing', path: '/', action: '.landing-hero__actions a' },
  { name: 'login', path: '/login', action: '.login-form button[type="submit"]' },
  { name: 'signup', path: '/signup', action: '.signup-form button[type="submit"]' },
  { name: 'dashboard', path: '/dashboard', action: '.app-quick-add > button' },
  { name: 'courses', path: '/courses', action: '.course-hub-heading__add' },
  {
    name: 'assignments',
    path: '/assignments',
    action: '.assignments-page__header-actions > .ui-button',
  },
  { name: 'schedule', path: '/schedule', action: '.schedule-header__add' },
  {
    name: 'resources',
    path: '/resources',
    action: '.resources-page .ui-page-header__actions button',
  },
  { name: 'notes', path: '/notes', action: 'button[aria-label="Create a new note"]' },
  { name: 'settings', path: '/settings', action: '.settings-sample-actions button' },
]

test.describe('responsive page checks', () => {
  for (const route of pages) {
    test(`${route.name} fits its viewport and shows a primary action`, async ({
      page,
    }, testInfo) => {
      await page.goto(route.path)
      await expect(
        page.locator(route.name === 'settings' ? '.settings-page' : 'main').first(),
      ).toBeVisible()

      const action = page.locator(route.action).first()
      await expect(action).toBeVisible()

      const screenshotDir = join(process.cwd(), 'screenshots', testInfo.project.name)
      await mkdir(screenshotDir, { recursive: true })
      await page.screenshot({
        path: join(screenshotDir, `${route.name}.jpg`),
        type: 'jpeg',
        quality: 60,
        animations: 'disabled',
      })

      const dimensions = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }))
      expect(
        dimensions.scrollWidth,
        `${route.name} at ${testInfo.project.name} overflows horizontally`,
      ).toBeLessThanOrEqual(dimensions.clientWidth)

      if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
        const bounds = await action.boundingBox()
        expect(bounds, `${route.name} primary action has no visible bounds`).not.toBeNull()
        if (!bounds) throw new Error(`${route.name} primary action has no visible bounds`)
        expect(bounds.width).toBeGreaterThanOrEqual(44)
        expect(bounds.height).toBeGreaterThanOrEqual(44)
      }
    })
  }
})

test('landing brand switches to the icon on phones', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const icon = page.locator('.landing-brand__icon')
  const wordmark = page.locator('.landing-brand__logo--light')
  await expect(icon).toBeVisible()
  await expect(wordmark).not.toBeVisible()

  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(icon).not.toBeVisible()
  await expect(wordmark).toBeVisible()
})

test('collapsed sidebar shows only the brand icon', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()

  await expect(page.locator('.app-brand__icon')).toBeVisible()
  await expect(page.locator('.app-brand__logo')).toHaveCount(0)
})

test('mobile navigation, editing, reader, and schedule controls work', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'viewport-390x844')

  await page.goto('/settings')
  await page.getByRole('button', { name: 'Load sample data' }).click()
  await expect(page.locator('.app-sample-banner')).toBeVisible()

  await page.getByRole('button', { name: 'Open search' }).click()
  await expect(
    page.getByRole('searchbox', { name: 'Search all your learning items' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Close search' }).click()

  await page.getByRole('button', { name: 'More' }).click()
  await expect(page.locator('.app-more-sheet')).toBeVisible()
  await page.locator('.app-more-scrim').click({ position: { x: 8, y: 8 } })
  await expect(page.locator('.app-more-sheet')).toBeHidden()

  await page.goto('/dashboard')
  const cardBounds = await page.locator('.dashboard-grid-card').evaluateAll((cards) =>
    cards.map((card) => {
      const { top, bottom } = card.getBoundingClientRect()
      return { top, bottom }
    }),
  )
  expect(
    cardBounds.every((card, index) => index === 0 || cardBounds[index - 1].bottom <= card.top),
  ).toBe(true)

  const taskCard = page.locator('[data-grid-card="tasks"]')
  const taskRows = taskCard.locator('.dashboard-task-row')
  await expect(taskRows).toHaveCount(5)
  const taskCardBounds = await taskCard.boundingBox()
  const lastTaskBounds = await taskRows.last().boundingBox()
  expect(taskCardBounds).not.toBeNull()
  expect(lastTaskBounds).not.toBeNull()
  if (!taskCardBounds || !lastTaskBounds) throw new Error('Dashboard task card is not laid out.')
  expect(lastTaskBounds.y + lastTaskBounds.height).toBeLessThanOrEqual(
    taskCardBounds.y + taskCardBounds.height,
  )

  await page.getByRole('link', { name: 'Courses', exact: true }).click()
  await expect(page.locator('.course-list-item').first()).toBeVisible()
  await page.locator('.course-list-item').first().click()
  const weekTab = page.getByRole('tab', { name: 'Week' })
  await expect(weekTab).toBeVisible()
  await weekTab.click()
  await expect(weekTab).toHaveAttribute('aria-selected', 'true')

  await page.getByRole('button', { name: 'Back to course list' }).click()
  await page.locator('.course-hub-heading__add').click()
  await expect(page.locator('.ui-modal-backdrop')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.ui-modal-backdrop')).toBeHidden()

  await page.goto('/notes')
  await page.locator('.note-list-item__select').first().click()
  await expect(page.locator('.notes-editor-pane')).toBeVisible()
  await page.getByRole('button', { name: 'Back to notes list' }).click()
  await expect(page.locator('.notes-list-pane')).toBeVisible()

  await page.goto('/resources')
  await page.locator('[data-open-file]').first().click()
  await expect(page.locator('.resource-reader')).toBeVisible()
  await page.getByRole('button', { name: 'Close PDF reader' }).click()
  await expect(page.locator('.resource-reader')).toBeHidden()

  await page.locator('.app-quick-add > button').click()
  await expect(page.locator('.app-quick-menu')).toBeVisible()

  await page.goto('/schedule')
  const monthButton = page.locator('.schedule-header__views button').filter({ hasText: 'Month' })
  await monthButton.click()
  await expect(monthButton).toHaveAttribute('aria-pressed', 'true')
})

test('dashboard lists stay inside their cards when long', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'viewport-1920x1080')

  await page.goto('/settings')
  await page.getByRole('button', { name: 'Load sample data' }).click()
  await page.goto('/dashboard')

  const card = page.locator('[data-grid-card="assignments"] .dashboard-card--assignments')
  const list = card.locator('.dashboard-assignment-list')
  await expect(list.locator('.dashboard-assignment-row')).toHaveCount(5)

  const listBounds = await list.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return { top, bottom, scrollHeight: element.scrollHeight, clientHeight: element.clientHeight }
  })
  const cardBounds = await card.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return { top, bottom }
  })

  expect(listBounds.scrollHeight).toBeGreaterThan(listBounds.clientHeight)
  expect(listBounds.top).toBeGreaterThanOrEqual(cardBounds.top)
  expect(listBounds.bottom).toBeLessThanOrEqual(cardBounds.bottom)

  const taskCard = page.locator('[data-grid-card="tasks"] .dashboard-card--tasks')
  const taskList = taskCard.locator('.dashboard-task-list[aria-label="Open tasks"]')
  await expect(taskList.locator('.dashboard-task-row')).toHaveCount(5)

  const taskListBounds = await taskList.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return {
      top,
      bottom,
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }
  })
  const taskCardBounds = await taskCard.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return { top, bottom }
  })

  expect(taskListBounds.scrollHeight).toBeGreaterThan(taskListBounds.clientHeight)
  expect(taskListBounds.top).toBeGreaterThanOrEqual(taskCardBounds.top)
  expect(taskListBounds.bottom).toBeLessThanOrEqual(taskCardBounds.bottom)

  const notesCard = page.locator('[data-grid-card="notes"] .dashboard-card--recent-notes')
  const notesList = notesCard.locator('.dashboard-recent-list')
  await expect(notesList.locator('.dashboard-recent-row')).toHaveCount(3)

  const notesListBounds = await notesList.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return {
      top,
      bottom,
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }
  })
  const notesCardBounds = await notesCard.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return { top, bottom }
  })

  expect(notesListBounds.scrollHeight).toBeGreaterThan(notesListBounds.clientHeight)
  expect(notesListBounds.top).toBeGreaterThanOrEqual(notesCardBounds.top)
  expect(notesListBounds.bottom).toBeLessThanOrEqual(notesCardBounds.bottom)
})
