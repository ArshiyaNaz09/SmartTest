import { ToastAndroid } from 'react-native';
import { services } from '../../config/config';
import Strings from '../../config/strings';
import { isResponseFailed, isResponseSuccess } from '../utils';
import ApiCallingServiceBC from './ApiCallingServiceBC';

const TIMEOUT_MINUTE = 60000;

function showErrorIfFailed(response: any, isArabic: any) {
    if (response?.ErrorMessage || isResponseFailed(response?.Status) || isResponseFailed(response?.Message)) {
        if (!response?.ErrorMessage || response?.ErrorMessage?.toString()?.length > 200) showExceptionError(isArabic);
        else ToastAndroid.show(response?.ErrorMessage, ToastAndroid.LONG);
    }
};

function showSuccessIfPassed(response: any, message: string) {
    if (!response?.ErrorMessage && (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message))) {
        ToastAndroid.show(message, ToastAndroid.LONG);
    }
};

function showExceptionError(isArabic: any) {
    ToastAndroid.show(isArabic ? Strings.ar.API_FAILURE_ERROR : Strings.en.API_FAILURE_ERROR, ToastAndroid.LONG);
};

async function getMasterData(showError: boolean, isArabic: any) {
    try {
        // Passing 1 minute as timeout
        const response = await ApiCallingServiceBC.restApiGetRequest(services.url.getConfirmationMasterData, TIMEOUT_MINUTE);
        if (showError) showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
}

async function getInspectionDetails(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.fetchInspectionDetailsBC, payload);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function updateViolationDetails(payload: any,  isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.submitInspectionCreateViolation, payload);
        console.log('response_to_check_trigger', );
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.INSPECTION_UPDATE_SUCCESS : Strings.en.INSPECTION_UPDATE_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function updateInspectionDetails(payload: any, isCompleteInspection: boolean, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.updateInspectionDetailsBC, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isCompleteInspection ? (isArabic ? Strings.ar.INSPECTION_COMPLETE_SUCCESS : Strings.en.INSPECTION_COMPLETE_SUCCESS)
            : (isArabic ? Strings.ar.INSPECTION_UPDATE_SUCCESS : Strings.en.INSPECTION_UPDATE_SUCCESS));
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function updateRecallProduct(payload: any, isArabic: any) {
    try {
        const response = await ApiCallingServiceBC.restApiPostRequest(services.url.updateRecallDetailsBC, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.INSPECTION_UPDATE_SUCCESS : Strings.en.INSPECTION_UPDATE_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
}

async function createInspectionSample(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.createInspectionSampleBC, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.CREATE_SAMPLE_SUCCESS : Strings.en.CREATE_SAMPLE_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function getProductComplianceHistory(productId: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiGetRequest(services.url.getProductComplianceHistoryBC + productId);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function undertakingInspection(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.undertakingInspectionBC, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.INSPECTION_UNDERTAKING_SUCCESS : Strings.en.INSPECTION_UNDERTAKING_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function searchProducts(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.searchProductsBC, payload);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function transferShipment(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.transferShipment, payload, TIMEOUT_MINUTE);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.INSPECTION_TRANSFER_SUCCESS : Strings.en.INSPECTION_TRANSFER_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function getBusinessActivities(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.getBA, payload);
        return response;
    }
    catch (error) {
        // Not required to inforrm user of this API failure
        console.log(error)
    }
};

async function downloadReviewReport(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.downloadReviewReport, payload);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};


async function downloadReviewReportSrInformation(_devSRNumber: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiGetRequest(services.url.downloadReviewReportSrInformation + `=${_devSRNumber || "N"}`);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};


async function getSrDeclarationData(srReference: any, includeAttachment: string, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiGetRequest(services.url.getSrDeclarationData + srReference + `&IncludeAttachment=${includeAttachment || "N"}`);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function updateTransferNoc(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.updateTransferNoc, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.NOC_UPDATE_SUCCESS : Strings.en.NOC_UPDATE_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};


async function returnForReason(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.updateTransferNoc, payload);
        showErrorIfFailed(response, isArabic);
        if (payload.Type == 'RFI') {
            showSuccessIfPassed(response, isArabic ? Strings.ar.REASON_INFORMATION_UPDATE_SUCCESS : Strings.en.REASON_INFORMATION_UPDATE_SUCCESS)
        } else {
            showSuccessIfPassed(response, isArabic ? Strings.ar.REASON_UPDATE_SUCCESS : Strings.en.REASON_UPDATE_SUCCESS)

        }
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};


async function getTasksList(payload: any, isArabic: any, isTeamTask: boolean = false) {
    try {
        // Separate API for team's task but payload/response structure is same, hence using the same functions
        let response = await ApiCallingServiceBC.restApiPostRequest(isTeamTask ? services.url.getTeamsTasksBC : services.url.getTaskListBC, payload);
        showErrorIfFailed(response, isArabic);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function updateCustomsStatus(payload: any, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiPostRequest(services.url.updateCustomsStatusBC, payload);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.CUSTOMS_STATUS_UPATE_SUCCESS : Strings.en.CUSTOMS_STATUS_UPATE_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

async function linkDeclaration(customsNumber: string, parentSrId: string, isArabic: any) {
    try {
        let response = await ApiCallingServiceBC.restApiGetRequest(services.url.linkDeclarationBC + `CDNumber=${customsNumber}&ParentSRId=${parentSrId}`);
        showErrorIfFailed(response, isArabic);
        showSuccessIfPassed(response, isArabic ? Strings.ar.DECLARATION_LINKING_SUCCESS : Strings.en.DECLARATION_LINKING_SUCCESS);
        return response;
    }
    catch (error) {
        showExceptionError(isArabic);
    }
};

export {
    downloadReviewReportSrInformation,
    returnForReason,
    getInspectionDetails,
    updateInspectionDetails,
    createInspectionSample,
    getMasterData,
    updateRecallProduct,
    getProductComplianceHistory,
    undertakingInspection,
    searchProducts,
    transferShipment,
    getBusinessActivities,
    downloadReviewReport,
    getSrDeclarationData,
    updateTransferNoc,
    getTasksList,
    updateCustomsStatus,
    linkDeclaration,
    updateViolationDetails
};