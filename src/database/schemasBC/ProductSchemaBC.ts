const ProductSchemaBC: any = {
    name: 'ProductBC',
    properties: {
        productId: { type: 'string', optional: true },
        inspectionFinalStatus: { type: 'ChecklistAnswerBC', optional: true },
        updateRemarks: { type: 'ChecklistAnswerBC', optional: true },
        inspectionContravention: { type: 'ChecklistAnswerBC', optional: true },
        listOfAlerts: { type: 'AlertBC[]', default: [] },
        listOfChecklist: { type: 'ChecklistBC[]', default: [] },
    }
};
export default ProductSchemaBC;