const InspectionSchemaBC: any = {
    name: 'InspectionBC',
    properties: {
        inspectionNumber: { type: 'string', optional: true },
        inspectionElapsedTimeMs: { type: 'int', optional: true },
        listOfProducts: { type: 'ProductBC[]', default: [] },
    }
};
export default InspectionSchemaBC;