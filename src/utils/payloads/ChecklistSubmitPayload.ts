import moment from 'moment';
import { getFormattedDate } from '../../config/validator'
let test: any = [];
let testFollow: any = [];

let nocChecklistArray = Array();
let totalscore = 0;
let score = 0;
let totalScoreFollow = 0;
let maxScore = 0;
let minScore = 99;
let minVal = 99;
let minGrace = 99;
let minGraceFollow = 0;
let scorePercentageFollow: any = 0;
let scorePercentage: any = 0;
let grade = '';
let gradeNew = '';
let gradeFollow = '';
let visitFrequency = 0;
let nextVisitDate = '';
let action = '';
let opaDesc: any = '';
let inspectionStatus = '';
let inspectionStatusFlag = false;
let result = '';
export const getAction = (minScore: any) => {
    let scoreText = 'Satisfactory';
    switch (minScore) {
        case 0:
            scoreText = "Violation";
            break;
        case 1:
            scoreText = "Final Warning";
            break;
        case 2:
            scoreText = "First Warning";
            break;
        case 3:
            scoreText = "Notice";
            break;
        case 4:
            scoreText = "Satisfactory";
            break;
    }
    return scoreText;
}

export const getGrade = (scorePercentage: any) => {
    let grade = 'E';
    if (scorePercentage >= 90 && scorePercentage <= 100) {
        grade = 'A';
    } else if (scorePercentage >= 75 && scorePercentage < 90) {
        grade = 'B';
    } else if (scorePercentage >= 60 && scorePercentage < 75) {
        grade = 'C';
    } else if (scorePercentage >= 45 && scorePercentage < 60) {
        grade = 'D';
    } else if (scorePercentage < 45) {
        grade = 'E';
    }
    return grade;
}

const getVisitFrequencyForHigh = (grade: any) => {
    let temp: any = '';
    switch (grade) {
        case 'Grade A':
            temp = 3;
            break;
        case 'Grade B':
            temp = 4;
            break;
        case 'Grade C':
            temp = 9;
            break;
        case 'Grade D':
            temp = 13;
            break;
        case 'Grade E':
            temp = 13;
            break;
    }
    return temp;
}

const getVisitFrequencyForMedium = (grade: string) => {
    let temp: any = '';
    switch (grade) {
        case 'Grade A':
            temp = 2;
            break;
        case 'Grade B':
            temp = 3;
            break;
        case 'Grade C':
            temp = 6;
            break;
        case 'Grade D':
            temp = 9;
            break;
        case 'Grade E':
            temp = 9;
            break;
    }
    return temp;
}

const getVisitFrequencyForLow = (grade: any) => {
    let temp: any = '';
    switch (grade) {
        case 'Grade A':
            temp = 2;
            break;
        case 'Grade B':
            temp = 3;
            break;
        case 'Grade C':
            temp = 5;
            break;
        case 'Grade D':
            temp = 6;
            break;
        case 'Grade E':
            temp = 6;
            break;
    }
    return temp;
}

export const replaceAll1 = (str: string, find: string, replace: string) => {
    if (str)
        return str.replace(new RegExp(find, 'g'), replace);
    else
        return '';
}

