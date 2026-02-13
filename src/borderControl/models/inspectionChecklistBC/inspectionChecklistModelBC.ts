import {
    types,
} from 'mobx-state-tree';
import InspectionChecklistAnswerModelBC from '../inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';

const InspectionChecklistModelBC = types.model('InspectionChecklistModelBC', {

    listOfAnswers: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    name: types.maybeNull(types.string),
    nameARA: types.maybeNull(types.string),
    status: types.maybeNull(types.string),
    result: types.maybeNull(types.string),

}).actions(self => ({

    setChecklistStatus(status: string) {
        self.status = status;
    },

})).views(self => ({

    getChecklistStatus() {
        return self.status;
    },

    getChecklistAnswers() {
        return self.listOfAnswers;
    },

    getChecklistName() {
        return self.name;
    },

    getChecklistArabicName() {
        return self.nameARA;
    },

    getChecklistAnswersLength() {
        return self.listOfAnswers?.length || 0;
    }

}));

export default InspectionChecklistModelBC;