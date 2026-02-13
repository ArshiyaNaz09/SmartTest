import { cloneDeep } from 'lodash';
import {
    cast,
    types,
    flow
} from 'mobx-state-tree';
import { updateViolationDetails } from '../../services/WebServicesBC';
import { Alert, PermissionsAndroid, ToastAndroid } from 'react-native';
import { modelNames } from '../../../config/config';

import ViolationChecklistItemModelBC from '../violationChecklistItemBC/violationChecklistItemModelBC';


const ViolationChecklistModelBC = types.model(modelNames.ViolationChecklistModelBC, {


    violationChecklist: types.array(ViolationChecklistItemModelBC),


}).actions(self => ({


    setViolationChecklist(list: any) {
        self.violationChecklist = list;
    },

    updateViolationChecklist(data: any, index: number) {
        let dataList: any = self.violationChecklist;
        dataList[index].check = !dataList[index].check;
        self.violationChecklist = cloneDeep(dataList);
    },


    violationSubmission: flow(function* (payload: any) {

        try {
            // console.log('payload_updateViolationDetails', JSON.stringify(payload));
            if (payload.Violations.Opportunity.OpportunityViolation.length) {
                let response = yield updateViolationDetails(payload, true);
                // console.log('updateViolationDetails', response);
                if (response.Status == 'Success') {
                    ToastAndroid.show('Violation Submitted Successfully', 1000);
                }
                else {
                    //  ToastAndroid.show('Failed To Update Violation', 1000);
                }
            }

        }
        catch (e) {
        }
    }),



})).views(self => ({
    getViolationChecklist() {
        return self.violationChecklist;
    },

}));

export default ViolationChecklistModelBC;