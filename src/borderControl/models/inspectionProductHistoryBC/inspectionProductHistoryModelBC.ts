import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

const InspectionProductHistoryModelBC = types.model(modelNames.InspectionProductHistoryModelBC, {
    
    referenceNumber: types.maybeNull(types.string),
    createdDate: types.maybeNull(types.string),
    riskLevel: types.maybeNull(types.string),
    channel: types.maybeNull(types.string),
    sRNumber: types.maybeNull(types.string),
    type: types.maybeNull(types.string),
    status: types.maybeNull(types.string),
    
}).actions(self => ({

    // Add functions here

})).views(self => ({

    // Add functions here

}));

export default InspectionProductHistoryModelBC;