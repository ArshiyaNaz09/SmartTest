import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type productRegistrationStoreModel = Instance<typeof productRegistration>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { ToastAndroid, Alert } from 'react-native';
import { fetchLovDataService, fetchGetQuestionarieAttachmentApi, fetchSibleReport, ProductRegistration, submitCondemnationService } from '../../services/WebServices';
import NavigationService from '../../services/NavigationService';
import TaskSchema from '../../database/TaskSchema';
let realm = RealmController.getRealmInstance();
let moment = require('moment');
import FileViewer from 'react-native-file-viewer';

import { writeFile, readFile, readFileAssets, DownloadDirectoryPath } from 'react-native-fs';
import { isDev } from '../../config/config';

const productRegistration = types.model('productRegistrationModel', {
    samplingArray: types.string,
    productRegistrationArray: types.string,
    listDownArray: types.string,
    productRegistrationResp: types.string,
    shelfLifeArray: types.string,
    packageTypeArray: types.string,
    storageTempArray: types.string,
    unitArray: types.string,
    countryArray: types.string,
    serialNumber: types.string,
    tradeName: types.string,
    shelfLife: types.string,
    temperature: types.string,
    productRegFlagDashboard: types.string,
    productDescription: types.string,
    unit: types.string,
    quantity: types.string,
    weight: types.string,
    samplingReasonBC: types.string,
    package: types.string,
    brandName: types.string,
    internationalBarcode: types.string,
    foodManufacturer: types.string,
    countryOfOrigin: types.string,
    remarks: types.string,
    attachment1: types.string,
    attachment2: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate"]),
    loadingState: types.enumeration("State", ['', 'Submitting Product', 'Loading...'])
}).actions(self => ({

    setClearData() {
        self.serialNumber = '';
        self.productRegistrationArray = '';
        self.listDownArray = '';
        self.tradeName = '';
        self.shelfLife = '';
        self.productRegistrationResp = '';
        self.shelfLifeArray = '';
        self.packageTypeArray = '';
        self.storageTempArray = '';
        self.unitArray = '';
        self.countryArray = '';
        self.temperature = '';
        self.productDescription = '';
        self.unit = '';
        self.quantity = '';
        self.weight = '';
        self.package = '';
        self.brandName = '';
        self.internationalBarcode = '';
        self.foodManufacturer = '';
        self.countryOfOrigin = '';
        self.remarks = '';
        self.attachment1 = '';
        self.attachment2 = '';
    },
    setSamplingArray(samplingArray: string) {
        self.samplingArray = samplingArray
    },
    setProductRegFlagDashboard(productRegFlagDashboard: string) {
        self.productRegFlagDashboard = productRegFlagDashboard
    },
    setProductRegistrationResp(productRegistrationResp: string) {
        self.productRegistrationResp = productRegistrationResp
    },
    setProductRegistrationArray(productRegistrationArray: string) {
        self.productRegistrationArray = productRegistrationArray
    },
    setlistDownArray(data: any) {
        self.listDownArray = data
    },
    setShelfLifeArray(data: any) {
        self.listDownArray = data
    },
    setSamplingReasonBC(data: any) {
        self.samplingReasonBC = data
    },
    setPackageTypeArray(data: any) {
        self.listDownArray = data
    },
    setStorageTempArray(data: any) {
        self.listDownArray = data
    },
    setUnitArray(data: any) {
        self.listDownArray = data
    },
    setCountryArray(data: any) {
        self.listDownArray = data
    },
    setSerialNumber(serialNumber: string) {
        self.serialNumber = serialNumber
    },
    setTradeName(tradeName: string) {
        self.tradeName = tradeName
    },
    setShelfLife(shelfLife: string) {
        self.shelfLife = shelfLife
    },
    setTemperature(temperature: string) {
        self.temperature = temperature
    },
    setProductDescription(productDescription: string) {
        self.productDescription = productDescription
    },
    setUnit(data: string) {
        self.unit = data
    },
    setquantity(data: string) {
        self.quantity = data
    },
    setWeight(data: string) {
        self.weight = data
    },
    setpackage(data: string) {
        self.package = data
    },
    setbrandName(data: string) {
        self.brandName = data
    },
    setInternationalBarcode(data: string) {
        self.internationalBarcode = data
    },
    setFoodManufacturer(data: string) {
        self.foodManufacturer = data
    },
    setCountryOfOrigin(countryOfOrigin: string) {
        self.countryOfOrigin = countryOfOrigin
    },
    setRemarks(remarks: string) {
        self.remarks = remarks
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
    callToGetDropList: flow(function* () {
        self.state = "pending";
        self.loadingState = 'Loading...';
        // let listDownValue = ['ShelfLife', 'StorageTemp', 'Unit', 'Weight', 'PackageType']

        const saveDataInDB = (data: any, lanuage: string) => {
            let lovArray = Array();
            debugger
            if (data) {

                var LookupNodes = data.GetLookupValuesResponse && data.GetLookupValuesResponse.Lookup;

                let lookupValues = [];
                let ADAFSA_FIEMS_PACKAGETYPE: any = [];
                let ADAFSA_FIEMS_SHELFLIFE: any = [];
                let ADAFSA_FIEMS_STORAGE_TEMP: any = [];
                let ADAFSA_FIEMS_UNIT: any = [];
                let ADAFSA_FIEMS_SAMPLING_REASON: andy = [];
                let COUNTRY: any = [];


                for (let j = 0; j < LookupNodes.length; j++) {

                    let Lookup = LookupNodes[j];

                    switch (Lookup.Type) {
                        case "ADAFSA_FIEMS_PACKAGETYPE":
                            ADAFSA_FIEMS_PACKAGETYPE.push(Lookup);
                            break;
                        case "ADAFSA_FIEMS_SHELFLIFE":
                            ADAFSA_FIEMS_SHELFLIFE.push(Lookup);
                            break;
                        case "ADAFSA_FIEMS_STORAGE_TEMP":
                            ADAFSA_FIEMS_STORAGE_TEMP.push(Lookup);
                            break;
                        case "ADAFSA_FIEMS_UNIT":
                            ADAFSA_FIEMS_UNIT.push(Lookup);
                            break;
                        case "ADAFSA_FIEMS_SAMPLING_REASON":
                            ADAFSA_FIEMS_SAMPLING_REASON.push(Lookup);
                            break;
                        case "COUNTRY":
                            COUNTRY.push(Lookup);
                            break;

                    }

                }
                lovArray.push({ key: 'ADAFSA_FIEMS_PACKAGETYPE', value: ADAFSA_FIEMS_PACKAGETYPE });
                lovArray.push({ key: 'ADAFSA_FIEMS_SHELFLIFE', value: ADAFSA_FIEMS_SHELFLIFE });
                lovArray.push({ key: 'ADAFSA_FIEMS_STORAGE_TEMP', value: ADAFSA_FIEMS_STORAGE_TEMP });
                lovArray.push({ key: 'ADAFSA_FIEMS_UNIT', value: ADAFSA_FIEMS_UNIT });
                lovArray.push({ key: 'ADAFSA_FIEMS_SAMPLING_REASON', value: ADAFSA_FIEMS_SAMPLING_REASON });
                lovArray.push({ key: 'COUNTRY', value: COUNTRY });

                //self.listDownArray = JSON.stringify(lovArray);
            }
            else {
                ToastAndroid.show('login.failedToLoadListOfValues', ToastAndroid.CENTER);
            }
            return lovArray;
        }
        let payloadOPA = {
            "InterfaceID": "ADFCA_CRM_SBL_061",
            "ApplicationType": "FIEMS_MOB_LOV",
            "LanguageName": "ENU"
        }

        let responselist: any = {}, responseAr: any = {};
        debugger
        responselist = yield fetchLovDataService(payloadOPA, '');
        // if (self.listDownArray) {

        // } else {
        if (responselist && responselist.GetLookupValuesResponse && responselist.GetLookupValuesResponse.Lookup) {
            let arr: any = saveDataInDB(responselist, 'english');
            for (let i = 0; i < arr.length; i++) {
                if (arr[i].key == 'ADAFSA_FIEMS_PACKAGETYPE') {
                    self.packageTypeArray = JSON.stringify(arr[i].value)
                } else if (arr[i].key == 'ADAFSA_FIEMS_SHELFLIFE') {
                    self.shelfLifeArray = JSON.stringify(arr[i].value)
                } else if (arr[i].key == 'ADAFSA_FIEMS_STORAGE_TEMP') {
                    self.storageTempArray = JSON.stringify(arr[i].value)
                } else if (arr[i].key == 'ADAFSA_FIEMS_UNIT') {
                    self.unitArray = JSON.stringify(arr[i].value)
                } else if (arr[i].key == 'COUNTRY') {
                    self.countryArray = JSON.stringify(arr[i].value)
                } else if (arr[i].key == 'ADAFSA_FIEMS_SAMPLING_REASON') {
                    self.samplingReasonBC = JSON.stringify(arr[i].value)
                }

            }
            if (arr.length) {
                self.listDownArray = JSON.stringify(arr);
            }
            self.state = 'done';
        } else {
            ToastAndroid.show(responselist.ErrorMessage ? responselist.ErrorMessage : ' Failed', 1000);

            debugger;
            self.state = "error";
        }
        // }
    }),
    callToSubmitProductRegistrationService: flow(function* (payloadData: any, inspectionDetail: any,flagI:any,licenseProduct:any,plotId,InspectorType,establishmentName) {
        // <- note the star, this a generator function!
        self.state = "pending";
        self.loadingState = 'Submitting Product';
        let flagItemp=(flagI=='Adhoc'&&(InspectorType!=='Agriculture Inspector'||InspectorType!=='Animal Inspector'))?'Cooked':(flagI=='AdhocFarm'&&InspectorType=='Agriculture Inspector')?'Farm':"Product"
        try {


            const elementAtt = payloadData;
            let base64one = elementAtt.attachment1 != '' ? JSON.parse(elementAtt.attachment1).image1Base64 : '';
            let base64two = elementAtt.attachment2 != '' ? JSON.parse(elementAtt.attachment2).image2Base64 : '';
            let payload = {
                "SBLProdReferenceId": "",
                "LanguageType": "ENU",
                "UserType":flagItemp?flagItemp:"",
                "RequestType": "Mobile",
                "ATLPFoodRegistration": {
                    "FoodProduct": [
                        {
                            "Weight": payloadData.weight,
                            "TradeName": "Others",
                            "StorageCondition": "",
                            "IntegrationId": Math.floor((Math.random() * 100000000) + 1),
                            "CountryOriginId": "",
                            "StorageConditionId": "",
                            "ShelfLife": payloadData.shelfLife,
                            "Barcode": payloadData.internationalBarcode,
                            "PackingType": payloadData.package,
                            "BrandaNameArabic": "",
                            "UnitId": "",
                            "CountryOrigin": payloadData.countryOfOrigin,
                            "ItemRequestStatus": "NEW",
                            "HalalFlag": "N",
                            "PackingTypeId": "",
                            "Unit": payloadData.unit,
                            "BrandaNameEng": "Others",
                            "FactoryNameAddress": "",
                            "BrandId": "",
                            "HSCode": "",
                            "ProductType":flagItemp?flagItemp:"",
                            "Manufacturer": "Others",
                            "ProductDescription": payloadData.productDescription,
                            "OtherTradeName": payloadData.tradeName,
                            "OtherManufacturer":(flagI=='Adhoc'&&(InspectorType!=='Agriculture Inspector'||InspectorType!=='Animal Inspector'))?establishmentName: payloadData.foodManufacturer,
                            "OtherBrandName":(flagI=='Adhoc'&&(InspectorType!=='Agriculture Inspector'||InspectorType!=='Animal Inspector'))?establishmentName: payloadData.brandName,
                            "HealthClaimFlag": "N",
                            "OrganicFlag": "N",
                            "NutritionalClaimFlag": "N",
                            "MandateFlag": "N",
                            "KosherFlag": "N",
                            "GMOFlag": "N",
                            "FactoryCountry": "",
                            "FactoryName": "",
                            "FoodProductAttachments": {
                                "FoodProductAttachment": [
                                    {
                                        "FileExt": "jpg",
                                        "FileName": "label.jpg",
                                        "FileType": "jpg",
                                        "Comment": "Label",
                                        "AssetFileBuffer": base64one ? base64one : ''
                                    },
                                    {
                                        "FileExt": "jpg",
                                        "FileName": "image.jpg",
                                        "FileType": "jpg",
                                        "Comment": "Product",
                                        "AssetFileBuffer": base64two ? base64two : ''
                                    }
                                ]
                            },
                            "FoodProductAdditives": {
                                "FoodProductAdditive": [
                                    {
                                        "FIEMSAdditiveDescription": "",
                                        "FIEMSAdditiveItemBarcode": ""
                                    }
                                ]
                            },
                            "FoodProductIngredients": ""
                        }
                    ]
                },
                "SBLAccountRefNofromATLP":flagI=='AdhocFarm'?plotId: licenseProduct?licenseProduct: "",
                "CustomerPortalReferenceId": Math.floor((Math.random() * 100000000) + 1)
            }
            // let response: any = undefined;
            let response: any = yield ProductRegistration(payload);
            if (response) {

                if (response.Status == 'Success') {
                    self.productRegistrationResp = JSON.stringify(response);
                    self.loadingState = '';
                    ToastAndroid.show(' Product has been registered', 1000);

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


}));


export default productRegistration;
