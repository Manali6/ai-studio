import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('AI Studio E2E Flow', () => {
    test('complete user journey: signup → login → upload → generate → view history → restore', async ({
        page,
    }) => {
        const timestamp = Date.now();
        const testEmail = `test${timestamp}@example.com`;
        const testPassword = 'Password123!';
        const testName = 'E2E Test User';

        // 1. Navigate to signup page
        await page.goto('/signup');
        await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();

        // 2. Sign up
        await page.getByLabel(/full name/i).fill(testName);
        await page.getByLabel(/email address/i).fill(testEmail);
        await page.getByLabel(/^password/i).fill(testPassword);
        await page.getByRole('button', { name: /sign up/i }).click();

        // 3. Should redirect to studio after successful signup
        await expect(page).toHaveURL('/studio');
        await expect(page.getByText(new RegExp(testName, 'i'))).toBeVisible();

        // 4. Upload an image
        const testImagePath = path.join(__dirname, 'fixtures', 'test-image.jpg');

        // Create test image if it doesn't exist
        const fs = await import('fs');
        const fixturesDir = path.join(__dirname, 'fixtures');
        if (!fs.existsSync(fixturesDir)) {
            fs.mkdirSync(fixturesDir, { recursive: true });
        }
        if (!fs.existsSync(testImagePath)) {
            // Create a minimal JPEG file
            fs.writeFileSync(testImagePath, Buffer.from([
                0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46,
                0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
                0x00, 0x01, 0x00, 0x00, 0xff, 0xd9
            ]));
        }

        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles(testImagePath);

        // 5. Wait for image preview
        await expect(page.getByAltText(/upload preview/i)).toBeVisible();

        // 6. Enter prompt
        const testPrompt = 'A beautiful sunset over mountains';
        await page.getByLabel(/text prompt/i).fill(testPrompt);

        // 7. Select style
        await page.getByLabel(/art style/i).selectOption('realistic');

        // 8. Click generate
        await page.getByRole('button', { name: /^generate$/i }).click();

        // 9. Wait for loading state
        await expect(page.getByText(/generating/i)).toBeVisible({
            timeout: 2000,
        });

        // 10. Wait for result (with timeout for potential retries)
        await expect(
            page.getByText(/generation complete/i).or(page.getByText(/generation failed/i))
        ).toBeVisible({ timeout: 30000 });

        // 11. If it failed, try retry (simulate the 20% error rate)
        const maxRetries = 3;
        for (let i = 0; i < maxRetries; i++) {
            const failed = await page.getByText(/generation failed/i).isVisible().catch(() => false);
            if (failed) {
                await page.getByRole('button', { name: /retry/i }).click();
                await expect(
                    page.getByText(/generation complete/i).or(page.getByText(/generation failed/i))
                ).toBeVisible({ timeout: 30000 });
            } else {
                break;
            }
        }

        // 12. Check that generation appears in history
        await expect(page.getByText(/recent generations/i)).toBeVisible();
        await expect(page.getByText(testPrompt)).toBeVisible();

        // 13. Test restore functionality
        // Click on a history item
        const historyItem = page.locator('[data-testid="history-item"]').first();
        if (await historyItem.isVisible()) {
            await historyItem.click();

            // Verify prompt is restored
            const promptInput = page.getByLabel(/text prompt/i);
            await expect(promptInput).toHaveValue(testPrompt);
        }

        // 14. Logout
        await page.getByRole('button', { name: /logout/i }).click();
        await expect(page).toHaveURL('/login');

        // 15. Login again
        await page.getByLabel(/email address/i).fill(testEmail);
        await page.getByLabel(/password/i).fill(testPassword);
        await page.getByRole('button', { name: /log in/i }).click();

        // 16. Should return to studio with history preserved
        await expect(page).toHaveURL('/studio');
        await expect(page.getByText(/recent generations/i)).toBeVisible();
    });

    test('should handle abort functionality', async ({ page }) => {
        // Login with existing user or create new one
        const timestamp = Date.now();
        const testEmail = `abort${timestamp}@example.com`;

        await page.goto('/signup');
        await page.getByLabel(/full name/i).fill('Abort Test');
        await page.getByLabel(/email address/i).fill(testEmail);
        await page.getByLabel(/^password/i).fill('Password123!');
        await page.getByRole('button', { name: /sign up/i }).click();

        await expect(page).toHaveURL('/studio');

        // Upload image
        const testImagePath = path.join(__dirname, 'fixtures', 'test-image.jpg');
        await page.locator('input[type="file"]').setInputFiles(testImagePath);

        await page.getByLabel(/text prompt/i).fill('Test abort');
        await page.getByRole('button', { name: /^generate$/i }).click();

        // Wait for generating state
        await expect(page.getByText(/generating/i)).toBeVisible();

        // Click abort
        await page.getByRole('button', { name: /abort/i }).click();

        // Should return to ready state
        await expect(page.getByText(/generating/i)).not.toBeVisible();
        await expect(page.getByRole('button', { name: /^generate$/i })).toBeVisible();
    });

    test('should validate form inputs', async ({ page }) => {
        const timestamp = Date.now();
        const testEmail = `validation${timestamp}@example.com`;

        await page.goto('/signup');
        await page.getByLabel(/full name/i).fill('Validation Test');
        await page.getByLabel(/email address/i).fill(testEmail);
        await page.getByLabel(/^password/i).fill('Password123!');
        await page.getByRole('button', { name: /sign up/i }).click();

        await expect(page).toHaveURL('/studio');

        // Try to generate without image
        await page.getByLabel(/text prompt/i).fill('Test prompt');
        const generateButton = page.getByRole('button', { name: /^generate$/i });

        // Button should be disabled without image
        await expect(generateButton).toBeDisabled();

        // Upload image
        const testImagePath = path.join(__dirname, 'fixtures', 'test-image.jpg');
        await page.locator('input[type="file"]').setInputFiles(testImagePath);

        // Clear prompt
        await page.getByLabel(/text prompt/i).clear();

        // Button should still be disabled without prompt
        await expect(generateButton).toBeDisabled();

        // Fill prompt
        await page.getByLabel(/text prompt/i).fill('Valid prompt');

        // Now button should be enabled
        await expect(generateButton).toBeEnabled();
    });

    test('should handle login errors', async ({ page }) => {
        await page.goto('/login');

        // Try invalid credentials
        await page.getByLabel(/email address/i).fill('nonexistent@example.com');
        await page.getByLabel(/password/i).fill('WrongPassword123!');
        await page.getByRole('button', { name: /log in/i }).click();

        // Should show error
        await expect(page.getByText(/invalid/i)).toBeVisible();
    });

    test('should navigate between pages', async ({ page }) => {
        await page.goto('/login');

        // Click signup link
        await page.getByRole('link', { name: /sign up/i }).click();
        await expect(page).toHaveURL('/signup');

        // Click login link
        await page.getByRole('link', { name: /log in/i }).click();
        await expect(page).toHaveURL('/login');
    });
});
