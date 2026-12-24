class AssetsPage {
    constructor(page) {
        this.page = page;
        this.assetsHeading = page.getByRole('heading', {
            name: /^All \(\d+ assets/
        });
        this.assetTable = page.getByRole('table');
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByPlaceholder(
            'Search name, QR, serial no., facility, location...'
        );
        this.chooseColumnsButton = page.locator(
            'button:has(svg.lucide-columns2)'
        ).first();
        this.filterButton = page.locator('button:has(svg.lucide-filter)').first();
        this.addAssetButton = page.getByRole('button', {
            name: 'Asset',
            exact: true
        });
        this.createAssetHeading = page.getByRole('heading', {
            name: 'Create New Asset',
            exact: true
        });
        this.assetNameInput = page.getByLabel('Asset Name *');
        this.categoryButton = page.getByRole('button', {
            name: 'Select category',
            exact: true
        });
        this.parentAssetButton = page.getByRole('combobox').filter({
            hasText: 'Select parent asset'
        });
        this.facilitySelector = page.locator(
            'label[for="facId"] + button[role="combobox"]'
        );
        this.locationButton = page.getByRole('button', {
            name: 'Select Location',
            exact: true
        });
        this.assetTypeButton = page.getByRole('button', {
            name: 'Select types',
            exact: true
        });
        this.serialNumberInput = page.getByLabel('Serial Number');
        this.qrCodeInput = page.getByPlaceholder('Enter QR code');
        this.descriptionInput = page.getByLabel('Description');
        this.nextStepButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.previousStepButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.createAssetButton = page.getByRole('button', {
            name: 'Create Asset',
            exact: true
        });
        this.updateAssetButton = page.getByRole('button', {
            name: 'Update',
            exact: true
        });
        this.cancelEditButton = page.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
    }

    async navigateToAssets() {
        await this.page.getByRole('button', {
            name: 'Assets',
            exact: true
        }).first().click();
        await this.waitForAssetListReady();
    }

    async waitForAssetListReady(timeout = 30000) {
        const readinessHandle = await this.page.waitForFunction(() => {
            if (/\/login(?:[/?#]|$)/.test(window.location.pathname)) {
                return 'authenticated';
            }

            const rows = [...document.querySelectorAll('table tbody tr')];
            const hasAssetRow = rows.some(row =>
                [...row.querySelectorAll('td')].some(cell =>
                    cell.textContent.trim().length > 0
                )
            );
            if (hasAssetRow) {
                return 'rows';
            }

            const bodyText = document.body.innerText || '';
            if (/no\s+(assets|records|results)|0\s+assets/i.test(bodyText)) {
                return 'empty';
            }

            const heading = [...document.querySelectorAll('h1')]
                .find(element => /^All\s*\(\s*0\s+assets/i.test(element.innerText));
            return heading ? 'empty' : false;
        }, undefined, { timeout });
        const state = await readinessHandle.jsonValue();
        if (state === 'authenticated') {
            throw new Error(
                'Authentication redirected to login while waiting for the Assets page.'
            );
        }
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible())) {
            await this.searchButton.click();
        }
        await this.searchInput.waitFor({ state: 'visible' });
    }

    async searchAssets(query) {
        await this.openSearch();
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.openSearch();
        await this.searchInput.fill('');
        await this.page.getByRole('table').waitFor({ state: 'visible' });
    }

    async openColumnChooser() {
        await this.chooseColumnsButton.click();
        await this.page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        }).waitFor({ state: 'visible' });
    }

    async openFilterControls() {
        await this.filterButton.click();
    }

    async closeDialog() {
        const toggleButton = this.page.getByRole('button', {
            name: 'Add New Asset',
            exact: true
        });
        if (await toggleButton.isVisible()) {
            await toggleButton.click();
        } else {
            await this.page.keyboard.press('Escape');
        }
    }

    async openNewAssetForm() {
        await this.addAssetButton.click();
        await this.createAssetHeading.waitFor({ state: 'visible' });
    }

    async selectFirstFacility() {
        await this.facilitySelector.click();
        const firstOption = this.page.getByRole('option').first();
        await firstOption.waitFor({ state: 'visible' });
        await firstOption.click();
    }

    async fillBasicDetails(asset) {
        await this.assetNameInput.fill(asset.name);
        await this.serialNumberInput.fill(asset.serialNumber);
        await this.qrCodeInput.fill(asset.qrCode);
        await this.descriptionInput.fill(asset.description);
    }

    async continueToNextStep() {
        await this.nextStepButton.click();
    }

    async returnToPreviousStep() {
        await this.previousStepButton.click();
    }

    async openFirstAssetDetails() {
        const assetButton = this.assetTable.getByRole('row').nth(1)
            .getByRole('cell').nth(1)
            .getByRole('button');
        const editButton = this.page.getByRole('button', {
            name: 'Edit',
            exact: true
        });
        await assetButton.click();
        try {
            await editButton.waitFor({ state: 'visible', timeout: 15000 });
        } catch {
            await assetButton.waitFor({ state: 'visible', timeout: 15000 });
            await assetButton.click();
            await editButton.waitFor({ state: 'visible', timeout: 60000 });
        }
    }

    async openAssetEditForm() {
        await this.page.getByRole('button', {
            name: 'Edit',
            exact: true
        }).click();
    }

    async cancelAssetEdit() {
        await this.cancelEditButton.click();
    }

    async cancelCreateAsset() {
        await this.page.getByRole('button', {
            name: 'Assets',
            exact: true
        }).first().click();
        await this.assetTable.waitFor({ state: 'visible' });
    }
}

module.exports = { AssetsPage };
