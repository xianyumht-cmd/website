import { test, expect } from '@playwright/test'

const routes = [
  { id: 'shop-route-primary', url: 'https://an.ylyr.cn/s/', zh: '线路 1', en: 'Route 1' },
  { id: 'shop-route-secondary', url: 'https://an.tmuc.cn/s/', zh: '线路 2', en: 'Route 2' },
  { id: 'qunliao5', url: 'https://an.24vv.cn/s/', zh: '备用线路', en: 'Backup route' },
]

test('Home shop routes stay distinct and accessible without visiting external shops', async ({ page, context }, testInfo) => {
  for (const route of routes) {
    await context.route(route.url, request => request.fulfill({ status: 200, contentType: 'text/plain', body: 'Local test response' }))
  }

  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.locator('.shop-routes a')).toHaveCount(3)
    await expect(page.locator('.top-nav a').first()).toHaveAttribute('href', routes[0].url)
    await expect(page.locator('#qunliao1')).toHaveAttribute('href', routes[0].url)
    await expect(page.locator('.site-footer__nav a').nth(1)).toHaveAttribute('href', routes[0].url)
    await expect(page.locator('a[href="https://an.krlkm.cn/s/"]')).toHaveCount(0)

    for (const route of routes) {
      const link = page.locator('#' + route.id)
      await expect(link).toHaveAccessibleName(route.zh)
      await expect(link).toHaveAttribute('href', route.url)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      const bounds = await link.boundingBox()
      expect(bounds).not.toBeNull()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
      if (width === 375) expect(bounds!.height).toBeGreaterThanOrEqual(44)
    }

    await page.locator('.utility-button').nth(1).click()
    for (const route of routes) {
      await expect(page.locator('#' + route.id)).toHaveAccessibleName(route.en)
      await expect(page.locator('#' + route.id)).toHaveAttribute('href', route.url)
    }
    await page.locator('.utility-button').nth(1).click()

    await testInfo.attach('home-' + width, { body: await page.screenshot(), contentType: 'image/png' })
  }

  for (const route of routes) {
    const popupPromise = context.waitForEvent('page')
    await page.locator('#' + route.id).click()
    const popup = await popupPromise
    await popup.waitForURL(route.url)
    await expect(popup.locator('body')).toHaveText('Local test response')
    await popup.close()
  }
})
