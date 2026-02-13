import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

const InspectionSampleResultModelBC = types.model(modelNames.InspectionSampleResultModelBC, {
    
    finalResult:types.maybeNull(types.string),
    limsNumber: types.maybeNull(types.string),
    sampleId: types.maybeNull(types.string),
    sampleCode: types.maybeNull(types.string),
    reason: types.maybeNull(types.string),

}).actions(self => ({

    // Add functions here

})).views(self => ({


}));

export default InspectionSampleResultModelBC;