const checklistPayload = (checklistArray: any, taskItem: any) => {

    try {

        for (let index = 0; index < checklistArray.length; index++) {
            if (taskItem.TaskType.toLowerCase().includes('noc')) {

                if ((checklistArray[index].Score == "Y") && (checklistArray[index].NAValue == 'N')) {
                    checklistArray[index].Score = 4;
                }
                else if ((checklistArray[index].Score == "N") && (checklistArray[index].NAValue == 'N')) {
                    checklistArray[index].Score = 0;
                }
                else if (checklistArray[index].NAValue == 'Y') {
                    checklistArray[index].Score = "";
                }
            }
            else {
                if (checklistArray[index].Score == "Y" && checklistArray[index].NAValue == 'N' && checklistArray[index].NIValue == 'N') {
                    /* Added instant violation */
                    /* changed 4 to 3 */
                    checklistArray[index].Score = 3;
                }
                else if (checklistArray[index].Score == "N" && checklistArray[index].NAValue == 'N' && checklistArray[index].NIValue == 'N') {
                    checklistArray[index].Score = 0;
                }
                else if (checklistArray[index].NAValue == 'Y' || checklistArray[index].NIValue == 'Y') {
                    checklistArray[index].Score = "";
                }
            }
            checklistArray[index].comment = checklistArray[index].comment.replace(/[$~"?<>{}]/g, ' ');
            let checklist = {
                'GracePeriodDate': '',
                'Answers': checklistArray[index].Score,
                'DescriptionArabic': '',
                'GracePeriod': '',
                'QuestionNameArabic': '',
                'QuestionNameEnglish': checklistArray[index].NOC_parameter_regulation_article_no ? checklistArray[index].NOC_parameter_regulation_article_no : '', //replaceAll1(checklistArray[index].NOC_parameter_regulation_article_no, '&amp;', '&'),
                'Weightage': '',
                'NonComplianceEnglish': '',
                'NonComplianceArabic': checklistArray[index].parameter_instant_violation ? checklistArray[index].parameter_instant_violation : '',
                'NA': checklistArray[index].NAValue,
                'NI': checklistArray[index].NIValue ? checklistArray[index].NIValue : '',
                'Comments': checklistArray[index].comment.toString().substring(0, 250),
                'DescriptionEnglish': checklistArray[index].NOC_parameter_inspection_criteria == 'uncertain' ? checklistArray[index].NOC_parameter : checklistArray[index].NOC_parameter_inspection_criteria, //replaceAll1(checklistArray[index].NOC_parameter_inspection_criteria, '&amp;', '&'),
                'ParameterNumber': checklistArray[index].NOC_parameter_sl_no,
                'Regulation': '',
                'Score': checklistArray[index].Score

            };

            nocChecklistArray.push(checklist);
        }
        return nocChecklistArray;

    } catch (error) {
    }

}
const submissionPayloadCreateviolation = (taskType: string, checklistArray: any, taskId: string, taskItem: any, inspectorName: string, contactName: string, mobileNumber: string, emiratesId: string, finalTime: string, mainComment: string, rejectBtnClick: boolean, flashlightCBValue: any, thermometerCBValue: any, dataLoggerCBValue: any, luxmeterCBValue: any, UVlightCBValue: any, lat: string, long: string, nameOfBusinessOperator: string, action: string, SiebelTaskId: string, AssessmentScore: string, Description2: string, MaxScore: string, Name2: string, Percent: string, Template_Name: string, visitType: string, scope: string, noOfVisits: string, nextVisit: string, grade: string, fullScore: any, value: string, agriNo: String, estRecordId: String, estFlag: any) => {
    try {
        let vquestionaire = Array();
        for (let index = 0; index < checklistArray.length; index++) {
            const element = checklistArray[index];
            if (element.violation && element.Answers == 0) {
                element.violation.map((item: { check: boolean; violatn: any; fine: any; parameter_iv: any; NoOfViolators: any; }, index: any) => {
                    if (item.check == true) {
                        vquestionaire.push({
                            "ViolationDescription": element.violation[index].violatn,
                            "ATTRIB3": element.parameter_instant_violation ? element.parameter_instant_violation : '',
                            "ATTRIB2": "",
                            "ATTRIB1": "",
                            "OwnerEmiratesId": emiratesId,
                            "Owner": contactName ? contactName.slice(0, 30) : "",
                            "ViolationCode": item.parameter_iv,
                            "ViolationAmount": item.fine,
                            "FinalPaymentAmount": 1000,
                            "NoOfViolators": item.NoOfViolators,
                            "ViolationDetails": [{
                                "ViolatedParameters": {
                                    "Description": element.parameter_type,
                                    "Score": element.Answers,
                                    "ParameterRisk": element.parameter_risk,
                                    "GracePeriod": element.gracePeriod == '' ? element.grace : element.gracePeriod,
                                    "DescEng": element.parameter ? element.parameter : '',
                                    "ParameterNumber": element.parameter_reference ? element.parameter_reference : '',
                                    "ParameterSection": element.parameter_type ? element.parameter_type : '',
                                    "QuestionAra": element.QuestionNameArabic ? element.QuestionNameArabic : '',
                                    "QuestionEnglish": (element.parameter) ? element.parameter : '',
                                    "DescAra": element.DescriptionEnglish ? element.DescriptionEnglish : ''
                                }
                            }],
                            "OpportunityAttachmentDetails": {
                                "OpportunityAttachment": [
                                    {
                                        "HLSFileName": element.buffer ? element.parameter.replace(/[^a-zA-Z0-9\u0600-\u06FF ]/g, '') : '',
                                        "HLSFileExt": element.image1Uri ? element.image1Uri.split('.').pop() : '',
                                        "Classification": "string",
                                        "DocumentBufferContent": element.buffer ? element.buffer : ''
                                    }
                                ]
                            }
                        })
                    }
                })
            }

        }

        const afterMerge = vquestionaire.reduce((acc, cur) => {

            const isAlreadyExist = acc.find(
                (item: { ViolationCode: any; }) => item.ViolationCode === cur.ViolationCode,
            );
            if (isAlreadyExist) {
                const isArray = Array.isArray(isAlreadyExist.ViolationDetails);
                if (isArray) {
                    isAlreadyExist.ViolationDetails.push(cur.ViolationDetails[0]);
                } else {
                    isAlreadyExist.ViolationDetails = [
                        ...Object.values(isAlreadyExist.ViolationDetails),
                        cur.ViolationDetails,
                    ];
                }
            } else {
                acc.push(cur);
            }
            return acc;
        }, []);

        const payload = {
            "LicenseNo": taskItem.LicenseCode ? taskItem.LicenseCode : estRecordId ? estRecordId : '',
            "AcknowledgeFlag": estFlag == 'yes' ? 'Y' : '',
            "InspectionNo": taskId,
            "Violations": {
                "Opportunity": {
                    "OpportunityViolation": afterMerge
                }
            }
        }
        return payload;
    }
    catch (e) {

    }

}
export { submissionPayloadCreateviolation };
const submissionPayload = (taskType: string, checklistArray: any, taskId: string, taskItem: any,
    inspectorName: string, contactName: string, mobileNumber: string, emiratesId: string, finalTime: string,
     mainComment: string, rejectBtnClick: boolean, flashlightCBValue: any, thermometerCBValue: any, dataLoggerCBValue: any, 
     luxmeterCBValue: any, UVlightCBValue: any, lat: string, long: string, nameOfBusinessOperator: string,
     action: string, SiebelTaskId: string, AssessmentScore: string, Description2: string, MaxScore: string, Name2: string, Percent: string, Template_Name: string, visitType: string, scope: string, noOfVisits: string, nextVisit: string, grade: string, fullScore: any, value: string, foodSuspected: string, mainIngredients: string, reasonSuspected: string, methodOfPreparation: string) => {
    try {
        debugger;
        let payload = Object();
        opaDesc = getFormattedDate(new Date());
        let nocChecklistArray: any = Array();

        if (value == 'undefined' || value == undefined || value == '' || value == 'null') {
            value = 'checklist';
        }
        if (taskType.toLowerCase().includes('noc') || taskType == ('Food Poisoning')) {
            nocChecklistArray = checklistPayload(checklistArray, taskItem);
        }
        else {

            scoreCalculations(checklistArray, taskItem);
        }

        if (taskType.toLowerCase().includes('noc') || taskType == ('Food Poisoning')) {
           

            if (rejectBtnClick) {
                action = 'Not Completed';
                nocChecklistArray = [];
            }
            else {
                if (action.toLowerCase() == 'satisfactory') {
                    action = 'Inspection Approved';
                }
                else {
                    action = 'Inspection Rejected';
                }
            }

            payload = {
                "InterfaceID": "ADFCA_CRM_SBL_007",
                "TimeStamp": finalTime,
                "LegalRepName": "",
                "InspectionCheckList": {
                    "Inspection": {
                        "OPADesc": opaDesc,
                        "InspectorId": inspectorName,
                        "NearestDate": nextVisitDate,
                        "InspectorName": inspectorName,
                        "LanguageType": "ENU",
                        "GracePeriod": 1,
                        "TaskId": taskId,
                        "Thermometer": thermometerCBValue == true ? 'Y' : 'N',
                        "Flashlight": flashlightCBValue == true ? 'Y' : 'N',
                        "DataLogger": dataLoggerCBValue == true ? 'Y' : 'N',
                        "LuxMeter": luxmeterCBValue == true ? 'Y' : 'N',
                        "UVLight": UVlightCBValue == true ? 'Y' : 'N',
                        "ActualInspectionDate": opaDesc,
                        "ScorePercent": '',
                        "ContactName": contactName.substring(0, 50),
                        "MobileNumber": mobileNumber,
                        "EmiratesId": emiratesId,
                        "Latitude": lat,
                        "Longitude": long,
                        "Grade": "",
                        "Comment": mainComment,
                        "Score": '',
                        "Action": "",
                        "InspectionStatus": action,
                        "ListOfFsExpenseItem": {
                            "Checklist": nocChecklistArray
                        }
                    }
                },
                "PreparationMethod": foodSuspected ? foodSuspected : '',
                "MainIngredient": mainIngredients ? mainIngredients : '',
                "ReasonSuspected": reasonSuspected ? reasonSuspected : '',
                "FoodSuspected": methodOfPreparation ? methodOfPreparation : ''
            }
        }
        else if (taskType.toLowerCase() == 'closure inspection') {
            payload = {
                "InterfaceID": "ADFCA_CRM_SBL_007",
                "TimeStamp": finalTime,
                "LegalRepName": "",
                "InspectionCheckList": {
                    "Inspection": {
                        "OPADesc": opaDesc,
                        "InspectorId": inspectorName,
                        "NearestDate": '',
                        "InspectorName": inspectorName,
                        "LanguageType": "ENU",
                        "GracePeriod": '',
                        "TaskId": taskId,
                        "Thermometer": "",
                        "Flashlight": "",
                        "DataLogger": "",
                        "LuxMeter": "",
                        "UVLight": "",
                        "ActualInspectionDate": opaDesc,
                        "ScorePercent": '',
                        "ContactName": nameOfBusinessOperator,
                        "MobileNumber": '',
                        "EmiratesId": '',
                        "Latitude": lat,
                        "Longitude": long,
                        "Grade": grade != '' ? grade : gradeNew,
                        "Comment": mainComment,
                        "Score": fullScore != '' ? fullScore : totalscore,
                        "Action": '',
                        "InspectionStatus": action,
                        "ListOfFsExpenseItem": ''
                    }
                },
                "IsReschedule": ""
            }
        }
        else if (taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor est inspection' || taskType.toLowerCase() == 'monitor inspector performance') {

            let today = new Date();
            let dd = today.getDate().toString();
            let mm = (today.getMonth() + 1).toString();
            var score;

            let yyyy = today.getFullYear();
            if (parseInt(dd) < 10) {
                dd = '0' + dd;
            }
            if (parseInt(mm) < 10) {
                mm = '0' + mm;
            }
            let currentTime = today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
            let currentDate = mm + '/' + dd + '/' + yyyy + " " + currentTime;

            let checklistArrayAssessment = Array();
            for (let index = 0; index < checklistArray.length; index++) {
                const element = checklistArray[index];
                let obj = Object();
                obj.Assess_id = element.Assess_id;
                obj.AttributeName = element.AttributeName;
                obj.Comment2 = element.Comment2 ? (element.Comment2).substring(0, 250) : '';
                obj.Order = element.Order;
                obj.Value = element.Score;
                checklistArrayAssessment.push(obj);
            }

            payload = {
                "ListOfAdfcaAirsUpdateQuestionnaireIo": {
                    "AdfcaAirsAction": {
                        "ActivityUID": taskId,
                        "ListOfSalesAssessment": {
                            "SalesAssessment": {
                                "ActivityId": taskId,
                                "Description2": Description2,
                                "Name2": Name2,
                                "Template_Name": Template_Name,
                                "Latitude": lat,
                                "Longitude": long,
                                "ListOfSalesAssessmentValue": {
                                    "SalesAssessmentValue": checklistArrayAssessment
                                }
                            }
                        }
                    }
                },
                "Attrib2": "",
                "Attrib3": noOfVisits,
                "Attrib4": scope,
                "Attrib5": "1.5.1",
                "TaskType": taskType,
                "TaskNumber": taskId,
                "InspectionDate": currentDate,
                "TaskStatus": action.toLowerCase() == 'satisfactory' ? "Inspection Approved" : "Inspection Rejected",
                "LoginName": inspectorName,
                "LoginId": inspectorName,
                "Attrib1": visitType,
                "Attrib6": currentDate,
                "Attrib7": finalTime,
                "Attrib8": contactName.substring(0, 50),
                "Attrib9": emiratesId,
                "Attrib10": mobileNumber
            }
        }
        else {
            const dataObj = test.map((item: { DescriptionEnglish: any; }) => {
                const filteredData = checklistArray.filter((e: { parameter: any; Answers: any; }) => e.parameter === item.DescriptionEnglish)
                const UnfilteredData = checklistArray.filter((e: { parameter: any; Answers: any; }) => e.parameter !== item.DescriptionEnglish)
                let vcode = Array();

                if (filteredData.length && filteredData[0].violation) {
                    filteredData[0].violation.filter((item: { check: boolean; parameter_iv: any }) => {
                        if (item.check == true) {
                            vcode.push(item.parameter_iv)
                        }
                    })
                }
                if (filteredData.length) {
                    return {
                        ...item,
                        NonComplianceArabic: filteredData[0].parameter_instant_violation ? filteredData[0].parameter_instant_violation : '',
                        QuestionNameArabic: filteredData[0].parameter_risk ? filteredData[0].parameter_risk : '',
                        NonComplianceEnglish: vcode.length ? vcode.join(',') : '',
                        Answers: filteredData[0].Answers
                    }
                } else {
                    return {
                        ...item,
                        Answers: UnfilteredData[0].Answers
                    }
                }
            });
            let inspectionDate: any = 1;
            let scoreFlag = false;


            if (action == 'Final Warning' || action == 'First Warning' || action == 'Warning') {
                inspectionDate = minGrace
            } else if (action == 'Notice') {
                inspectionDate = minGrace
            }
            else if (action == 'Violation') {
                let NParamOfScore1 = 0;

                for (let index = 0; index < test.length; index++) {
                    const element = test[index];
                    if ((element.Answers == 1)) {
                        NParamOfScore1 = 1;
                        break;
                    }
                }
                if (NParamOfScore1) {
                    let lowestParamWithScore0 = 1
                    let highestParamWithScore1 = 1
                    for (let index = 0; index < test.length; index++) {
                        const element = test[index];
                        if ((element.Answers == 1) && element.grace && (inspectionDate < parseInt(element.grace))) {
                            highestParamWithScore1 = parseInt(element.grace);
                        }
                    }
                    for (let index = 0; index < test.length; index++) {
                        const element = test[index];
                        if ((element.Answers == 0) && element.grace && (inspectionDate > parseInt(element.grace))) {
                            lowestParamWithScore0 = parseInt(element.grace);
                        }
                    }
                    if (highestParamWithScore1 <= lowestParamWithScore0) {
                        inspectionDate = highestParamWithScore1
                    } else {
                        inspectionDate = lowestParamWithScore0
                    }
                } else {
                    for (let index = 0; index < test.length; index++) {
                        const element = test[index];
                        if ((element.Answers == 0) && element.grace && (inspectionDate > parseInt(element.grace))) {
                            inspectionDate = parseInt(element.grace);
                        }
                    }
                }
            } else if (action == 'Satisfactory') {
                inspectionDate = '';
            }
            fullScore = fullScore && JSON.parse(fullScore)
            payload = {
                "InterfaceID": "ADFCA_CRM_SBL_007",
                "TimeStamp": finalTime,
                "LegalRepName": "",
                "InspectionCheckList": {
                    "Inspection": {
                        "OPADesc": opaDesc,
                        "InspectorId": inspectorName,
                        "NearestDate": nextVisit,//nextVisitDate
                        "InspectorName": inspectorName,
                        "LanguageType": "ENU",
                        "GracePeriod": taskType.toLowerCase() == 'direct inspection' && value == 'withoutChecklist' ? '' : minGrace == 99 ? 0 : (inspectionDate ? inspectionDate : minGrace) /* minGrace */,
                        "TaskId": taskId,
                        "Thermometer": thermometerCBValue == true ? 'Y' : 'N',
                        "Flashlight": flashlightCBValue == true ? 'Y' : 'N',
                        "DataLogger": dataLoggerCBValue == true ? 'Y' : 'N',
                        "LuxMeter": luxmeterCBValue == true ? 'Y' : 'N',
                        "UVLight": UVlightCBValue == true ? 'Y' : 'N',
                        "ActualInspectionDate": opaDesc,
                        "ScorePercent": (((taskType.toLowerCase() == 'direct inspection') && (value == 'withoutChecklist')) || (taskType.toLowerCase() == 'complaints')) ? fullScore : /* scorePercentage */fullScore,
                        "ContactName": contactName.substring(0, 50),
                        "MobileNumber": mobileNumber,
                        "EmiratesId": emiratesId,
                        "Latitude": lat,
                        "Longitude": long,
                        "Grade": (((taskType.toLowerCase() == 'direct inspection') && (taskType.toLowerCase() == 'routine inspection') && (value == 'withoutChecklist')) || (taskType.toLowerCase() == 'complaints')) ? '' : grade != "" ? grade : grade,//taskType ==  "Follow-Up" ? gradeFollow : grade,
                        "Comment": mainComment,
                        "Score": (((taskType.toLowerCase() == 'direct inspection') && (value == 'withoutChecklist')) || (taskType.toLowerCase() == 'complaints')) ? '' : fullScore != '' ? fullScore : fullScore, //taskType == "Follow-Up" ? totalScoreFollow : totalscore,
                        "Action": (taskType.toLowerCase() == 'direct inspection') && (value == 'withoutChecklist') ? '' : action,
                        "InspectionStatus": (action == 'Satisfactory') ? 'Inspection Approved' : inspectionStatus,
                        "ListOfFsExpenseItem": (taskType.toLowerCase() == 'direct inspection') && (value == 'withoutChecklist') ? '' : {
                            "Checklist": dataObj
                        }
                    }
                },
                "IsReschedule": ""
            }
        }
        return payload;
    }
    catch (e) {
    }
}

export default submissionPayload;

const submissionPayloadFollow = (scoreFollowArray: any, taskDetails: any, checklistArray: any, taskId: string, taskItem: any, inspectorName: string, contactName: string, mobileNumber: string, emiratesId: string, finalTime: string, mainComment: string, result: string, flashlightCBValue: any, thermometerCBValue: any, dataLoggerCBValue: any, luxmeterCBValue: any, UVlightCBValue: any, lat: string, long: string, nextVisit: string, grade: string, fullScore: any) => {
    try {
        let testFollow = [];
        totalscore = 0;
        score = 0;
        totalScoreFollow = 0;
        maxScore = 0;
        minScore = 99;
        minGrace = 99;
        minGraceFollow = 99;
        scorePercentageFollow = 0;
        scorePercentage = 0;
        grade = '';
        gradeFollow = '';
        visitFrequency = 0;
        nextVisitDate = '';
        action = '';
        opaDesc = '';
        inspectionStatus = '';
        inspectionStatusFlag = false;

        const replaceAll1 = (str: string, find: string, replace: string) => {
            if (str)
                return str.replace(new RegExp(find, 'g'), replace);
            else
                return '';
        }

        const getAction = (minScore: any) => {
            let scoreText = '';
            switch (minScore) {
                case 0:
                    scoreText = "Violation";
                    break;
                case 1:
                    scoreText = "Warning";
                    break;
                case 2:
                    scoreText = "Notice";
                    break;
                case 3:
                    scoreText = "Satisfactory";
                    break;
            }
            return scoreText;
        }

        const getGrade = (scorePercentage: any) => {

            let grade = 'F';
            if (scorePercentage >= 90 && scorePercentage <= 100) {
                grade = 'A';
            } else if (scorePercentage >= 80 && scorePercentage < 90) {
                grade = 'B';
            } else if (scorePercentage >= 70 && scorePercentage < 79) {
                grade = 'C';
            } else if (scorePercentage < 70) {
                grade = 'F';
            }
            return grade;
        }
        const getVisitFrequencyForHigh = (grade: any) => {
            let temp: any = '';
            switch (grade) {
                case 'Grade A':
                    temp = 3;
                    break;
                case 'Grade B':
                    temp = 4;
                    break;
                case 'Grade C':
                    temp = 9;
                    break;
                case 'Grade D':
                    temp = 13;
                    break;
                case 'Grade E':
                    temp = 13;
                    break;
            }
            return temp;
        }

        const getVisitFrequencyForMedium = (grade: string) => {
            let temp: any = '';
            switch (grade) {
                case 'Grade A':
                    temp = 2;
                    break;
                case 'Grade B':
                    temp = 3;
                    break;
                case 'Grade C':
                    temp = 6;
                    break;
                case 'Grade D':
                    temp = 9;
                    break;
                case 'Grade E':
                    temp = 9;
                    break;
            }
            return temp;
        }

        const getVisitFrequencyForLow = (grade: any) => {
            let temp: any = '';
            switch (grade) {
                case 'Grade A':
                    temp = 2;
                    break;
                case 'Grade B':
                    temp = 3;
                    break;
                case 'Grade C':
                    temp = 5;
                    break;
                case 'Grade D':
                    temp = 6;
                    break;
                case 'Grade E':
                    temp = 6;
                    break;
            }
            return temp;
        }
        for (let index = 0; index < checklistArray.length; index++) {
            let obj = checklistArray[index];

            if (obj.isNotAnswered) {
                obj.NI = "Y";
            }

            if (obj.parameter_type === 'EHS') {
                // TODO
            }
            else {
                if ((obj.NI == false) || (obj.NI == 'N')) {
                    if ((parseInt(obj.Answers) != 3) && !isNaN(parseInt(obj.Answers))) {
                        inspectionStatusFlag = true;
                        break;
                    }
                }
            }
        }
        for (let index = 0; index < checklistArray.length; index++) {
            let obj = checklistArray[index];

            let scoreFollowArr = (scoreFollowArray);

            if (taskDetails.TaskType == "Follow-Up" || taskDetails.TaskType == "Temporary Routine Follow-Up") {
                totalScoreFollow = scoreFollowArr[0].totalScore ? parseInt(scoreFollowArr[0].totalScore) : 0;
                score = scoreFollowArr[0].score ? parseInt(scoreFollowArr[0].score) : 0;
                scorePercentageFollow = scoreFollowArr[0].scorePercent ? parseInt(scoreFollowArr[0].scorePercent) : 0;
                gradeFollow = 'Grade' + ' ' + getGrade(scorePercentageFollow);
            }

            // calculate total score

            //add regex to find covid que
            if ((obj.QuestionNameEnglish == 'EHS') || (obj.ParameterNumber == '3(1/3)') || (obj.ParameterNumber == '3(2/3)') || (obj.ParameterNumber == '4(4)') || (obj.ParameterNumber == '6(1/6)')
                || (obj.ParameterNumber == '6(2/6)') || (obj.ParameterNumber == '6(4/6)') || (obj.ParameterNumber == '6(5/6)') || (obj.ParameterNumber == '6(6/6)') || (obj.ParameterNumber == '6(7/6)')
                || (obj.ParameterNumber == '6(8/6)') || (obj.ParameterNumber == '11(3/11)') || obj.isNotAnswered) {

            }
            else {
                let scor = obj.Score != '' ? parseInt(obj.Score) : 0;
                totalscore = totalscore + scor;
                maxScore = maxScore + (3 * parseInt(obj.Weightage));
            }

            if (obj.QuestionNameEnglish == 'EHS') {
                // TODO
                obj.Answers = ''
                obj.grace = ''
                obj.NAValue = ''
                obj.NIValue = ''
                obj.comment = obj.Score == 0 ? "Unsatisfactory" : "Satisfactory"
                obj.TotalScoreForQuestion = ''
            }
            else {
                // calculate min score

                if ((obj.Answers == '-') || (obj.Answers == '')) {
                    if (obj.Answers == 0) {
                        minVal = obj.Answers;
                    }
                    else {
                        minVal = obj.Answers;
                    }
                }
                else {
                    if ((minScore > parseInt(obj.Answers)) && (!obj.NI)) {
                        minScore = parseInt(obj.Answers);
                    }
                }

                if ((obj.Answers == '-') || (obj.Answers == '')) {
                    if (obj.Answers == 0) {
                        minVal = obj.Answers;
                    }
                    else {
                        if ((minVal > parseInt(obj.Answers))) {
                            minVal = parseInt(obj.Answers);
                        }
                    }
                }
                else {
                    if ((minVal > parseInt(obj.Answers))) {
                        minVal = parseInt(obj.Answers);
                    }
                }
            }

            if (obj.GracePeriod && (minGraceFollow > parseInt(obj.GracePeriod)) && (parseInt(obj.Answers) !== 3)) {
                minGraceFollow = parseInt(obj.GracePeriod);
            }

            if (obj.ParameterNumber == null) {
                obj.ParameterNumber = ""
            }


            var dataTosend: any = obj.FinalScore * obj.Weightage;

            if (obj.NI == true || obj.NI == "Y") {
                obj.NI = "Y";
                dataTosend = '';
            }
            else {
                obj.NI = "N";
            }

            var ansToSend;
            try {
                if (isNaN(obj.Weightage))
                    obj.Weightage = 1;

                if (!isNaN(dataTosend) && dataTosend.toString().length > 0) {
                    ansToSend = dataTosend / obj.Weightage;
                }
                else {
                    ansToSend = '';
                }
            }
            catch (e) {
            }
            let vcode = Array();

            if (obj.violation) {
                obj.violation.filter((item: { check: boolean; parameter_iv: any }) => {
                    if (item.check == true) {
                        vcode.push(item.parameter_iv)
                    }
                })
            }
            let tempObject = {
                "GracePeriodDate": "",
                "Answers": (obj.QuestionNameEnglish == 'EHS') ? "" : (((obj.NI == true || obj.NI == "Y") && !obj.isNotAnswered) ? "" /* : obj.Score.toString() === '0' ? "0" */ : obj.Answers),
                "DescriptionArabic": "",
                "GracePeriod": obj.Answers == 3 ? "" : obj.GracePeriod,
                "QuestionNameArabic": obj.parameter_risk ? obj.parameter_risk : '',
                "QuestionNameEnglish": obj.QuestionNameEnglish,
                "Weightage": obj.Weightage,
                "NonComplianceEnglish": vcode.length ? vcode.join(',') : '',
                "NonComplianceArabic": obj.parameter_instant_violation ? obj.parameter_instant_violation : '',
                "NA": obj.NA,
                "Action": obj.Action ? obj.Action : "",
                "NI": obj.NI,
                "Comments": obj.Comments,
                "DescriptionEnglish": obj.DescriptionEnglish,
                "ParameterNumber": obj.ParameterNumber,
                "Regulation": "",
                "Score": obj.QuestionNameEnglish == 'EHS' ? '' : ((obj.NI == true || obj.NI == "Y") && !obj.isNotAnswered) ? "" : obj.Score
            };
console.log('tempObject',JSON.stringify(tempObject) );
            testFollow.push(tempObject);
        }

        // calculate grade percentage
        if (totalscore) {
            totalscore = totalscore
        }
        else {
            totalscore = 0
        }
        scorePercentageFollow = ((totalscore / maxScore) * 100);
        scorePercentageFollow = scorePercentageFollow.toFixed(2);
        grade = 'Grade' + ' ' + getGrade(scorePercentageFollow);

        if (taskItem.RiskCategory) {
            if (taskItem.RiskCategory.toLowerCase() === "high") {
                let temp = getVisitFrequencyForHigh(grade);
                visitFrequency = Math.round((365 / temp));
            } else if (taskItem.RiskCategory.toLowerCase() === "medium") {
                let temp = getVisitFrequencyForMedium(grade);
                visitFrequency = Math.round((365 / temp));
            } else if (taskItem.RiskCategory.toLowerCase() === "low") {
                let temp = getVisitFrequencyForLow(grade);
                visitFrequency = Math.round((365 / temp));
            }
        }

        if (moment().add(visitFrequency, 'days').format('dddd') === 'Friday') {
            visitFrequency += 2
        } else if (moment().add(visitFrequency, 'days').format('dddd') === 'Saturday') {
            ++visitFrequency;
        }

        nextVisitDate = moment().add(visitFrequency, 'days').format('YYYY-MM-DD');

        // calculate action using mins score
        action = getAction(minVal);

        // get formatted date
        opaDesc = getFormattedDate(new Date());

        // inspection status
        if (inspectionStatusFlag) {
            inspectionStatus = 'Inspection Rejected';
        } else {
            inspectionStatus = 'Inspection Approved';
        }

        if (taskItem.TaskType.toLowerCase() == 'complaints') {
            nextVisitDate = '';
            grade = '';
            totalscore = 0;
        }

        let payload = {
            "InterfaceID": "ADFCA_CRM_SBL_007",
            "TimeStamp": finalTime,
            "LegalRepName": "",
            "InspectionCheckList": {
                "Inspection": {
                    "OPADesc": opaDesc,
                    "InspectorId": inspectorName,
                    "NearestDate": nextVisitDate,//nextVisitDate
                    "InspectorName": inspectorName,
                    "LanguageType": "ENU",
                    "GracePeriod": minGraceFollow == 99 ? 0 : minGraceFollow,
                    "TaskId": taskId,
                    "Thermometer": thermometerCBValue == true ? 'Y' : 'N',
                    "Flashlight": flashlightCBValue == true ? 'Y' : 'N',
                    "DataLogger": dataLoggerCBValue == true ? 'Y' : 'N',
                    "LuxMeter": luxmeterCBValue == true ? 'Y' : 'N',
                    "UVLight": UVlightCBValue == true ? 'Y' : 'N',
                    "ActualInspectionDate": opaDesc,
                    "ScorePercent": /* scorePercentageFollow */'',
                    "ContactName": contactName.substring(0, 50),
                    "MobileNumber": mobileNumber,
                    "EmiratesId": emiratesId,
                    "Latitude": lat,
                    "Longitude": long,
                    "Grade": '',//grade,//gradeFollow,
                    "Comment": mainComment,
                    "Score": '',//totalscore,
                    "Action": result, //action,
                    "InspectionStatus": inspectionStatus,
                    "ListOfFsExpenseItem": {
                        "Checklist": testFollow
                    }
                }
            },
            "IsReschedule": ""
        }
        return payload;
    }
    catch (e) {
        return null
    }
}

export { submissionPayloadFollow };
const scoreCalculations = (checklistArray: any, taskItem: any) => {
    test = [];
    nocChecklistArray = Array();
    totalscore = 0;
    score = 0;
    totalScoreFollow = 0;
    maxScore = 0;
    minScore = 99;
    minGrace = 99;
    minGraceFollow = 99;
    scorePercentageFollow = 0;
    scorePercentage = 0;
    grade = '';
    gradeFollow = '';
    visitFrequency = 0;
    nextVisitDate = '';
    action = '';
    opaDesc = '';
    inspectionStatus = '';
    inspectionStatusFlag = false;
    result = '';
    debugger;
    try {
        if (taskItem.TaskType.toLowerCase().includes('noc')) {
            for (let index = 0; index < checklistArray.length; index++) {
                let obj: any = checklistArray[index];
                // calculate inspection status
                action = 'Satisfactory';
                //console.log('noc_scorecalculation', obj.Score);

                if (obj.Score == "N") {
                    action = 'UnSatisfactory';
                    break;
                }
                else {
                    continue;
                }
            }
            return { action, scorePercentage }
        }
        if (taskItem.TaskType/* .toLowerCase().includes */ == ('Food Poisoning')) {
            console.log('action_food_poisoing', );
            for (let index = 0; index < checklistArray.length; index++) {
                let obj: any = checklistArray[index];
                // calculate inspection status
                action = 'Satisfactory';
                if (obj.NAValue == 'Y' || obj.NIValue == 'Y') {
                    action = 'UnSatisfactory';
                    break;
                }
                else {
                    continue;
                }
            }
            return { action, scorePercentage }

        }
        else if (taskItem.TaskType.toLowerCase() == 'supervisory inspections') {
            for (let index = 0; index < checklistArray.length; index++) {

                let obj: any = checklistArray[index];
                // calculate inspection status
                action = 'Satisfactory';
                if (obj.Score.toLowerCase() == "na" || obj.Score.toLowerCase() == "unsatisfactory") {
                    action = 'UnSatisfactory';
                    break;
                }
                else {
                    continue;
                }
            }
            return { action, scorePercentage }
        }
        else {
            for (let index1 = 0; index1 < checklistArray.length; index1++) {
                let obj = checklistArray[index1];
                let scor = obj.Score != '' ? parseInt(obj.Score) : 0;

                if ((obj.parameter_type == 'EHS') || (obj.ParameterNumber == '3(1/3)') || (obj.ParameterNumber == '3(2/3)') || (obj.ParameterNumber == '4(4)') || (obj.ParameterNumber == '6(1/6)')
                    || (obj.ParameterNumber == '6(2/6)') || (obj.ParameterNumber == '6(4/6)') || (obj.ParameterNumber == '6(5/6)') || (obj.ParameterNumber == '6(6/6)') || (obj.ParameterNumber == '6(7/6)')
                    || (obj.ParameterNumber == '6(8/6)') || (obj.ParameterNumber == '11(3/11)')) {

                }
                else {
                    totalscore = totalscore + scor;
                    let parameter_weight = obj.parameter_weight_mobility != '' ? obj.parameter_weight_mobility : 1
                    /* Added instant violation */
                    /* score 4 to 3 */
                    maxScore = maxScore + (3 * parseInt(parameter_weight));
                }
                // calculate max score

                if (obj.parameter_type === 'EHS') {
                    obj.comment = obj.TotalScoreForQuestion == 0 ? "Unsatisfactory" : "Satisfactory";
                }
                else {
                    // calculate min score
                    if (minScore > parseInt(obj.Answers)) {
                        minScore = parseInt(obj.Answers);
                    }
                    if (minVal > parseInt(obj.Answers)) {
                        minVal = parseInt(obj.Answers);
                    }
                }

                // calculate min grade
                /* Added instant violation */
                /* score 4 to 3 */
                if (obj.grace && (minGrace > parseInt(obj.grace)) && (parseInt(obj.Answers) != 3)) {
                    minGrace = parseInt(obj.grace);
                }
                let parameter_weight = obj.parameter_weight_mobility != '' ? obj.parameter_weight_mobility : 1

                let tempObject = {
                    "GracePeriodDate": "",
                    "Answers": obj.parameter_type === 'EHS' ? '' : obj.Answers,
                    "DescriptionArabic": "",
                    "GracePeriod": obj.parameter_type === 'EHS' ? '' : obj.grace,
                    "QuestionNameArabic": "",
                    "QuestionNameEnglish": obj.parameter_type,
                    "Weightage": obj.parameter_type === 'EHS' ? '' : parameter_weight,
                    "NonComplianceEnglish": "",
                    "NonComplianceArabic": "",
                    "NA": obj.parameter_type === 'EHS' ? 'N' : obj.NA,
                    "EFSTFlag": "",
                    "Action": "",
                    "NI": obj.parameter_type === 'EHS' ? 'N' : obj.NI,
                    "Comments": obj.comment,
                    "MaxGracePeriod": obj.parameter_grace_maximum ? parseInt(obj.parameter_grace_maximum) : 30,
                    "MinGracePeriod": obj.parameter_grace_minimum ? parseInt(obj.parameter_grace_minimum) : 0,
                    "DescriptionEnglish": obj.parameter,
                    "ParameterNumber": obj.parameter_reference,
                    "Regulation": "",
                    "Score": obj.parameter_type === 'EHS' ? '' : obj.Score
                };

                test.push(tempObject);
                if (totalscore) {
                    totalscore = totalscore
                }
                else {
                    totalscore = 0
                }
                scorePercentage = ((totalscore / maxScore) * 100);
                scorePercentage = scorePercentage.toFixed(2);
                // calculate grade 
                gradeNew = 'Grade' + ' ' + getGrade(scorePercentage);

                // calculate next visit date
                if (taskItem.RiskCategory) {
                    if (taskItem.RiskCategory.toLowerCase() === "high") {
                        let temp = getVisitFrequencyForHigh(grade);
                        visitFrequency = Math.round((365 / temp));
                    } else if (taskItem.RiskCategory.toLowerCase() === "medium") {
                        let temp = getVisitFrequencyForMedium(grade);
                        visitFrequency = Math.round((365 / temp));
                    } else if (taskItem.RiskCategory.toLowerCase() === "low") {
                        let temp = getVisitFrequencyForLow(grade);
                        visitFrequency = Math.round((365 / temp));
                    }
                }

                if (moment().add(visitFrequency, 'days').format('dddd') === 'Friday') {
                    visitFrequency += 2
                } else if (moment().add(visitFrequency, 'days').format('dddd') === 'Saturday') {
                    ++visitFrequency;
                }

                nextVisitDate = moment().add(visitFrequency, 'days').format('YYYY-MM-DD');

                // calculate action using mins score
                action = getAction(minVal);

                // get formatted date
                opaDesc = getFormattedDate(new Date());

            }
            for (let index = 0; index < checklistArray.length; index++) {

                let obj1: any = checklistArray[index];
                // calculate inspection status

                if (obj1.parameter_type === 'EHS') {
                    // TODO
                }
                else {

                    if ((!obj1.NA && !obj1.NI) || (obj1.NA == 'N' && obj1.NI == 'N')) {

                        if ((parseInt(obj1.Answers) != 3) && !isNaN(parseInt(obj1.Answers))) {
                            inspectionStatusFlag = true;
                            inspectionStatus = 'Inspection Rejected';
                            break;
                        }
                    }
                }
            }
            // calculate grade percentage
            // inspection status
            if (inspectionStatusFlag) {
                inspectionStatus = 'Inspection Rejected';
            } else {
                inspectionStatus = 'Inspection Approved';
            }

            if (taskItem.TaskType.toLowerCase() == 'complaints') {
                nextVisitDate = '';
                grade = '';
                totalscore = '';
            } else if (taskItem.TaskType.toLowerCase() == 'campaign inspection') {
                if (taskItem.tradeEnglishName && taskItem.tradeEnglishName != "") {
                    totalscore = taskItem.tradeEnglishName;//replaceAll1(taskItem.tradeEnglishName, '&amp;', '&');
                }
                else {
                    totalscore = ""
                }
            }
            return { action, scorePercentage }
        }
    }
    catch (error) {
    }

}



export { scoreCalculations }