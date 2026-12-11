const { LegalResource } = require("../db");

async function findLegalResource(menuId) {
    return await LegalResource.findOne({
        menu_id: Number(menuId)
    });
}

module.exports = {
    findLegalResource
};

