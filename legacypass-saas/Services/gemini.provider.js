const https = require("https");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_HOST = "generativelanguage.googleapis.com";

/**
 * Calls the Gemini API to generate text.
 *
 * @param {string} systemInstruction - System-level instructions for the model.
 * @param {string} prompt - The user prompt / task description.
 * @returns {Promise<string>} - The generated text content.
 * @throws {Error} - If the API key is missing, the request fails, or the
 *                    response doesn't contain usable text.
 */
async function generate(systemInstruction, prompt) {

    if (!GEMINI_API_KEY) {
        throw new Error("GEMINI_NOT_CONFIGURED: missing GEMINI_API_KEY");
    }

    const body = JSON.stringify({
        contents: [
            {
                role: "user",
                parts: [{ text: prompt }]
            }
        ],
        systemInstruction: {
            role: "system",
            parts: [{ text: systemInstruction }]
        },
        generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048
        }
    });

    const path = `/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

    const responseBody = await httpsPostJSON(GEMINI_HOST, path, body);

    let parsed;
    try {
        parsed = JSON.parse(responseBody);
    } catch (err) {
        throw new Error(`GEMINI_BAD_RESPONSE: failed to parse JSON (${err.message})`);
    }

    if (parsed.error) {
        const code = parsed.error.code || "unknown";
        const message = parsed.error.message || "Unknown Gemini error";
        throw new Error(`GEMINI_API_ERROR (${code}): ${message}`);
    }

    const candidate = parsed.candidates?.[0];

    if (!candidate) {
        throw new Error("GEMINI_NO_CANDIDATES: response contained no candidates");
    }

    // Check for safety/finish reasons that mean no usable text
    if (candidate.finishReason && candidate.finishReason !== "STOP") {
        throw new Error(`GEMINI_FINISH_REASON: ${candidate.finishReason}`);
    }

    const textParts = candidate.content?.parts
        ?.map(p => p.text)
        ?.filter(Boolean);

    if (!textParts || textParts.length === 0) {
        throw new Error("GEMINI_EMPTY_RESPONSE: no text in candidate content");
    }

    return textParts.join("\n").trim();
}

/**
 * Minimal HTTPS POST helper (JSON in, JSON string out).
 * Avoids adding an external dependency for a single endpoint.
 */
function httpsPostJSON(host, path, body) {
    return new Promise((resolve, reject) => {

        const options = {
            hostname: host,
            path,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(body)
            },
            timeout: 30000
        };

        const req = https.request(options, (res) => {
            let data = "";

            res.on("data", chunk => { data += chunk; });

            res.on("end", () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(data);
                } else {
                    reject(new Error(`GEMINI_HTTP_${res.statusCode}: ${data}`));
                }
            });
        });

        req.on("timeout", () => {
            req.destroy(new Error("GEMINI_REQUEST_TIMEOUT"));
        });

        req.on("error", (err) => {
            reject(new Error(`GEMINI_REQUEST_ERROR: ${err.message}`));
        });

        req.write(body);
        req.end();
    });
}

module.exports = { generate };