const Realm = require('realm');

import LoginSchema from './LoginSchema';
import LanguageSchema from './LanguageSchema';
import CheckListSchema from './CheckListSchema'
import LOVSchema from './LOVSchema'
import ArabicLOVSchema from './ArabicLOVSchema'
import EstablishmentSchema from './EstablishmentSchema'
import TaskSchema from './TaskSchema';
import ProfileDetailsSchema from './ProfileSchema';
import AllEstablishmentSchema from './AllEstablishmentSchema';
import MergedTasksTableSchema from './MergedTasksTableSchema';
import SrDetailsSchema from './SrDetailsSchema';
import Inspectionbase64Schema from './Inspectionbase64Schema';
import XLSX from 'xlsx';
import { writeFile, readFile, readFileAssets, DownloadDirectoryPath, readDir, mkdir } from 'react-native-fs';
import { isDev } from '../config/config';
// BC - IMPORTS
import InspectionSchemaBC from './schemasBC/InspectionSchemaBC';
import ProductSchemaBC from './schemasBC/ProductSchemaBC';
import AlertSchemaBC from './schemasBC/AlertSchemaBC';
import ChecklistSchemaBC from './schemasBC/ChecklistSchemaBC';
import ChecklistAnswerSchemaBC from './schemasBC/ChecklistAnswerSchemaBC';
import { constants } from '../config/constants';
import BorderTaskSchema from './schemasBC/TransferTaskSchemaBC';
import { getTaskRemainingTimeValue } from '../borderControl/utils';
import CompletedTaskSchemaBC from './schemasBC/CompletedTaskSchemaBC';
import MyTeamsTasksSchemaBC from './schemasBC/MyTeamsTasksSchemaBC';
import { Alert } from 'react-native';
// BC - IMPORTS

const input = (res: any) => res;
const output = (str: any) => str;
const make_cols = (refstr: any) => Array.from({ length: XLSX.utils.decode_range(refstr).e.c + 1 }, (x, i) => XLSX.utils.encode_col(i));
const make_width = (refstr: any) => Array.from({ length: XLSX.utils.decode_range(refstr).e.c + 1 }, () => 60);

let estArrayforAll = Array()

export enum SCHEMA_TYPE_BC {
    MY_TEAMS_TASKS_BC = "MyTeamsTasks",
    COMPLETED_TASKS_BC = "CompletedTask",
    TRANSFER_TASKS_BC = "TransferTask",
}

