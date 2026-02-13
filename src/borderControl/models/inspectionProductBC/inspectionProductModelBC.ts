import { cloneDeep } from 'lodash';
import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';
import { constants } from '../../../config/constants';
import { isChannelRed, isStatusSampling, matchSubString } from '../../utils';
import InspectionAlertModelBC from '../inspectionAlertBC/inspectionAlertModelBC';
import InspectionChecklistAnswerModelBC from '../inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';
import InspectionChecklistModelBC from '../inspectionChecklistBC/inspectionChecklistModelBC';
import InspectionProductHistoryModelBC from '../inspectionProductHistoryBC/inspectionProductHistoryModelBC';
import InspectionProductAttachmentModelBC from '../inspectionProductAttachmentBC/inspectionProductAttachmentModelBC';
import InspectionSampleResultModelBC from '../inspectionSampleResultBC/inspectionSampleResultBC';

import { RealmController } from '../../../database/RealmController';

let realm = RealmController.getRealmInstance();

const InspectionProductModelBC = types.model(modelNames.InspectionProductModelBC, {

    id: types.maybeNull(types.string),
    productId: types.maybeNull(types.string),
    channel: types.maybeNull(types.string),
    dMBarcode: types.maybeNull(types.string),
    expiryDate: types.maybeNull(types.string),
    internationalBarcode: types.maybeNull(types.string),
    tradeName: types.maybeNull(types.string),
    listOfAlerts: types.maybeNull(types.array(InspectionAlertModelBC)),
    listOfChecklist: types.maybeNull(types.array(InspectionChecklistModelBC)),
    listOfSamples: types.maybeNull(types.array(InspectionSampleResultModelBC)),
    packageSize: types.maybeNull(types.number),
    packageType: types.maybeNull(types.string),
    packingType: types.maybeNull(types.string),
    productDescription: types.maybeNull(types.string),
    productionDate: types.maybeNull(types.string),
    quantity: types.maybeNull(types.number),
    riskLevel: types.maybeNull(types.string),
    sPCode: types.maybeNull(types.number),
    unit: types.maybeNull(types.string),
    weight: types.maybeNull(types.number),
    inspectionFinalStatus: types.maybeNull(InspectionChecklistAnswerModelBC),
    productStatus: types.maybeNull(InspectionChecklistAnswerModelBC),
    inspectionContravention: types.maybeNull(InspectionChecklistAnswerModelBC),
    inspectionContraventionToShow: types.maybeNull(InspectionChecklistAnswerModelBC),
    updateRemarks: types.maybeNull(InspectionChecklistAnswerModelBC),
    updateRemarksToShow: types.maybeNull(InspectionChecklistAnswerModelBC),
    isFinalized: types.maybeNull(types.boolean),
    brand: types.maybeNull(types.string),
    countryOfOrigin: types.maybeNull(types.string),
    isSampled: types.maybeNull(types.boolean),
    sequence: types.maybeNull(types.number),
    complianceHistory: types.maybeNull(types.array(InspectionProductHistoryModelBC)),
    inspectionResult: types.maybeNull(types.string),

    //Search Product List KeyPair
    status: types.maybeNull(types.string),
    barCode: types.maybeNull(types.string),
    subCategory: types.maybeNull(types.string),
    hSCode: types.maybeNull(types.string),
    attachments: types.maybeNull(types.array(InspectionProductAttachmentModelBC))

}).actions(self => ({

    // Set compliance history of each product in the respective model
    setComplianceHistory(history: Array<any> = []) {
        let historyData: any = [];
        history.forEach(element => {
            historyData.push(InspectionProductHistoryModelBC.create({
                channel: element?.Channel,
                createdDate: element?.CreatedDate,
                referenceNumber: element?.ReferenceNumber,
                riskLevel: element?.RiskLevel,
                sRNumber: element?.SRNumber,
                status: element?.Status,
                type: element?.Type
            }));
        });
        self.complianceHistory! = cloneDeep(historyData);
    },

    updateExpiryDate(date: Date) {
        self.expiryDate = date?.toDateString();
    },

    // Food alert answer set to yes/no based on user selection
    updateInspectionFoodAlertItem(inspectionNumber: string, alertId: string, alertAnswer: string) {
        try {
            let currentAlertList = self?.listOfAlerts ?? [];
            currentAlertList?.map(item => {
                if (item.getAlertId() === alertId) {
                    item.setAlertAnswer(alertAnswer);
                    // Update the alert answer in local database as well
                    RealmController.updateAlertAnswerBC(realm, inspectionNumber, self.productId!, alertId, alertAnswer);
                    return item;
                }
            });
        }
        catch (error) {
            console.log(error)
        }
    },

    // Set No for all food alerts
    denyAllInspectionFoodAlerts(inspectionNumber: string) {
        try {
            self?.listOfAlerts?.map(item => {
                item.setAlertAnswer(constants.ALERT_NOT_APPLICABLE);
                // Update the alert answer in local database as well
                RealmController.updateAlertAnswerBC(realm, inspectionNumber, self.productId!, item?.alertId!, constants.ALERT_NOT_APPLICABLE);
                return item;
            });
        }
        catch (error) {
            console.log(error)
        }
    },

    // Find and set the answer of checklist as user selection
    updateInspectionChecklistItem(inspectionNumber: string, checklist: any) {
        try {
            self?.listOfChecklist?.map(item => {
                if (item.getChecklistName() === checklist?.name || item.getChecklistArabicName() === checklist?.name) {
                    // Update the checklist answer in local database as well
                    RealmController.updateChecklistBC(realm, inspectionNumber, self.productId!, checklist?.name, checklist?.answer);
                    item.setChecklistStatus(checklist?.answer);
                    return item;
                }
            });
        }
        catch (error) {
            console.log(error)
        }
    },

    updateInspectionFinalStatus(description: string, name: string, inspectionNumber: string) {
        try {
            // Update the status in local database as well
            RealmController.updateConfirmationDetailsBC(realm, inspectionNumber, self.productId!, constants.INSPECTION_CONFIRMATION_FIELDS.PRODUCT_ACTION, description, name);
            self.inspectionFinalStatus = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            });
        }
        catch (error) {
            console.log(error)
        }
    },

    updateInspectionContravention(description: string, name: string, inspectionNumber: string) {
        try {
            // Update the status in local database as well
            RealmController.updateConfirmationDetailsBC(realm, inspectionNumber, self.productId!, constants.INSPECTION_CONFIRMATION_FIELDS.CONTRAVENTION, description, name);
            self.inspectionContravention = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            });
        }
        catch (error) {
            console.log(error)
        }
    },

    updateInspectionUpdateRemarks(description: string, name: string, inspectionNumber: string) {
        try {
            // Update the status in local database as well
            RealmController.updateConfirmationDetailsBC(realm, inspectionNumber, self.productId!, constants.INSPECTION_CONFIRMATION_FIELDS.REMARKS, description, name);
            self.updateRemarks = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            });
        }
        catch (error) {
            console.log(error)
        }
    },

})).views(self => ({

    // To disable the Done button in food alerts until user has visited all
    isAllAlertsCompleted() {
        let alerts = self.listOfAlerts;
        let isCompleted = true;
        alerts?.map(item => {
            if (!item.getAlertAnswer()) isCompleted = false;
        });
        return isCompleted;
    },

    getSelectedProductChecklist() {
        return self.listOfChecklist;
    },

    getSelectedProductFoodAlerts() {
        return self.listOfAlerts;
    },

    // Disable next button until user has completed all checklists
    isAllChecklistsSelected() {
        let checklists = self.listOfChecklist;
        let isChecklistSelected = true;
        checklists?.map(item => {
            if (!item?.getChecklistStatus() && item?.getChecklistAnswers() && item?.getChecklistAnswersLength() > 0) isChecklistSelected = false;
        });
        return isChecklistSelected;
    },

    // Disable confirmation buttons until all data is valid
    isConfirmationDataValid() {
        if (this.isGrantReleased(true)) return true;
        else if (!this.isGrantReleased(true) && self.inspectionContravention && self.inspectionContravention?.default) return true;
        return false;
    },

    getSelectedInspectionFinalStatus() {
        return self.inspectionFinalStatus;
    },

    getSelectedInspectionContravention() {
        return self.inspectionContravention;
    },

    getSelectedInspectionUpdateRemarks() {
        return self.updateRemarks;
    },

    getIsSampled() {
        return self.isSampled;
    },

    // Get if Sampling status is Forward for Sampling or Channel is Red
    isForwardForSampling() {
        if (isChannelRed(self.channel!)) return true;
        if (isStatusSampling(self.productStatus?.default!)) return true;
        return false;
    },

    // Disable Sampling button for products if not needed
    isSamplingAllowed() {
        if (this.isForwardForSampling() && !this.getIsSampled()) return true;
        return false;
    },

    getProductComplianceHistory() {
        return self.complianceHistory;
    },

    isSamplingResultAvailable() {
        return self.listOfSamples?.length! > 0;
    },

    getSamplingResults() {
        // Show the sampling results in descending order to sort by latest to last
        return self.listOfSamples?.slice()?.reverse();
    },

    getIsFinalized() {
        return self.isFinalized;
    },

    isTransferInitiated() {
        return matchSubString(self.productStatus?.default!, constants.CHECKLIST_STATUS.TRANSFER_INITIATED);
    },

    isGrantReleased(isFinalAction: boolean = false) {
        if (isFinalAction) {
            return matchSubString(self.inspectionFinalStatus?.default!, constants.CHECKLIST_STATUS.GRANT_RELEASED);
        }
        return matchSubString(self.productStatus?.default!, constants.CHECKLIST_STATUS.GRANT_RELEASED);
    },

    isReturned() {
        return matchSubString(self.productStatus?.default!, constants.CHECKLIST_STATUS.RETURNED);
    },

    isDisposalLetterIssued() {
        return matchSubString(self.productStatus?.default!, constants.CHECKLIST_STATUS.DISPOSAL_LETTER_ISSUED);
    },

}));

export default InspectionProductModelBC;