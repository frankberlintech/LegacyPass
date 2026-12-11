const LegalResource = require('../models/LegalResource');

/**
 * ================================
 * LEGACYPASS BRAIN LAYER
 * Centralized MongoDB Access API
 * ================================
 */

class DataService {

    /**
     * Get institution guide by key (bank, pension, insurance, cooperative)
     */
    async getInstitutionByKey(key) {
        return await LegalResource.findOne({
            type: 'institution',
            key: key
        }).lean();
    }

    /**
     * Get role guide by key (executor, administrator, spouse)
     */
    async getRoleByKey(key) {
        return await LegalResource.findOne({
            type: 'role',
            key: key
        }).lean();
    }

    /**
     * Get requirements by letter type
     * Maps letter types to institution keys
     */
    async getRequirementsByType(letterType) {
        const typeMap = {
            'death_notification': 'bank',
            'account_freeze': 'bank',
            'next_of_kin': 'bank',
            'pension': 'pension',
            'insurance': 'insurance',
            'employer_benefit': 'cooperative'
        };

        const key = typeMap[letterType];
        if (!key) return [];

        const resource = await LegalResource.findOne({
            type: 'institution',
            key: key
        }).lean();

        return resource?.tips ? [resource.tips] : [];
    }

    /**
     * Get both role and institution guide in one call
     */
    async getClaimBlueprint(institutionKey, roleKey) {
        const [institution, role] = await Promise.all([
            LegalResource.findOne({ type: 'institution', key: institutionKey }).lean(),
            LegalResource.findOne({ type: 'role', key: roleKey }).lean()
        ]);

        return { institution, role };
    }

    /**
     * Search institutions by name
     */
    async searchInstitutions(query) {
        return await LegalResource.find({
            type: 'institution',
            name: { $regex: query, $options: 'i' }
        }).lean();
    }
}

module.exports = new DataService();