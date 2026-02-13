import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type actionStoreModel = Instance<typeof ActionStore>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import TaskSchema from '../../database/TaskSchema'
import { ToastAndroid, Alert } from 'react-native';
import NavigationService from '../../services/NavigationService';
import { $nonEmptyObject } from 'mobx-state-tree/dist/internal';
import { fetchAcknowldgeApi, submitOptimizeStartInspection, callToGetTaskApi, CallToApologies, fetchGetTaskTahalufApi, LoginService } from '../../services/WebServices';
let realm = RealmController.getRealmInstance();


const ActionStore = types.model('ActionModel', {
    latitude: types.string,
    longitude: types.string,
    taskId: types.string,
    establishment: types.string,
    reason: types.string,
    comments: types.string,
    proposedDate: types.string,
    isPostPoned: types.boolean,
    state: types.enumeration("State", ["pending", "done", "error", "navigate",]),
    loadingState: types.enumeration("loadingState", ['', 'Updating Action']),
}).actions(self => ({

    setActionDataBlank() {
        self.taskId = '',
            self.establishment = '',
            self.reason = '',
            self.comments = '',
            self.proposedDate = '',
            self.state = 'done'
    },
    setLatitude(latitude: string) {
        self.latitude = latitude
    },
    setLongitude(longitude: string) {
        self.longitude = longitude
    },
    setTaskId(taskId: string) {
        self.taskId = taskId
    },
    setEstablishment(establishment: string) {
        self.establishment = establishment
    },
    setReason(reason: string) {
        self.reason = reason
    },
    setComments(comments: string) {
        self.comments = comments
    },
    setProposedDate(proposedDate: string) {
        self.proposedDate = proposedDate
    },
    setIsPostPoned(isPostPoned: boolean) {
        self.isPostPoned = isPostPoned
    },

    callToPosponeTask: flow(function* (ins: any) {
        self.state = "pending";
        self.loadingState = 'Updating Action';
        try {

            var date = Date.now();
            let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);


            var date1 = new Date();

            var dateToSend = ("00" + (date1.getMonth() + 1)).slice(-2) + "/" +
                ("00" + date1.getDate()).slice(-2) + "/" +
                date1.getFullYear() + " " +
                ("00" + date1.getHours()).slice(-2) + ":" +
                ("00" + date1.getMinutes()).slice(-2) + ":" +
                ("00" + date1.getSeconds()).slice(-2);

            let obj = {
                "InterfaceID": "ADFCA_CRM_SBL_068",
                "Longitude": self.longitude,
                "Latitude": self.latitude,
                "DateTime": dateToSend,
                "Comments": self.comments,
                "LanguageType": "ENU",
                "InspectorName": "",
                "RequestType": "",
                "Reason": self.reason,
                "TaskStatus": "",
                "TaskId": self.taskId,
                "InspectorId": "",
                "PreposedDateTime": self.proposedDate
            }
            let getAcknowldgeResponse = yield fetchAcknowldgeApi(obj);
            /* comment RO start */
            let submitObj = [
                {
                    "ActivitySRId": null,
                    "BAId": null,
                    "BusinessActivity": ins.Description ? ins.Description : '',
                    "CampaignType": null,
                    "Comment": "Mobility Integration",
                    "CompletionDate": "10/07/2016 23:50:33",
                    "CreatedDate": "10/07/2016 23:50:33",
                    "Description": ins.Description ? ins.Description : '',
                    "DrivingTime": 0,
                    "EstablishmentId": ins.PrimaryOwnerId ? ins.PrimaryOwnerId : '',
                    "Grade": "Grade A",
                    "InspFullName": " ",
                    "InspJobTitle": null,
                    "InspLogin": null,
                    "InspectorId": null,
                    "InspectortobeEvaluatedId": null,
                    "LicenseCode": ins.LicenseCode,
                    "LicenseNumber": ins.LicenseCode,
                    "ListOfAdfcaAccountThinBc": {
                        "Establishment": [
                            {
                                "ManagerName": ins.LoginName,
                                "Alias": ins.PrimaryOwnerId ? ins.PrimaryOwnerId : '',
                                "Name": ins.LoginName
                            }
                        ]
                    },
                    "LoginName": ins.LoginName,
                    "Mobile": "",
                    "PlanAbuDhabi": null,
                    "PlanAlAin": null,
                    "PlanAlGharbia": null,
                    "PlanEndDate": null,
                    "PlanId": null,
                    "PlanName": null,
                    "PlanNumber": null,
                    "PlanStartDate": null,
                    "PlanStatus": null,
                    "PrimaryOwnerId": ins.PrimaryOwnerId ? ins.PrimaryOwnerId : '',
                    "RiskCategory": "High",
                    "Score": null,
                    "StartDate": null,
                    "SystemType": null,
                    "TaskId": self.taskId,
                    "TaskName": self.taskId,
                    "TaskPriority": "3-Medium",
                    "TaskStatus": "Rescheduled",
                    "TaskType": ins.TaskType
                }
            ]
            let getOptimizeUpdate = yield submitOptimizeStartInspection(submitObj);

            if (getOptimizeUpdate && getOptimizeUpdate.hasErrors == true) {
                // let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);
                // let getTask = yield callToGetTaskApi(loginInfo, true, '');

                // let getTaskOptimizedApiResponse = yield fetchGetTaskTahalufApi(ins.PrimaryOwnerId, false);

                // if (getTaskOptimizedApiResponse || getTask) {

                // }
                ToastAndroid.show(getOptimizeUpdate.errors ? getOptimizeUpdate.errors[0].message : ' Failed', 1000);
            }

            /* comment RO end */

            if (getAcknowldgeResponse && getAcknowldgeResponse.Status == 'Success') {
                //   let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);
                // let getTask = yield callToGetTaskApi(loginInfo, true, '');
                self.isPostPoned = true;
                self.state = 'navigate';
                self.loadingState = '';
                let loginInfo = RealmController.deleteTaskById(realm, self.taskId, () => {

                });

                NavigationService.navigate('Dashboard');
            } else {
                self.state = 'error';
                self.loadingState = '';
                ToastAndroid.show('Failed', 1000);
            }

        } catch (error) {

            self.state = "error"
        }

    }),

    callToApologies: flow(function* (ins: any, scheduleId: any) {
        self.state = "pending";
        self.loadingState = 'Updating Action';
      
        try {


            let submitObj = {
                "tasks": [
                    {
                        "TaskId": self.taskId,
                        "ScheduleId": scheduleId
                    }
                ],
                "reason": self.comments

            }
            let getAcknowldgeResponse = yield CallToApologies(submitObj);

            if (getAcknowldgeResponse && getAcknowldgeResponse.hasErrors == false) {
                //   let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);
                // let getTask = yield callToGetTaskApi(loginInfo, true, '');
                self.isPostPoned = true;
                self.state = 'navigate';
                self.loadingState = '';
                let loginInfo = RealmController.deleteTaskById(realm, self.taskId, () => {

                });

                NavigationService.navigate('Dashboard');
            } else {
                self.state = 'error';
                self.loadingState = '';
                ToastAndroid.show('Failed', 1000);
            }

        } catch (error) {

            self.state = "error"
        }

    }),

    callToLovDataByKeyService: flow(function* () {
        // <- note the star, this a generator function!
        self.state = "pending"
        try {

            // ... yield can be used in async/await style
            let payload = {
                "Type": "shop_types"
            }
            let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);
            let auth = '';

            if (loginInfo && loginInfo[0] && loginInfo[0].loginResponse) {
                auth = "Bearer " + JSON.parse(loginInfo[0].loginResponse).Data.JWT;
            }


        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }

    }),


})).views(self => ({
    getTaskId() {
        return self.taskId
    },
    getEstablishment() {
        return self.establishment
    },
    getReason() {
        return self.reason
    },
    getComments() {
        return self.comments
    },
    getProposedDate() {
        return self.proposedDate
    },

}));


export default ActionStore;
