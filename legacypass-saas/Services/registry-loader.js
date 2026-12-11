const ActionRegistry = require('./actionRegistry');
const generateLetter = require('./actions/generateLetter');
const processPayment = require('./actions/processPayment');
const registerUser = require('./actions/registerUser');
const getLegalResource = require('./actions/getLegalResource');
const getInstitutionGuide = require('./actions/getInstitutionGuide');
const getBankGuide = require('./actions/getBankGuide');
const saveContext = require('./actions/saveContext');
const roadmapHandler = require('./actions/getRoadmap');
const showGuide = require('./actions/showGuide');
const showMarkSteps = require('./actions/showMarkSteps');
const markStepAction = require('./actions/markStep');
const checkMember = require('./actions/checkMember');

function initActions() {
    ActionRegistry.register('GENERATE_LETTER', generateLetter);
    ActionRegistry.register('PROCESS_PAYMENT', processPayment);
    ActionRegistry.register('REGISTER_USER', registerUser);
    ActionRegistry.register('GET_LEGAL_RESOURCE', getLegalResource);
    ActionRegistry.register('GET_INSTITUTION_GUIDE', getInstitutionGuide);
    ActionRegistry.register('GET_BANK_GUIDE', getBankGuide);
    ActionRegistry.register('SAVE_CONTEXT', saveContext);
    ActionRegistry.register('GET_ROADMAP', roadmapHandler);
    ActionRegistry.register('SHOW_GUIDE', showGuide);
    ActionRegistry.register('SHOW_MARK_STEPS', showMarkSteps);
    ActionRegistry.register('MARK_STEP', markStepAction);
    ActionRegistry.register('CHECK_MEMBER', checkMember);

    console.log('📋 Registered actions:', [...ActionRegistry.actions.keys()]);
    console.log('✅ Actions registered successfully');
}

module.exports = initActions;