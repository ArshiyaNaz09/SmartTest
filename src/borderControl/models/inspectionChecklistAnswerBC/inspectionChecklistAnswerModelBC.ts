import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

// This model is used to store all the checklist answers as well as dropdowns default values along with descriptions
const InspectionChecklistAnswerModelBC = types.model(modelNames.InspectionChecklistAnswerModelBC, {

    answer: types.maybeNull(types.string),
    default: types.maybeNull(types.string),
    // To sort based on priority if required 
    sequence: types.maybeNull(types.string),
    maxValue: types.maybeNull(types.string),

}).actions(self => ({

    // Add setters here

})).views(self => ({

    // Add getters here

}));

export default InspectionChecklistAnswerModelBC;