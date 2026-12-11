const grok = require("./grok.provider");
const gemini = require("./gemini.provider");

const usageService = require("./usageService");
const { canUseAI } = require("./usageGuard");

// ================================
// SYSTEM INSTRUCTION (LOCKED)
// ================================
const systemInstruction = `
You are a professional legal document assistant.
Only use provided data.
Do not hallucinate or invent facts.
Maintain formal Nigerian legal tone.
Return only the final document content.
`;

// ================================
// AI GENERATION ENGINE
// ================================
async function generate(type, data, meta = {}) {

    const userId = meta.userId || "unknown";
    const plan = meta.plan || "FREE";

    // ================================
    // TYPE GUARD
    // ================================
    if (type !== "LETTER") {
        throw new Error(`Unsupported generation type: ${type}`);
    }

    // ================================
    // USAGE ENFORCEMENT (ANTI-ABUSE LAYER)
    // ================================
    const access = canUseAI(userId, plan);

    if (!access.allowed) {
        return {
            success: false,
            message: `⚠️ AI limit reached: ${access.reason}`
        };
    }

    // ================================
    // PROMPT ENGINEERING (SAFE INPUT ONLY)
    // ================================
    const prompt = `
Generate a formal claim letter.

Institution: ${data.institutionName || "Not provided"}
Claimant: ${data.userName || "Not provided"}
Claim Type: ${data.claimType || "Not specified"}
Required Documents: ${(data.requiredDocuments || []).join(", ") || "None"}
Special Instructions: ${data.specialInstructions || "None"}
`;

    const startTime = Date.now();

    // ================================
    // PROVIDER EXECUTION (GROK → GEMINI FALLBACK)
    // ================================
    try {

        const response = await grok.generate(systemInstruction, prompt);

        usageService.trackUsage(userId, {
            provider: "grok",
            tokens: estimateTokens(response),
            duration: Date.now() - startTime
        });

        return {
            success: true,
            provider: "grok",
            output: response
        };

    } catch (err) {

        console.warn("Grok failed, switching to Gemini:", err.message);

        try {

            const response = await gemini.generate(systemInstruction, prompt);

            usageService.trackUsage(userId, {
                provider: "gemini",
                tokens: estimateTokens(response),
                duration: Date.now() - startTime
            });

            return {
                success: true,
                provider: "gemini",
                output: response
            };

        } catch (err2) {

            console.error("Gemini also failed:", err2.message);

            usageService.trackUsage(userId, {
                provider: "failed",
                tokens: 0,
                duration: Date.now() - startTime
            });

            throw new Error(`AI_SERVICE_UNAVAILABLE: grok=${err.message} | gemini=${err2.message}`);
        }
    }
}

// ================================
// TOKEN ESTIMATION (SIMPLE BUT EFFECTIVE)
// ================================
function estimateTokens(text = "") {
    return Math.ceil(text.length / 4);
}

module.exports = {
    generate
};