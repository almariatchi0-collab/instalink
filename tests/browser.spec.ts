import { expect, test } from '@playwright/test';

test('desktop presentation and error-free initial render', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  await expect(page.getByRole('heading', { name: 'إنستا لينك.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'إنشاء رابط الملف الشخصي' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: false });
  await page.locator('#faq').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.locator('#how-it-works').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/desktop-full.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('validates input, builds a safe URL, copies and resets', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'اسم المستخدم على إنستجرام' });
  await page.getByRole('button', { name: 'إنشاء رابط الملف الشخصي' }).click();
  await expect(page.getByRole('alert')).toContainText('اكتب اسم المستخدم');
  await expect(input).toBeFocused();
  await input.fill('اسم غير صحيح');
  await input.press('Enter');
  await expect(page.getByRole('alert')).toContainText('بالإنجليزية');
  await input.fill(' @NASA ');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'رابطك جاهز!' })).toBeVisible();
  const profileLink = page.getByRole('link', { name: 'فتح الملف الشخصي' });
  await expect(profileLink).toHaveAttribute('href', 'https://www.instagram.com/nasa/');
  await expect(profileLink).toHaveAttribute('target', '_blank');
  await expect(profileLink).toHaveAttribute('rel', 'noopener noreferrer');
  await page.getByRole('button', { name: 'نسخ الرابط' }).click();
  await expect(page.getByRole('button', { name: 'تم النسخ' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://www.instagram.com/nasa/');
  await expect(page.getByRole('status')).toContainText('تم نسخ الرابط');
  await page.screenshot({ path: 'test-results/result.png' });
  await page.getByRole('button', { name: 'إنشاء رابط آخر' }).click();
  await expect(input).toBeVisible();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
});

test('pasted URLs are cleaned and post links are rejected', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox');
  await input.fill('https://www.instagram.com/reel/abc123/');
  await input.press('Enter');
  await expect(page.getByRole('alert')).toContainText('ليس رابط ملف شخصي');
  await input.fill('https://www.instagram.com/NASA/?igsh=tracking-code');
  await input.press('Enter');
  await expect(page.getByRole('link', { name: 'فتح الملف الشخصي' })).toHaveAttribute('href', 'https://www.instagram.com/nasa/');
  await page.getByRole('button', { name: 'أنشئ رابطك' }).click();
  await expect(input).toBeVisible();
  await page.getByRole('button', { name: 'جرّب مثالاً' }).click();
  await expect(page.getByRole('link', { name: 'فتح الملف الشخصي' })).toHaveAttribute('href', 'https://www.instagram.com/instagram/');
});

test('FAQ and privacy dialog are accessible and functional', async ({ page }) => {
  await page.goto('/');
  const question = page.getByRole('button', { name: 'هل أحتاج إلى تسجيل الدخول لاستخدام الأداة؟' });
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('region', { name: 'هل أحتاج إلى تسجيل الدخول لاستخدام الأداة؟' })).toContainText('لا نطلب كلمة مرورك');
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'الخصوصية', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('محلياً داخل متصفحك');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'إغلاق النافذة' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'واضح، شكراً' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'الخصوصية', exact: true })).toBeFocused();
});

test('mobile layout, menu, and link creation', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: false });
  await page.getByRole('button', { name: 'فتح القائمة' }).click();
  await expect(page.getByRole('navigation', { name: 'قائمة التنقل' })).toBeVisible();
  await page.getByRole('navigation', { name: 'قائمة التنقل' }).getByRole('link', { name: 'كيف يعمل؟' }).click();
  await expect(page.getByRole('navigation', { name: 'قائمة التنقل' })).not.toBeVisible();
  await page.waitForTimeout(800);
  await page.locator('#faq').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/mobile-full.png', fullPage: true });
  await page.getByRole('button', { name: 'أنشئ رابطك' }).click();
  await page.getByRole('textbox').fill('a'.repeat(30));
  await page.getByRole('textbox').press('Enter');
  await expect(page.getByRole('heading', { name: 'رابطك جاهز!' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/mobile-result.png', fullPage: false });
});

test('sharing falls back to the clipboard when native sharing is unavailable', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }));
  await page.getByRole('button', { name: 'جرّب مثالاً' }).click();
  await page.getByRole('button', { name: 'مشاركة الرابط' }).click();
  await expect(page.getByRole('status')).toContainText('تم نسخ الرابط');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://www.instagram.com/instagram/');
});

test('opens the generated profile in a new tab', async ({ page, context }) => {
  await context.route('https://www.instagram.com/**', (route) => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><title>Profile navigation test</title>',
  }));
  await page.goto('/');
  await page.getByRole('button', { name: 'جرّب مثالاً' }).click();
  const newTab = context.waitForEvent('page');
  await page.getByRole('link', { name: 'فتح الملف الشخصي' }).click();
  const popup = await newTab;
  await popup.waitForLoadState();
  expect(popup.url()).toBe('https://www.instagram.com/instagram/');
  await popup.close();
});

for (const width of [320, 360, 768, 1024, 1920]) {
  test(`responsive layout fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const input = await page.getByRole('textbox').boundingBox();
    expect(input).not.toBeNull();
    expect(input!.x).toBeGreaterThanOrEqual(0);
    expect(input!.x + input!.width).toBeLessThanOrEqual(width);
    await page.getByRole('button', { name: 'جرّب مثالاً' }).click();
    await expect(page.getByRole('link', { name: 'فتح الملف الشخصي' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}