import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type samplingStoreModel = Instance<typeof Sampling>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { ToastAndroid, Alert } from 'react-native';
import { fetchGetQuestionarieAttachmentApi, fetchSibleReport,toDataUrl1, newSamplingSubmission, callToGetMasterData, submitCondemnationService } from '../../services/WebServices';
import NavigationService from '../../services/NavigationService';
import TaskSchema from '../../database/TaskSchema';
let realm = RealmController.getRealmInstance();
let moment = require('moment');
import FileViewer from 'react-native-file-viewer';

import { writeFile, readFile, readFileAssets, DownloadDirectoryPath } from 'react-native-fs';
import { isDev } from '../../config/config';
import { cloneDeep } from 'lodash';

const Sampling = types.model('samplingModel', {
    samplingArray: types.string,
    serialNumber: types.string,
    sampleCollectionReason: types.string,
    sampleName: types.string,
    dateofSample: types.string,
    showSampleButton: types.string,
    sampleState: types.string,
    base64_1: types.string,
    base64_2: types.string,
    sampleTemperature: types.string,
    remainingQuantity: types.string,
    type: types.string,
    samplingReasonResp: types.string,
    unit: types.string,
    quantity: types.string,
    productID: types.string,
    netWeight: types.string,
    package: types.string,
    batchNumber: types.string,
    brandName: types.string,
    base64_1: types.string,
    base64_2: types.string,
    productionDate: types.string,
    expiryDate: types.string,
    countryOfOrigin: types.string,
    remarks: types.string,
    attachment1: types.string,
    attachment2: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate"]),
    loadingState: types.enumeration("State", ['', 'Submitting Sampling'])
}).actions(self => ({

    setClearData() {
        self.serialNumber = '';
        self.productID = '',
            self.sampleCollectionReason = '';
        // self.samplingReasonResp = '';
        self.sampleName = '';
        self.dateofSample = '';
        self.sampleState = '';
        self.sampleTemperature = '';
        self.remainingQuantity = '';
        self.type = '';
        self.unit = '';
        self.quantity = '';
        self.netWeight = '';
        self.package = '';
        self.batchNumber = '';
        self.brandName = '';
        self.productionDate = '';
        self.expiryDate = '';
        self.countryOfOrigin = '';
        self.remarks = '';
        self.attachment1 = '';
        self.attachment2 = '';
    },
    setSamplingArray(samplingArray: string) {
        self.samplingArray = samplingArray
    },
    setBase64_1(base64_1: string) {
        self.base64_1 = base64_1
    },
    setBase64_2(base64_2: string) {
        self.base64_2 = base64_2
    },
    setShowSampleButton(showSampleButton: string) {
        self.showSampleButton = showSampleButton
    },
    setSerialNumber(serialNumber: string) {
        self.serialNumber = serialNumber
    },
    setProductID(productID: string) {
        self.productID = productID
    },
    setSampleCollectionReason(sampleCollectionReason: string) {
        self.sampleCollectionReason = sampleCollectionReason
    },
    setSamplingReasonResp(samplingReasonResp: string) {
        self.samplingReasonResp = samplingReasonResp
    },
    setSampleState(sampleCollectionReason: string) {
        self.sampleState = sampleCollectionReason
    },
    setSampleName(sampleName: string) {
        self.sampleName = sampleName
    },
    setDateofSample(dateofSample: string) {
        self.dateofSample = dateofSample
    },
    setSampleTemperature(sampleTemperatures: string) {
        self.sampleTemperature = sampleTemperatures
    },
    setRemainingQuantity(remainingQuantity: string) {
        self.remainingQuantity = remainingQuantity
    },
    setType(type: string) {
        self.type = type
    },
    setremarks(remarks: string) {
        self.remarks = remarks
    },
    setUnit(data: string) {
        self.unit = data
    },
    setquantity(data: string) {
        self.quantity = data
    },
    setnetWeight(data: string) {
        self.netWeight = data
    },
    setpackage(data: string) {
        self.package = data
    },
    setbatchNumber(data: string) {
        self.batchNumber = data
    },
    setbrandName(data: string) {
        self.brandName = data
    },
    setproductionDate(data: string) {
        self.productionDate = data
    },
    setExpiryDate(data: string) {
        self.expiryDate = data
    },
    setCountryOfOrigin(countryOfOrigin: string) {
        self.countryOfOrigin = countryOfOrigin
    },
    setRemarks(remarks: string) {
        self.remarks = remarks
    },
    setBase64_1(base64_1: string) {
        self.base64_1 = base64_1
    },
    setBase64_2(base64_2: string) {
        self.base64_2 = base64_2
    },
    setAttachment1(attachment1: string) {
        self.attachment1 = attachment1
    },
    setAttachment2(attachment2: string) {
        self.attachment2 = attachment2
    },
    setState(state: string) {
        self.state = state
    },
    callToGetMasterdata: flow(function* () {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = '';

        try {

            let response: any = yield callToGetMasterData();

            if (response && response?.ENU_Sample_Reasons_LOVs_Output && response?.ENU_Sample_Reasons_LOVs_Output?.ListOfAdafsaListOfValues && response?.ENU_Sample_Reasons_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues) {
                let arr: any = response.ENU_Sample_Reasons_LOVs_Output.ListOfAdafsaListOfValues.ListOfValues;
                let temp: any = []
                for (let i = 0; i < arr.length; i++) {
                    temp.push({ type: arr[i].Value, value: arr[i].Value })
                    if (i == arr.length - 1) {
                        self.samplingReasonResp = JSON.stringify(temp)
                    }

                }
                self.state = 'done';
                // });
            }
            else {
                debugger;
                ToastAndroid.show(response.ErrorMessage ? response.ErrorMessage : ' Failed', 1000);
                self.state = "error";
            }


        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }

    }),
    callToSubmitSamplingService: flow(function* (taskDetails: any, businessActivity: string) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Submitting Sampling';
        try {

            let taskData = RealmController.getTaskDetails(realm, TaskSchema.name, taskDetails.taskId);
            let inspectionDetails = taskData['0'] ? taskData['0'] : taskDetails
            let mappingData = (typeof (inspectionDetails.mappingData) == 'string') && (inspectionDetails.mappingData != '') ? JSON.parse(inspectionDetails.mappingData) : taskDetails.mappingData;
            let condemnationReportLength = mappingData['0'].condemnationReport ? mappingData['0'].condemnationReport.length : 0,
                samplingReportLength = mappingData['0'].samplingReport ? mappingData['0'].samplingReport.length : 0,
                detentionReportLength = mappingData['0'].detentionReport ? mappingData['0'].detentionReport.length : 0


            let loginData = RealmController.getLoginData(realm, LoginSchema.name);
            loginData = loginData[0] ? loginData[0] : {};

            debugger
            let arr = self.samplingArray != '' ? JSON.parse(self.samplingArray) : [], subPayload = [];
            for (let index = 0; index < arr.length; index++) {
                const element = arr[index];
                let payload = {
                    "InspectorName": loginData.username,
                    "InspectorId": loginData.inspectorId?loginData.inspectorId:'',
                    "ProductCode": element.productId,
                    "Reason": element.sampleCollectionReason,
                    "InspectionNo": taskDetails.TaskId,
                    "SampleReceivedCondition": "Cooked",
                    "Quantity": element.quantity,
                    "RequestType": "DirectSample"
                }
                // let response: any = undefined;
                let response: any = yield newSamplingSubmission(payload);
                if (response) {
                    self.showSampleButton = ''
                } else {
                    debugger;
                    ToastAndroid.show(response.ErrorMessage ? response.ErrorMessage : ' Failed', 1000);
                    self.state = "error";
                }
                if (index == arr.length - 1) {
                    if (response) {
                        self.loadingState = '';
                        self.state = 'navigate';

                    }
                }
            }

        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }

    }),
    callToSubmitSamplingServiceOld: flow(function* (taskDetails: any, businessActivity: string) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Submitting Sampling';
        try {

            let taskData = RealmController.getTaskDetails(realm, TaskSchema.name, taskDetails.taskId);
            let inspectionDetails = taskData['0'] ? taskData['0'] : taskDetails
            let mappingData = (typeof (inspectionDetails.mappingData) == 'string') && (inspectionDetails.mappingData != '') ? JSON.parse(inspectionDetails.mappingData) : taskDetails.mappingData;
            let condemnationReportLength = mappingData['0'].condemnationReport ? mappingData['0'].condemnationReport.length : 0,
                samplingReportLength = mappingData['0'].samplingReport ? mappingData['0'].samplingReport.length : 0,
                detentionReportLength = mappingData['0'].detentionReport ? mappingData['0'].detentionReport.length : 0


            let loginData = RealmController.getLoginData(realm, LoginSchema.name);
            loginData = loginData[0] ? loginData[0] : {};

            debugger
            let arr = self.samplingArray != '' ? JSON.parse(self.samplingArray) : [], subPayload = [];

            for (let index = 0; index < arr.length; index++) {
                const element = arr[index];

                let obj = {
                    "Latitude": "",
                    "Longitude": "",
                    "IntegrationId": condemnationReportLength + detentionReportLength + parseInt(element.serialNumber),
                    "Temprature": element.sampleTemperature,
                    "Volume": element.netWeight,
                    "DetentionFlag": "",
                    "DetentionAction": "",
                    "Comments": element.remarks,
                    "BrandName": element.brandName,
                    "UnitofMeasure": element.unit,
                    "ProductionDate": element.productionDate,
                    "Container": "",
                    "BatchNumber": element.batchNumber,
                    "PackingType": element.package,
                    "Place": '',
                    "ProductName": element.sampleName,
                    "BusinessActivity": businessActivity,
                    "Analysis": "",
                    "InspectionType": "Sampling",
                    "Reason": element.sampleCollectionReason,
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
            // let response: any = undefined;
            let response: any = yield submitCondemnationService(payload);
console.log('response',response );
            if (response) {
                self.showSampleButton = ''

                if (isDev) {
                    var path = DownloadDirectoryPath + '/' + taskDetails.TaskId + "_sampling.txt";
                    writeFile(path, JSON.stringify({ payload, response }), 'utf8')
                        .then((success) => {

                        })
                        .catch((err) => {
                        });
                }
                console.log('response_in',response );

                if (response.Status == 'Success') {

                    let objct = RealmController.getTaskDetails(realm, TaskSchema.name, taskDetails.TaskId);
                    let inspectionDetails = objct['0'] ? objct['0'] : taskDetails;
                    inspectionDetails.samplingFlag = true;
                    RealmController.addTaskDetails(realm, inspectionDetails, TaskSchema.name, () => {
                        // ToastAndroid.show('Sampling Task updated successfully ', 1000);

                    });

                console.log('response_for_out', );
                let attachmentTemp = Array()
                    for (let index = 0; index < arr.length; index++) {
                        const elementAtt = arr[index];
                        console.log('response_for_in', );

                        let base1: any /* = await toDataUrl1(elementAtt.base64_1); */
                        let base2: any /* = await toDataUrl1(elementAtt.base64_2); */
                        let base = [base1, base2];
                        let base64one: any
                        let base64two: any
                        console.log('testBase1', );
                        if(elementAtt.base64_1 !==''||elementAtt.base64_2 !==''){

                        yield Promise.all(base.map(async (element, index) => {
                            if (index == 0&&elementAtt.base64_1 !=='') {
                                base1 = await toDataUrl1(elementAtt.base64_1);
                                base64one = elementAtt.base64_1 != '' ? base1.replace('data:image/jpeg;base64,', '').replace('data:image/png;base64,', '') : '';
                        console.log('testBase1_1', );

                            }
                            if (index == 1&&elementAtt.base64_2 !=='') {
                                base2 = await toDataUrl1(elementAtt.base64_2);
                                base64two = elementAtt.base64_2 != '' ? base2.replace('data:image/jpeg;base64,', '').replace('data:image/png;base64,', '') : '';
                                console.log('testBase1_2', );
                            }
                        }
                        )).then(results => {
                        }).catch(err => {
                        });
                    }
                        // let base64one = elementAtt.attachment1 != '' ? JSON.parse(elementAtt.attachment1).image1Base64 : '';
                        // let base64two = elementAtt.attachment2 != '' ? JSON.parse(elementAtt.attachment2).image2Base64 : '';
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
                                                    "FileName": "Sampling_image_" + index + "_" + i + ".jpg",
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

                                attachmentTemp.push(payloadAttachment);
                            }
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

                    self.loadingState = '';
                    ToastAndroid.show(' Success', 1000);

                    // if (attachmentTemp.length) {
                    //     let i = 0; // Global Variableconst arrayLength = 100 // Replace 100 with the actual array's length (the array that contains all tasks , not just my tasks) here

                    //     async function startSync(x: number) {

                    //         if (i < attachmentTemp.length) {
                    //             const element = attachmentTemp[x];
                    //             let getQuestionarieAttachmentResponse = Object();

                    //             if (element) {
                    //                 getQuestionarieAttachmentResponse = await fetchGetQuestionarieAttachmentApi(element);
                    //             }
                    //             if (getQuestionarieAttachmentResponse.Status == "Success") {

                    //             }
                    //             else {
                    //                 ToastAndroid.show('Failed To Upload Attachment,ErrorMessage:' + getQuestionarieAttachmentResponse.ErrorMessage, 1000);
                    //             }
                    //             startSync(++i);
                    //         }
                    //     }

                    //     startSync(i);
                    // }

                    self.state = 'navigate';
                }
                else {
                    debugger;
                    ToastAndroid.show(response.ErrorMessage ? response.ErrorMessage : ' Failed', 1000);
                    self.state = "error";
                }
                // });
            }


        } catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }

    }),
    callToGetSamplingReport: flow(function* (taskId: any) {
        try {
            self.state = "pending"
            var path = DownloadDirectoryPath + '/' + taskId + "_SamplingReport.pdf";
            // "ReferenceId": "1-2796924481",
            let payload: any = {
                "InterfaceID": "ADFCA_CRM_SBL_058",
                "LanguageType": "ENG",
                "ReferenceId": isDev ? "1-16986397333" : taskId,
                "EntityName": "Sampling"
            }
            let response = yield fetchSibleReport(payload);

            // debugger;

            if (response && response.Status && (response.Status.toLowerCase() == 'success')) {

                // self.state = 'done';
                // if (!isDev|\) {
                writeFile(path, response.FileBuffer, 'base64')
                    .then((success) => {
                        FileViewer.open(path)
                            .then(() => {
                                self.state = 'done';
                                // Alert.alert("", "File download at location :-" + path)
                                // success
                            })
                            .catch(error => {
                                // error
                                self.state = 'done';

                            });
                    })
                    .catch((err) => {
                        self.state = 'done';

                    });
                // }

            }
            else {
                self.state = 'done';
                ToastAndroid.show("ErrorCode_" + response.ErrorCode + ",ErrorMessage_" + response.ErrorMessage, 1000);
            }
        }
        catch (error) {
            // ... including try/catch error handling
            self.state = "error"
        }
    }),

})).views(self => ({
    getSamplingReasonResp() {
        return self.samplingReasonResp
    }

}));


export default Sampling;
