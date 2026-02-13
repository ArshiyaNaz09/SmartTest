import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type inspectionhistoryStoreModel = Instance<typeof InspectionhistoryStore>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import TaskSchema from '../../database/TaskSchema'
import { ToastAndroid, Alert } from 'react-native';
import NavigationService from '../../services/NavigationService';
import { $nonEmptyObject } from 'mobx-state-tree/dist/internal';
import { services } from '../../config/config';
import { fetchAcknowldgeApi, LoginService } from '../../services/WebServices';
import { callToSearchByEst } from '../../services/WebServices';

let realm = RealmController.getRealmInstance();


const InspectionhistoryStore = types.model('InspectionhistoryModel', {
    latitude: types.string,
    longitude: types.string,
    taskId: types.string,
    establishment: types.string,
    inspectionHistory: types.string,
    estResponse: types.string,

    reason: types.string,
    comments: types.string,
    proposedDate: types.string,
    isPostPoned: types.boolean,
    state: types.enumeration("State", ["pending", "done", "error", "navigate","success"]),
    loadingState: types.enumeration("loadingState", ['', 'Get Establishments']),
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
    callToSearchByInspectionHistoryService: flow(function* (license) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Get Establishments';
        console.log('text', );
        try {
            // self.estResponse = "";
            // ... yield can be used in async/await style
            let payload = {
                "InterfaceID": "ADFCA_CRM_SBL_005",
                "LanguageType": "ENU",
                "TradeLicenseNumber": `CN-${license}`,
                "InspectorName": "",
                "LicenseSource": "",
                "InspectorId": "",
                "EnglishName": "",
                "ArabicName": "",
                "AdditionalTag1": "",
                "Sector": "",
                "AdditionalTag2": "",
                "Area": "",
                "AdditionalTag3": ""
            }
            //self.inspectionHistory = '';

            let estResponse = Object()

            // alert(temp.length)
            // if (estResponse && estResponse.Status == "Success") {
            self.state = "success";
            self.loadingState = "";
            // self.tradeLicenseHistoryResponse = JSON.stringify(estResponse.TradelicenseHistory.Establishment);

            let url = services.url.searchHistory
            const estDataResponse = yield callToSearchByEst(url, payload);

            if (estDataResponse.Status == "Success") {
                let tmp = (estDataResponse.TradelicenseHistory && estDataResponse.TradelicenseHistory.Establishment) ? estDataResponse.TradelicenseHistory.Establishment : ''
                self.inspectionHistory = tmp ? JSON.stringify(tmp[0].ListOfAction.InspectionDetails) : "";
                //self.stateResponse = "done";
            }
            else {
                // self.stateResponse = "error";
                self.loadingState = ""; 
                ToastAndroid.show(estResponse.ErrorMessage, ToastAndroid.CENTER);
            }

        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
            ToastAndroid.show("Failed to get response", ToastAndroid.CENTER);

        }

    }),
  
    callToPosponeTask: flow(function* () {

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
            if (getAcknowldgeResponse && getAcknowldgeResponse.Status == 'Success') {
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


export default InspectionhistoryStore;
