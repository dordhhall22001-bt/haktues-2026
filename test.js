const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();

  try {
    // 1. Register a Helper and add an availability
    const helperPage = await context.newPage();
    await helperPage.goto('http://localhost:8000');

    // Register as helper
    await helperPage.fill('#reg-name', 'AliceHelper');
    await helperPage.selectOption('#reg-role', 'helper');
    await helperPage.click('#register-form button[type="submit"]');

    // Add availability
    await helperPage.waitForSelector('#add-availability-form', { state: 'visible' });
    await helperPage.fill('#avail-date', '2025-01-01');
    await helperPage.fill('#avail-time', '10:00');
    await helperPage.fill('#avail-location', 'Library');
    await helperPage.click('#add-availability-form button[type="submit"]');

    // Ensure availability is listed
    await helperPage.waitForSelector('#helper-schedule-list .helper-item');
    console.log('Helper registered and availability added.');

    // 2. Register a Seeker and create a need
    const seekerPage = await context.newPage();
    await seekerPage.goto('http://localhost:8000');

    // Clear localStorage for the seeker context just to be safe they aren't logged in
    await seekerPage.evaluate(() => {
        localStorage.removeItem('helpconnect_current_user');
    });
    await seekerPage.reload();

    // Register as seeker
    await seekerPage.fill('#reg-name', 'BobSeeker');
    await seekerPage.selectOption('#reg-role', 'seeker');
    await seekerPage.click('#register-form button[type="submit"]');

    // Create Need
    await seekerPage.waitForSelector('#request-help-form', { state: 'visible' });
    await seekerPage.fill('#req-date', '2025-01-01');
    await seekerPage.fill('#req-time', '10:00');
    await seekerPage.fill('#req-location', 'Library');
    await seekerPage.fill('#req-description', 'Need help with reading');
    await seekerPage.click('#request-help-form button[type="submit"]');

    // Ensure need is listed
    await seekerPage.waitForSelector('#seeker-requests-list li');
    console.log('Seeker registered and need created.');

    // 3. Match and Assign Helper
    // Add event listener to capture alert message
    seekerPage.on('dialog', async dialog => {
        console.log(`Dialog message: ${dialog.message()}`);
        await dialog.accept();
    });

    await seekerPage.click('#seeker-requests-list .helper-action-btn:has-text("Find Matches")');

    // Wait for matching view and assert helper is shown
    await seekerPage.waitForSelector('#matching-helpers-list .helper-item', { state: 'visible' });
    const matchText = await seekerPage.textContent('#matching-helpers-list .helper-item');
    if (!matchText.includes('AliceHelper')) {
        throw new Error(`Expected 'AliceHelper' in matching list, found: ${matchText}`);
    }
    console.log('Match successfully found.');

    // Click 'Choose Helper'
    await seekerPage.click('#matching-helpers-list .helper-action-btn:has-text("Choose Helper")');

    // Wait to return to seeker dashboard and assert assigned status
    await seekerPage.waitForSelector('#seeker-dashboard', { state: 'visible' });

    // Add small delay to allow DOM to update after alert
    await seekerPage.waitForTimeout(500);

    const needStatus = await seekerPage.textContent('#seeker-requests-list li');
    if (!needStatus.includes('Assigned to AliceHelper')) {
        throw new Error(`Expected need to be 'Assigned to AliceHelper', found: ${needStatus}`);
    }

    console.log('All tests passed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
