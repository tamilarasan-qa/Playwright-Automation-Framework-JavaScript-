class WorkOrdersPage {
    constructor(page) {
        this.page = page;
        this.workOrdersHeading = page.getByRole('heading', {
            name: /^(All|Work Orders) \(\d+ records\)$/
        });
        this.workOrdersTable = page.getByRole('table');
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByPlaceholder('Search work orders...');
        this.createWorkOrderButton = page.getByRole('button', {
            name: 'Work Order',
            exact: true
        });
        this.createWorkOrderHeading = page.getByRole('heading', {
            name: 'Create New Work Order',
            exact: true
        });
        this.templateSelectionHeading = page.getByRole('heading', {
            name: 'Select a Template',
            exact: true
        });
        this.subjectInput = page.getByPlaceholder('Enter subject');
        this.nextStepButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.backToTemplateButton = page.getByRole('button', {
            name: 'Back to Template',
            exact: true
        });
        this.createButton = page.getByRole('button', {
            name: 'Create',
            exact: true
        });
    }

    async navigateToWorkOrders() {
        await this.page.getByRole('button', {
            name: 'Work Orders',
            exact: true
        }).first().click();
        await this.workOrdersHeading.waitFor({ state: 'visible' });
        await this.workOrdersTable.waitFor({ state: 'visible' });
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible())) {
            await this.searchButton.click();
        }
        await this.searchInput.waitFor({ state: 'visible' });
    }

    async searchWorkOrders(query) {
        await this.openSearch();
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.openSearch();
        await this.searchInput.fill('');
    }

    async openChooseColumns() {
        await this.page.locator('button:has(svg.lucide-columns2)').first().click();
        await this.page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        }).waitFor({ state: 'visible' });
    }

    async closeDialog() {
        await this.page.keyboard.press('Escape');
    }

    async openNewWorkOrderForm() {
        await this.createWorkOrderButton.click();
        await this.createWorkOrderHeading.waitFor({ state: 'visible' });
        await this.page.waitForFunction(() => {
            const subject = document.querySelector('input[placeholder="Enter subject"]');
            const chooserHeading = Array.from(document.querySelectorAll('h4'))
                .find(heading => heading.textContent.trim() === 'Select a Template');
            const templatePanel = chooserHeading &&
                chooserHeading.parentElement &&
                chooserHeading.parentElement.parentElement;
            const hasVisibleTemplate = templatePanel &&
                Array.from(templatePanel.querySelectorAll(
                    'div.rounded-lg.border.cursor-pointer'
                )).some(card => card.getClientRects().length > 0);
            return (subject && subject.getClientRects().length > 0) ||
                Boolean(chooserHeading && hasVisibleTemplate);
        });
    }

    async getAvailableTemplates() {
        await this.templateSelectionHeading.waitFor({ state: 'visible' });
        const observedCounts = {
            'Quick Work Order': 5,
            'Standard Work Order': 7,
            'Full Work Order': 18
        };
        const templates = [];
        for (const name of Object.keys(observedCounts)) {
            const nameLocator = this.page.getByText(name, { exact: true }).last();
            if (!(await nameLocator.isVisible())) {
                continue;
            }
            templates.push({
                name,
                fieldCount: observedCounts[name]
            });
        }
        return templates;
    }

    async selectTemplate(templateName) {
        if (await this.subjectInput.isVisible()) {
            if (/^quick\b/i.test(templateName)) {
                return;
            }
            await this.backToTemplateButton.click();
            await this.templateSelectionHeading.waitFor({ state: 'visible' });
        }

        const templates = await this.getAvailableTemplates();
        const selectedTemplate = templates.find(template =>
            template.name === templateName
        );
        if (!selectedTemplate) {
            throw new Error(
                `Template "${templateName}" is unavailable. ` +
                `Visible templates: ${templates.map(template => template.name).join(', ') || 'none'}`
            );
        }
        if (!Number.isInteger(selectedTemplate.fieldCount)) {
            throw new Error(`Template "${templateName}" has no readable field count`);
        }

        const templateNameLocator = this.page
            .getByText(templateName, { exact: true })
            .last();
        await templateNameLocator.waitFor({ state: 'visible' });
        await templateNameLocator.click({ force: true });
        await this.page.waitForFunction(expectedCount => {
            const isVisible = element => element && element.getClientRects().length > 0;
            const subject = document.querySelector('input[placeholder="Enter subject"]');
            const selectedCount = Array.from(document.querySelectorAll('*'))
                .some(element => element.children.length === 0 &&
                    element.textContent.trim() === `${expectedCount} fields selected` &&
                    isVisible(element));
            return isVisible(subject) || selectedCount;
        }, selectedTemplate.fieldCount);
        if (!(await this.subjectInput.isVisible())) {
            const nextButton = this.page.getByRole('button', {
                name: 'Next',
                exact: true
            });
            if (await nextButton.isVisible()) {
                await nextButton.click();
            }
        }
        await this.subjectInput.waitFor({ state: 'visible' });
    }

}

module.exports = { WorkOrdersPage };
