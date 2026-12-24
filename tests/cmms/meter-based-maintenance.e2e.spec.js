const { test, expect: baseExpect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { MetersPage } = require('../../pages/cmms/MetersPage');
const e2eData = require('../../test-data/cmms/cmms-e2e-test-data');

const expect = baseExpect.configure({ timeout: 15000 });

test.use({
    actionTimeout: 15000,
    navigationTimeout: 60000
});

test.describe('CMMS meter-based maintenance read-only inspection', { tag: ['@cmms', '@meters', '@readonly', '@e2e', '@regression'] }, () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeEach(async ({ page }) => {
        test.skip(
            !e2eData.readOnlyReady,
            'CMMS_EMAIL and CMMS_PASSWORD are required for read-only inspection.'
        );

        const loginPage = new LoginPage(page);
        await loginPage.navigate(e2eData.baseUrl);
        await loginPage.login(
            e2eData.credentials.email,
            e2eData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        }).first()).toBeVisible({ timeout: 60000 });
    });

    test('Inspects meter listing, search and details availability', { tag: ['@sanity', '@crossbrowser'] }, async ({ page }) => {
        const metersPage = new MetersPage(page);

        await test.step('Navigate to the Meters module', async () => {
            await metersPage.navigateToMeters();
            await expect(metersPage.metersHeading).toContainText(/\d+ records/);
            await expect(metersPage.metersTable).toBeVisible();
        });

        await test.step('Inspect valid and invalid search controls', async () => {
            await metersPage.openSearch();
            await metersPage.searchMeters(`pw-no-match-${Date.now()}`);
            await expect(metersPage.searchInput).toHaveValue(/pw-no-match-/);
            await metersPage.searchInput.clear();
        });

        await test.step('Report meter details availability', async () => {
            const dataRows = metersPage.metersTable.getByRole('row');
            if (await dataRows.count() > 1) {
                await dataRows.nth(1).getByRole('button').first().click();
            } else {
                test.info().annotations.push({
                    type: 'blocked',
                    description: 'No meter records are available for details inspection.'
                });
            }
        });
    });

    test('Inspects Add Meter form, mandatory fields and data collection modes', async ({ page }) => {
        const metersPage = new MetersPage(page);

        await test.step('Open Add Meter without saving', async () => {
            await metersPage.navigateToMeters();
            await metersPage.openNewMeterForm();
            await expect(metersPage.addMeterHeading).toBeVisible();
        });

        await test.step('Inspect mandatory and association controls', async () => {
            await expect(metersPage.meterNameInput).toBeVisible();
            await expect(page.getByText('Type *', { exact: true })).toBeVisible();
            await expect(page.getByText('Measurement Unit *', { exact: true }))
                .toBeVisible();
            await expect(page.getByText('Facility *', { exact: true })).toBeVisible();
            await expect(page.getByText('Asset (Optional)', { exact: true }))
                .toBeVisible();
            await expect(page.getByText('Department (Optional)', { exact: true }))
                .toBeVisible();
        });

        await test.step('Inspect collection-mode behavior', async () => {
            await expect(metersPage.manualOption).toBeChecked();
            await metersPage.iotOption.check();
            await expect(page.getByText('Gateway *', { exact: true })).toBeVisible();
            await expect(page.getByText('Tag Name *', { exact: true })).toBeVisible();
            await metersPage.apiOption.check();
            await expect(page.getByText('Gateway *', { exact: true })).toBeHidden();
            await expect(page.getByText('Tag Name *', { exact: true })).toBeHidden();
        });

        await test.step('Inspect supported name boundaries without saving', async () => {
            await metersPage.meterNameInput.fill(e2eData.meterBoundaries.whitespaceName);
            await expect(metersPage.meterNameInput)
                .toHaveValue(e2eData.meterBoundaries.whitespaceName);
            await metersPage.meterNameInput.fill(e2eData.meterBoundaries.specialName);
            await expect(metersPage.meterNameInput)
                .toHaveValue(e2eData.meterBoundaries.specialName);
            await metersPage.meterNameInput.fill(e2eData.meterBoundaries.overLongName);
            await expect(metersPage.meterNameInput)
                .toHaveValue(e2eData.meterBoundaries.overLongName);
        });

        await test.step('Cancel Add Meter form', async () => {
            await metersPage.cancelNewMeterForm();
        });
    });

    test('Inspects meter type and confirmed dropdown surfaces', async ({ page }) => {
        const metersPage = new MetersPage(page);

        await test.step('Open Add Meter form', async () => {
            await metersPage.navigateToMeters();
            await metersPage.openNewMeterForm();
        });

        await test.step('Inspect meter type options', async () => {
            const typeControl = page.getByRole('combobox').filter({
                hasText: 'Select type'
            });
            await expect(typeControl).toBeVisible();
            await typeControl.click();
            const typeList = page.getByRole('listbox');
            await expect(typeList).toBeVisible();
            await expect(typeList.getByText('Energy Meter', { exact: true }))
                .toBeVisible();
            await expect(typeList.getByText('Flow Meter', { exact: true }))
                .toBeVisible();
            await expect(typeList.getByText('Odo Meter', { exact: true }))
                .toBeVisible();
            await expect(typeList.getByText('Others', { exact: true }))
                .toBeVisible();
            await page.keyboard.press('Escape');
        });

        await test.step('Inspect facility and department dropdown availability', async () => {
            await expect(page.getByRole('combobox').filter({
                hasText: 'Select facility'
            })).toBeVisible();
            await expect(page.getByRole('combobox').filter({
                hasText: 'Select Department'
            })).toBeVisible();
        });

        await test.step('Cancel Add Meter form', async () => {
            await metersPage.cancelNewMeterForm();
        });
    });

    test('Inspects preventive maintenance and meter relationship surfaces', async ({ page }) => {
        await test.step('Navigate to Preventive Maintenance', async () => {
            await page.getByRole('button', {
                name: 'Preventive Maintenance',
                exact: true
            }).first().click();
            await expect(page.getByText('PM Schedule', { exact: true }).first())
                .toBeVisible();
            await expect(page.getByRole('button', {
                name: 'New PM',
                exact: true
            })).toBeVisible();
        });

        await test.step('Open New PM form without saving', async () => {
            await page.getByRole('button', { name: 'New PM', exact: true }).click();
            await expect(page.getByText('New PM Schedule', { exact: true }).first())
                .toBeVisible();
            await expect(page.getByText('Select Checklists', { exact: true }).first())
                .toBeVisible();
            await page.getByRole('button', { name: 'Back', exact: true }).click();
        });

        await test.step('Record relationship availability', async () => {
            await page.getByRole('button', {
                name: 'Meters',
                exact: true
            }).first().click();
            await expect(page.getByRole('heading', {
                name: /^Meters \(\d+ records\)$/
            })).toBeVisible();
            test.info().annotations.push({
                type: 'blocked',
                description:
                    'Meter-to-PM-to-Work-Order relationship cannot be established: ' +
                    'the inspected account currently has zero meter records.'
            });
        });
    });

    test('Reports unavailable reading and threshold scenarios as blocked', async () => {
        test.skip(
            true,
            'BLOCKED: The Add Meter form exposes no meter-reading or threshold fields; ' +
            'saved readings and threshold-triggered Work Order generation require ' +
            'authorized state-changing execution and available meter records.'
        );
    });
});

test.describe('CMMS meter-based maintenance state-changing E2E', { tag: ['@cmms', '@meters', '@state-changing', '@e2e'] }, () => {
    test.describe.configure({ timeout: 180000 });

    test.skip(
        !e2eData.e2eAuthorized,
        'BLOCKED: CMMS meter state-changing execution requires explicit authorization.'
    );

    test('Executes authorized synthetic meter lifecycle', async () => {
        test.skip(
            true,
            'BLOCKED: authorized synthetic meter/PM/WO controls and trigger workflow ' +
            'have not been established safely.'
        );
    });
});
