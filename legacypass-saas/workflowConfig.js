const WORKFLOW = {
    member_menu: {
        prompt: "⚖️ *Member Menu*\n1. Verify Legal Standing\n2. Generate Letters\n3. View Roadmap",
        transitions: { '1': 'awaiting_legal_role', '2': 'generate_letter_menu', '3': 'roadmap_menu' }
    },
    awaiting_legal_role: {
        prompt: "⚖️ *Verify Legal Standing*\n1. Executor\n2. Administrator\n3. Spouse/Next-of-Kin",
        transitions: { '1': 'claim_select_institution', '2': 'claim_select_institution', '3': 'claim_select_institution' }
    },
    claim_select_institution: {
        prompt: "🏦 Please enter the name of the Bank or Insurance Company.",
        // This stage expects free text, so we'll handle the transition in code
        nextStage: 'confirm_institution'
    }
};