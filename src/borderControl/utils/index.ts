import moment from 'moment';
import { fontColor } from '../../config/config';
import { constants } from '../../config/constants';
import Strings from '../../config/strings';

export function matchSubString(value: string, valueToMatch: string) {
    try {
        return value?.toLowerCase()?.includes(valueToMatch?.toLowerCase());
    }
    catch (e) {
        return false;
    }
};

// BORDER CONTROL TASK STATUS/TYPE COMPARISON //

export function isResponseSuccess(status: string) {
    return matchSubString(status, constants.SUCCESS_API_STATUS);
};

export function isResponseFailed(status: string) {
    return matchSubString(status, constants.FAILED_API_STATUS);
};

export function isBorderInspector(inspectionArea: string) {
    return matchSubString(inspectionArea, constants.BORDER_INSPECTION_AREA);
};

export function isTaskAcknowledged(taskStatus: string = '') {
    return matchSubString(taskStatus, constants.ACKNOWLEDGED_STATUS);
};

export function isTaskScheduled(taskStatus: string = '') {
    return matchSubString(taskStatus, constants.SCHEDULED_STATUS);
};

export function isTaskDelayed(status: string = "") {
    return matchSubString(status, constants.DELAYED_STATUS);
};

export function isRecallTask(taskType: string = '') {
    return matchSubString(taskType, constants.RECALL_TASK);
};

export function isStatusSampling(status: string = "") {
    return matchSubString(status, constants.CHECKLIST_STATUS.FORWARD_FOR_SAMPLING) || matchSubString(status, constants.CHECKLIST_STATUS.RETEST);
};

export function isProductFinalized(status: string = "") {
    return status && status?.toLowerCase() === "y";
};

export function getDeclarationActionString(status: string, isArabic: string) {
    if (status === constants.CUSTOMS_STATUS.APPROVED) return Strings[isArabic ? 'ar' : 'en'].customsDeclarationBC.approveConfirm;
    if (status === constants.CUSTOMS_STATUS.REJECTED) return Strings[isArabic ? 'ar' : 'en'].customsDeclarationBC.rejectConfirm;
    if (status === constants.CUSTOMS_STATUS.SUSPENDED) return Strings[isArabic ? 'ar' : 'en'].customsDeclarationBC.suspendConfirm;
    if (status === constants.CUSTOMS_STATUS.IN_PROGRESS) return Strings[isArabic ? 'ar' : 'en'].customsDeclarationBC.suspendOffConfirm;
};

export function getChannelColor(channel: string = "") {
    if (matchSubString(channel, constants.CHANNEL_COLORS.GREEN)) return fontColor.greenBorderColor;
    if (matchSubString(channel, constants.CHANNEL_COLORS.YELLOW)) return fontColor.yellowBorderColor;
    if (matchSubString(channel, constants.CHANNEL_COLORS.RED)) return fontColor.redBorderColor;
    else return fontColor.borderColorCode;
};

export function getTaskStatusColor(status: string = "") {
    if (matchSubString(status, constants.ACKNOWLEDGED_STATUS_VALUE)) return fontColor.yellowBorderColor;
    if (matchSubString(status, constants.IN_PROGRESS_STATUS_VALUE)) return fontColor.greenBorderColor;
    if (matchSubString(status, constants.SCHEDULED_STATUS_VALUE)) return fontColor.redBorderColor;
    else return fontColor.TitleColor;
};

export function getCustomsStatusColor(status: string = "") {
    if (matchSubString(status, constants.CUSTOMS_STATUS.APPROVED) || matchSubString(status, constants.CUSTOMS_STATUS.CLOSED)) return fontColor.greenBorderColor;
    if (matchSubString(status, constants.CUSTOMS_STATUS.REJECTED)) return fontColor.redBorderColor;
    if (matchSubString(status, constants.CUSTOMS_STATUS.SUSPENDED_OFF)
        || matchSubString(status, constants.CUSTOMS_STATUS.SUSPENDED)
        || matchSubString(status, constants.CUSTOMS_STATUS.ACKNOWLEDGED)
        || matchSubString(status, constants.CUSTOMS_STATUS.IN_PROGRESS)
        || matchSubString(status, constants.CUSTOMS_STATUS.WAITING_BORDER_RELEASE)) return fontColor.yellowBorderColor;
    else return fontColor.TitleColor;
};

// Assign a sequence to product based on their priority where alerts and red channel have the most and green without alerts the least
export function getProductSequence(hasAlerts: boolean = false, channel: string = "") {
    if (hasAlerts) {
        if (matchSubString(channel, constants.CHANNEL_COLORS.RED)) return 1;
        if (matchSubString(channel, constants.CHANNEL_COLORS.YELLOW)) return 2;
        if (matchSubString(channel, constants.CHANNEL_COLORS.GREEN)) return 3;
    }
    if (matchSubString(channel, constants.CHANNEL_COLORS.RED)) return 4;
    if (matchSubString(channel, constants.CHANNEL_COLORS.YELLOW)) return 5;
    if (matchSubString(channel, constants.CHANNEL_COLORS.GREEN)) return 6;
    else return 0;
};

// Sort products based on the priority assigned
export function sortProducts(productsList: Array<any>) {
    return productsList?.slice()?.sort((product1, product2) => product1?.sequence - product2?.sequence);
};

