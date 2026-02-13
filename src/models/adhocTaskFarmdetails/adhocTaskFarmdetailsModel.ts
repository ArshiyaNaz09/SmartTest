import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type adhocTaskFarmdetailsStoreModel = Instance<typeof AdhocTaskFarmdetailsStore>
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
const AdhocTaskFarmdetailsStore = types.model('AdhocTaskFarmdetailsModel', {
    englishTradeName: types.string,
    arabicTradeName: types.string,
    licenseSource: types.string,
    licenseNo: types.string,
    area: types.string,
    plotNo: types.string,
    sector: types.string,
    plotNo:types.string,
    farmNo: types.string,
    marketNo: types.string,
    agriCardNo: types.string,
    tradeLicenseHistoryResponse: types.string,
    estResponse: types.string,
    farmResponse: types.string,
    farmResponseInspectionHistory: types.string,
    farmEstId:types.string,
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
    setMarketNo(marketNo: string) {
        self.marketNo = marketNo
    },
    setAgriCardNo(agriCardNo: string) {
        self.agriCardNo = agriCardNo
    },
    setPlotNo(plotNo: string) {
        self.plotNo = plotNo
    },
    setPlotdNo(plotNo: string) {
        self.plotNo = plotNo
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
            self.farmResponse='',
            self.marketNo = '',
            self.farmNo = '',
            self.area = '',
            self.plotNo='',
            self.sector = '',
            self.tradeLicenseHistoryResponse = '',
            self.state = 'done'
    },
    setFarmHistorySerachClearData() {
        self.farmResponseInspectionHistory = ''
    },
    setFarmSelectedItem(clikedItem: string) {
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
    callToSearchByFarmdetailsService: flow(function* (/* establishmentData: any */) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Get Farmdetails';
console.log('farmsearchpayload1', );

        try {
            // self.estResponse = "";
            // ... yield can be used in async/await style
            let payload = {
                "MarCard": self.marketNo,
                "FarmNumber": self.farmNo,
                "Attrib1": "Mobile",
                "AgCard": self.agriCardNo,
                "FarmPlotId":self.plotNo
            }
            self.tradeLicenseHistoryResponse = '';
// console.log('payload_farmsearch',payload );
            let url = services.url.getFarmInspection
            const estDataResponse = yield callToSearchByEst(url, payload);
// console.log('estDataResponse_farmsearch',JSON.stringify(estDataResponse ));

            let establishmentData = estDataResponse.ListOfAdafsaFarmInspectionDetailsIo.AdfcaAmsAccount
            let tempFarmNumber = [], tempAgriNumber = [], tempMarketNumber = [],tempPlotNumber=[];
            // alert(str)
            if (self.farmNo != '') {
                tempFarmNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.FarmNumber = item.FarmNumber ? item.FarmNumber : '';
                        return item;
                    }
                });
            }

            if (self.agriCardNo != '') {
                tempAgriNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.AgrCardNum = item.AgrCardNum ? item.AgrCardNum : '';
                        return item;
                    }
                });
            }

            if (self.marketNo != '') {
                tempMarketNumber = establishmentData.filter((item: any, index: number) => {                    
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.MarketCardNumber = item.MarketCardNumber ? item.MarketCardNumber : '';
                        return item;
                    }
                });
            }

            if (self.plotNo != '') {
                tempPlotNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.PlotId = item.PlotId ? item.PlotId : '';
                        return item;
                    }
                });
            }
            let temp = Array()
            temp = [...tempFarmNumber, ...tempAgriNumber, ...tempMarketNumber,...tempPlotNumber]
            // console.log('temp',temp.length );
            if(!estDataResponse.ListOfAdafsaFarmInspectionDetailsIo){
                ToastAndroid.show("No Farms", ToastAndroid.CENTER);
            }else if(!temp.length ){
                ToastAndroid.show("Please check the farm status", ToastAndroid.CENTER);
            }
            self.state = "success";
            self.loadingState = "";
            self.farmResponse = JSON.stringify(temp);
            self.farmEstId = JSON.stringify(temp[0].ADFCATradeExpDate);
            self.plotNo = JSON.stringify(temp[0].PlotId);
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
                //"RanchId": self.ranchId
            }
            self.tradeLicenseHistoryResponse = '';
           
            let url = services.url.getFarmInspection
            const estDataResponse = yield callToSearchByEst(url, payload);

            let establishmentData = estDataResponse.ListOfAdafsaFarmInspectionDetailsIo.AdfcaAmsAccount
            let tempFarmNumber = [], tempAgriNumber = [], tempMarketNumber = [],tempPlotNumber=[];
            // alert(str)
            if (self.farmNo != '') {
                tempFarmNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.FarmNumber = item.FarmNumber ? item.FarmNumber : '';
                        return item;
                    }
                });
            }

            if (self.agriCardNo != '') {
                tempAgriNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.AgrCardNum = item.AgrCardNum ? item.AgrCardNum : '';
                        return item;
                    }
                });
            }

            if (self.marketNo != '') {
                tempMarketNumber = establishmentData.filter((item: any, index: number) => {                    
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.MarketCardNumber = item.MarketCardNumber ? item.MarketCardNumber : '';
                        return item;
                    }
                });
            }

            if (self.plotNo != '') {
                tempPlotNumber = establishmentData.filter((item: any, index: number) => {
                    if(item.HouseholdHeadOccupation=='Stopped'){
                        return
                    }else{
                        item.PlotId = item.PlotId ? item.PlotId : '';
                        return item;
                    }
                });
            }
            let temp = Array()
            temp = [...tempFarmNumber, ...tempAgriNumber, ...tempMarketNumber,...tempPlotNumber]
            if(!estDataResponse.ListOfAdafsaFarmInspectionDetailsIo){
                ToastAndroid.show("No Farms", ToastAndroid.CENTER);
            }else if(!temp.length ){
                ToastAndroid.show("Please check the farm status", ToastAndroid.CENTER);
            }
            self.state = "success";
            self.loadingState = "";
            self.farmResponse = JSON.stringify(temp);
            self.farmEstId = JSON.stringify(temp[0].ADFCATradeExpDate);
            self.plotNo = JSON.stringify(temp[0].PlotId);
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
    callToSearchByFarmdetailsInspectionHistoryService: flow(function* (plotId: any) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Get Farmdetails';
console.log('farmsearchpayload1', );
self.farmResponseInspectionHistory='';
        try {
            // self.estResponse = "";
            // ... yield can be used in async/await style
            let payload = {
                "MarCard": "",
                "FarmNumber": "",
                "Attrib1": "Mobile",
                "AgCard": "",
                "FarmPlotId":plotId
            }
            self.tradeLicenseHistoryResponse = '';

            let url = services.url.getFarmInspection
            const estDataResponse = yield callToSearchByEst(url, payload);
            let establishmentData = estDataResponse.ListOfAdafsaFarmInspectionDetailsIo.AdfcaAmsAccount
// console.log('farmsearchpayload',payload );
// console.log('establishmentData',establishmentData );
            // alert(str)
          
            self.state = "success";
            self.loadingState = "";
            self.farmResponseInspectionHistory = JSON.stringify(establishmentData);
           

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
    getFarmNo() {
        return self.farmNo
    },
    getMarketNo() {
        return self.marketNo
    },
    getAgriCardNo() {
        return self.agriCardNo
    },
    getFarmdetails() {
        return self.farmResponse
    },
    getFarmEstId() {
        return self.farmEstId
    },
    getFarmdetailsInspectionHistory() {
        return self.farmResponseInspectionHistory
    },
    getPlotNo() {
        return self.plotNo 
    },
    
}));


export default AdhocTaskFarmdetailsStore;
