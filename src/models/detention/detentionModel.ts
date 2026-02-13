import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';
export type detentionStoreModel = Instance<typeof detentionModel>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import NavigationService from '../../services/NavigationService';
import { ToastAndroid, Alert } from 'react-native';
import { fetchGetQuestionarieAttachmentApi, toDataUrl1, submitCondemnationService } from '../../services/WebServices';
import TaskSchema from '../../database/TaskSchema';
let realm = RealmController.getRealmInstance();
let moment = require('moment');
import { writeFile, readFile, readFileAssets, DownloadDirectoryPath } from 'react-native-fs';
import { isDev } from '../../config/config';

const detentionModel = types.model('detentionModel', {
    serialNumber: types.string,
    productName: types.string,
    detentionArray: types.string,
    type: types.string,
    unit: types.string,
    quantity: types.string,
    netWeight: types.string,
    base64_1: types.string,
    base64_2: types.string,
    package: types.string,
    batchNumber: types.string,
    brandName: types.string,
    productionDate: types.string,
    expiryDate: types.string,
    base64_1: types.string,
    base64_2: types.string,
    countryOfOrigin: types.string,
    remarks: types.string,
    reason: types.string,
    decisions: types.string,
    attachment1: types.string,
    attachment2: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate"]),
    loadingState: types.enumeration("State", ["", "Submitting Detention"])
}).actions(self => ({

    setClearData() {
        self.serialNumber = '';
        self.type = '';
        self.unit = '';
        self.quantity = '';
        self.netWeight = '';
        self.package = '';
        self.batchNumber = '';
        self.brandName = '';
        self.productionDate = '';
        self.expiryDate = '';
        self.reason = '';
        self.countryOfOrigin = '';
        self.remarks = '';
        self.decisions = '';
        self.attachment1 = '';
        self.attachment2 = '';

    },

    callToSubmitDetentionService: flow(function* (taskDetails: any, businessActivity: string) {
        try {

            let taskData = RealmController.getTaskDetails(realm, TaskSchema.name, taskDetails.taskId);
            let inspectionDetails = taskData['0'] ? taskData['0'] : taskDetails
            let mappingData = (typeof (inspectionDetails.mappingData) == 'string') && (inspectionDetails.mappingData != '') ? JSON.parse(inspectionDetails.mappingData) : taskDetails.mappingData;
            let condemnationReportLength = mappingData['0'].condemnationReport ? mappingData['0'].condemnationReport.length : 0,
                samplingReportLength = mappingData['0'].samplingReport ? mappingData['0'].samplingReport.length : 0,
                detentionReportLength = mappingData['0'].detentionReport ? mappingData['0'].detentionReport.length : 0

            self.state = "pending";
            self.loadingState = 'Submitting Detention';
            let loginData = RealmController.getLoginData(realm, LoginSchema.name);
            loginData = loginData[0] ? loginData[0] : {};

            debugger
            let arr = self.detentionArray != '' ? JSON.parse(self.detentionArray) : [], subPayload = [];

            for (let index = 0; index < arr.length; index++) {
                const element = arr[index];

                let obj = {
                    "Latitude": "",
                    "Longitude": "",
                    "IntegrationId": samplingReportLength + condemnationReportLength + parseInt(element.serialNumber),
                    "Temprature": '10',
                    "Volume": element.netWeight,
                    "DetentionFlag": "Y",
                    "DetentionAction": element.reason,
                    "Comments": element.remarks,
                    "BrandName": element.brandName,
                    "UnitofMeasure": element.unit,
                    "ProductionDate": element.productionDate,
                    "Container": "2",
                    "BatchNumber": element.batchNumber,
                    "PackingType": element.package,
                    "Place": '',
                    "ProductName": '',
                    "BusinessActivity": businessActivity,
                    "Analysis": "",
                    "InspectionType": "Detention",
                    "Reason": element.reason,
                    "CountryofOrigin": element.countryOfOrigin,
                    "ExpiryDate": element.expiryDate,
                    "NoofItems": element.quantity,
                    "Code": element.serialNumber,
                    "MadeInCountry": element.countryOfOrigin
                }
                subPayload.push(obj);
            }

            let payload = {
                "InterfaceID": "ADFCA_CRM_SBL_008",
                "LanguageType": "ENU",
                "InspectorName": loginData.username,
                "SamplingDetentionCondemnationTask": {
                    "TaskDetails": {
                        "TaskId": taskDetails.TaskId,
                        "ListOfAdfcaActionFollowUpActionsInt": {
                            "InspectionTaskType": subPayload
                        }
                    }
                },
                "InspectorId": loginData.username
            }
            // console.log('detentionResp_payload',payload );

            let response: any = yield submitCondemnationService(payload);
            // console.log('detentionResp',response );
            debugger;
            if (response && response != '') {


                if (isDev) {
                    var path = DownloadDirectoryPath + '/' + taskDetails.TaskId + "_det.txt";
                    writeFile(path, JSON.stringify({ payload, response }), 'utf8')
                        .then((success) => {

                        })
                        .catch((err) => {
                        });
                }

                if (response.Status == 'Success') {
                    // self.loadingState = '';
                    // ToastAndroid.show(' Success', 1000);

                    let objct = RealmController.getTaskDetails(realm, TaskSchema.name, taskDetails.TaskId);
                    let inspectionDetails = objct['0'] ? objct['0'] : taskDetails;
                    inspectionDetails.detentionFlag = true;

                    RealmController.addTaskDetails(realm, inspectionDetails, TaskSchema.name, () => {


                    });

                    let attachmentTemp = Array()
                    for (let index = 0; index < arr.length; index++) {
                        const elementAtt = arr[index];
                        // let base64one = elementAtt.attachment1 != '' ? JSON.parse(elementAtt.attachment1).image1Base64 : '';
                        // let base64two = elementAtt.attachment2 != '' ? JSON.parse(elementAtt.attachment2).image2Base64 : '';

                        let base1: any /* = await toDataUrl1(elementAtt.base64_1); */
                        let base2: any /* = await toDataUrl1(elementAtt.base64_2); */
                        let base = [base1, base2];
                        let base64one: any
                        let base64two: any
                        if(elementAtt.base64_1 !==''||elementAtt.base64_2 !==''){

                        yield Promise.all(base.map(async (element, index) => {
                            if (index == 0&&elementAtt.base64_1 !=='') {
                                base1 = await toDataUrl1(elementAtt.base64_1);
                                base64one = elementAtt.base64_1 != '' ? base1.replace('data:image/jpeg;base64,', '').replace('data:image/png;base64,', '') : '';
                            }
                            if (index == 1&&elementAtt.base64_2 !=='') {
                                base2 = await toDataUrl1(elementAtt.base64_2);
                                base64two = elementAtt.base64_2 != '' ? base2.replace('data:image/jpeg;base64,', '').replace('data:image/png;base64,', '') : '';
                            }
                        }
                        )).then(results => {
                        }).catch(err => {
                        });
                    }
                        let tmp = [base64one, base64two]

                        for (let i = 0; i < tmp.length; i++) {
                            const element = tmp[i];
                            if (element && element != '') {
                                let payloadAttachment = {
                                    "InterfaceID": "ADFCA_CRM_SBL_039",
                                    "LanguageType": "ENU",
                                    "InspectorId": [
                                        loginData.username
                                    ],
                                    "InspectorName": loginData.username,
                                    "Checklistattachment": {
                                        "Inspection": {
                                            "TaskId": taskDetails.TaskId,
                                            "ListOfActionAttachment": {
                                                "QuestAttachment": {
                                                    "FileExt": "jpg",
                                                    "FileName": "Detention_image_" + index + "_" + i + ".jpg",
                                                    "FileSize": "",
                                                    "FileSrcPath": "",
                                                    "FileSrcType": "",
                                                    "Comment": "",
                                                    "FileBuffer": element
                                                }
                                            }
                                        }
                                    }

                                }
                                attachmentTemp.push(payloadAttachment)

                            }
                        }
                        yield Promise.all(attachmentTemp.map(async (element, index) => {
                            let getQuestionarieAttachmentResponse = Object();

                            if (element) {

                                getQuestionarieAttachmentResponse = await fetchGetQuestionarieAttachmentApi(element);

                                if (getQuestionarieAttachmentResponse && getQuestionarieAttachmentResponse.Status == "Success") {
                                }
                                else {
                                    ToastAndroid.show(getQuestionarieAttachmentResponse.message ? getQuestionarieAttachmentResponse.message : 'Failed To Upload Attachment,ErrorMessage:' + getQuestionarieAttachmentResponse.ErrorMessage + 'ErrorCode:' + getQuestionarieAttachmentResponse.ErrorCode, 1000);
                                }
                            }
                        }
                        )).then(results => {
                        }).catch(err => {
                            Alert.alert('', 'Failed To Upload Attachment');
                        });
                        console.log('comeHere_to_exit',);
                        ToastAndroid.show(' Success', 1000);
                        self.loadingState = "";
                        self.state = 'navigate';
                    }
                }
                else {
                    debugger;
                    self.loadingState = '';
                    ToastAndroid.show(response.ErrorMessage && response.ErrorMessage != "" ? response.ErrorMessage : ' Failed', 1000);
                    // NavigationService.goBack();
                    self.state = "error";
                }
                // });
            }

        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }

    }),

    setDetentionArray(detentionArray: string) {
        self.detentionArray = detentionArray
    },
    setSerialNumber(serialNumber: string) {
        self.serialNumber = serialNumber
    },
    setProductname(data: string) {
        self.productName = data
    },
    setType(type: string) {
        self.type = type
    },
    setUnit(unit: string) {
        self.unit = unit
    },
    setQuantity(quantity: string) {
        self.quantity = quantity
    },
    setBase64_1(base64_1: string) {
        self.base64_1 = base64_1
    },
    setBase64_2(base64_2: string) {
        self.base64_2 = base64_2
    },
    setNeWeight(netWeight: string) {
        self.netWeight = netWeight
    },
    setPackage(packages: string) {
        self.package = packages
    },
    setBatchNumber(batchNumber: string) {
        self.batchNumber = batchNumber
    },
    setBrandName(brandName: string) {
        self.brandName = brandName
    },
    setProductionDate(productionDate: string) {
        self.productionDate = productionDate
    },
    setExpiryDate(data: string) {
        self.expiryDate = data
    },
    setCountryOfOrigin(countryOfOrigin: string) {
        self.countryOfOrigin = countryOfOrigin
    },
    setReason(reason: string) {
        self.reason = reason
    },
    setRemarks(remarks: string) {
        self.remarks = remarks
    },
    setDecisions(decisions: string) {
        self.decisions = decisions
    },
    setAttachment1(attachment1: string) {
        self.attachment1 = attachment1
    },
    setAttachment2(attachment2: string) {
        self.attachment2 = attachment2
    },
    setState(state: string) {
        self.state = state
    }

})).views(self => ({

}));


export default detentionModel;
