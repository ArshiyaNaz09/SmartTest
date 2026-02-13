import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';
import { isRecallTask, matchSubString } from '../../utils';
import { constants } from '../../../config/constants';

const InspectionProductSrModelBC = types.model(modelNames.InspectionProductSrModelBC, {

    arrivalDate: types.maybeNull(types.string),
    requestDate: types.maybeNull(types.string),
    accountName: types.maybeNull(types.string),
    srType: types.maybeNull(types.string),
    srStatus: types.maybeNull(types.string),
    transferRequestFlag: types.maybeNull(types.string),
    srNum: types.maybeNull(types.string),
    srId: types.maybeNull(types.string),
    eServiceNumber: types.maybeNull(types.string),
    destinationEmirate: types.maybeNull(types.string),
    customsDeclaration: types.maybeNull(types.string),
    accountActivity: types.maybeNull(types.string),
    relatedSrNumber: types.maybeNull(types.string),
    relatedSrStatus: types.maybeNull(types.string),
    zadRefNumber: types.maybeNull(types.string),
    poe: types.maybeNull(types.string),
    declarationNum: types.maybeNull(types.string),
    BLInvoice:types.maybeNull(types.string),
    BLInvoiceDate:  types.maybeNull(types.string),
    TruckNum : types.maybeNull(types.string),
    ImporterCode : types.maybeNull(types.string), 
    NCSFlag : types.maybeNull(types.string),
    CCFlag : types.maybeNull(types.string)


}).actions(self => ({

    // Add functions here

})).views(self => ({

    getSrType() {
        return self.srType;
    },

    getRelatedSrNumber() {
        return self.relatedSrStatus;
    },

    getRelatedSrStatus() {
        return self.relatedSrStatus;
    },

    isRecallTask() {
        return isRecallTask(self.srType || '');
    },

    getZadRefNumber() {
        return self.zadRefNumber;
    },

    isWarehouseInspection() {
        return matchSubString(self.srType || "", constants.SR_STATUS.TRANSFER) || matchSubString(self.srType || "", constants.SR_STATUS.WAREHOUSE);
    },

    isExportInspection() {
        return matchSubString(self.srType || "", constants.SR_STATUS.EXPORT);
    },

    isImportInspection() {
        return matchSubString(self.srType || "", constants.SR_STATUS.IMPORT);
    },

    isTransferRequired() {
        return matchSubString(self.transferRequestFlag!, "y");
    },

    isWaitingBorderRelease() {
        return matchSubString(self.relatedSrStatus || "", constants.CUSTOMS_STATUS.WAITING_BORDER_RELEASE);
    },

    isStatusClosed() {
        return matchSubString(self.relatedSrStatus || "", constants.CUSTOMS_STATUS.CLOSED);
    },

    isStatusRejected() {
        return matchSubString(self.relatedSrStatus || "", constants.CUSTOMS_STATUS.REJECTED);
    },

    isStatusApproved() {
        return matchSubString(self.relatedSrStatus || "", constants.CUSTOMS_STATUS.APPROVED);
    },

    isStatusSuspendOff() {
        return self.relatedSrStatus === constants.CUSTOMS_STATUS.SUSPENDED_OFF;
    },

    isStatusSuspendOn() {
        return self.relatedSrStatus === constants.CUSTOMS_STATUS.SUSPENDED;
    },

    isStatusInProgress() {
        return self.relatedSrStatus === constants.CUSTOMS_STATUS.IN_PROGRESS;
    },

    isSrApprovalCompleted() {
        return this.isStatusClosed() || this.isStatusRejected() || this.isStatusApproved();
    },

    isFinalizeOrTransferAllowed() {
        return !this.isImportInspection() || (this.getRelatedSrNumber() && this.isSrApprovalCompleted());
    }

}));

export default InspectionProductSrModelBC;