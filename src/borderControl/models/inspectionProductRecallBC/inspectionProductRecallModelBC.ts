import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

// To store RecallActivity data for each inspection if any
const InspectionProductRecallModelBC = types.model(modelNames.InspectionProductRecallModelBC, {

    alertId: types.maybeNull(types.string),
    recallQuantity: types.maybeNull(types.string),
    recallUnit: types.maybeNull(types.string),
    unit: types.maybeNull(types.string),

}).actions(self => ({

    setRecallQuantity(quantity: string) {
        self.recallQuantity = quantity;
    },

})).views(self => ({

    getRecallQuantity() {
        return self.recallQuantity;
    },
    
    getRecallUnit() {
        return self.recallUnit;
    }

}));

export default InspectionProductRecallModelBC;