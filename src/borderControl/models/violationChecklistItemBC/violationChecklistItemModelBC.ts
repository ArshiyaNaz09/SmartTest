import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

// This model is used to store all the checklist answers as well as dropdowns default values along with descriptions
const ViolationChecklistItemModelBC = types.model(modelNames.ViolationChecklistModelBC, {
    QuestionNameArabic: types.maybeNull(types.string),
    QuestionNameEnglish: types.maybeNull(types.string),
    violation_code: types.maybeNull(types.string),
    fine: types.maybeNull(types.string),
    check: types.maybeNull(types.boolean),
}).actions(self => ({

    // Add setters here

})).views(self => ({

    // Add getters here

}));

export default ViolationChecklistItemModelBC;