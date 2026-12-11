require('dotenv').config();

const { connectDB } = require('../db');
const WorkflowNode = require('../models/WorkflowNode');

async function seed() {

    await connectDB();

    console.log('🧹 Resetting workflow nodes...');
    await WorkflowNode.deleteMany({});

    await WorkflowNode.insertMany([

        {
            key: "idle",
            prompt: `👋 Welcome to LegacyPass\n\n1. Register\n2. Already a Member?`,
            type: "menu",
            options: {
                "1": { next: "register_name" },
                "2": { next: "member_menu" }
            }
        },

        {
            key: "register_name",
            prompt: "📝 Enter your Full Name:",
            type: "input",
            saveAs: "fullName",
            next: "member_menu",
            action: { type: "REGISTER_USER" }
        },

        {
            key: "member_menu",
            prompt: `⚖️ LegacyPass Menu\n\n1. Start a Claim (Free Guide)\n2. Generate Claim Letter (Free)\n3. View Roadmap\n4. Contact Admin\n\n0. Back`,
            type: "menu",
            options: {
                "1": { next: "guide_select_role" },
                "2": { next: "letter_select_role" },
                "3": { next: "roadmap_menu" },
                "4": { next: "contact_admin" }
            }
        },

        {
            key: "guide_select_role",
            prompt: `⚖️ Select Your Role\n\n1. Executor — You are named in the Will to carry out the deceased's wishes\n2. Administrator — There is no Will; you are applying to manage the estate\n3. Spouse / Next of Kin — You are the closest living relative or named next of kin\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "executor" }, next: "guide_select_institution" },
                "2": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "administrator" }, next: "guide_select_institution" },
                "3": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "spouse" }, next: "guide_select_institution" }
            }
        },

        {
            key: "guide_select_institution",
            prompt: `🏦 Select Institution Type\n\n1. Bank\n2. Cooperative Society\n3. Insurance Company\n4. Pension Fund (PFA)\n\n0. Back`,
            type: "menu",
            options: {
                "1": { next: "guide_select_bank" },
                "2": { action: { type: "GET_INSTITUTION_GUIDE", institutionKey: "cooperative" }, next: "show_guide" },
                "3": { action: { type: "GET_INSTITUTION_GUIDE", institutionKey: "insurance" }, next: "show_guide" },
                "4": { action: { type: "GET_INSTITUTION_GUIDE", institutionKey: "pension" }, next: "show_guide" }
            }
        },

        {
            key: "guide_select_bank",
            prompt: `🏦 Select Your Bank\n\n1. First Bank Nigeria\n2. GTBank\n3. Zenith Bank\n4. Access Bank\n5. UBA\n6. Fidelity Bank\n7. Union Bank\n8. Sterling Bank\n9. FCMB\n10. Ecobank\n11. Other Bank\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "GET_BANK_GUIDE", bankKey: "first_bank" }, next: "show_guide" },
                "2": { action: { type: "GET_BANK_GUIDE", bankKey: "gtbank" }, next: "show_guide" },
                "3": { action: { type: "GET_BANK_GUIDE", bankKey: "zenith_bank" }, next: "show_guide" },
                "4": { action: { type: "GET_BANK_GUIDE", bankKey: "access_bank" }, next: "show_guide" },
                "5": { action: { type: "GET_BANK_GUIDE", bankKey: "uba" }, next: "show_guide" },
                "6": { action: { type: "GET_BANK_GUIDE", bankKey: "fidelity_bank" }, next: "show_guide" },
                "7": { action: { type: "GET_BANK_GUIDE", bankKey: "union_bank" }, next: "show_guide" },
                "8": { action: { type: "GET_BANK_GUIDE", bankKey: "sterling_bank" }, next: "show_guide" },
                "9": { action: { type: "GET_BANK_GUIDE", bankKey: "fcmb" }, next: "show_guide" },
                "10": { action: { type: "GET_BANK_GUIDE", bankKey: "ecobank" }, next: "show_guide" },
                "11": { action: { type: "GET_BANK_GUIDE", bankKey: "generic" }, next: "show_guide" }
            }
        },

        {
            key: "show_guide",
            prompt: `📋 Loading your guide...`,
            type: "menu",
            options: {
                "0": { next: "member_menu" }
            }
        },

        {
            key: "contact_admin",
            prompt: `📞 Contact Admin\n\nFor support or enquiries, please reach us via:\n\n📧 Email: support@legacypass.ng\n📱 WhatsApp: +234XXXXXXXXXX\n\nWe typically respond within 24 hours.\n\n0. Back`,
            type: "menu",
            options: {
                "0": { next: "member_menu" }
            }
        },

        {
            key: "letter_select_role",
            prompt: `⚖️ Select Your Role\n\n1. Executor — You are named in the Will\n2. Administrator — No Will exists\n3. Spouse / Next of Kin — Closest living relative\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "executor" }, next: "letter_select_institution" },
                "2": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "administrator" }, next: "letter_select_institution" },
                "3": { action: { type: "SAVE_CONTEXT", key: "selectedRole", value: "spouse" }, next: "letter_select_institution" }
            }
        },

        {
            key: "letter_select_institution",
            prompt: `🏦 Select Institution Type\n\n1. Bank\n2. Cooperative Society\n3. Insurance Company\n4. Pension Fund (PFA)\n5. Employer\n6. Government Agency\n7. Fintech / Investment App\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "bank" }, next: "letter_select_bank" },
                "2": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "cooperative" }, next: "institution_name" },
                "3": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "insurance" }, next: "institution_name" },
                "4": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "pension" }, next: "institution_name" },
                "5": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "employer" }, next: "institution_name" },
                "6": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "government" }, next: "institution_name" },
                "7": { action: { type: "SAVE_CONTEXT", key: "institutionType", value: "fintech" }, next: "institution_name" }
            }
        },

        {
            key: "letter_select_bank",
            prompt: `🏦 Select Your Bank\n\n1. First Bank Nigeria\n2. GTBank\n3. Zenith Bank\n4. Access Bank\n5. UBA\n6. Fidelity Bank\n7. Union Bank\n8. Sterling Bank\n9. FCMB\n10. Ecobank\n11. Other Bank\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "First Bank Nigeria" }, next: "letter_type" },
                "2": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "GTBank" }, next: "letter_type" },
                "3": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Zenith Bank" }, next: "letter_type" },
                "4": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Access Bank" }, next: "letter_type" },
                "5": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "United Bank for Africa (UBA)" }, next: "letter_type" },
                "6": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Fidelity Bank" }, next: "letter_type" },
                "7": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Union Bank" }, next: "letter_type" },
                "8": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Sterling Bank" }, next: "letter_type" },
                "9": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "First City Monument Bank (FCMB)" }, next: "letter_type" },
                "10": { action: { type: "SAVE_CONTEXT", key: "institutionName", value: "Ecobank Nigeria" }, next: "letter_type" },
                "11": { next: "institution_name" }
            }
        },

        {
            key: "institution_name",
            prompt: `🏢 Enter Institution Name:\n\n0. Back`,
            type: "input",
            saveAs: "institutionName",
            next: "letter_type"
        },

        {
            key: "letter_type",
            prompt: `📄 Select Letter Type\n\n1. Notification of Death\n2. Account Freeze Request\n3. Next-of-Kin Claim\n4. Pension Claim\n5. Insurance Claim\n6. Employer Benefit Claim\n\n0. Back`,
            type: "menu",
            options: {
                "1": { action: { type: "GET_LEGAL_RESOURCE", letterType: "death_notification" }, next: "collect_address" },
                "2": { action: { type: "GET_LEGAL_RESOURCE", letterType: "account_freeze" }, next: "collect_address" },
                "3": { action: { type: "GET_LEGAL_RESOURCE", letterType: "next_of_kin" }, next: "collect_address" },
                "4": { action: { type: "GET_LEGAL_RESOURCE", letterType: "pension" }, next: "collect_address" },
                "5": { action: { type: "GET_LEGAL_RESOURCE", letterType: "insurance" }, next: "collect_address" },
                "6": { action: { type: "GET_LEGAL_RESOURCE", letterType: "employer_benefit" }, next: "collect_address" }
            }
        },

        {
            key: "collect_address",
            prompt: "📍 Enter Your Address:\n\n0. Back",
            type: "input",
            saveAs: "address",
            next: "confirm_generate"
        },

        {
            key: "confirm_generate",
            prompt: `📋 Ready to Generate Your Letter\n\n1. Generate Letter (Free)\n\n0. Back`,
            type: "menu",
            options: {
                "1": { next: "generate_letter" }
            }
        },

        {
            key: "generate_letter",
            prompt: "📄 Generating your claim letter...",
            type: "action",
            action: { type: "GENERATE_LETTER" },
            next: "member_menu"
        },

        {
            key: "roadmap_menu",
            prompt: `🗺️ Probate Roadmap\n\n0. Back`,
            type: "action",
            action: { type: "GET_ROADMAP" },
            next: "roadmap_options"
        },

        {
            key: "roadmap_options",
            prompt: `Select an option:`,
            type: "menu",
            options: {
                "1": { action: { type: "SHOW_MARK_STEPS" }, next: "roadmap_mark_step" },
                "0": { next: "member_menu" }
            }
        },

        {
            key: "roadmap_mark_step",
            prompt: "✏️ Enter the number of the step you completed:",
            type: "input",
            saveAs: "markStepChoice",
            next: "roadmap_confirm_mark",
            action: { type: "MARK_STEP" }
        },

        {
            key: "roadmap_confirm_mark",
            prompt: `✅ Step recorded.\n\n0. Back to Menu`,
            type: "menu",
            options: {
                "0": { next: "member_menu" }
            }
        }

    ]);

    console.log("✅ Workflow seeded successfully");
    process.exit(0);
}

seed().catch(err => {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
});

