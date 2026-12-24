const { test, expect: baseExpect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { AssetsPage } = require('../../pages/cmms/AssetsPage');
const { FacilitiesPage } = require('../../pages/cmms/FacilitiesPage');
const { WorkOrdersPage } = require('../../pages/cmms/WorkOrdersPage');
const e2eData = require('../../test-data/cmms/cmms-e2e-test-data');

const expect = baseExpect.configure({ timeout: 15000 });

test.use({
    actionTimeout: 15000,
    navigationTimeout: 60000
});

test.describe('CMMS Asset Lifecycle read-only inspection', { tag: ['@cmms', '@assets', '@readonly', '@e2e', '@regression'] }, () => {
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

    test('Inspects asset listing, search and existing asset details', { tag: ['@sanity', '@crossbrowser'] }, async ({ page }) => {
        const assetsPage = new AssetsPage(page);

        await test.step('Navigate to Assets and verify the listing', async () => {
            await assetsPage.navigateToAssets();
            await expect(page.getByText(/^All \(\d+ assets · \d+ sub-assets\)$/))
                .toBeVisible();
            await expect(assetsPage.assetTable).toBeVisible();
        });

        await test.step('Inspect valid partial and invalid search behavior', async () => {
            await assetsPage.openSearch();
            await assetsPage.searchAssets('Customer');
            await expect(assetsPage.searchInput).toHaveValue('Customer');
            await assetsPage.clearSearch();
            await assetsPage.searchAssets(`pw-no-match-${Date.now()}`);
            await expect(assetsPage.searchInput).toHaveValue(/pw-no-match-/);
            await assetsPage.clearSearch();
            await assetsPage.searchAssets(e2eData.assetBoundaries.overLongSearch);
            await expect(assetsPage.searchInput)
                .toHaveValue(e2eData.assetBoundaries.overLongSearch);
            await assetsPage.clearSearch();
            await expect.poll(
                () => assetsPage.assetTable.getByRole('row').count(),
                { timeout: 60000 }
            ).toBeGreaterThan(1);
        });

        await test.step('Open existing asset details', async () => {
            await assetsPage.openFirstAssetDetails();
            await expect(page.getByRole('button', { name: 'Edit', exact: true }))
                .toBeVisible({ timeout: 60000 });
            await expect(page.locator('body')).toContainText(/Asset Name/i);
        });

        await test.step('Inspect asset maintenance history tabs', async () => {
            const workOrderHistory = page.locator('button').filter({
                hasText: 'WORK ORDER HISTORY'
            }).first();
            await workOrderHistory.click();
            await expect(page.getByText(/No Workorder Created|Work Order/i).first())
                .toBeVisible();

            const pmHistory = page.locator('button').filter({
                hasText: 'PM HISTORY'
            }).first();
            await pmHistory.click();
            await expect(page.locator('body')).toContainText(/No PM created/i);
        });
    });

    test('Inspects Add Asset wizard fields, boundaries and cancel behavior', async ({ page }) => {
        const assetsPage = new AssetsPage(page);

        await test.step('Open Add Asset form', async () => {
            await assetsPage.navigateToAssets();
            await assetsPage.openNewAssetForm();
            await expect(assetsPage.createAssetHeading).toBeVisible();
        });

        await test.step('Inspect basic fields and navigation controls', async () => {
            await expect(assetsPage.assetNameInput).toBeVisible();
            await expect(assetsPage.categoryButton).toBeVisible();
            await expect(assetsPage.parentAssetButton).toBeVisible();
            await expect(assetsPage.facilitySelector).toBeVisible();
            await expect(assetsPage.locationButton).toBeVisible();
            await expect(assetsPage.assetTypeButton).toBeVisible();
            await expect(assetsPage.serialNumberInput).toBeVisible();
            await expect(assetsPage.qrCodeInput).toBeVisible();
            await expect(assetsPage.descriptionInput).toBeVisible();
            await expect(assetsPage.previousStepButton).toBeVisible();
            await expect(assetsPage.nextStepButton).toBeVisible();
        });

        await test.step('Inspect unsaved name, code and description boundaries', async () => {
            await assetsPage.assetNameInput.fill(
                e2eData.assetBoundaries.whitespaceName
            );
            await expect(assetsPage.assetNameInput)
                .toHaveValue(e2eData.assetBoundaries.whitespaceName);
            await assetsPage.assetNameInput.fill(
                e2eData.assetBoundaries.specialName
            );
            await expect(assetsPage.assetNameInput)
                .toHaveValue(e2eData.assetBoundaries.specialName);
            await assetsPage.assetNameInput.fill(
                e2eData.assetBoundaries.overLongName
            );
            await expect(assetsPage.assetNameInput)
                .toHaveValue(e2eData.assetBoundaries.overLongName);
            await assetsPage.qrCodeInput.fill(e2eData.assetBoundaries.invalidCode);
            await expect(assetsPage.qrCodeInput)
                .toHaveValue(e2eData.assetBoundaries.invalidCode);
            await assetsPage.descriptionInput.fill(
                e2eData.assetBoundaries.overLongDescription
            );
            await expect(assetsPage.descriptionInput)
                .toHaveValue(e2eData.assetBoundaries.overLongDescription);
        });

        await test.step('Cancel Asset creation through navigation', async () => {
            await assetsPage.cancelCreateAsset();
        });
    });

    test('Inspects facility association and existing facility options', async ({ page }) => {
        const assetsPage = new AssetsPage(page);
        const facilitiesPage = new FacilitiesPage(page);

        await test.step('Inspect facilities module', async () => {
            await facilitiesPage.navigateToFacilities();
            await expect(facilitiesPage.heading).toBeVisible();
            await expect.poll(
                () => facilitiesPage.getFacilityCardCount(),
                { timeout: 30000 }
            ).toBeGreaterThan(0);
        });

        await test.step('Inspect facility control in Add Asset', async () => {
            await assetsPage.navigateToAssets();
            await assetsPage.openNewAssetForm();
            await expect(assetsPage.facilitySelector).toBeVisible();
            await assetsPage.facilitySelector.click();
            await expect(page.getByRole('option').first()).toBeVisible();
            await page.keyboard.press('Escape');
            await assetsPage.cancelCreateAsset();
        });
    });

    test('Inspects Work Order create controls for Asset association', async ({ page }) => {
        const workOrdersPage = new WorkOrdersPage(page);

        await test.step('Navigate to Work Orders', async () => {
            await workOrdersPage.navigateToWorkOrders();
            await expect(workOrdersPage.workOrdersTable).toBeVisible();
        });

        await test.step('Open Work Order create surface without saving', async () => {
            await workOrdersPage.openNewWorkOrderForm();
            await expect(page.getByText(/Create New Work Order|Select a Template/i)
                .first()).toBeVisible();
            await expect(page.getByText('Facility', { exact: true }).first())
                .toBeVisible();
            await expect(page.getByRole('button', {
                name: 'Select Assets',
                exact: true
            })).toBeVisible();
        });

        await test.step('Cancel or leave Work Order create surface', async () => {
            await workOrdersPage.closeDialog();
            await workOrdersPage.navigateToWorkOrders();
        });
    });
});

test.describe('CMMS Asset Lifecycle state-changing E2E', { tag: ['@cmms', '@assets', '@state-changing', '@e2e'] }, () => {
    test.describe.configure({ timeout: 180000 });

    test.skip(
        !e2eData.e2eAuthorized,
        'BLOCKED: state-changing Asset Lifecycle execution requires explicit ' +
        'CMMS_E2E_AUTHORIZED=true and a dedicated authorized test environment.'
    );

    test('Executes complete synthetic Asset Lifecycle', async () => {
        test.skip(
            true,
            'BLOCKED: complete Asset/WO lifecycle permissions and controls were not ' +
            'established safely; incomplete lifecycle placeholders are not executed.'
        );
    });
});
