class PartsPage {
    constructor(page) {
        this.page = page;
        this.partsHeading = page.getByRole('heading', {
            name: /^Spare Parts \(\d+ records\)$/
        });
        this.partsTable = page.getByRole('table');
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByPlaceholder('Search name or SKU...');
        this.chooseColumnsButton = page.locator(
            'button:has(svg.lucide-columns2)'
        ).first();
        this.filterButton = page.locator('button:has(svg.lucide-filter)').first();
        this.filtersHeading = page.getByRole('heading', {
            name: 'Filters',
            exact: true
        });
        this.addFilterButton = page.getByRole('button', {
            name: 'Add filter',
            exact: true
        });
        this.chooseColumnsHeading = page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        });
        this.addPartButton = page.getByRole('button', {
            name: 'Part',
            exact: true
        });
        this.addPartHeading = page.getByRole('heading', {
            name: 'Add Part',
            exact: true
        });
        this.partNameInput = page.getByLabel('Part Name', { exact: false });
        this.skuInput = page.getByPlaceholder('Enter or search SKU');
        this.categoryInput = page.getByRole('combobox', { name: 'Category', exact: true });
        this.typeInput = page.getByPlaceholder('Enter type');
        this.unitInput = page.getByRole('combobox', { name: 'Unit of Measure', exact: true });
        this.countInput = page.getByRole('spinbutton', {
            name: 'Count',
            exact: true
        });
        this.thresholdCountInput = page.getByRole('spinbutton', {
            name: 'Threshold Count',
            exact: true
        });
        this.costPerPieceInput = page.getByRole('spinbutton', {
            name: 'Cost Per Piece',
            exact: true
        });
        this.nextStepButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.batchCodeInput = page.getByPlaceholder('Enter batchId');
        this.qrCodeInput = page.getByPlaceholder('Enter QR Code');
        this.createPartButton = page.getByRole('button', {
            name: 'Create Part',
            exact: true
        });
        this.facilitySelector = page.getByRole('radio').first();
        this.itemsPerPageSelector = page.getByRole('combobox').last();
        this.previousPageButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.nextPageButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
    }

    async navigateToParts() {
        await this.page.getByRole('button', {
            name: 'Spare Parts',
            exact: true
        }).first().click();
        await this.partsHeading.waitFor({ state: 'visible' });
        await this.partsTable.waitFor({ state: 'visible' });
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible())) {
            await this.searchButton.click();
        }
        await this.searchInput.waitFor({ state: 'visible' });
    }

    async searchParts(query) {
        await this.openSearch();
        await this.searchInput.fill(query);
    }

    async openFilters() {
        await this.filterButton.click();
        await this.filtersHeading.waitFor({ state: 'visible' });
    }

    async openColumnChooser() {
        await this.chooseColumnsButton.click();
        await this.chooseColumnsHeading.waitFor({ state: 'visible' });
    }

    async openNewPartForm() {
        await this.addPartButton.click();
        await this.addPartHeading.waitFor({ state: 'visible' });
    }

    async navigateToManufacturerStep() {
        await this.skuInput.fill(`PW-${Date.now()}`);
        await this.partNameInput.fill(`pw-inspection-part-${Date.now()}`);
        await this.typeInput.fill('Synthetic test type');
        await this.categoryInput.click();
        await this.page.getByRole('option').first().click();
        await this.unitInput.click();
        await this.page.getByRole('option').first().click();
        await this.countInput.fill('1');
        await this.thresholdCountInput.fill('0');
        await this.costPerPieceInput.fill('0');
        await this.nextStepButton.click();
        await this.batchCodeInput.waitFor({ state: 'visible' });
    }
}

module.exports = { PartsPage };
