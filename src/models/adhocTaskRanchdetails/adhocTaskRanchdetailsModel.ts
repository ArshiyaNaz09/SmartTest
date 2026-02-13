import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type adhocTaskRanchdetailsStoreModel = Instance<typeof AdhocTaskRanchdetailsStore>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { ToastAndroid, Alert } from 'react-native';
import { $nonEmptyObject } from 'mobx-state-tree/dist/internal';
import Detention from '../../routes/Detention';
let realm = RealmController.getRealmInstance();

import { callToSearchByEst, createAdhocTaskFarm, scheduleTaskDetails } from '../../services/WebServices';
import { services } from '../../config/config';
import NavigationService from '../../services/NavigationService';

let loginData = RealmController.getLoginData(realm, LoginSchema.name);
loginData = loginData['0'] ? loginData['0'] : {};
const AdhocTaskRanchdetailsStore = types.model('AdhocTaskRanchdetailsModel', {
    englishTradeName: types.string,
    arabicTradeName: types.string,
    licenseSource: types.string,
    licenseNo: types.string,
    area: types.string,
    sector: types.string,
    farmNo: types.string,
    marketNo: types.string,
    agriCardNo: types.string,
    ranchId: types.string,
    tradeLicenseHistoryResponse: types.string,
    estResponse: types.string,
    farmResponse: types.string,
    ranchResponse: types.string,
    farmEstId: types.string,
    clikedItem: types.string,
    taskId: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate", "adhocSuccess", "scheduleTaskSuccess", "success"]),
    stateResponse: types.enumeration("State", ["", "pending", "done", "error", "navigate", "success"]),
    loadingState: types.enumeration("State", ["", "Get Establishments", "Get Farmdetails", "Get Ranchdetails", "Creating Adhoc task", "Get Scheduled Task Details"])

}).actions(self => ({

    setEnglishTradeName(englishTradeName: string) {
        self.englishTradeName = englishTradeName
    },
    setArabicTradeName(arabicTradeName: string) {
        self.arabicTradeName = arabicTradeName
    },
    setLicenseSource(licenseSource: string) {
        self.licenseSource = licenseSource
    },
    setLicenseNo(licenseNo: string) {
        self.licenseNo = licenseNo
    },
    setFarmNo(farmNo: string) {
        self.farmNo = farmNo
    },
    setFarmEstId(farmEstId: string) {
        self.farmEstId = farmEstId
    },
    setRanchEstId(farmEstId: string) {
        self.farmEstId = farmEstId
    },
    setMarketNo(marketNo: string) {
        self.marketNo = marketNo
    },
    setRanchNo(ranchId: string) {
        self.ranchId = ranchId
    },
    setAgriCardNo(agriCardNo: string) {
        self.agriCardNo = agriCardNo
    },
    setArea(area: string) {
        self.area = area
    },
    setSector(sector: string) {
        self.sector = sector
    },
    setTaskId(taskId: string) {
        self.taskId = taskId
    },
    setTradeLicenseHistory(tradeLicenseHistory: string) {
        self.tradeLicenseHistoryResponse = tradeLicenseHistory
    },
    setState(state: string) {
        self.state = state
    },
    setAdhocFarmDataBlank() {
        self.englishTradeName = '',
            self.agriCardNo = '',
            self.marketNo = '',
            self.farmNo = '',
            self.area = '',
            self.ranchId = '',
            self.sector = '',
            self.tradeLicenseHistoryResponse = '',
            self.state = 'done'
    },
    setFarmSelectedItem(clikedItem: string) {
        self.clikedItem = clikedItem
    },
    setRanchSelectedItem(clikedItem: string) {
        self.clikedItem = clikedItem
    },
    callToAdhocInspectionFarm: flow(function* () {
        {
            self.state = "pending";
            self.loadingState = "Creating Adhoc task";
            try {
                let farmId = JSON.parse(self.farmEstId)
                let payload = {
                    "TaskType": "Direct Farm Inspection",
                    "Object_spcId": farmId ? farmId : ''/* "1-944-FARM" */,
                    "InspectorName": loginData.username,
                    "BADesc": "Agriculture plant production farm - Individual",
                    "ScheduledDate": "",
                    "TaskStatus": "Acknowledged",
                    "BAName": "Agricultural Production Farms"
                }

                let callAdhocTaskResponse = yield createAdhocTaskFarm(payload);

                debugger;
                if (callAdhocTaskResponse && callAdhocTaskResponse != '' && callAdhocTaskResponse.Status == "Success") {


                    self.state = "adhocSuccess";
                    self.loadingState = "";
                    self.taskId = callAdhocTaskResponse.TaskNumber

                } else {
                    self.loadingState = "";
                    self.state = "done"

                    ToastAndroid.show(callAdhocTaskResponse.message ? ("Errorcode:" + callAdhocTaskResponse.message) : ("Errorcode:" + callAdhocTaskResponse.ErrorCode + ",ErrorMessage:" + callAdhocTaskResponse.ErrorMessage + "TaskId:" + callAdhocTaskResponse.TaskId), ToastAndroid.CENTER);
                }

            } catch (error) {
                // ... including try/catch error handling
                self.state = "error"
            }
        }
    }),

    callToSearchByRanchdetailsService: flow(function* (/* establishmentData: any */) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Get Ranchdetails';
        try {
            // self.estResponse = "";
            // ... yield can be used in async/await style
            let payload = {
                "MarCard": self.marketNo,
                "FarmNumber": self.farmNo,
                "Attrib1": "Mobile",
                "AgCard": self.agriCardNo,
                "AccntType": "Ranch",
                "RanchId": self.ranchId
            }
            self.tradeLicenseHistoryResponse = '';
            // console.log('payload_ranch', payload);
            let url = services.url.getFarmInspection
            const estDataResponse = yield callToSearchByEst(url, payload);
            let establishmentData = estDataResponse.ListOfAdafsaFarmInspectionDetailsIo.AdfcaAmsAccount
            // console.log('ranchResp', JSON.stringify(estDataResponse));
            // console.log('ranchResp_estDataResponse', JSON.stringify(establishmentData));
            let tempFarmNumber = [], tempAgriNumber = [], tempMarketNumber = [], tempRanchNumber = [];
            // alert(str)
            if (self.farmNo != '') {
                tempFarmNumber = establishmentData.filter((item: any, index: number) => {
                    item.FarmNumber = item.FarmNumber ? item.FarmNumber : '';
                    return item;
                });
            }

            if (self.agriCardNo != '') {
                tempAgriNumber = establishmentData.filter((item: any, index: number) => {

                    item.AgrCardNum = item.AgrCardNum ? item.AgrCardNum : '';

                    return item;
                });
            }

            if (self.marketNo != '') {
                tempMarketNumber = establishmentData.filter((item: any, index: number) => {

                    item.MarketCardNumber = item.MarketCardNumber ? item.MarketCardNumber : '';

                    return item;
                });
            }
            if (self.ranchId != '') {
                tempRanchNumber = establishmentData.filter((item: any, index: number) => {

                    item.FarmNumber = item.FarmNumber ? item.FarmNumber : '';

                    return item;
                });
            }
            console.log('testinranch',);
            let temp = Array()
            temp = [...tempFarmNumber, ...tempAgriNumber, ...tempMarketNumber, ...tempRanchNumber]
            self.state = "success";
            self.loadingState = "";
            self.ranchResponse = JSON.stringify(temp);
            self.farmEstId = JSON.stringify(temp[0].ADFCATradeExpDate);
            // if (estDataResponse.Status == "Success") {
            //     let tmp = (estDataResponse.ListOfAdfcaAacsFarmThinBc && estDataResponse.ListOfAdfcaAacsFarmThinBc.FarmDetails) ? estDataResponse.ListOfAdfcaAacsFarmThinBc.FarmDetails : ''
            //     // self.farmResponse = JSON.stringify(tmp);
            //     self.stateResponse = "done";
            // }
            // else {
            //     self.stateResponse = "error";
            //     self.loadingState = "";
            //     ToastAndroid.show(estDataResponse.ErrorMessage, ToastAndroid.CENTER);
            // }

        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
            ToastAndroid.show("Failed to get response", ToastAndroid.CENTER);

        }

    }),
    callToScheduleTaskDetails: flow(function* () {
        {
            self.state = "pending";
            self.loadingState = "Get Scheduled Task Details";
            try {

                // let obj:any = {

                //     TaskId : self.taskId,
                //     lang:''
                // }

                let obj = "InterfaceID=ADFCA_CRM_SBL_040&LanguageType=" + "ENU" + "&InspectionNumber=" + self.taskId

                let scheduleTaskDetailsResponse = yield scheduleTaskDetails(obj);
                debugger;

                if (scheduleTaskDetailsResponse && scheduleTaskDetailsResponse != '' && scheduleTaskDetailsResponse.Status == 'Success') {
                    debugger;

                    self.state = "scheduleTaskSuccess";
                    self.loadingState = "";
                    let eHSRiskClassification = ''
                    try {

                        eHSRiskClassification = scheduleTaskDetailsResponse.TodoListTask.Inspection[0].ListOfAccount.Establishment[0].EHSRiskClassification
                    }
                    catch (e) {
                        eHSRiskClassification = ''
                    }

                } else {
                    self.state = "error";
                    self.loadingState = "";
                    // if (scheduleTaskDetailsResponse.ErrorMessage) {
                    ToastAndroid.show(scheduleTaskDetailsResponse.message ? scheduleTaskDetailsResponse.message : ("ErrorMessage : " + scheduleTaskDetailsResponse.ErrorMessage + ", ErrorCode :" + scheduleTaskDetailsResponse.ErrorCode), ToastAndroid.CENTER);

                    // } else {
                    //     ToastAndroid.show("Something went wrong", ToastAndroid.CENTER);

                    // }
                }

            } catch (error) {
                // ... including try/catch error handling
                self.state = "error"
            }
        }
    }),

})).views(self => ({

    getEnglishTradeName() {
        return self.englishTradeName
    },
    getArabicTradeName() {
        return self.arabicTradeName
    },
    getLicenseSource() {
        return self.licenseSource
    },
    getLicenseNo() {
        return self.licenseNo
    },
    gtArea() {
        return self.area
    },
    getSector() {
        return self.sector
    },
    getTradeLicenseHistory() {
        return self.tradeLicenseHistoryResponse
    },
    getState() {
        return self.state
    },
    getFarmSelectedItem() {
        return self.clikedItem
    },
    getRanchSelectedItem() {
        return self.clikedItem
    },
    getFarmNo() {
        return self.farmNo
    },
    getMarketNo() {
        return self.marketNo
    },
    getRanchNo() {
        return self.ranchId
    },
    getAgriCardNo() {
        return self.agriCardNo
    },
    getFarmdetails() {
        return self.farmResponse
    },
    getRanchdetails() {
        return self.ranchResponse
    },
    getFarmEstId() {
        return self.farmEstId
    },
    getRanchEstId() {
        return self.farmEstId
    },


}));


export default AdhocTaskRanchdetailsStore;
