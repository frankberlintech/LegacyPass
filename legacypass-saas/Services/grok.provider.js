/**
 * Grok provider — NOT YET CONFIGURED.
 *
 * No GROK_API_KEY is currently set up for this project. This stub
 * always throws, so aiservice.js's try/catch immediately falls
 * through to the Gemini provider without wasting time on a real
 * network call.
 *
 * TODO (when a Grok/xAI API key becomes available):
 *   1. Add GROK_API_KEY to .env
 *   2. Implement a real HTTPS call to the Grok/xAI chat completions
 *      endpoint (similar shape to gemini.provider.js's httpsPostJSON
 *      helper, or use the official xAI SDK if preferred).
 *   3. Map systemInstruction + prompt into the request body the
 *      Grok API expects (typically a "messages" array with
 *      {role: "system", content: ...} and {role: "user", content: ...}).
 *   4. Extract and return the generated text as a plain string,
 *      matching the same return shape as gemini.provider.js's
 *      generate() function.
 *   5. Remove the throw below once implemented.
 *
 * @param {string} systemInstruction
 * @param {string} prompt
 * @returns {Promise<string>}
 * @throws {Error} Always throws GROK_NOT_CONFIGURED until implemented.
 */
async function generate(systemInstruction, prompt) {
    throw new Error("GROK_NOT_CONFIGURED: Grok provider has not been implemented yet");
}

module.exports = { generate };