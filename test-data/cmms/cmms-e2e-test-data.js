require('dotenv').config();

const { randomUUID } = require('node:crypto');

const e2eAuthorized =
    String(process.env.CMMS_E2E_AUTHORIZED || '').toLowerCase() === 'true';

const requiredRoleVariables = [
    'CMMS_E2E_MANAGER_EMAIL',
    'CMMS_E2E_MANAGER_PASSWORD',
    'CMMS_E2E_TECHNICIAN_EMAIL',
    'CMMS_E2E_TECHNICIAN_PASSWORD'
];

const missingRoleVariables = requiredRoleVariables.filter(
    (name) => !process.env[name]
);

const credentialsReady =
    Boolean(process.env.CMMS_EMAIL) && Boolean(process.env.CMMS_PASSWORD);
const e2eReady = e2eAuthorized && credentialsReady;
const readOnlyReady = credentialsReady;
const roleAccountMode = missingRoleVariables.length === 0
    ? 'dedicated-role-accounts'
    : 'existing-authorized-account-or-incomplete-role-accounts';

function uniqueSuffix(length = 12) {
    return randomUUID().replace(/-/g, '').slice(0, length);
}

module.exports = Object.freeze({
    baseUrl: process.env.CMMS_BASE_URL || 'https://cmms.tamidas.com',
    credentials: Object.freeze({
        email: process.env.CMMS_EMAIL,
        password: process.env.CMMS_PASSWORD
    }),
    managerCredentials: Object.freeze({
        email: process.env.CMMS_E2E_MANAGER_EMAIL,
        password: process.env.CMMS_E2E_MANAGER_PASSWORD
    }),
    technicianCredentials: Object.freeze({
        email: process.env.CMMS_E2E_TECHNICIAN_EMAIL,
        password: process.env.CMMS_E2E_TECHNICIAN_PASSWORD
    }),
    e2eAuthorized,
    e2eReady,
    readOnlyReady,
    roleAccountMode,
    missingRoleVariables: Object.freeze(missingRoleVariables),
    createSyntheticWorkRequestData() {
        const suffix = uniqueSuffix();
        return {
            subject: `PW-E2E-WR-${suffix}`,
            description: 'Synthetic Playwright CMMS work request lifecycle record',
            priority: 'Medium',
            category: 'Abnormality'
        };
    },
    boundarySubjects: Object.freeze({
        whitespace: '   ',
        specialCharacters: '@#$%^&',
        overLong: 'PW'.repeat(150)
    }),
    meterBoundaries: Object.freeze({
        whitespaceName: '   ',
        specialName: '@#$%^&',
        overLongName: 'PW'.repeat(150),
        negativeReading: '-1',
        zeroReading: '0',
        decimalReading: '12.5',
        alphabeticReading: 'abc',
        specialReading: '@#$%'
    }),
    assetBoundaries: Object.freeze({
        whitespaceName: '   ',
        specialName: '@#$%^&',
        overLongName: 'PW'.repeat(150),
        invalidCode: '@#$%^&',
        overLongCode: 'AC'.repeat(150),
        overLongDescription: 'DESC'.repeat(150),
        overLongSearch: 'PW'.repeat(150)
    })
});
