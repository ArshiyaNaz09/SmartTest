import cloneDeep from 'lodash/cloneDeep';
import { toJS } from 'mobx';
import {
    types,
    Instance,
    flow
} from 'mobx-state-tree';
import { modelNames } from '../config/config';
import Strings from '../config/strings';
import { prepareSearchProductsPayload } from '../borderControl/services/InspectionApiHelperBC';
import { searchProducts } from '../borderControl/services/WebServicesBC';
import InspectionChecklistAnswerModelBC from '../borderControl/models/inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';
import InspectionProductModelBC from '../borderControl/models/inspectionProductBC/inspectionProductModelBC';

export type InspectionProductEnquiryStoreModelADAFSA = Instance<typeof InspectionProductEnquiryModelADAFSA>

const InspectionProductEnquiryModelADAFSA = types.model(modelNames.InspectionProductEnquiryModelADAFSA, {

    barCode: types.maybeNull(types.string),
    adBarCode: types.maybeNull(types.string),
    package: types.maybeNull(types.string),
    countryOfOrigin: types.maybeNull(types.string),
    brandName: types.maybeNull(types.string),
    tradeName: types.maybeNull(types.string),
    tradeL: types.maybeNull(types.string),
    requestType: types.maybeNull(types.string),
    PlotidBarcode: types.maybeNull(types.string),
    productSearchList: types.maybeNull(types.array(InspectionProductModelBC)),
    listOfBrands: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    listOfCountries: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),

}).actions(self => ({

    setBarCode(barCodeValue: string) {
        self.barCode = barCodeValue;
    },

    setTradeL(tradeLValue: string) {
        self.tradeL = tradeLValue;
    },

    setRequestType(requestTypeValue: string) {
        self.requestType = requestTypeValue;
    },

    setPlotidBarcode(PlotidBarcodeValue: string) {
        self.PlotidBarcode = PlotidBarcodeValue;
    },

    setADBarcode(adBarCodeValue: string) {
        self.adBarCode = adBarCodeValue;
    },

    setPackage(packageValue: string) {
        self.package = packageValue;
    },

    setCountryOfOrigin(countryOfOriginValue: string) {
        self.countryOfOrigin = countryOfOriginValue;
    },

    setBrandName(brandNameValue: string) {
        self.brandName = brandNameValue;
    },

    setTradeName(tradeNameValue: string) {
        self.tradeName = tradeNameValue;
    },

    resetFormData() {
        self.barCode = "";
        self.adBarCode = "";
        self.package = "";
        self.countryOfOrigin = "";
        self.brandName = "";
        self.tradeName = "";
        self.tradeL = "";
        self.PlotidBarcode = "";
        self.requestType = "";
    },

    callToSearchProductEnquiryApi: flow(function* (isArabic: any, dropdownDataState) {
        try {
            let payload = {
                "Barcode": self.barCode?.trim(),
                "DMBarcode": self.adBarCode?.trim(),
                "CountryOfOrigin": self.countryOfOrigin?.trim(),
                "TradeName": self.tradeName?.trim(),
                "Brand": self.brandName?.trim(),
                "TL": self.tradeL ? self.tradeL?.trim() : "",
                "RequestType": dropdownDataState ? dropdownDataState : "Food",//Food, Farm or Cooked 
                "PlotId": self.PlotidBarcode ? self.PlotidBarcode?.trim() : ""
            }
            console.log('productSearchpayload', payload);
            let response: any = yield searchProducts(payload, isArabic);
            console.log('response_poroctenquiry', JSON.stringify(response));
            let productListResponse = toJS(response?.ListOfProducts?.Products);
            let brandsList: any = [
                InspectionChecklistAnswerModelBC.create({
                    answer: Strings[isArabic ? 'ar' : 'en'].productDetailsBC.allFilter,
                    default: '',
                })
            ];
            let countriesList: any = [
                InspectionChecklistAnswerModelBC.create({
                    answer: Strings[isArabic ? 'ar' : 'en'].productDetailsBC.allFilter,
                    default: '',
                })
            ];

            let productSearchList: any = [];
            // Create Product object and save data
            for (let index = 0; index < productListResponse?.length; index++) {
                const product = productListResponse[index];
                if (product) {
                    if (product?.Brand) {
                        // To avoid duplicates of brands
                        let isBrandPresent = brandsList?.find((tempBrand: any) => tempBrand?.default === product?.Brand);
                        if (!isBrandPresent) {
                            let brandItem = InspectionChecklistAnswerModelBC.create({
                                answer: product?.Brand,
                                default: product?.Brand,
                            });
                            brandsList?.push(brandItem);
                        }
                    }

                    if (product?.CountryOfOrigin) {
                        // To avoid duplicates of countries
                        let isCountryPresent = countriesList?.find((tempCountry: any) => tempCountry?.default === product?.CountryOfOrigin);
                        if (!isCountryPresent) {
                            let countryItem = InspectionChecklistAnswerModelBC.create({
                                answer: product?.CountryOfOrigin,
                                default: product?.CountryOfOrigin,
                            });
                            countriesList.push(countryItem);
                        }
                    }
                    let tempProduct = InspectionProductModelBC.create({
                        status: product?.Status,
                        barCode: product?.Barcode,
                        dMBarcode: product?.DMBarcode,
                        countryOfOrigin: product?.CountryOfOrigin,
                        subCategory: product?.SubCategory,
                        tradeName: product?.TradeName,
                        brand: product?.Brand,
                        packingType: product?.PackingType,
                        unit: product?.Unit,
                        weight: parseInt(product?.Weight),
                        productDescription: product?.Description,
                        hSCode: product?.HSCode,
                        productId: product?.ProductId,
                        attachments: product?.ListOfAttachments?.Attachments
                    });
                    productSearchList.push(tempProduct);
                    self.productSearchList = cloneDeep(productSearchList);
                }
            }
            // Store all the brands and countries in arrays for filtering
            self.listOfBrands = cloneDeep(brandsList);
            self.listOfCountries = cloneDeep(countriesList);

            return response;
        }
        catch (error) {
        }
    }),

})).views(self => ({

    getBarCode() {
        return self.barCode;
    },

    getADBarCode() {
        return self.adBarCode;
    },

    getPackage() {
        return self.package;
    },

    getCountryOfOrigin() {
        return self.countryOfOrigin;
    },

    getTradeL() {
        return self.tradeL;
    },

    getRequestType() {
        return self.requestType;
    },

    getPlotidBarcode() {
        return self.PlotidBarcode;
    },

    getBrandName() {
        return self.brandName;
    },

    getTradeName() {
        return self.tradeName;
    },

    getProductSearchList() {
        return self.productSearchList;
    },

    getListOfBrands() {
        return self.listOfBrands;
    },

    getListOfCountries() {
        return self.listOfCountries;
    },

    isCountryValidation(isArabic: boolean = false) {
        if (self?.brandName || self?.tradeName) {
            if (!self?.countryOfOrigin) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        }
        return false;
    },
    isTradeLValidation(isArabic: boolean = false) {
        if (self?.tradeName || self?.brandName) {
            if (!self?.tradeL) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        }
        return false;
    },
    isPlotIdValidation(isArabic: boolean = false) {
        if (self?.tradeName || self?.brandName) {
            if (!self?.PlotidBarcode) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        }
        return false;
    },

    isBrandValidation(isArabic: boolean = false) {
        if (self?.countryOfOrigin || self?.tradeName || self?.PlotidBarcode || self?.tradeL) {
            if (!self?.brandName) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        }
        return false;
    },

    isTradeValidation(isArabic: boolean = false) {
        if (self?.countryOfOrigin || self?.brandName || self?.PlotidBarcode || self?.tradeL) {
            if (!self?.tradeName) return isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR;
        }
        return false;
    },

    isFormDataHasValue(isAdBarCode: boolean) {
        if (isAdBarCode) {
            return self.barCode || self.countryOfOrigin || self?.PlotidBarcode || self?.tradeL || self.brandName || self.tradeName ? false : true;
        }
        else {
            return /* self.adBarCode || self?.PlotidBarcode || self?.tradeL || self.countryOfOrigin || self.brandName || self.tradeName ? false : */ true;
        }
    },

    isFormData() {
        return self?.barCode || self.adBarCode || (self.tradeName/* self.countryOfOrigin &&( self.brandName && self.tradeName) *//* &&self.PlotidBarcode&&self.tradeL */) ? false : true;
    },

    isBarCodeHasValue() {
        return self.barCode ? true : false;
    },

    isAdBarCodeHasValue() {
        return self.adBarCode ? true : false;
    },
    // isPlotidBarcodeHasValue() {
    //     return self.PlotidBarcode ? true : false;
    // },
    // isTradeLHasValue() {
    //     return self.tradeL ? true : false;
    // },
    isOtherFieldsDisabled() {
        return this.isAdBarCodeHasValue() || this.isBarCodeHasValue();
    },

}));

export default InspectionProductEnquiryModelADAFSA;