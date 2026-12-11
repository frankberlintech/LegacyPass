// scripts/seedBanks.js
require('dotenv').config();
const { connectDB } = require('../db');
const LegalResource = require('../models/LegalResource');

async function seed() {
    await connectDB();

    console.log('🧹 Clearing existing bank records...');
    await LegalResource.deleteMany({ type: 'bank' });

    await LegalResource.insertMany([
        {
            type: 'bank',
            category: 'bank',
            key: 'first_bank',
            name: 'First Bank Nigeria',
            tips: `1. Visit the branch where the deceased held their account.\n2. Submit a formal written notification of death to the Branch Manager.\n3. Provide the original Death Certificate issued by the National Population Commission or a registered hospital.\n4. Present a certified copy of the Grant of Probate (if there is a Will) or Letters of Administration (if there is no Will).\n5. Provide two passport photographs of the claimant.\n6. Submit a valid government-issued ID (NIN slip, International Passport, or Driver's License).\n7. Complete First Bank's internal Indemnity Form available at the branch.\n8. Provide the deceased's account number and account name.\n9. Await the bank's internal review — processing typically takes 2 to 8 weeks.\n10. Collect funds via a new account opened in your name or via bank draft.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'gtbank',
            name: 'Guaranty Trust Bank (GTBank)',
            tips: `1. Visit the GTBank branch where the deceased maintained their account.\n2. Submit a formal letter addressed to the Branch Manager notifying them of the death.\n3. Provide the original or certified Death Certificate.\n4. Present Letters of Administration or Grant of Probate from a Nigerian High Court.\n5. Submit two recent passport photographs of the claimant.\n6. Provide a valid government-issued ID of the claimant.\n7. Complete GTBank's Estate Claim Form available at any branch.\n8. Provide the deceased's BVN if available.\n9. Submit proof of relationship to the deceased (marriage certificate, birth certificate, or affidavit).\n10. Processing typically takes 4 to 6 weeks after all documents are accepted.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'zenith_bank',
            name: 'Zenith Bank',
            tips: `1. Visit the Zenith Bank branch where the account was domiciled.\n2. Write a formal letter to the Branch Manager notifying them of the account holder's death.\n3. Present the original Death Certificate from the National Population Commission or hospital.\n4. Provide a certified copy of the Letters of Administration or Grant of Probate.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID (NIN, Passport, or Driver's License).\n7. Complete Zenith Bank's internal claim form at the branch.\n8. Provide the deceased's account details (account number and full name).\n9. Submit an indemnity bond if required by the bank.\n10. Processing time is typically 4 to 8 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'access_bank',
            name: 'Access Bank',
            tips: `1. Visit the Access Bank branch where the deceased's account was held.\n2. Submit a written notification of death addressed to the Branch Manager.\n3. Present the original Death Certificate.\n4. Provide Letters of Administration or Grant of Probate certified by the High Court.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID of the claimant.\n7. Complete Access Bank's deceased account claim form at the branch.\n8. Submit proof of relationship to the deceased.\n9. Provide the deceased's account number and BVN if available.\n10. Await verification — processing typically takes 3 to 6 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'uba',
            name: 'United Bank for Africa (UBA)',
            tips: `1. Visit the UBA branch where the deceased held their account.\n2. Write a formal notification letter addressed to the Branch Manager.\n3. Present the original Death Certificate.\n4. Provide a certified Letters of Administration or Grant of Probate.\n5. Submit two passport photographs of the claimant.\n6. Present a valid government-issued ID.\n7. Complete UBA's internal estate claim form.\n8. Provide the deceased's account number and full name.\n9. Submit an affidavit of next of kin if no probate documents are available for small balances.\n10. Processing typically takes 4 to 8 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'fidelity_bank',
            name: 'Fidelity Bank',
            tips: `1. Visit the Fidelity Bank branch where the account was held.\n2. Submit a formal written notification of the account holder's death to the branch.\n3. Present the original Death Certificate from the National Population Commission.\n4. Provide Letters of Administration or Grant of Probate from a High Court.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID.\n7. Complete Fidelity Bank's estate claim form at the branch.\n8. Provide the deceased's account details.\n9. Submit any additional documents requested by the branch.\n10. Processing typically takes 4 to 8 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'union_bank',
            name: 'Union Bank',
            tips: `1. Visit the Union Bank branch where the account was maintained.\n2. Write a formal letter to the Branch Manager notifying them of the death.\n3. Present the original Death Certificate.\n4. Provide a certified copy of Letters of Administration or Grant of Probate.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID.\n7. Complete Union Bank's deceased account claim form.\n8. Provide the deceased's BVN and account number.\n9. Submit proof of relationship to the deceased.\n10. Processing typically takes 3 to 6 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'sterling_bank',
            name: 'Sterling Bank',
            tips: `1. Visit the Sterling Bank branch where the deceased maintained their account.\n2. Submit a formal written notification letter to the Branch Manager.\n3. Present the original Death Certificate.\n4. Provide Letters of Administration or Grant of Probate.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID of the claimant.\n7. Complete Sterling Bank's estate claim form at the branch.\n8. Provide the deceased's account details.\n9. Submit an indemnity form if required.\n10. Processing typically takes 4 to 6 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'fcmb',
            name: 'First City Monument Bank (FCMB)',
            tips: `1. Visit the FCMB branch where the deceased held their account.\n2. Submit a formal notification letter addressed to the Branch Manager.\n3. Present the original Death Certificate.\n4. Provide a certified copy of Letters of Administration or Grant of Probate.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID.\n7. Complete FCMB's internal deceased account claim form.\n8. Provide the deceased's account number and BVN.\n9. Submit proof of relationship to the deceased.\n10. Processing typically takes 4 to 8 weeks.`
        },
        {
            type: 'bank',
            category: 'bank',
            key: 'ecobank',
            name: 'Ecobank Nigeria',
            tips: `1. Visit the Ecobank branch where the deceased's account was held.\n2. Submit a written death notification letter to the Branch Manager.\n3. Present the original Death Certificate from the National Population Commission.\n4. Provide Letters of Administration or Grant of Probate certified by a High Court.\n5. Submit two passport photographs of the claimant.\n6. Provide a valid government-issued ID.\n7. Complete Ecobank's estate claim form at the branch.\n8. Provide the deceased's account details and BVN.\n9. Submit an affidavit of next of kin if required.\n10. Processing typically takes 4 to 8 weeks.`
        }
    ]);

    console.log('✅ Top 10 bank guides seeded successfully');
    process.exit();
}

seed();