async function AddEst() {
    try {
        if (isDev) {
            readFileAssets('AccountsData.xlsx', 'ascii').then((res) => {
                /* parse file */
                const wb = XLSX.read(input(res), { type: 'binary' });
                debugger
                /* convert first worksheet to AOA */
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
                debugger
                let tempCustumArray = [];
                // setEstablishmentLength(data.length)
                for (let index = 0; index < data.length; index++) {
                    const element: any = data[index];
                    if (element.length) {
                        let obj = {
                            Id: element[1] ? element[1].toString() : "",
                            ADCCNumber: "",
                            ArabicName: element[29] ? element[29].toString() : "",
                            ADFCAIntialTradeLicense: element[30] ? element[30].toString() : "",
                            Mobile: element[31] ? element[31].toString() : "",
                            PreferredLanguage: element[32] ? element[32].toString() : "",
                            LicenseExpiryDate: element[33] ? element[33].toString() : "",
                            LicenseNumber: element[28] ? element[28].toString() : "",
                            LicenseRegDate: element[35] ? element[35].toString() : "",
                            AccountNumber: element[1] ? element[1].toString() : "",
                            AccountRegion: element[38] ? element[38].toString() : "",
                            Status: element[2] ? element[2].toString() : "",
                            AccountClass: element[3] ? element[3].toString() : "",
                            Alias: element[4] ? element[4].toString() : "",
                            BankCode: element[5] ? element[5].toString() : "",
                            EHSRiskClassification: element[39] ? element[39].toString() : "",
                            LicenseCode: element[34] ? element[34].toString() : "",
                            Sent: "",
                            URL: element[6] ? element[6].toString() : "",
                            OnHold: element[7] ? element[7].toString() : "",
                            Reference: element[8] ? element[8].toString() : "",
                            LegalStatus: element[9] ? element[9].toString() : "",
                            Site: element[10] ? element[10].toString() : "",
                            Email: element[11] ? element[11].toString() : "",
                            MainFaxNumber: element[12] ? element[12].toString() : "",
                            LandlineNumber: element[13] ? element[13].toString() : "",
                            Area: element[16] ? element[16].toString() : "",
                            Sector: element[15] ? element[15].toString() : "",
                            City: element[14] ? element[14].toString() : "",
                            EnglishName: element[17] ? element[17].toString() : "",
                            AccountCategory: element[0] ? element[0].toString() : "",
                            Parent: element[18] ? element[18].toString() : "",
                            LicenseSource: element[40] ? element[40].toString() : "",
                            AccountType: element[19] ? element[19].toString() : "",
                            PrimaryAddressId: element[20] ? element[20].toString() : "",
                            NumofWH: element[21] ? element[21].toString() : "",
                            NumofSheds: element[22] ? element[22].toString() : "",
                            NumofFishPonds: element[23] ? element[23].toString() : "",
                            CapofWH: element[24] ? element[24].toString() : "",
                            CapofSheds: element[25] ? element[25].toString() : "",
                            CapofFishPonds: element[26] ? element[26].toString() : "",
                            ADFCAAgrEstGrade: element[27] ? element[27].toString() : "",
                            LATITUDE: element[36] ? element[36].toString() : "",
                            LONGITUDE: element[37] ? element[37].toString() : "",
                            isUploaded: "",
                            addressObj: "",
                            taskId: "",
                        };
                        // tempCustumArray.push(obj);
                        estArrayforAll.push(obj);
                    }
                }
            }).catch((err) => {
            });

        }
        else {
            await readFileAssets('EstDataAA.xlsx', 'ascii').then((res) => {
                /* parse file */
                const wb = XLSX.read(input(res), { type: 'binary'});
                debugger
                /* convert first worksheet to AOA */
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                //ws['!ref'] = getDataRange(ws)
                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
                debugger
                let tempCustumArray = Array();
                // setEstablishmentLength(data.length)
                for (let index = 0; index < data.length; index++) {
                    const element: any = data[index];
                    if (element.length) {
                        let addressObj: any = {};
                        addressObj.Id = element[21] ? element[21].toString() : "";
                        addressObj.ADFCAId = "";
                        addressObj.IsPrimary = "Y";
                        addressObj.Updated = "";
                        addressObj.City = element[44] ? element[44].toString() : "";
                        addressObj.Country = element[42] ? element[42].toString() : "";
                        addressObj.POBox = '';
                        addressObj.AddressLine1 = element[45] ? element[45].toString() : "";
                        addressObj.AddressLine2 = '';
                        addressObj.EstabilishmentID = element[1] ? element[1].toString() : "";

                        let obj = {
                            Id: element[0] ? element[0].toString() : "",
                            ADCCNumber: "",
                            ArabicName: element[30] ? element[30].toString() : "",
                            ADFCAIntialTradeLicense: element[31] ? element[31].toString() : "",
                            Mobile: element[32] ? element[32].toString() : "",
                            PreferredLanguage: element[33] ? element[33].toString() : "",
                            LicenseExpiryDate: element[34] ? element[34].toString() : "",
                            LicenseNumber: element[29] ? element[29].toString() : "",
                            LicenseRegDate: element[36] ? element[36].toString() : "",
                            AccountNumber: element[1] ? element[1].toString() : "",
                            AccountRegion: element[39] ? element[39].toString() : "",
                            Status: element[3] ? element[3].toString() : "",
                            AccountClass: element[4] ? element[4].toString() : "",
                            Alias: element[5] ? element[5].toString() : "",
                            BankCode: element[6] ? element[6].toString() : "",
                            EHSRiskClassification: element[40] ? element[40].toString() : "",
                            LicenseCode: element[35] ? element[35].toString() : "",
                            Sent: "",
                            URL: element[7] ? element[7].toString() : "",
                            OnHold: element[8] ? element[8].toString() : "",
                            Reference: element[9] ? element[9].toString() : "",
                            LegalStatus: element[10] ? element[10].toString() : "",
                            Site: element[11] ? element[11].toString() : "",
                            Email: element[12] ? element[12].toString() : "",
                            MainFaxNumber: element[13] ? element[13].toString() : "",
                            LandlineNumber: element[14] ? element[14].toString() : "",
                            Area: element[17] ? element[17].toString() : "",
                            Sector: element[16] ? element[16].toString() : "",
                            City: element[15] ? element[15].toString() : "",
                            EnglishName: element[18] ? element[18].toString() : "",
                            AccountCategory: element[0] ? element[0].toString() : "",
                            Parent: element[19] ? element[19].toString() : "",
                            LicenseSource: element[41] ? element[41].toString() : "",
                            AccountType: element[20] ? element[20].toString() : "",
                            PrimaryAddressId: element[21] ? element[21].toString() : "",
                            NumofWH: element[22] ? element[22].toString() : "",
                            NumofSheds: element[23] ? element[23].toString() : "",
                            NumofFishPonds: element[24] ? element[24].toString() : "",
                            CapofWH: element[25] ? element[25].toString() : "",
                            CapofSheds: element[26] ? element[26].toString() : "",
                            CapofFishPonds: element[27] ? element[27].toString() : "",
                            ADFCAAgrEstGrade: element[28] ? element[28].toString() : "",
                            LATITUDE: element[37] ? element[37].toString() : "",
                            LONGITUDE: element[38] ? element[38].toString() : "",
                            isUploaded: "",
                            addressObj: JSON.stringify([addressObj]),
                            taskId: "",
                        };
                        // tempCustumArray.push(obj);
                        estArrayforAll.push(obj);

                    }
                }

                // setAllEst(EstDataAA);
                // establishmentDraft.setAllEstablishmentData(JSON.stringify(tempCustumArray));
            }).catch((err) => {
            });
            let EstDataAD = Array()

            await readFileAssets('EstDataAD.xlsx', 'ascii').then((res) => {

                /* parse file */
                const wb = XLSX.read(input(res), { type: 'binary' });
                debugger
                /* convert first worksheet to AOA */
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                //ws['!ref'] = getDataRange(ws)

                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
                debugger
                let tempCustumArray = Array();
                // setEstablishmentLength(data.length)
                for (let index = 0; index < data.length; index++) {
                    const element: any = data[index];
                    if (element.length) {
                        let addressObj: any = {};
                        addressObj.Id = element[21] ? element[21].toString() : "";
                        addressObj.ADFCAId = "";
                        addressObj.IsPrimary = "Y";
                        addressObj.Updated = "";
                        addressObj.City = element[44] ? element[44].toString() : "";
                        addressObj.Country = element[42] ? element[42].toString() : "";
                        addressObj.POBox = '';
                        addressObj.AddressLine1 = element[45] ? element[45].toString() : "";
                        addressObj.AddressLine2 = '';
                        addressObj.EstabilishmentID = element[1] ? element[1].toString() : "";

                        let obj = {
                            Id: element[0] ? element[0].toString() : "",
                            ADCCNumber: "",
                            ArabicName: element[30] ? element[30].toString() : "",
                            ADFCAIntialTradeLicense: element[31] ? element[31].toString() : "",
                            Mobile: element[32] ? element[32].toString() : "",
                            PreferredLanguage: element[33] ? element[33].toString() : "",
                            LicenseExpiryDate: element[34] ? element[34].toString() : "",
                            LicenseNumber: element[29] ? element[29].toString() : "",
                            LicenseRegDate: element[36] ? element[36].toString() : "",
                            AccountNumber: element[1] ? element[1].toString() : "",
                            AccountRegion: element[39] ? element[39].toString() : "",
                            Status: element[3] ? element[3].toString() : "",
                            AccountClass: element[4] ? element[4].toString() : "",
                            Alias: element[5] ? element[5].toString() : "",
                            BankCode: element[6] ? element[6].toString() : "",
                            EHSRiskClassification: element[40] ? element[40].toString() : "",
                            LicenseCode: element[35] ? element[35].toString() : "",
                            Sent: "",
                            URL: element[7] ? element[7].toString() : "",
                            OnHold: element[8] ? element[8].toString() : "",
                            Reference: element[9] ? element[9].toString() : "",
                            LegalStatus: element[10] ? element[10].toString() : "",
                            Site: element[11] ? element[11].toString() : "",
                            Email: element[12] ? element[12].toString() : "",
                            MainFaxNumber: element[13] ? element[13].toString() : "",
                            LandlineNumber: element[14] ? element[14].toString() : "",
                            Area: element[17] ? element[17].toString() : "",
                            Sector: element[16] ? element[16].toString() : "",
                            City: element[15] ? element[15].toString() : "",
                            EnglishName: element[18] ? element[18].toString() : "",
                            AccountCategory: element[0] ? element[0].toString() : "",
                            Parent: element[19] ? element[19].toString() : "",
                            LicenseSource: element[41] ? element[41].toString() : "",
                            AccountType: element[20] ? element[20].toString() : "",
                            PrimaryAddressId: element[21] ? element[21].toString() : "",
                            NumofWH: element[22] ? element[22].toString() : "",
                            NumofSheds: element[23] ? element[23].toString() : "",
                            NumofFishPonds: element[24] ? element[24].toString() : "",
                            CapofWH: element[25] ? element[25].toString() : "",
                            CapofSheds: element[26] ? element[26].toString() : "",
                            CapofFishPonds: element[27] ? element[27].toString() : "",
                            ADFCAAgrEstGrade: element[28] ? element[28].toString() : "",
                            LATITUDE: element[37] ? element[37].toString() : "",
                            LONGITUDE: element[38] ? element[38].toString() : "",
                            isUploaded: "",
                            addressObj: JSON.stringify([addressObj]),
                            taskId: "",
                        };
                        // tempCustumArray.push(obj)
                        estArrayforAll.push(obj)
                    }

                }
                // establishmentDraft.setAllEstablishmentData(JSON.stringify(tempCustumArray));
            }).catch((err) => {

            });

            await readFileAssets('EstDataOther.xlsx', 'ascii').then((res) => {
                /* parse file */
                const wb = XLSX.read(input(res), { type: 'binary'});
                debugger
                /* convert first worksheet to AOA */
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                //ws['!ref'] = getDataRange(ws)

                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
                debugger
                let tempCustumArray = Array();
                // setEstablishmentLength(data.length)
                for (let index = 0; index < data.length; index++) {
                    const element: any = data[index];
                    if (element.length) {
                        let addressObj: any = {};
                        addressObj.Id = element[21] ? element[21].toString() : "";
                        addressObj.ADFCAId = "";
                        addressObj.IsPrimary = "Y";
                        addressObj.Updated = "";
                        addressObj.City = element[44] ? element[44].toString() : "";
                        addressObj.Country = element[42] ? element[42].toString() : "";
                        addressObj.POBox = '';
                        addressObj.AddressLine1 = element[45] ? element[45].toString() : "";
                        addressObj.AddressLine2 = '';
                        addressObj.EstabilishmentID = element[1] ? element[1].toString() : "";

                        let obj = {
                            Id: element[0] ? element[0].toString() : "",
                            ADCCNumber: "",
                            ArabicName: element[30] ? element[30].toString() : "",
                            ADFCAIntialTradeLicense: element[31] ? element[31].toString() : "",
                            Mobile: element[32] ? element[32].toString() : "",
                            PreferredLanguage: element[33] ? element[33].toString() : "",
                            LicenseExpiryDate: element[34] ? element[34].toString() : "",
                            LicenseNumber: element[29] ? element[29].toString() : "",
                            LicenseRegDate: element[36] ? element[36].toString() : "",
                            AccountNumber: element[1] ? element[1].toString() : "",
                            AccountRegion: element[39] ? element[39].toString() : "",
                            Status: element[3] ? element[3].toString() : "",
                            AccountClass: element[4] ? element[4].toString() : "",
                            Alias: element[5] ? element[5].toString() : "",
                            BankCode: element[6] ? element[6].toString() : "",
                            EHSRiskClassification: element[40] ? element[40].toString() : "",
                            LicenseCode: element[35] ? element[35].toString() : "",
                            Sent: "",
                            URL: element[7] ? element[7].toString() : "",
                            OnHold: element[8] ? element[8].toString() : "",
                            Reference: element[9] ? element[9].toString() : "",
                            LegalStatus: element[10] ? element[10].toString() : "",
                            Site: element[11] ? element[11].toString() : "",
                            Email: element[12] ? element[12].toString() : "",
                            MainFaxNumber: element[13] ? element[13].toString() : "",
                            LandlineNumber: element[14] ? element[14].toString() : "",
                            Area: element[17] ? element[17].toString() : "",
                            Sector: element[16] ? element[16].toString() : "",
                            City: element[15] ? element[15].toString() : "",
                            EnglishName: element[18] ? element[18].toString() : "",
                            AccountCategory: element[0] ? element[0].toString() : "",
                            Parent: element[19] ? element[19].toString() : "",
                            LicenseSource: element[41] ? element[41].toString() : "",
                            AccountType: element[20] ? element[20].toString() : "",
                            PrimaryAddressId: element[21] ? element[21].toString() : "",
                            NumofWH: element[22] ? element[22].toString() : "",
                            NumofSheds: element[23] ? element[23].toString() : "",
                            NumofFishPonds: element[24] ? element[24].toString() : "",
                            CapofWH: element[25] ? element[25].toString() : "",
                            CapofSheds: element[26] ? element[26].toString() : "",
                            CapofFishPonds: element[27] ? element[27].toString() : "",
                            ADFCAAgrEstGrade: element[28] ? element[28].toString() : "",
                            LATITUDE: element[37] ? element[37].toString() : "",
                            LONGITUDE: element[38] ? element[38].toString() : "",
                            isUploaded: "",
                            addressObj: JSON.stringify([addressObj]),
                            taskId: "",
                        };
                        estArrayforAll.push(obj)
                    }
                }
                // establishmentDraft.setAllEstablishmentData(JSON.stringify(tempCustumArray));
            }).catch((err) => {

            });
            let EstDateWR = Array()
            await readFileAssets('EstDateWR.xlsx', 'ascii').then((res) => {
                /* parse file */
                const wb = XLSX.read(input(res), { type: 'binary'});
                debugger
                /* convert first worksheet to AOA */
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                //ws['!ref'] = getDataRange(ws)

                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
                debugger
                let tempCustumArray = Array();
                // setEstablishmentLength(data.length)
                for (let index = 0; index < data.length; index++) {
                    const element: any = data[index];
                    if (element.length) {
                        let addressObj: any = {};
                        addressObj.Id = element[21] ? element[21].toString() : "";
                        addressObj.ADFCAId = "";
                        addressObj.IsPrimary = "Y";
                        addressObj.Updated = "";
                        addressObj.City = element[44] ? element[44].toString() : "";
                        addressObj.Country = element[42] ? element[42].toString() : "";
                        addressObj.POBox = '';
                        addressObj.AddressLine1 = element[45] ? element[45].toString() : "";
                        addressObj.AddressLine2 = '';
                        addressObj.EstabilishmentID = element[1] ? element[1].toString() : "";

                        let obj = {
                            Id: element[0] ? element[0].toString() : "",
                            ADCCNumber: "",
                            ArabicName: element[30] ? element[30].toString() : "",
                            ADFCAIntialTradeLicense: element[31] ? element[31].toString() : "",
                            Mobile: element[32] ? element[32].toString() : "",
                            PreferredLanguage: element[33] ? element[33].toString() : "",
                            LicenseExpiryDate: element[34] ? element[34].toString() : "",
                            LicenseNumber: element[29] ? element[29].toString() : "",
                            LicenseRegDate: element[36] ? element[36].toString() : "",
                            AccountNumber: element[1] ? element[1].toString() : "",
                            AccountRegion: element[39] ? element[39].toString() : "",
                            Status: element[3] ? element[3].toString() : "",
                            AccountClass: element[4] ? element[4].toString() : "",
                            Alias: element[5] ? element[5].toString() : "",
                            BankCode: element[6] ? element[6].toString() : "",
                            EHSRiskClassification: element[40] ? element[40].toString() : "",
                            LicenseCode: element[35] ? element[35].toString() : "",
                            Sent: "",
                            URL: element[7] ? element[7].toString() : "",
                            OnHold: element[8] ? element[8].toString() : "",
                            Reference: element[9] ? element[9].toString() : "",
                            LegalStatus: element[10] ? element[10].toString() : "",
                            Site: element[11] ? element[11].toString() : "",
                            Email: element[12] ? element[12].toString() : "",
                            MainFaxNumber: element[13] ? element[13].toString() : "",
                            LandlineNumber: element[14] ? element[14].toString() : "",
                            Area: element[17] ? element[17].toString() : "",
                            Sector: element[16] ? element[16].toString() : "",
                            City: element[15] ? element[15].toString() : "",
                            EnglishName: element[18] ? element[18].toString() : "",
                            AccountCategory: element[0] ? element[0].toString() : "",
                            Parent: element[19] ? element[19].toString() : "",
                            LicenseSource: element[41] ? element[41].toString() : "",
                            AccountType: element[20] ? element[20].toString() : "",
                            PrimaryAddressId: element[21] ? element[21].toString() : "",
                            NumofWH: element[22] ? element[22].toString() : "",
                            NumofSheds: element[23] ? element[23].toString() : "",
                            NumofFishPonds: element[24] ? element[24].toString() : "",
                            CapofWH: element[25] ? element[25].toString() : "",
                            CapofSheds: element[26] ? element[26].toString() : "",
                            CapofFishPonds: element[27] ? element[27].toString() : "",
                            ADFCAAgrEstGrade: element[28] ? element[28].toString() : "",
                            LATITUDE: element[37] ? element[37].toString() : "",
                            LONGITUDE: element[38] ? element[38].toString() : "",
                            isUploaded: "",
                            addressObj: JSON.stringify([addressObj]),
                            taskId: "",
                        };
                        // EstDataAA.push([obj])
                        estArrayforAll.push(obj)
                    }
                }
                // establishmentDraft.setAllEstablishmentData(JSON.stringify(tempCustumArray));
            }).catch((err) => {

            });

        }

    } catch (error) {
    }
};