export function isChannelRed(channel: string = "") {
    return matchSubString(channel, constants.CHANNEL_COLORS.RED);
};

// Get Yes/No based on flag received as Y/N
export function getFlagString(status: string = "", isArabic: boolean) {
    if (status) {
        if (status?.toLowerCase() === "y") return isArabic ? Strings.ar.foodAlertBC.yes : Strings.en.foodAlertBC.yes;
        else if (status?.toLowerCase() === "n") return isArabic ? Strings.ar.foodAlertBC.no : Strings.en.foodAlertBC.no;
        else return "";
    }
};

export function isImageAllowed(extension: any) {
    return matchSubString(extension, constants.ALLOWED_IMAGE_EXTENSIONS.PNG) || matchSubString(extension, constants.ALLOWED_IMAGE_EXTENSIONS.JPEG) || matchSubString(extension, constants.ALLOWED_IMAGE_EXTENSIONS.JPG);
};

export function getBillType(billType: string) {
    if (matchSubString(billType, "i")) {
        return constants.REPORT_TYPES.IMPORT;
    }
    return billType;
};

// Return either the image source or color based on the received parameters
export function getCompliantIconOrColor(compliant?: boolean, status?: string, isColor: boolean = false) {
    if (compliant) {
        return isColor ? fontColor.greenShade : require('./../../assets/images/utils/icon-tick.png');
    }
    else {
        switch (status) {
            case constants.COMPLIANT_ICON_STATUS.COMPLIANT:
            case constants.CUSTOMS_STATUS.APPROVED:
            case constants.CUSTOMS_STATUS.CLOSED:
                return isColor ? fontColor.greenShade : require('../../assets/images/utils/icon-tick.png');
            case constants.COMPLIANT_ICON_STATUS.NON_COMPLIANT:
            case constants.CUSTOMS_STATUS.REJECTED:
                return isColor ? fontColor.redBorderColor : require('../../assets/images/utils/icon-cross.png');
            case constants.COMPLIANT_ICON_STATUS.SUSPEND:
            case constants.CUSTOMS_STATUS.SUSPENDED:
                return isColor ? fontColor.yellowBorderColor : require('../../assets/images/utils/icon-pause.png');
            default:
                return isColor ? fontColor.redBorderColor : require('../../assets/images/utils/icon-cross.png');
        }
    }
};

// BORDER CONTROL TASK STATUS/TYPE COMPARISON //

/////////////////////////////////////////////

// BORDER CONTROL DATE FORMATTINGS //

export function getFormattedDate(date: string = "", requiredFormat = constants.DATE_DEFAULT_FORMAT) {
    moment.locale('en');
    return moment(date).format(requiredFormat);
};

export function getTodayIfDateInvalid(date: string = "") {
    try {
        let newDate = date ? new Date(date) : new Date();
        return !Number.isNaN(newDate?.getTime()) ? date : new Date()
    }
    catch (e) {
        return new Date();
    }
};

export function getDateForPicker(date: string = "") {
    let newDate = date ? new Date(date) : new Date();
    moment.locale('en');
    return new Date(moment(newDate).format(constants.DATE_PICKER_FORMAT));
};

export function isDateExpired(date: string = "") {
    moment.locale('en');
    let receivedDate = date ? new Date(date) : new Date();
    let todaysDate = new Date();
    return todaysDate > receivedDate;
};

export function getDayFromDate(date = new Date()) {
    return date.getDate();
};

export function getMonthFromDate(date = new Date()) {
    // getUTCMonth() returns index starting from 0 (e.g.: January as 0)
    return date.getUTCMonth() + 1;
};

export function getYearFromDate(date = new Date()) {
    return date.getUTCFullYear();
};

// Following same logic used in existing code
export function getTaskRemainingTime(completionDate: string) {
    let MS_PER_DAY = 1000 * 60 * 60 * 24;
    let today = new Date();
    let endDate = completionDate ? new Date(completionDate) : new Date();
    let utc1 = Date.UTC(today?.getFullYear(), today?.getMonth(), today?.getDate());
    let utc2 = Date.UTC(endDate?.getFullYear(), endDate?.getMonth(), endDate?.getDate());
    return Math.floor((utc2 - utc1) / MS_PER_DAY);
};

// Following same logic used in existing code
export function getTaskRemainingTimeValue(completionDate: string) {
    let result = '';
    let remainingTime = getTaskRemainingTime(completionDate);
    if (!completionDate) {
        result = '(0 days remaining)';
    }
    else {
        if (remainingTime < 0) {
            result = '(' + Math?.abs(remainingTime) + ' days delayed)';
        }
        else if (remainingTime > 0) {
            let tempDate = completionDate;
            tempDate = tempDate?.slice(0, 10);
            result = '(' + remainingTime + ' days remaining)';
        }
        else {
            result = '(0 days remaining)';
        }
    }
    return result;
}

// BORDER CONTROL DATE FORMATTINGS //

/////////////////////////////////////////////

// BORDER CONTROL TEXT FORMATTINGS //

export function removeAlphaCharacters(value: string) {
    return value.replace(/[^0-9]/g, "");
};

export function parseStringToNumber(value: string) {
    if (value && parseInt(value)) {
        return parseInt(value);
    }
    else return null;
};

// BORDER CONTROL TEXT FORMATTINGS //