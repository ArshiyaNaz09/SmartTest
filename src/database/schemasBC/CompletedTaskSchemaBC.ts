import { SCHEMA_TYPE_BC } from "../RealmController";

const CompletedTaskSchemaBC = {
    name: "CompletedTask",
    primaryKey: 'TaskId',
    properties:
    {
        TaskId: 'string',
        TaskStatus: { type: 'string', optional: true },
        TaskPriority: { type: 'string', optional: true },
        TaskType: { type: 'string', optional: true },
        BAId: { type: 'string', optional: true },
        Description: { type: 'string', optional: true },
        CreatedDate: { type: 'string', optional: true },
        StartDate: { type: 'string', optional: true },
        CompletionDate: { type: 'string', optional: true },
        EstablishmentId: { type: 'string', optional: true },
        EstablishmentName: { type: 'string', optional: true },
        EstablishmentNameAR: { type: 'string', optional: true },
        ADFCAAccountArabic: { type: 'string', optional: true },
        ActivitySRId: { type: 'string', optional: true },
        BusinessActivity: { type: 'string', optional: true },
        LicenseNumber: { type: 'string', optional: true },
        LicenseCode: { type: 'string', optional: true },
        LicenseExpireDate: { type: 'string', optional: true },
        LicenseSourceName: { type: 'string', optional: true },
        completionDateWithDayRemaining: { type: 'string', optional: true },
        LicenseRegDate: { type: 'string', optional: true },
        Area: { type: 'string', optional: true },
        addressObj: { type: 'string', optional: true },
        City: { type: 'string', optional: true },
        Mobile: { type: 'string', optional: true },
        Sector: { type: 'string', optional: true },
        InProgressFlag: { type: 'string', optional: true },
        PortalRefNumber: { type: 'string', optional: true },
        PortOfEntry: { type: 'string', optional: true },
        SRNumber: { type: 'string', optional: true },
        DeclarationNo: { type: 'string', optional: true },
        SRStatus: { type: 'string', optional: true },
    }
};
export default CompletedTaskSchemaBC;