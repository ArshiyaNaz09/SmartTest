import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

const InspectionAlertModelBC = types.model(modelNames.InspectionAlertModelBC, {

    alertComments: types.maybeNull(types.string),
    alertDescription: types.maybeNull(types.string),
    alertId: types.maybeNull(types.string),
    alertNumber: types.maybeNull(types.string),
    alertType: types.maybeNull(types.string),
    channel: types.maybeNull(types.string),
    name: types.maybeNull(types.string),
    productId: types.maybeNull(types.string),
    sRId: types.maybeNull(types.string),
    alertEndDate: types.maybeNull(types.string),
    alertAnswer: types.maybeNull(types.string),
    alertSourceType: types.maybeNull(types.string),

}).actions(self => ({

    setAlertAnswer(answer: string) {
        self.alertAnswer = answer;
    }

})).views(self => ({

    getAlertId() {
        return self.alertId;
    },

    getAlertAnswer() {
        return self.alertAnswer;
    }

}));

export default InspectionAlertModelBC;