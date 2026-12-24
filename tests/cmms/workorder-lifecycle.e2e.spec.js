const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { WorkRequestsPage } = require('../../pages/cmms/WorkRequestsPage');
const { WorkOrdersPage } = require('../../pages/cmms/WorkOrdersPage');
const { ChecklistsPage } = require('../../pages/cmms/ChecklistsPage');
const e2eData = require('../../test-data/cmms/cmms-e2e-test-data');

test.describe('CMMS Work Order Lifecycle read-only permission inspection', { tag: ['@cmms', '@workorders', '@readonly', '@e2e', '@regression'] }, () => {
    test.describe.configure({ timeout: 180000 });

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

    test('Inspects lifecycle surfaces, forms and available record actions', { tag: ['@sanity', '@crossbrowser'] }, async ({ page }) => {
        const workRequestsPage = new WorkRequestsPage(page);
        const workOrdersPage = new WorkOrdersPage(page);
        const checklistsPage = new ChecklistsPage(page);

        await test.step('Work Request navigation and create form', async () => {
            await workRequestsPage.navigateToWorkRequests();
            await expect(workRequestsPage.heading).toBeVisible();
            await expect(workRequestsPage.table).toBeVisible();
            await workRequestsPage.openCreateForm();
            await expect(workRequestsPage.subjectInput).toBeVisible();
            await expect(workRequestsPage.submitButton).toBeVisible();

            await workRequestsPage.subjectInput.fill(e2eData.boundarySubjects.whitespace);
            await expect(workRequestsPage.subjectInput).toHaveValue(
                e2eData.boundarySubjects.whitespace
            );
            await workRequestsPage.subjectInput.fill(
                e2eData.boundarySubjects.specialCharacters
            );
            await expect(workRequestsPage.subjectInput).toHaveValue(
                e2eData.boundarySubjects.specialCharacters
            );
            await workRequestsPage.subjectInput.fill(
                e2eData.boundarySubjects.overLong
            );
            await expect(workRequestsPage.subjectInput).toHaveValue(
                e2eData.boundarySubjects.overLong
            );
            await workRequestsPage.cancelCreate();
        });

        await test.step('Work Request existing-record actions', async () => {
            const firstRow = workRequestsPage.table.getByRole('row').nth(1);
            if (await firstRow.count()) {
                await firstRow.getByRole('button').last().click();
                const editAction = page.getByRole('menuitem', {
                    name: 'Edit',
                    exact: true
                });
                if (await editAction.count()) {
                    await expect(editAction).toBeVisible();
                }
                await expect(page.getByRole('menuitem', {
                    name: 'Delete',
                    exact: true
                })).toBeVisible();
                await page.keyboard.press('Escape');
            }
        });

        await test.step('Work Order navigation and create surface', async () => {
            await workOrdersPage.navigateToWorkOrders();
            await expect(workOrdersPage.workOrdersHeading).toBeVisible();
            await expect(workOrdersPage.workOrdersTable).toBeVisible();
            await workOrdersPage.openNewWorkOrderForm();
            await expect(workOrdersPage.createWorkOrderHeading).toBeVisible();
            if (await workOrdersPage.subjectInput.isVisible()) {
                await expect(workOrdersPage.subjectInput).toBeVisible();
            } else {
                await expect(workOrdersPage.templateSelectionHeading).toBeVisible();
            }
        });

        await test.step('Checklist navigation and create entry point', async () => {
            await checklistsPage.navigateToChecklists();
            await expect(checklistsPage.checklistsHeading).toBeVisible();
            await expect(checklistsPage.addButton).toBeVisible();
        });

        await test.step('Lifecycle actions requiring records or roles are reported blocked', async () => {
            const approvalNames = [
                'Approve',
                'Submit for Review',
                'Assign',
                'Execute',
                'Close',
                'Complete'
            ];
            for (const name of approvalNames) {
                await expect(page.getByRole('button', { name, exact: true }))
                    .toHaveCount(0);
            }
        });
    });
});

test.describe('CMMS Work Order Lifecycle state-changing E2E', { tag: ['@cmms', '@workorders', '@state-changing', '@e2e'] }, () => {
    test.describe.configure({ timeout: 180000 });

    test.skip(
        !e2eData.e2eReady,
        'BLOCKED: State-changing execution requires CMMS_E2E_AUTHORIZED=true ' +
        'and an explicitly authorized dedicated test environment. Separate role ' +
        'accounts are optional if the existing authorized account legitimately ' +
        'supports multiple lifecycle actions.'
    );

    test('Completes the synthetic lifecycle with the authorized account', async () => {
        test.skip(
            true,
            'BLOCKED: Lifecycle controls/status transitions have not been established ' +
            'safely enough for submit, assign, approve, execute or close operations.'
        );
    });
});
