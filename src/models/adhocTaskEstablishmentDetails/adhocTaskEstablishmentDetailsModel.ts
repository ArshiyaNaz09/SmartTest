import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type AdhocTaskEstablishmentDetailsStoreModel = Instance<typeof AdhocTaskEstablishmentDetailsStore>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { ToastAndroid, Alert } from 'react-native';
let realm = RealmController.getRealmInstance();

import { createAdhocTask, scheduleTaskDetails, createAdhocTaskFarm, updateOptimizeTask, optimizeAdhocTask } from '../../services/WebServices';
let loginData = RealmController.getLoginData(realm, LoginSchema.name);
loginData = loginData['0'] ? loginData['0'] : {};
let loginInfo: any = (loginData && loginData.loginResponse && (loginData.loginResponse != '')) ? JSON.parse(loginData.loginResponse) : {}
let moment = require('moment');

const AdhocTaskEstablishmentDetailsStore = types.model('AdhocTaskEstablishmentDetailsModel', {
    establishmentName: types.string,
    licenseNumber: types.string,
    licenseStartDate: types.string,
    licenseEndDate: types.string,
    arabicEstablishmentName: types.string,
    contactDetails: types.string,
    address: types.string,
    adhocTaskEstablishmentScheduleId: types.string,
    emailId: types.string,
    onHold: types.string,
    adhocLat: types.string,
    adhocLong: types.string,
    businessActivity: types.string,
    selectVehicle: types.string,
    taskType: types.string,
    bazarName: types.string,
    city: types.string,
    address1: types.string,
    address2: types.string,
    accountType: types.string,
    taskId: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate", "adhocSuccess", "scheduleTaskSuccess"]),
    loadingState: types.enumeration("State", ['', "Creating Adhoc task", "Get Scheduled Task Details"]),

}).actions(self => ({
    setClearData() {
        self.licenseNumber=''
    },
    setBazarName(bazarName: string) {
        self.bazarName = bazarName
    },
    setAdhocLat(adhocLat: string) {
        self.adhocLat = adhocLat
    },
    setAdhocLong(adhocLong: string) {
        self.adhocLong = adhocLong
    },
    setEstablishmentName(establishmentName: string) {
        self.establishmentName = establishmentName
    },
    setLicenseNumber(licenseNumber: string) {
        self.licenseNumber = licenseNumber
    },
    setLicenseStartDate(licenseStartDate: string) {
        self.licenseStartDate = licenseStartDate
    },
    setLicenseEndDate(licenseEndDate: string) {
        self.licenseEndDate = licenseEndDate
    },
    setarabicEstablishmentName(arabicEstablishmentName: string) {
        self.arabicEstablishmentName = arabicEstablishmentName
    },
    setContactDetails(contactDetails: string) {
        self.contactDetails = contactDetails
    },
    setAddress(address: string) {
        self.address = address
    },
    setEmailId(emailId: string) {
        self.emailId = emailId
    },
    setOnHold(onHold: string) {
        self.onHold = onHold
    },
    setBusinessActivity(businessActivity: string) {
        self.businessActivity = businessActivity
    },
    setSelectVehicle(selectVehicle: string) {
        self.selectVehicle = selectVehicle
    },
    setTaskType(taskType: string) {
        self.taskType = taskType
    },
    setAddress1(address1: string) {
        self.address1 = address1
    },
    setAddress2(address2: string) {
        self.address2 = address2
    },
    setCity(city: string) {
        self.city = city
    },
    setAccountType(accountType: string) {
        self.accountType = accountType
    },
    setTaskId(taskId: string) {
        self.taskId = taskId
    },
    setState(state: string) {
        self.state = state
    },
    callToAdhocInspection: flow(function* (username) {

        {
            self.state = "pending";
            self.loadingState = "Creating Adhoc task";
            try {

                let payload = {
                    "InterfaceID": "ADFCA_CRM_SBL_034",
                    "Longitude": "",
                    "PostalCode": "",
                    "Address2": self.address2,
                    "InspectionType": self.taskType,
                    "AccountArabicName": self.arabicEstablishmentName.includes('?') ? "" : self.arabicEstablishmentName,
                    "PhoneNumber": self.contactDetails,
                    "LanguageType": "",
                    "City": self.city,
                    "TradeLicenseNumber": self.licenseNumber,
                    "Latitude": "",
                    "InspectorName": username?username:loginData.username,
                    "AccountName": "StOrgRegis",
                    "Score": "",
                    "MailAddress": self.emailId,
                    "Address1": self.address1,
                    "AccountType": self.accountType,
                    "Action": self.businessActivity,
                    "LicenseExpDate": self.licenseEndDate,
                    "InspectorId": username?username:loginData.username,
                    "LicenseRegDate": self.licenseStartDate,
                    "Grade": ""
                }

                let callAdhocTaskResponse = yield createAdhocTask(payload);
                debugger;
                if (callAdhocTaskResponse && callAdhocTaskResponse != '' && callAdhocTaskResponse.Status == "Success") {


                    self.state = "adhocSuccess";
                    self.loadingState = "";
                    self.taskId = callAdhocTaskResponse.TaskId

                    /* comment RO start */
                    if (callAdhocTaskResponse.TaskId) {

                        let loginData = RealmController.getLoginData(realm, LoginSchema.name);
                        loginData = loginData['0'] ? loginData['0'] : {};
                        let loginInfo: any = loginData.loginResponse != '' ? JSON.parse(loginData.loginResponse) : {};
                        payload = {
                            "PrimaryOwnerId": loginInfo.UserId ? loginInfo.UserId : '',
                            "TaskName": callAdhocTaskResponse.TaskId,
                            "TaskId": callAdhocTaskResponse.TaskId,
                            "Mobile": self.contactDetails,
                            "DrivingTime": 1.5,
                            "InspectortobeEvaluatedId": null,
                            "InspLogin": null,
                            "InspJobTitle": null,
                            "InspFullName": " ",
                            "LicenseCode": self.licenseNumber,
                            "LicenseNumber": self.licenseNumber,
                            "PlanStatus": null,
                            "PlanStartDate": moment(new Date()).format("DD-MM-YYYY hh:mm:ss"),
                            "PlanNumber": null,
                            "PlanName": null,
                            "PlanEndDate": moment(new Date()).format("DD-MM-YYYY hh:mm:ss"),
                            "PlanAlAin": null,
                            "PlanAlGharbia": null,
                            "PlanAbuDhabi": null,
                            "BAId": null,
                            "EstablishmentId": loginInfo.UserId ? loginInfo.UserId : '',
                            "ActivitySRId": null,
                            "RiskCategory": "High",
                            "InspectorId": null,
                            "Grade": "Grade A",
                            "Comment": "Mobility Integration",
                            "Description": self.businessActivity ? self.businessActivity : '',
                            "CreatedDate": moment(new Date()).format("DD-MM-YYYY hh:mm:ss"),
                            "Score": null,
                            "CompletionDate": moment(new Date()).format("DD-MM-YYYY hh:mm:ss"),
                            "LoginName": loginInfo.InspectorName ? loginInfo.InspectorName : '',
                            "TaskPriority": "3-Medium",
                            "PlanId": null,
                            "CampaignType": null,
                            "BusinessActivity": self.businessActivity ? self.businessActivity : '',
                            "StartDate": null,
                            "TaskStatus": "Rescheduled",
                            "TaskType": self.taskType ? self.taskType : '',
                            "SystemType": null,
                            "Location": {
                                "name": "Vox Cinema",
                                "latitude": self.adhocLat ? self.adhocLat : 24.497408066942008,
                                "longitude": self.adhocLong ? self.adhocLong : 54.387946583396584
                            },
                            "ListOfAdfcaAccountThinBc": {
                                "Establishment": [{
                                    "ManagerName": loginData.username ? loginData.username : '',
                                    "Alias": loginInfo.UserId ? loginInfo.UserId : '',
                                    "Name": loginData.username ? loginData.username : ''
                                }]
                            }
                        }

                        let callAdhocTaskOptimizeResponse = yield optimizeAdhocTask(payload);

                        if (callAdhocTaskOptimizeResponse && (callAdhocTaskOptimizeResponse.hasErrors == false)) {
                          
                            self.state = "adhocSuccess";
                            self.loadingState = "";

                            let payload = {
                                "ScheduleId": callAdhocTaskOptimizeResponse.data.scheduleId,
                                "PrimaryOwnerId": loginInfo.UserId ? loginInfo.UserId : '',
                            }

                            let getTaskOptimizedApiResponse = yield updateOptimizeTask(payload);
                            if (getTaskOptimizedApiResponse && (getTaskOptimizedApiResponse.hasErrors == false)) {
                                ToastAndroid.show(getTaskOptimizedApiResponse.errors ? getTaskOptimizedApiResponse.errors[0].message : "Error:" + getTaskOptimizedApiResponse.errors[0].message, 5000);
                            }
                        }
                        else {
                            Alert.alert('Errormessage: ', callAdhocTaskOptimizeResponse.errors[0].message,
                                [
                                    {
                                        text: "Continue", onPress: () => { }

                                    }
                                ]
                            )
                            self.state = "adhocSuccess";
                            self.loadingState = "";
                            ToastAndroid.show(callAdhocTaskOptimizeResponse.errors ? callAdhocTaskOptimizeResponse.errors[0].message : "Error:" + callAdhocTaskOptimizeResponse.errors[0].message, 5000);
                        }
                    }
                    /* comment RO end */

                }
                else {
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

    callToAdhocInspectionFarm: flow(function* (farmEstId,user) {
        {
            self.state = "pending";
            self.loadingState = "Creating Adhoc task";
            try {

                let payload = {
                    "TaskType": "Direct Farm Inspection",
                    "Object_spcId": farmEstId,//"1-944-FARM",
                    "InspectorName": loginData.username?loginData.username:user,
                    "BADesc": "Agriculture plant production farm - Individual",
                    "ScheduledDate": "",
                    "TaskStatus": "Acknowledged",
                    "BAName": "Agricultural Production Farms"
                }
// console.log('FarmAdhoc_payload',payload );
                let callAdhocTaskResponse = yield createAdhocTaskFarm(payload);
                // console.log('FarmAdhoc_payload_response',callAdhocTaskResponse );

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

    callToAdhocInspectionRanch: flow(function* (farmEstId) {
        {
            self.state = "pending";
            self.loadingState = "Creating Adhoc task";
            try {

                let payload = {
                    "TaskType": "Direct Holding Inspection",
                    "Object_spcId": farmEstId,//"1-944-FARM",
                    "InspectorName": loginData.username,
                    "BADesc": "Agricultural Production Ranch",
                    "ScheduledDate": "",
                    "TaskStatus": "Acknowledged",
                    "BAName": "Agricultural Production Ranch"
                }
                // console.log('payload_callToAdhocInspectionRanch', payload);
                let callAdhocTaskResponse = yield createAdhocTaskFarm(payload);
                // console.log('callAdhocTaskResponse', callAdhocTaskResponse);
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
                    //self.state = "error";
                    self.state = "scheduleTaskSuccess";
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

    getEstablishmentName() {
        return self.establishmentName
    },
    getLicenseNumber() {
        return self.licenseNumber
    },
    getLicenseStartDate() {
        return self.licenseStartDate
    },
    getLicenseEndDate() {
        return self.licenseEndDate
    },
    getarabicEstablishmentName() {
        return self.arabicEstablishmentName
    },
    getContactDetails() {
        return self.contactDetails
    },
    getAddress() {
        return self.address
    },
    getEmailId() {
        return self.emailId
    },
    getOnHold() {
        return self.onHold
    },
    getBusinessActivity() {
        return self.businessActivity
    },
    getSelectVehicle() {
        return self.selectVehicle
    },
    getTaskType() {
        return self.taskType
    },
    getAddress1() {
        return self.address1
    },
    getAddress2() {
        return self.taskType
    },
    getCity() {
        return self.city
    },
    getAccountType() {
        return self.accountType
    },
    getState() {
        return self.state
    }


}));


export default AdhocTaskEstablishmentDetailsStore;
