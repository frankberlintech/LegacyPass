function formatInstitutionResponse(institution) {
    return `
🏦 ${institution.name}

📄 Required Documents:
${institution.required_documents.map((d, i) => `${i + 1}. ${d}`).join("\n")}

📝 Claim Process:
${institution.claim_process.map((s, i) => `${i + 1}. ${s}`).join("\n")}

⏳ Timeline:
${institution.timeline}

ℹ️ Notes:
${institution.notes}
`;
}

module.exports = {
    formatInstitutionResponse
};