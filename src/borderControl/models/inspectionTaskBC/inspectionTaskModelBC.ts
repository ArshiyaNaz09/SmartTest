import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

const InspectionTaskModelBC = types.model(modelNames.InspectionTaskModelBC, {

    // All fields are created following same names in existing code, so it does not effect their changes
    TaskId: types.maybeNull(types.string),
    TaskStatus: types.maybeNull(types.string),
    TaskPriority: types.maybeNull(types.string),
    TaskType: types.maybeNull(types.string),
    BAId: types.maybeNull(types.string),
    Description: types.maybeNull(types.string),
    CreatedDate: types.maybeNull(types.string),
    StartDate: types.maybeNull(types.string),
    CompletionDate: types.maybeNull(types.string),
    EstablishmentId: types.maybeNull(types.string),
    EstablishmentName: types.maybeNull(types.string),
    EstablishmentNameAR: types.maybeNull(types.string),
    ADFCAAccountArabic: types.maybeNull(types.string),
    ActivitySRId: types.maybeNull(types.string),
    BusinessActivity: types.maybeNull(types.string),
    LicenseNumber: types.maybeNull(types.string),
    LicenseCode: types.maybeNull(types.string),
    LicenseExpireDate: types.maybeNull(types.string),
    LicenseSourceName: types.maybeNull(types.string),
    completionDateWithDayRemaining: types.maybeNull(types.string),
    LicenseRegDate: types.maybeNull(types.string),
    Area: types.maybeNull(types.string),
    addressObj: types.maybeNull(types.string),
    City: types.maybeNull(types.string),
    Mobile: types.maybeNull(types.string),
    Sector: types.maybeNull(types.string),
    InProgressFlag: types.maybeNull(types.string),
    PortalRefNumber: types.maybeNull(types.string),
    PortOfEntry: types.maybeNull(types.string),
    SRNumber: types.maybeNull(types.string),
    DeclarationNo: types.maybeNull(types.string),
    SRStatus: types.maybeNull(types.string),

}).actions(self => ({

})).views(self => ({

}));

export default InspectionTaskModelBC;