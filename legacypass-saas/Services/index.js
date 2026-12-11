const aiService = require('./aiservice');
const documentService = require('./documentService');
const roadmapService = require('./roadmapService');
const auditService = require('./audit');

module.exports = {
    ai: aiService,
    document: documentService,
    roadmap: roadmapService,
    audit: auditService
};