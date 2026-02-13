import {
    types,
    Instance,
    flow,
} from 'mobx-state-tree';
import { constants } from '../../../config/constants';
import cloneDeep from 'lodash/cloneDeep';
import { getMasterData } from '../../services/WebServicesBC';
import InspectionChecklistAnswerModelBC from '../inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';
import { modelNames } from '../../../config/config';
import Strings from '../../../config/strings';
import { matchSubString } from '../../utils';

export type InspectionMasterDataStoreModelBC = Instance<typeof InspectionMasterDataModelBC>

const InspectionMasterDataModelBC = types.model(modelNames.InspectionMasterDataModelBC, {

    finalStatusList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    contraventionList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    remarksList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    sampleConditionList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    financialUndertakingList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    normalUndertakingList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    transferReasonsList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    recallUnitsList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    transferEmiratesList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    samplingReasonsList: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),

}).actions(self => ({

    // API to get master data for all dropdowns in application
    fetchMasterData: flow(function* (isArabic: boolean = false, showFailureMessage: boolean = false) {
        try {
            let response: any = yield getMasterData(showFailureMessage, isArabic);

            let finalStatusResponse = response?.ENU_FinalStatus_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let contraventionResponse = response?.ENU_Contraventions_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let remarksResponse = response?.ENU_Remarks_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let sampleConditionResponse = response?.ENU_SampleRecCond_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let financialUndertakingResponse = response?.ENU_Financial_UT_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let normalUndertakingResponse = response?.ENU_Normal_UT_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let transferReasonsResponse = response?.ENU_Transfer_Reasons_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let recallUnitsResponse = response?.ENU_Unit_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let transferEmiratesResponse = response?.ENU_Emirates_Mob_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;
            let samplingReasonsResponse = response?.ENU_Sample_Reasons_LOVs_Output?.ListOfAdafsaListOfValues?.ListOfValues;

            // Store final status data
            let finalStatusList: any = [];
            for (let index = 0; index < finalStatusResponse?.length; index++) {
                const answer = finalStatusResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Value, // Description is not applicable for FinalStatus hence using value; Arabic values are being passed in High field
                    default: answer?.Value
                });
                finalStatusList.push(tempAnswer);
            }
            self.finalStatusList = cloneDeep(finalStatusList);

            // Store contravention data
            let contraventionList: any = [];
            for (let index = 0; index < contraventionResponse?.length; index++) {
                const answer = contraventionResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Value
                });
                contraventionList.push(tempAnswer);
            }
            self.contraventionList = cloneDeep(contraventionList);

            // Store remarks data
            let remarksList: any = [];
            for (let index = 0; index < remarksResponse?.length; index++) {
                const answer = remarksResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Value
                });
                remarksList.push(tempAnswer);
            }
            self.remarksList = cloneDeep(remarksList);

            // Store sample condition data
            let sampleConditionList: any = [];
            for (let index = 0; index < sampleConditionResponse?.length; index++) {
                const answer = sampleConditionResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Value, // Arabic values are being passed in High field
                    default: answer?.Value
                });
                sampleConditionList.push(tempAnswer);
            }
            self.sampleConditionList = cloneDeep(sampleConditionList);

            // Store financial undertaking data
            let financialUndertakingList: any = [];
            for (let index = 0; index < financialUndertakingResponse?.length; index++) {
                const answer = financialUndertakingResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Description,
                    sequence: answer?.OrderBy
                });
                financialUndertakingList.push(tempAnswer);
            }
            self.financialUndertakingList = cloneDeep(financialUndertakingList);

            // Store normal undertaking data
            let normalUndertakingList: any = [];
            for (let index = 0; index < normalUndertakingResponse?.length; index++) {
                const answer = normalUndertakingResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Description,
                    sequence: answer?.OrderBy
                });
                normalUndertakingList.push(tempAnswer);
            }
            self.normalUndertakingList = cloneDeep(normalUndertakingList);

            // Store transfer reasons data
            let transferReasonsList: any = [];
            for (let index = 0; index < transferReasonsResponse?.length; index++) {
                const answer = transferReasonsResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Description,
                    sequence: answer?.OrderBy
                });
                transferReasonsList.push(tempAnswer);
            }
            self.transferReasonsList = cloneDeep(transferReasonsList);

            // Store recall units data
            let recallUnitsList: any = [];
            for (let index = 0; index < recallUnitsResponse?.length; index++) {
                const answer = recallUnitsResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.Value : answer?.Value, // Arabic values are being passed in High field
                    default: answer?.Value,
                    maxValue: answer?.TargetHigh
                });
                recallUnitsList.push(tempAnswer);
            }
            self.recallUnitsList = cloneDeep(recallUnitsList);

            // Store transfer emirates data
            let transferEmiratesList: any = [];
            for (let index = 0; index < transferEmiratesResponse?.length; index++) {
                const answer = transferEmiratesResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Description,
                    sequence: answer?.OrderBy
                });
                transferEmiratesList.push(tempAnswer);
            }
            self.transferEmiratesList = cloneDeep(transferEmiratesList);

            // Store sampling reasons data
            let samplingReasonsList: any = [];
            for (let index = 0; index < samplingReasonsResponse?.length; index++) {
                const answer = samplingReasonsResponse[index];
                let tempAnswer = InspectionChecklistAnswerModelBC.create({
                    answer: isArabic ? answer?.High : answer?.Description, // Arabic values are being passed in High field
                    default: answer?.Description
                });
                samplingReasonsList.push(tempAnswer);
            }
            self.samplingReasonsList = cloneDeep(samplingReasonsList);
        }
        catch (error) {
            console.log(error)
        }
    }),

})).views(self => ({

    getFinalStatusList() {
        return self.finalStatusList;
    },

    getContraventionList() {
        return self.contraventionList;
    },

    getRemarksList() {
        return self.remarksList;
    },

    getSamplingConditionList() {
        return self.sampleConditionList;
    },

    getFinancialUndertakingList() {
        return self.financialUndertakingList;
    },

    getNormalUndertakingList() {
        return self.normalUndertakingList;
    },

    getTransferReasonsList() {
        return self.transferReasonsList;
    },

    getTransferEmiratesList() {
        return self.transferEmiratesList;
    },

    getSamplingReasonsList() {
        return self.samplingReasonsList;
    },

    getRecallUnitsList() {
        return self.recallUnitsList;
    },

    getRelatedSamplingReason(srType: string = "") {
        let isImport = matchSubString(srType, constants.SR_STATUS.IMPORT);
        let isExport = matchSubString(srType, constants.SR_STATUS.EXPORT);
        return self.samplingReasonsList?.find((item: any) => matchSubString(item?.default, isImport ? constants.SR_STATUS.IMPORT : isExport ? constants.SR_STATUS.EXPORT : constants.SAMPLING_REASONS.OTHERS));
    },

    getRelatedContravention(contravention: string = "") {
        if (!contravention) return "";
        return self.contraventionList?.find((item: any) => matchSubString(item?.default, contravention))?.answer || "";
    },

    getRelatedRemarks(remarks: string = "") {
        if (!remarks) return "";
        return self.remarksList?.find((item: any) => matchSubString(item?.default, remarks))?.answer || "";
    },

    getUndertakingData(isArabic: boolean) {
        return [
            {
                type: Strings[isArabic ? 'ar' : 'en'].undertakingInspectionBC.financialUndertaking,
                flagName: constants.UNDERTAKING_FINANCIAL_FLAG,
                isSelected: false,
                selectedCount: 0,
                reasons: this.getFinancialUndertakingList()
            },
            {
                type: Strings[isArabic ? 'ar' : 'en'].undertakingInspectionBC.normalUndertaking,
                flagName: constants.UNDERTAKING_NORMAL_FLAG,
                isSelected: false,
                selectedCount: 0,
                reasons: this.getNormalUndertakingList()
            },
            {
                type: Strings[isArabic ? 'ar' : 'en'].undertakingInspectionBC.finalizeUndertaking,
                flagName: constants.UNDERTAKING_FINALIZE_FLAG,
                isSelected: true,
                selectedCount: 0,
                reasons: []
            }
        ];
    },

    getTransferProductsOptions(isArabic: boolean, isAlreadyInWarehouse: boolean) {
        if (isAlreadyInWarehouse) return [{
            name: Strings[isArabic ? 'ar' : 'en'].inspectionTransferBC.emirate,
            type: constants.TRANSFER_TYPES.EMIRATE,
            isSelected: true,
        },]
        return [
            {
                name: Strings[isArabic ? 'ar' : 'en'].inspectionTransferBC.emirate,
                type: constants.TRANSFER_TYPES.EMIRATE,
                isSelected: true,
            },
            {
                name: Strings[isArabic ? 'ar' : 'en'].inspectionTransferBC.warehouse,
                type: constants.TRANSFER_TYPES.WAREHOUSE,
                isSelected: false,
            },
        ];
    },

    getCompliantFinalStatus() {
        return self.finalStatusList?.filter((item) => item?.default?.toLowerCase() === constants.CHECKLIST_STATUS.COMPLIANT).slice(0, 1)[0];
    },

    getNonCompliantFinalStatus() {
        return self.finalStatusList?.filter((item) => item?.default?.toLowerCase() === constants.CHECKLIST_STATUS.NON_COMPLIANT).slice(0, 1)[0];
    },

    getForwardForSamplingtFinalStatus() {
        return self.finalStatusList?.filter((item) => item?.default?.toLowerCase() === constants.CHECKLIST_STATUS.FORWARD_FOR_SAMPLING).slice(0, 1)[0];
    },

    getGrantReleasedFinalStatus() {
        return self.finalStatusList?.filter((item) => item?.default?.toLowerCase() === constants.CHECKLIST_STATUS.GRANT_RELEASED).slice(0, 1)[0];
    },

    isFinalStatusValid(status: string) {
        return self.finalStatusList?.find((item: any) => matchSubString(item?.default, status)) !== undefined;
    }

}));

export default InspectionMasterDataModelBC;