function getEstDetails(realm: any, Id: any) {
    let schemaName = EstablishmentSchema.name;
    let data = realm.objects(schemaName);
    let filterData = data.filtered(`Id = "${Id}"`);
    return JSON.parse(JSON.stringify(filterData));
}
function getAllEstFromDb(realm: any) {
    let schemaName = EstablishmentSchema.name;
    let data = realm.objects(schemaName);

    return JSON.parse(JSON.stringify(data));
}

if (estArrayforAll.length == 0) {
    AddEst()
}
export const RealmController = {

    getRealmInstance: () => {
        let realm;
        return realm = new Realm({
            schema: [LoginSchema, LanguageSchema, CheckListSchema, SrDetailsSchema, LOVSchema, ArabicLOVSchema, EstablishmentSchema, TaskSchema,
                ProfileDetailsSchema, AllEstablishmentSchema, MergedTasksTableSchema, Inspectionbase64Schema,
                InspectionSchemaBC, ProductSchemaBC, AlertSchemaBC, ChecklistSchemaBC, ChecklistAnswerSchemaBC, BorderTaskSchema, CompletedTaskSchemaBC, MyTeamsTasksSchemaBC], schemaVersion: 5
        });
    },
  parsePesticidesData:(dataObj) =>{
 console.log('call_to_pesticides', );
        var read_opts = { "type": "base64" };
        //dataObj = getData();
     
        var file = XLSX.read(dataObj, read_opts);
     
        var fileData;
        for (var fileProps in file) {
            if (file.hasOwnProperty(fileProps)) {
                if (fileProps == 'Sheets') {
                    fileData = file[fileProps];
                    //console.log('Internal data:: ' + Object.keys(fileData));
                    break;
                }
            }
        }
        var finalSheetData = {};
     
        for (var sheetObj in fileData) {
            if (fileData.hasOwnProperty(sheetObj)) {
                //console.log('sheetData::' + Object.keys(fileData[sheetObj]));
                finalSheetData[sheetObj] = fileData[sheetObj];
            }
        }
     
        var Sheet1 = XLSX.utils.sheet_to_json(finalSheetData["Banned Pesticides in UAE"], { header: "A" });
        var Sheet2 = XLSX.utils.sheet_to_json(finalSheetData["Restricted Use Pesticides in UA"], { header: "A" });
     return {
        Sheet1: Sheet1,
        Sheet2: Sheet2
    }
        //Here we have to delete the old record
        // deletePesticideData(function () {
        //     //Success callback
        //     insertBannedPestInfo(Sheet1, function () {
     
        //         insertRestrictedPestInfo(Sheet2, function () {
        //             successCallback();
        //         }, function () {
        //             failureCallback();
        //         });
     
        //     }, function () {
        //         failureCallback();
        //     });
        // }, function () {
        //     //Failure callback
        //     failureCallback();
        // });
    },
    addMergeTask: (realm: any, obj: any, cb: any) => {

        try {
            let updt = realm.objects(MergedTasksTableSchema.name);
            realm.write(() => {
                realm.create(MergedTasksTableSchema.name, {
                    TaskId: obj.TaskId,
                    FollowupId: obj.FollowupId,
                    userId: obj.userId,
                }, true);
            });
            cb();
        }
        catch (e) {
        }
    },

    getMergeTask: (realm: any) => {
        try {
            let data = realm.objects(MergedTasksTableSchema.name);
            // let filterData = data.filtered(`taskId = "${taskId}"`);
            return JSON.parse(JSON.stringify(data));
        }
        catch (e) {
        }
    },

    getEStLength: (realm: any) => {
        try {
            return JSON.parse(JSON.stringify(estArrayforAll.length));
        }
        catch (e) {
        }
    },

    getMergeTaskById: (realm: any, taskId: string) => {
        try {
            let data = realm.objects(MergedTasksTableSchema.name);
            let filterData = data.filtered(`TaskId = "${taskId}"`);
            return JSON.parse(JSON.stringify(filterData));
        }
        catch (e) {
            return null;
        }
    },

    deleteMergeTask: (realm: any, taskId: string, cb: any) => {
        try {
            realm.delete(realm.objectForPrimaryKey(MergedTasksTableSchema.name, taskId));
            cb()

            // let updt = realm.objects(MergedTasksTableSchema.name);
            // realm.write(() => {
            //     realm.delete(updt);
            // })
            // cb()
        }
        catch (e) {
        }
    },

    deleteAllMergeTask: (realm: any, cb: any) => {
        try {

            let updt = realm.objects(MergedTasksTableSchema.name);
            realm.write(() => {
                realm.delete(updt);
            })
            cb()
        }
        catch (e) {
            cb()
        }
    },

    addLoginInformation: (realm: any, obj: any, cb: any) => {

        try {
            let updt = realm.objects(LoginSchema.name);
            realm.write(() => {
                realm.delete(updt);
                realm.create(LoginSchema.name, {
                    isLoggedIn: obj.isLoggedIn,
                    InspectionArea: obj.InspectionArea,
                    loginResponse: obj.loginResponse,
                    username: obj.username,
                    password: obj.password,
                    // START - Border Control changes
                    inspectorId: obj?.inspectorId
                    // END - Border Control changes
                }, true);
            });
            cb();
        }
        catch (e) {
        }
    },

    getLoginData: (realm: any, schemaName: string) => {
        try {
            let data = realm.objects(schemaName);
            return JSON.parse(JSON.stringify(data));
        }
        catch (e) {
        }
    },

    deleteLoginData: (realm: any, cb: any) => {
        try {
            let updt = realm.objects(LoginSchema.name);
            realm.write(() => {
                realm.delete(updt);
            })
            cb()
        }
        catch (e) {
        }
    },

    addLanguage: (realm: any, obj: any) => {

        realm.write(() => {
            realm.create(LanguageSchema.name, {
                LangId: obj.langId,
                Lang: obj.lan

            }, true);
        });

    },

    getLanguage: (realm: any, schemaName: string, langId: any): any => {

        let data = realm.objects(schemaName);
        let filterData = data.filtered(`LangId = "${langId}"`);
        return filterData;

    },

    addCheckListInDB: (realm: any, obj: any, cb: any) => {
        try {
            if (obj.taskId && obj.taskId != '') {
                realm.write(() => {
                    realm.create(CheckListSchema.name, {
                        checkList: obj.checkList,
                        taskId: obj.taskId,
                        timeElapsed: obj.timeElapsed,
                        timeStarted: obj.timeStarted,
                        isCompleted: obj.isCompleted,
                        sign: obj.sign,
                        overallcomment: obj.overallcomment,
                        contactname: obj.contactname,
                        contactnumber: obj.contactnumber,
                        eid: obj.eid,
                    }, true);
                });
            }
            cb();
        } catch (e) {
            cb()
        }
    },

    deleteCheckListById: (realm: any, taskId: string, cb: any) => {
        try {
            realm.write(() => {
                realm.delete(realm.objectForPrimaryKey(CheckListSchema.name, taskId));
            })
            cb()
        }
        catch (e) {
            cb()
        }
    },
    getCheckListForTaskId: (realm: any, schemaName: string, taskId: any) => {
        // debugger;
        let data = realm.objects(schemaName);
        let filterData = data.filtered(`taskId = "${taskId}"`);
        return JSON.parse(JSON.stringify(filterData));
    },

    addbase64ListInDB: (realm: any, obj: any, cb: any) => {
        try {
            if (obj.taskId && obj.taskId != '') {
                realm.write(() => {
                    realm.create(Inspectionbase64Schema.name, {
                        base64List: obj.base64List,
                        taskId: obj.taskId
                    }, true);
                });
            }
            cb();
        } catch (e) {
        }
    },

    getbase64ListForTaskId: (realm: any, taskId: any) => {
        // debugger;
        let data = realm.objects(Inspectionbase64Schema.name);
        let filterData = data.filtered(`taskId = "${taskId}"`);
        return JSON.parse(JSON.stringify(filterData));
    },

    addLovDetails: (realm: any, obj: any, schemaName: string, cb: any) => {
        try {
            // debugger
            let updt = realm.objects(schemaName);
            realm.write(() => {
                realm.delete(updt);
            })
            for (let i = 0; i < obj.length; i++) {
                realm.write(() => {
                    realm.create(schemaName, {
                        key: (obj[i].key),
                        value: JSON.stringify(obj[i].value),
                    }, true);
                });
            }
            cb();
        }
        catch (e) {
            // debugger
        }
    },

    addSRDetails: (realm: any, obj: any, cb: any) => {
        try {

            for (let i = 0; i < obj.length; i++) {
                realm.write(() => {
                    realm.create(SrDetailsSchema.name, {
                        LoginName: obj[i].LoginName,
                        ADFCAExibitionToDate: obj[i].ADFCAExibitionToDate,
                        ADFCAExbFromDate: obj[i].ADFCAExbFromDate,
                        SiebSRId: obj[i].SiebSRId,
                        ADFCACertificateExpDate: obj[i].ADFCACertificateExpDate,
                        ADFCACertificateStartDate: obj[i].ADFCACertificateStartDate,
                        ADFCAEventType: obj[i].ADFCAEventType,
                        ADFCASRInspector: obj[i].ADFCASRInspector,
                        ADFCAEventName: obj[i].ADFCAEventName,
                        // Area: obj[i].Area,
                        // Sector: obj[i].Sector,
                        ADFCAPuposeOfVisit: obj[i].ADFCAPuposeOfVisit,
                        ADFCAPremiseAddress: obj[i].ADFCAPremiseAddress,
                        ApplicationType: obj[i].ApplicationType,
                        ADFCANoOfBooth: obj[i].ADFCANoOfBooth,
                        OpenedDate: obj[i].OpenedDate,
                        ADFCACertificateNo: obj[i].ADFCACertificateNo,
                        Application: obj[i].Application,
                        Status: obj[i].Status,
                        ADFCAEventLocation: obj[i].ADFCAEventLocation,
                        ListOfAdfcaActionThinBc: obj[i].ListOfAdfcaActionThinBc,
                        ListOfAdfcaAccountThinBc: obj[i].ListOfAdfcaAccountThinBc,
                        RequestType: obj[i].RequestType,
                    }, true);
                });
                cb();
            }
        }
        catch (e) {
            debugger
        }
    },

    addAllEstablishments: (realm: any, obj: any, schemaName: string, cb: any) => {
        try {

            // for (let i = 0; i < obj.length; i++) {
            realm.write(() => {
                realm.create(schemaName, {
                    PREMISE_ID: obj.PREMISE_ID,
                    ACCOUNT_NUMBER: obj.ACCOUNT_NUMBER, // primary key
                    TL_NUMBER: obj.TL_NUMBER,
                    PREMISE_NAME: obj.PREMISE_NAME,
                    PREMISE_NAME_AR: obj.PREMISE_NAME_AR,
                    STATUS: obj.STATUS,
                    PREMISE_CATEGORY: obj.PREMISE_CATEGORY,
                    ADDRESS: obj.PREMISE_CATEGORY,
                    CITY: obj.CITY,
                    AREA: obj.AREA,
                    PREMISE_TYPE: obj.PREMISE_TYPE,
                    MOBILE_NUMBER: obj.MOBILE_NUMBER,
                    INSPECTOR: obj.INSPECTOR,
                    SOURCE: obj.SOURCE,
                    ON_HOLD: obj.ON_HOLD,
                    ON_HOLD_REASON: obj.ON_HOLD_REASON,
                    LATITUDE: obj.LATITUDE,
                    LONGITUDE: obj.LONGITUDE,
                    LAND_LINE: obj.LAND_LINE,
                    EMAIL: obj.EMAIL
                }, true);
            });
            cb();
            // }
        }
        catch (e) {
            debugger
        }
    },

    getAllEstablishments: (realm: any, schemaName: string): any => {

        try {
            let estFromDb = getAllEstFromDb(realm);
            if (estFromDb && estFromDb['0']) {
                let temp = Object.values(estFromDb);
                estArrayforAll = [...estArrayforAll, ...temp];
            }
        }
        catch (error) {
        }

        return estArrayforAll;
    },

    getSrDetails: (realm: any, schemaName: string): any => {
        //  debugger
        let data = realm.objects(schemaName);
        return JSON.parse(JSON.stringify(data));

    },

    addEstablishmentDetails: (realm: any, obj: any, schemaName: string, cb: any) => {
        try {
            // debugger
            let updt = realm.objects(schemaName);
            // realm.write(() => {
            //     realm.delete(updt);
            // })
            debugger
            for (let i = 0; i < obj.length; i++) {
                realm.write(() => {
                    realm.create(schemaName, {
                        Id: obj[i].Id,
                        ADCCNumber: obj[i].ADCCNumber,
                        ArabicName: obj[i].ArabicName,
                        ADFCAIntialTradeLicense: obj[i].ADFCAIntialTradeLicense,
                        Mobile: obj[i].Mobile,
                        PreferredLanguage: obj[i].PreferredLanguage,
                        LicenseExpiryDate: obj[i].LicenseExpiryDate,
                        LicenseNumber: obj[i].LicenseNumber,
                        LicenseRegDate: obj[i].LicenseRegDate,
                        AccountNumber: obj[i].AccountNumber,
                        AccountRegion: obj[i].AccountRegion,
                        Status: obj[i].Status,
                        AccountClass: obj[i].AccountClass,
                        Alias: obj[i].Alias,
                        BankCode: obj[i].BankCode,
                        EHSRiskClassification: obj[i].EHSRiskClassification,
                        LicenseCode: obj[i].LicenseCode,
                        Sent: obj[i].Sent,
                        URL: obj[i].URL,
                        OnHold: obj[i].OnHold,
                        AgriNo: obj[i].AgriNo,
                        FarmCenter: obj[i].FarmCenter,
                        FarmNo: obj[i].FarmNo,
                        MarketNo: obj[i].MarketNo,
                        FarmSize: obj[i].FarmSize,
                        Reference: obj[i].Reference,
                        LegalStatus: obj[i].LegalStatus,
                        Site: obj[i].Site,
                        Email: obj[i].Email,
                        MainFaxNumber: obj[i].MainFaxNumber,
                        LandlineNumber: obj[i].LandlineNumber,
                        Area: obj[i].Area,
                        Sector: obj[i].Sector,
                        City: obj[i].City,
                        EnglishName: obj[i].EnglishName,
                        AccountCategory: obj[i].AccountCategory,
                        Parent: obj[i].Parent,
                        LicenseSource: obj[i].LicenseSource,
                        AccountType: obj[i].AccountType,
                        PrimaryAddressId: obj[i].PrimaryAddressId,
                        NumofWH: obj[i].NumofWH,
                        NumofSheds: obj[i].NumofSheds,
                        NumofFishPonds: obj[i].NumofFishPonds,
                        CapofWH: obj[i].CapofWH,
                        CapofSheds: obj[i].CapofSheds,
                        CapofFishPonds: obj[i].CapofFishPonds,
                        ADFCAAgrEstGrade: obj[i].ADFCAAgrEstGrade,
                        LATITUDE: obj[i].LATITUDE,
                        LONGITUDE: obj[i].LONGITUDE,
                        isUploaded: obj[i].isUploaded,
                        addressObj: obj[i].addressObj,
                        taskId: obj[i].taskId
                    }, true);
                });
            }
            cb(false);
        }
        catch (e) {
            cb(true);
            debugger
        }
    },

    getSingleXlsxEstablishmentById: (realm: any, schemaName: string, Id: any) => {
        let data = realm.objects(schemaName);
        let filterData = data.filtered(`PREMISE_ID = "${Id}"`);
        return JSON.parse(JSON.stringify(filterData));
    },

    getEstablishmentById: (realm: any, schemaName: string, Id: any) => {
        // debugger;
        if (isDev) {
            let estData = estArrayforAll.filter((item: any) => item.Id == Id);
            if (estData.length) {
                return estData;
            }
            else {
                let data = realm.objects(schemaName);
                let filterData = data.filtered(`Id = "${Id}"`);
                return JSON.parse(JSON.stringify(filterData));
            }
        } else {
            let establishmentData = getEstDetails(realm, Id)
            if (establishmentData && establishmentData['0']) {
                return establishmentData['0']
            }
            else {
                let estData = estArrayforAll.filter((item: any) => item.Id == Id);
                if (estData.length) {
                    return estData;
                }
                else {
                    let data = realm.objects(schemaName);
                    let filterData = data.filtered(`Id = "${Id}"`);
                    return JSON.parse(JSON.stringify(filterData));
                }
            }
        }
    },

    getLovData: (realm: any, schemaName: string) => {
        let data = realm.objects(schemaName);
        return JSON.parse(JSON.stringify(data));
    },

    getLovDataByKey: (realm: any, schemaName: string, key: any) => {
        try {
            let data = realm.objects(schemaName);
            let filterData = data.filtered(`key = "${key}"`);
            if (filterData && filterData[0] && filterData[0].value) {
                return (JSON.parse(filterData[0].value));
            }
            else {
                if (Object.keys(filterData).length === 0) {
                    return ([])
                }
            }
        }
        catch (e) {
        }
    },

    deleteLovData: (realm: any, schemaName: string, cb: any) => {
        let updt = realm.objects(schemaName);
        realm.write(() => {
            realm.delete(updt);
        })
        cb();
    },
    deleteEStblishmentsData: (realm: any, cb: any) => {
        try {
            let updt = realm.objects(EstablishmentSchema.name);
            realm.write(() => {
                realm.delete(updt);
            })
            cb()
        }
        catch (e) {
        }
    },
    updateTaskDetails: (realm: any, TaskId: any, schemaName: string, cb: any) => {
        debugger;
        try {
            let impala = realm.objects(schemaName).filtered(`TaskId = "${TaskId}"`);

            realm.write(() => {
                impala.isAcknowledge = true;
            });

            cb();
        }
        catch (e) {
        }

    },

    updateTaskMappingData: (realm: any, TaskId: string, obj: string, schemaName: string, cb: any) => {
        debugger;
        try {

            let taskDetails = realm.objects(schemaName).filtered(`TaskId = "${TaskId}"`);
            realm.write(() => {
                taskDetails.MappingData = obj;
            });

            cb();
        }
        catch (e) {
        }

    },

    addTaskDetails: (realm: any, obj: any, schemaName: string, cb: any) => {
        try {
            debugger;
            let updt = realm.objects(schemaName);

            debugger;

            realm.write(() => {

                realm.create(schemaName, {
                    TaskId: obj.TaskId,
                    Updated: obj.Updated,
                    InspectortobeEvaluatedId: obj.InspectortobeEvaluatedId,
                    InspLogin: obj.InspLogin,
                    InspJobTitle: obj.InspJobTitle,
                    InspFullName: obj.InspFullName,
                    LicenseCode: obj.LicenseCode,
                    LicenseNumber: obj.LicenseNumber,
                    PlanStatus: obj.PlanStatus,
                    PlanStartDate: obj.PlanStartDate,
                    PlanNumber: obj.PlanNumber,
                    PlanName: obj.PlanName,
                    PlanEndDate: obj.PlanEndDate,
                    PlanAlAin: obj.PlanAlAin,
                    PlanAlGharbia: obj.PlanAlGharbia,
                    PlanAbuDhabi: obj.PlanAbuDhabi,
                    BAId: obj.BAId,
                    EstablishmentId: obj.EstablishmentId,
                    EstablishmentName: obj.EstablishmentName,
                    EstablishmentNameAR: obj.EstablishmentNameAR,
                    ActivitySRId: obj.ActivitySRId,
                    FarmNum: obj.FarmNum,
                    FarmAgriCard: obj.FarmAgriCard,
                    RiskCategory: obj.RiskCategory,
                    InspectorId: obj.InspectorId,
                    Grade: obj.Grade,
                    Comment: obj.Comment,
                    Description: obj.Description,
                    CreatedDate: obj.CreatedDate,
                    Score: obj.Score,
                    Sector: obj.Sector,
                    CompletionDate: obj.CompletionDate,
                    LoginName: obj.LoginName,
                    PrimaryOwnerId: obj.PrimaryOwnerId,
                    TaskPriority: obj.TaskPriority,
                    PlanId: obj.PlanId,
                    CampaignType: obj.CampaignType,
                    BusinessActivity: obj.BusinessActivity,
                    StartDate: obj.StartDate,
                    TaskStatus: obj.TaskStatus,
                    NumOfEST: obj.NumOfEST,
                    TaskType: obj.TaskType,
                    SampleSize: obj.SampleSize,
                    SystemType: obj.SystemType,
                    ListOfAdfcaAccountThinBc: (typeof (obj.ListOfAdfcaAccountThinBc) == 'string') ? obj.ListOfAdfcaAccountThinBc : JSON.stringify(obj.ListOfAdfcaAccountThinBc),
                    FinAcctCurrentBank: obj.FinAcctCurrentBank,
                    Name: obj.Name,
                    isAcknowledge: obj.isAcknowledge,
                    isCompleted: obj.isCompleted,
                    mappingData: (typeof (obj.mappingData) == 'string') ? obj.mappingData : JSON.stringify(obj.mappingData),
                    completionDateWithDayRemaining: obj.completionDateWithDayRemaining,
                    condemnationFlag: obj.condemnationFlag,
                    detentionFlag: obj.detentionFlag,
                    samplingFlag: obj.samplingFlag,
                    comment: obj.comment,
                    nameOfFoodBusinessOperator: obj.nameOfFoodBusinessOperator,
                    attachment: obj.attachment,
                    inspectionApproved: obj.inspectionApproved,
                    address: obj.address,
                    SiebelTaskId: obj.SiebelTaskId,
                    AssessmentScore: obj.AssessmentScore,
                    Description2: obj.Description2,
                    MaxScore: obj.MaxScore,
                    Name2: obj.Name2,
                    Percent: obj.Percent,
                    Template_Name: obj.Template_Name
                }, true);

            });
            cb();
        }
        catch (e) {
            debugger
            cb()
        }
    },

    getTaskDetails: (realm: any, schemaName: string, TaskId: string) => {
        try {
            debugger;
            let data = realm.objects(schemaName);
            let filterData = data.filtered(`TaskId = "${TaskId}"`);
            return JSON.parse(JSON.stringify(filterData));
        }
        catch (e) {
            debugger;
        }
    },

    deleteTaskById: (realm: any, taskId: string, cb: any) => {
        try {
            realm.write(() => {
                realm.delete(realm.objectForPrimaryKey(TaskSchema.name, taskId));
            })
            cb()
        }
        catch (e) {
        }
    },

    getTaskIsAck: (realm: any, schemaName: string, TaskId: string) => {
        debugger;
        try {
            let data = realm.objects(schemaName);
            let filterData = data.filtered(`TaskId = "${TaskId}"`);
            return JSON.parse(JSON.stringify(filterData));
        }
        catch (e) {
            debugger;
        }
    },


    getTasks: (realm: any, schemaName: string) => {
        debugger;
        try {
            let data = realm.objects(schemaName);
            // let filterData = data.filtered(`TaskId = "${TaskId}"`);
            return JSON.parse(JSON.stringify(data));
        }
        catch (e) {
            debugger;
        }
    },

    addProfileInformationInDB: (realm: any, obj: any, cb: any) => {
        try {
            realm.write(() => {
                realm.create(ProfileDetailsSchema.name, {
                    inspectorName: obj.inspectorName,
                    position: obj.position,
                    inspectionArea: obj.inspectionArea,
                    unit: obj.unit,
                    UserId: obj.UserId,
                }, true);
            });
            cb();
        } catch (e) {
        }
    },

    getProfileData: (realm: any, schemaName: string, UserId: any) => {
        // debugger;
        let data = realm.objects(schemaName);
        let filterData = data.filtered(`UserId= "${UserId}"`);
        return JSON.parse(JSON.stringify(filterData));
    },

    updateEstDetails: (realm: any, Id: any, schemaName: string, cb: any) => {
        debugger;
        try {
            let data = realm.objects(schemaName).filtered(`Id = "${Id}"`);

            realm.write(() => {
                data.isUploaded = "true";
            });


            cb();
        }
        catch (e) {
        }

    },

    // START -BORDER CONTROL CHANGES

    updateOrCreateInspectionBC: (realm: any, inspection: any) => {
        try {
            let filteredInspection = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspection?.inspectionNumber}"`);
            if (filteredInspection['0']) {
                realm?.write(() => {
                    filteredInspection['0'].inspectionElapsedTimeMs! = inspection?.inspectionElapsedTimeMs;
                    filteredInspection['0'].listOfProducts! = inspection?.listOfProducts;
                });
            }
            else {
                realm?.write(() => {
                    realm?.create(InspectionSchemaBC.name, {
                        inspectionNumber: inspection?.inspectionNumber,
                        inspectionElapsedTimeMs: inspection?.inspectionElapsedTimeMs,
                        listOfProducts: inspection?.listOfProducts
                    }, true);
                });
            }
        }
        catch (e) {
            console.log(e);
        }
    },

    updateInspectionTimeBC: (realm: any, inspectionNumber: string, inspectionTime: number) => {
        try {
            let filteredInspection = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            if (filteredInspection['0']) {
                realm?.write(() => {
                    filteredInspection['0'].inspectionElapsedTimeMs! = inspectionTime;
                });
            }
        }
        catch (e) {
            console.log(e);
        }
    },

    getAllInspectionsBC: (realm: any) => {
        try {
            return realm?.objects(InspectionSchemaBC.name);
        }
        catch (e) {
            console.log(e);
        }
    },

    getInspectionByIdBC: (realm: any, inspectionNumber: string) => {
        try {
            let data: any = realm?.objects(InspectionSchemaBC.name);
            return data?.filtered(`inspectionNumber = "${inspectionNumber}"`);
        }
        catch (e) {
            console.log(e);
        }
    },

    deleteInspectionBC: (realm: any, inspectionNumber: string) => {
        try {
            let data: any = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            realm?.write(() => {
                realm?.delete(data);
            });
        }
        catch (e) {
            console.log(e);
        }
    },

    // END - Inspection Actions

    // START - Product Actions

    getProductByIdBC: (realm: any, inspectionNumber: string, productId: string) => {
        try {
            let data: any = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            return data['0']?.listOfProducts?.find((tempProduct: any) => tempProduct?.productId === productId);
        }
        catch (e) {
            console.log(e);
        }
    },

    // END - Product Actions

    // START - Alert Actions

    updateAlertAnswerBC: (realm: any, inspectionNumber: string, productId: string, alertId: string, answer: string) => {
        try {
            let inspectionDb: any = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            realm?.write(() => {
                if (inspectionDb['0'] && inspectionDb['0']?.listOfProducts?.length) {
                    inspectionDb['0']?.listOfProducts?.map((tempProduct: any) => {
                        if (tempProduct?.productId === productId) {
                            tempProduct?.listOfAlerts?.map((tempAlert: any) => {
                                if (tempAlert?.alertId === alertId) {
                                    tempAlert.alertAnswer = answer;
                                }
                                return tempAlert;
                            });
                        }
                        return tempProduct;
                    }
                    );
                }
            });
        }
        catch (e) {
            console.log(e);
        }
    },

    // END - Alert Actions

    // START - Checklist Actions

    updateChecklistBC: (realm: any, inspectionNumber: string, productId: string, checklistName: string, status: string) => {
        try {
            let inspectionDb: any = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            realm?.write(() => {
                if (inspectionDb['0'] && inspectionDb['0']?.listOfProducts?.length) {
                    inspectionDb['0']?.listOfProducts?.map((tempProduct: any) => {
                        if (tempProduct?.productId === productId) {
                            tempProduct?.listOfChecklist?.map((tempChecklist: any) => {
                                if (tempChecklist?.name === checklistName) {
                                    tempChecklist.status = status;
                                }
                                return tempChecklist;
                            });
                        }
                        return tempProduct;
                    }
                    );
                }
            });
        }
        catch (e) {
            console.log(e);
        }
    },

    // END - Checklist Actions

    // START - Confirmation Actions

    updateConfirmationDetailsBC: (realm: any, inspectionNumber: string, productId: string, confirmationType: string, description: string, name: string) => {
        try {
            let inspectionDb: any = realm?.objects(InspectionSchemaBC.name)?.filtered(`inspectionNumber = "${inspectionNumber}"`);
            realm?.write(() => {
                if (inspectionDb['0'] && inspectionDb['0']?.listOfProducts?.length) {
                    inspectionDb['0']?.listOfProducts?.map((tempProduct: any) => {
                        if (tempProduct?.productId === productId) {
                            if (confirmationType === constants.INSPECTION_CONFIRMATION_FIELDS.PRODUCT_ACTION) {
                                tempProduct.inspectionFinalStatus = {
                                    answer: description,
                                    default: name
                                }
                            }
                            else if (confirmationType === constants.INSPECTION_CONFIRMATION_FIELDS.CONTRAVENTION) {
                                tempProduct.inspectionContravention = {
                                    answer: description,
                                    default: name
                                };
                            }
                            else if (confirmationType === constants.INSPECTION_CONFIRMATION_FIELDS.REMARKS) {
                                tempProduct.updateRemarks = {
                                    answer: description,
                                    default: name
                                }
                            }
                        }
                        return tempProduct;
                    }
                    );
                }
            });
        }
        catch (e) {
            console.log(e);
        }
    },

    // END - Confirmation Actions

    // END - BORDER CONTROL CHANGES

    //START Task Information 
    addTasksDataBC: (realm: any, obj: any, schemaName: string, cb: any) => {
        try {
            let data = RealmController.getTasksInformationBC(realm, schemaName);
            let tempArray: any = Object.values(data);
            for (let i = 0; i < obj.length; i++) {
                let element = obj[i];
                let elementInner = tempArray?.findIndex((ele: any) => ele?.TaskId == element?.TaskId);
                if (elementInner < 0) {
                    realm.write(() => {
                        realm.create(schemaName, {
                            TaskId: element?.TaskId,
                            BAId: element?.BAId,
                            EstablishmentId: element?.EstablishmentId,
                            Description: element?.Description,
                            CreatedDate: element?.CreatedDate,
                            CompletionDate: element?.CompletionDate,
                            ActivitySRId: element?.ActivitySRId,
                            TaskPriority: element?.TaskPriority,
                            BusinessActivity: element?.BusinessActivity,
                            StartDate: element?.StartDate,
                            TaskStatus: element?.TaskStatus,
                            TaskType: element?.TaskType,
                            ADFCAAccountArabic: element?.ADFCAAccountArabic,
                            LicenseNumber: element?.LicenseNumber,
                            LicenseCode: element?.LicenseCode,
                            InProgressFlag: element?.InProgressFlag,
                            completionDateWithDayRemaining: getTaskRemainingTimeValue(element?.CompletionDate),
                            EstablishmentName: element?.EstablishmentName,
                            EstablishmentNameAR: element?.ArabicName,
                            LicenseExpireDate: element?.LicenseExpiryDate,
                            LicenseSourceName: element?.LicenseSource,
                            LicenseRegDate: element?.LicenseRegDate,
                            Area: element?.Area,
                            addressObj: element?.addressObj,
                            City: element?.City,
                            Mobile: element?.Mobile,
                            Sector: element?.Sector || element?.Sector,
                            PortalRefNumber: element?.PortalRefNumber,
                            PortOfEntry: element?.PortOfEntry,
                            SRNumber: element?.SRNumber,
                            DeclarationNo: element?.DeclarationNo,
                            SRStatus: element?.SRStatus,
                        }, true);
                    });
                }else{
                }
                cb();
            }
        }
        catch (e) {
            console.log("Error in addTransferTaskInformation: " + (e));
        }
    },

    getTasksInformationBC: (realm: any, schemaName: string) => {
        try {
            let data = realm.objects(schemaName);
            return JSON.parse(JSON.stringify(data));
        }
        catch (e) {
            console.log("Error in realm: ", e);
        }
    },

    deleteTasksInformationBC: (realm: any, taskId: any, cb: any) => {
        try {
            realm.write(() => {
                realm.delete(realm.objectForPrimaryKey(MyTeamsTasksSchemaBC.name, taskId));
            })
            cb();
        }
        catch (e) {
            console.log("Error in deleteTasksInformationBC: ", e);
        }
    },
    //END Task Information 
}