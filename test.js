const { chromium } = require('playwright');

(async () => {
    // Need to install browsers
    const { execSync } = require('child_process');
    console.log('Installing Playwright browsers...');
    execSync('npx playwright install --with-deps chromium');

    console.log('Starting server and tests...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Ensure fresh state
    await page.goto('http://localhost:8000');
    await page.evaluate(() => localStorage.clear());

    try {
        console.log('--- Registering Helper ---');
        await page.goto('http://localhost:8000');
        await page.click('#btn-role-helper');
        await page.fill('#register-name', 'Alice (Helper)');
        await page.click('#form-register button');

        await page.waitForSelector('#helper-welcome', { state: 'visible' });
        console.log('Helper registered successfully.');

        console.log('--- Adding Helper Availability ---');
        await page.fill('#avail-date', '2023-12-01');
        await page.fill('#avail-time', '10:00');
        await page.fill('#avail-location', 'Central Park');
        await page.click('#form-add-availability button');

        await page.waitForTimeout(500); // wait for api simulated delay
        const helperItems = await page.locator('#list-availabilities li').count();
        if (helperItems !== 1) throw new Error('Availability not added properly');
        console.log('Availability added successfully.');

        console.log('--- Logout Helper ---');
        await page.click('#nav-logout');

        console.log('--- Registering Needy ---');
        await page.click('#btn-role-needy');
        await page.fill('#register-name', 'Bob (Needy)');
        await page.click('#form-register button');

        await page.waitForSelector('#needy-welcome', { state: 'visible' });
        console.log('Needy registered successfully.');

        console.log('--- Adding Need ---');
        await page.fill('#need-date', '2023-12-01');
        await page.fill('#need-time', '10:00');
        await page.fill('#need-location', 'Central Park');
        await page.fill('#need-description', 'Need help crossing street');
        await page.click('#form-add-need button');

        await page.waitForTimeout(500);
        const needyItems = await page.locator('#list-needs li').count();
        if (needyItems !== 1) throw new Error('Need not added properly');
        console.log('Need added successfully.');

        console.log('--- Testing Matching ---');
        await page.click('#list-needs li button'); // Click "Find Helpers"

        await page.waitForSelector('#view-matches', { state: 'visible' });
        await page.waitForTimeout(500);

        const matchItems = await page.locator('#list-matches li').count();
        if (matchItems !== 1) throw new Error('Match not found!');

        const helperName = await page.textContent('#list-matches li strong');
        if (!helperName.includes('Alice')) throw new Error('Wrong helper matched');
        console.log('Helper matched successfully.');

        console.log('--- Accepting Match ---');
        // Handle alert
        page.on('dialog', dialog => dialog.accept());
        await page.click('#list-matches li button'); // Click "Accept Helper"

        await page.waitForSelector('#view-needy', { state: 'visible' });
        await page.waitForTimeout(500);

        const status = await page.textContent('#list-needs li .status-fulfilled');
        if (status !== 'FULFILLED') throw new Error('Status not updated to fulfilled');

        console.log('Match accepted and status updated successfully.');
        console.log('✅ ALL TESTS PASSED!');

    } catch (e) {
        console.error('❌ TEST FAILED:', e.message);
        process.exit(1);
    } finally {
        await browser.close();
    }
})();
