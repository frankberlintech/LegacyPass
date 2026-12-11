const fs = require('fs');
const crypto = require('crypto');
const { logAction } = require('./audit');

/**
 * Document Service: Handles content generation, encryption, and local storage.
 * Now integrated with the audit service and returning a standardized contract.
 */
async function generateEncryptedLetter(bankName, content, secretKey) {
    try {
        logAction('ENCRYPTION_PROCESS_STARTED', `Bank: ${bankName}`);

        const key = crypto.scryptSync(secretKey, 'salt', 32);
        const iv = crypto.randomBytes(16);

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        const encrypted = iv.toString('hex') + ':' + cipher.update(content, 'utf8', 'hex') + cipher.final('hex');
        
        const fileName = `${bankName.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.enc`;
        fs.writeFileSync(fileName, encrypted, 'utf8');

        logAction('DOCUMENT_GENERATED', `File: ${fileName}`);

        return { 
            success: true, 
            fileName, 
            filePath: `./${fileName}` 
        };
    } catch (error) {
        logAction('DOCUMENT_GENERATION_FAILED', `Error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

function cleanupDocument(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            logAction('DOCUMENT_CLEANUP', `Deleted: ${filePath}`);
            return { success: true };
        }
    } catch (error) {
        logAction('DOCUMENT_CLEANUP_FAILED', `Error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

module.exports = { generateEncryptedLetter, cleanupDocument };