import {
    types,
    Instance,
    flow,
    cast
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';
import { constants } from '../../../config/constants';
import Strings from '../../../config/strings';
import { prepareCreateSamplePayload } from '../../services/InspectionApiHelperBC';
import { createInspectionSample } from '../../services/WebServicesBC';
import { parseStringToNumber } from '../../utils';
import InspectionChecklistAnswerModelBC from '../inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';

export type InspectionSamplingModelBC = Instance<typeof InspectionSamplingModelBC>

const InspectionSamplingModelBC = types.model(modelNames.InspectionSamplingModelBC, {

    inspectionNumber: types.maybeNull(types.string),
    productBarcode: types.maybeNull(types.string),
    dateOfCollection: types.maybeNull(types.string),
    samplingReason: types.maybeNull(InspectionChecklistAnswerModelBC),
    samplingQuantity: types.maybeNull(types.number),

}).actions(self => ({

    setInspectionNumber(reference: string) {
        self.inspectionNumber = reference;
    },

    setProductBarcode(code: string) {
        self.productBarcode = code;
    },

    setDateOfCollection(date: Date) {
        self.dateOfCollection = date.toDateString();
    },

    setSamplingReason(description: string, name: string) {
        try {
            self.samplingReason = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            })
        }
        catch (error) {
            console.log(error)
        }
    },

    setSamplingQuantity(quantity: number) {
        self.samplingQuantity = quantity;
    },

    updateSamplingQuantity(quantity: string) {
        self.samplingQuantity = parseStringToNumber(quantity);
    },

    // Set default values for sampling fields
    setSamplingData(product: any, inspectionNumber: string, samplingDescription?: string, samplingName?: string) {
        self.inspectionNumber = inspectionNumber;
        self.productBarcode = product?.id; //Siebel is expecting product's Id rather than barcode
        // If product quantity is less than 5, then populate the actual quantity else populate 5
        self.samplingQuantity = product?.quantity > constants.DEFAULT_SAMPLING_QUANTITY ? constants.DEFAULT_SAMPLING_QUANTITY : product?.quantity; // To be set to 5 by default
        this.setSamplingReason(samplingDescription || "", samplingName || "");
    },

    callToCreateSampleApi: flow(function* (inspectorId: string, inspectorName:string, isArabic: any) {
        try {
            let payload = prepareCreateSamplePayload(inspectorId, inspectorName, self.inspectionNumber || "", self.productBarcode || "", self.samplingQuantity || 0, self.samplingReason?.default || constants.DEFAULT_SAMPLING_REASON);
            let response: any = yield createInspectionSample(payload, isArabic);
            return response;
        }
        catch (error) {

        }
    }),

})).views(self => ({

    getInspectionNumber() {
        return self.inspectionNumber;
    },

    getProductBarcode() {
        return self.productBarcode;
    },

    getDateOfCollection() {
        return self.dateOfCollection;
    },

    getSamplingReason() {
        return self.samplingReason;
    },

    getSamplingQuantity() {
        return self.samplingQuantity;
    },

    // Quantity should be a valid number as well as less than the total quantity of each product
    isQuantityInvalid(totalQuantity: number, isArabic: boolean = false) {
        if (!self.samplingQuantity) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        if (self.samplingQuantity && self.samplingQuantity > totalQuantity) return isArabic ? Strings.ar.INVALID_QUANTITY_ERROR : Strings.en.INVALID_QUANTITY_ERROR;
        return false;
    },

    // Disable confirm button if all the data is not input by user
    isDataInvalid(totalQuantity: number, isArabic: boolean = false) {
        return this.isQuantityInvalid(totalQuantity, isArabic) !== false || !self.samplingReason?.answer;
    }

}));

export default InspectionSamplingModelBC;