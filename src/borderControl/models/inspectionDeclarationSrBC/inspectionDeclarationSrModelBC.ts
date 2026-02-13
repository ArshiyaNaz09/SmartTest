import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';
import { getFormattedDate } from '../../utils';
import { constants } from '../../../config/constants';

const InspectionDeclarationSrModelBC = types.model(modelNames.InspectionDeclarationSrModelBC, {

    srNumber: types.maybeNull(types.string),
    importerName: types.maybeNull(types.string),
    shipmentOrigin: types.maybeNull(types.string),
    billType: types.maybeNull(types.string),
    quantity: types.maybeNull(types.string),
    weight: types.maybeNull(types.string),
    jobNumber: types.maybeNull(types.string),
    entryBorder: types.maybeNull(types.string),
    id: types.maybeNull(types.string),
    acknowledgeTime: types.maybeNull(types.string),
    estimatedClosingTime: types.maybeNull(types.string),
    summary: types.maybeNull(types.string),
    rejectReason: types.maybeNull(types.string),

}).actions(self => ({

    setDeclarationData(data: any, isArabic: boolean) {
        self.srNumber = data?.SRNumber;
        self.importerName = isArabic ? data?.ImporterARAName : data?.ImporterENGName;
        self.shipmentOrigin = data?.ShipmentOrigin;
        self.billType = data?.BillType;
        self.quantity = data?.Quantity;
        self.weight = data?.Weight;
        self.jobNumber = data?.JobNumber;
        self.entryBorder = data?.PortBorderOfEntry;
        self.id = data?.Id;
        self.acknowledgeTime = data?.AckDate;
        self.estimatedClosingTime = data?.EstCloseTime;
        self.rejectReason = data?.RejectReason;
        self.summary = data?.Summary;
    },

})).views(self => ({

    getSrNumber() {
        return self.srNumber;
    },

    getImporterName() {
        return self.importerName;
    },

    getShipmentOrigin() {
        return self.shipmentOrigin;
    },

    getBillType() {
        return self.billType;
    },

    getQuantity() {
        return self.quantity;
    },

    getWeight() {
        return self.weight;
    },

    getJobNumber() {
        return self.jobNumber;
    },

    getEntryBorder() {
        return self.entryBorder;
    },

    getAcknowledgeTime() {
        return self.acknowledgeTime && getFormattedDate(self.acknowledgeTime, constants.DATE_TIME_FORMAT);
    },

    getClosingTime() {
        return self.estimatedClosingTime && getFormattedDate(self.estimatedClosingTime, constants.DATE_TIME_FORMAT);
    },
    
    getSummary() {
        return self.summary;
    },

    getRejectReason() {
        return self.rejectReason;
    },

}));

export default InspectionDeclarationSrModelBC;