import {
    types,
    Instance,
    flow,
    cast,
} from 'mobx-state-tree';
import cloneDeep from 'lodash/cloneDeep';
import { ToastAndroid } from 'react-native';

// import dependencies 
import * as webServices from '../../services/WebServicesBC';
import * as apiHelpers from '../../services/InspectionApiHelperBC';
import * as utils from '../../utils';
import { modelNames } from '../../../config/config';
import { constants } from '../../../config/constants';
import Strings from '../../../config/strings';
import { RealmController } from '../../../database/RealmController';

// import models
import InspectionProductSrModelBC from '../inspectionProductSrBC/inspectionProductSrModelBC';
import InspectionProductRecallModelBC from '../inspectionProductRecallBC/inspectionProductRecallModelBC';
import InspectionAlertModelBC from '../inspectionAlertBC/inspectionAlertModelBC';
import InspectionProductModelBC from '../inspectionProductBC/inspectionProductModelBC';
import InspectionChecklistModelBC from '../inspectionChecklistBC/inspectionChecklistModelBC';
import InspectionChecklistAnswerModelBC from '../inspectionChecklistAnswerBC/inspectionChecklistAnswerModelBC';
import InspectionDeclarationSrModelBC from '../inspectionDeclarationSrBC/inspectionDeclarationSrModelBC';
import InspectionSampleResultModelBC from '../inspectionSampleResultBC/inspectionSampleResultBC';

let realm = RealmController.getRealmInstance();

export type InspectionDetailsStoreModelBC = Instance<typeof InspectionDetailsModelBC>

const InspectionDetailsModelBC = types.model(modelNames.InspectionDetailsModelBC, {

    inspectionNumber: types.maybeNull(types.string),
    status: types.maybeNull(types.string),
    inProgress: types.maybeNull(types.string),
    listOfProducts: types.maybeNull(types.array(InspectionProductModelBC)),
    serviceRequest: types.maybeNull(InspectionProductSrModelBC),
    recallActivity: types.maybeNull(InspectionProductRecallModelBC),
    selectedProduct: types.maybeNull(InspectionProductModelBC),
    businessActivity: types.maybeNull(types.string),
    listOfBusinessActivities: types.maybeNull(types.array(types.string)),
    srDeclarationList: types.maybeNull(types.array(InspectionDeclarationSrModelBC)),

    // To handle bulk inspection
    bulkProductsList: types.maybeNull(types.array(InspectionProductModelBC)),

    // To handle filter options
    listOfBrands: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),
    listOfCountries: types.maybeNull(types.array(InspectionChecklistAnswerModelBC)),

    // To handle Transfer Shipment
    transferReason: types.maybeNull(InspectionChecklistAnswerModelBC),
    transferRemarks: types.maybeNull(types.string),
    goodsDescription: types.maybeNull(types.string),
    zadNumber: types.maybeNull(types.string),
    transferEmirate: types.maybeNull(InspectionChecklistAnswerModelBC),

    // To handle timer for inspection
    isInspectionStarted: types.maybeNull(types.boolean),
    inspectionElapsedTime: types.maybeNull(types.string),
    inspectionElapsedTimeMs: types.maybeNull(types.number),

}).actions(self => ({

    setInspectionNumber(inspectionNumber: string) {
        self.inspectionNumber = inspectionNumber;
    },

    resetSelectedProduct() {
        self.selectedProduct = cast({});
    },

    // Reset products data to empty for each inspection
    resetProductsData() {
        self.listOfProducts = cast([]);
        self.bulkProductsList = cast([]);
        self.listOfCountries = cast([]);
        self.listOfBrands = cast([]);
        self.inspectionNumber = "";
        self.recallActivity = cast({});
        self.serviceRequest = cast({});
        self.selectedProduct = cast({});
        self.listOfBusinessActivities = cast([]);
        self.srDeclarationList = cast([]);
    },

    resetBulkProductsList() {
        self.bulkProductsList = cast([]);
    },

    resetProductsList() {
        self.listOfProducts = cast([]);
    },

    setSelectedProduct: flow(function* (selectedProduct: any) {
        try {
            // Store the param in local variable to manipulate
            let tempSelectedProduct: any = selectedProduct;
            // Get product details from DB
            let productDb: any = RealmController.getProductByIdBC(realm, self.inspectionNumber!, selectedProduct?.productId!);
            if (productDb?.listOfAlerts?.length) {
                // If alert answers were changed earlier, populate them on the UI from database
                tempSelectedProduct?.listOfAlerts?.map((tempAlert: any) => {
                    productDb?.listOfAlerts?.map((tempAlertDb: any) => {
                        if (tempAlert?.alertId === tempAlertDb?.alertId) {
                            tempAlert.alertAnswer = tempAlertDb?.alertAnswer;
                        }
                        return tempAlert;
                    });
                });
            }
            if (productDb?.listOfChecklist?.length) {
                // If checklist status were changed earlier, populate them on the UI from database
                tempSelectedProduct?.listOfChecklist?.map((tempChecklist: any) => {
                    productDb?.listOfChecklist?.map((tempChecklistDb: any) => {
                        if (tempChecklist?.name === tempChecklistDb?.name) {
                            tempChecklist.status = tempChecklistDb?.status;
                        }
                        return tempChecklist;
                    });
                });
            }
            // Assign contravention from db if it was updated by user earlier
            if (productDb?.inspectionContravention?.default) {
                tempSelectedProduct.inspectionContravention = InspectionChecklistAnswerModelBC.create({
                    answer: productDb?.inspectionContravention?.answer,
                    default: productDb?.inspectionContravention?.default
                });
            }
            // Assign final status from db if it was updated by user earlier
            if (productDb?.inspectionFinalStatus?.default) {
                tempSelectedProduct.inspectionFinalStatus = InspectionChecklistAnswerModelBC.create({
                    answer: productDb?.inspectionFinalStatus?.answer,
                    default: productDb?.inspectionFinalStatus?.default
                });
            }
            // Assign remarks from db if it was updated by user earlier
            if (productDb?.updateRemarks?.default) {
                tempSelectedProduct.updateRemarks = InspectionChecklistAnswerModelBC.create({
                    answer: productDb?.updateRemarks?.answer,
                    default: productDb?.updateRemarks?.default
                });
            }
            // save chosen product using cloning
            self.selectedProduct = cloneDeep(tempSelectedProduct);
        }
        catch (e) {
        }
    }),

    setInspectionStarted(started: boolean) {
        self.isInspectionStarted = started;
    },

    updateInspectionElapsedTime(time: string) {
        self.inspectionElapsedTime = time;
    },

    updateInspectionElapsedTimeMs(time: number) {
        self.inspectionElapsedTimeMs = time;
        RealmController.updateInspectionTimeBC(realm, self.inspectionNumber!, time);
    },

    // Restart Inspection timer for each Task
    resetInspectionTimer() {
        self.inspectionElapsedTimeMs = 0;
        self.inspectionElapsedTime = '';
        self.isInspectionStarted = false;
    },

    resetTransferData() {
        self.transferRemarks = '';
        self.goodsDescription = '';
        self.zadNumber = '';
        self.transferReason = cast({});
        self.transferEmirate = cast({});
    },

    // Add a new product to the bulk list
    addProductForBulkInspection(product: any) {
        self.bulkProductsList![self.bulkProductsList?.length!] = cloneDeep(product);
    },

    // Remove existing product from list by finding the index
    removeProductFromBulkList(product: any) {
        let indexOfBulkProduct = self.bulkProductsList?.findIndex(tempProduct => tempProduct?.productId === product?.productId);
        indexOfBulkProduct !== -1 && self.bulkProductsList && self.bulkProductsList.splice(indexOfBulkProduct!, 1);
    },

    addProductsToBulkList(productsList: any) {
        // TODO: Update when requested from BA
        // Filter out transfer initiated and grant released products
        // let tempProductsList = productsList?.filter((tempProduct: any) =>
        //     !utils.matchSubString(tempProduct?.productStatus?.default, constants.CHECKLIST_STATUS.GRANT_RELEASED) &&
        //     !utils.matchSubString(tempProduct?.productStatus?.default, constants.CHECKLIST_STATUS.RETURNED) &&
        //     !utils.matchSubString(tempProduct?.productStatus?.default, constants.CHECKLIST_STATUS.DISPOSAL_LETTER_ISSUED) &&
        //     !utils.matchSubString(tempProduct?.productStatus?.default, constants.CHECKLIST_STATUS.TRANSFER_INITIATED));
        self.bulkProductsList = cloneDeep(productsList);
    },

    updateTransferReason(description: string, name: string) {
        try {
            self.transferReason = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            })
        }
        catch (error) {
            console.log(error)
        }
    },

    updateTransferRemarks(remarks: string) {
        self.transferRemarks = remarks;
    },

    updateZadNumber(number: string) {
        self.zadNumber = number;
    },

    updateGoodsDescription(desc: string) {
        self.goodsDescription = desc;
    },

    updateTransferEmirate(description: string, name: string) {
        try {
            self.transferEmirate = InspectionChecklistAnswerModelBC.create({
                answer: description,
                default: name
            })
        }
        catch (error) {
            console.log(error)
        }
    },

    callInspectionDetailsApi: flow(function* (payload: any, isArabic: boolean = false, saveToDb: boolean = false) {
        try {
            let response: any = yield webServices.getInspectionDetails(payload, isArabic);
            self.inspectionNumber = response?.ListOfInspection?.Inspection?.InspectionNumber;
            self.businessActivity = response?.ListOfInspection?.Inspection?.BusinessActivity;
            self.status = response?.ListOfInspection?.Inspection?.Status;
            self.inProgress = response?.ListOfInspection?.Inspection?.InProgressFlag;

            // Retrieve the inspection data from local database to populate user's last actions
            let dbData = RealmController.getInspectionByIdBC(realm, self.inspectionNumber!);
            let inspectionFromDb = dbData && dbData['0'] ? dbData['0'] : {};

            self.inspectionElapsedTimeMs = inspectionFromDb?.inspectionElapsedTimeMs || self.inspectionElapsedTimeMs;

            // Create SR object and save data
            if (response?.ListOfInspection?.Inspection?.SR) {
                let serviceRequest = response?.ListOfInspection?.Inspection?.SR;
                self.serviceRequest = InspectionProductSrModelBC.create({
                    arrivalDate:serviceRequest.ArrivalDate,
                    requestDate: serviceRequest?.RequestDate,
                    accountName: serviceRequest?.Account,
                    srType: serviceRequest?.SRType,
                    srStatus: serviceRequest?.SRStatus,
                    transferRequestFlag: serviceRequest?.TransferRequestFlg,
                    srNum: serviceRequest?.SRNum,
                    srId: serviceRequest?.SRId,
                    destinationEmirate: serviceRequest?.DestinationEmirate,
                    eServiceNumber: serviceRequest?.eServiceNo,
                    poe: serviceRequest?.POE,
                    customsDeclaration: serviceRequest?.DeclarationNum,
                    accountActivity: serviceRequest?.AccountActivity,
                    zadRefNumber: serviceRequest?.ZADRefNum,
                    BLInvoice:serviceRequest?.BLInvoice,
                    BLInvoiceDate:serviceRequest?.BLInvoiceDate,
                    TruckNum:serviceRequest?.TruckNum,
                    ImporterCode:serviceRequest?.ImporterCode,
                    NCSFlag:serviceRequest?.NCSFlag,
                    CCFlag:serviceRequest?.CCFlag,
                    relatedSrNumber: serviceRequest?.ListofRelatedSR?.RelatedSR?.length ? serviceRequest?.ListofRelatedSR?.RelatedSR[0]?.SRNumber : null,
                    relatedSrStatus: serviceRequest?.ListofRelatedSR?.RelatedSR?.length ? serviceRequest?.ListofRelatedSR?.RelatedSR[0]?.Status : null
                });
            }

            // Create RecallActivity object and save data
            if (response?.ListOfInspection?.Inspection?.ListofRecallActivity) {
                let recallActivity = response?.ListOfInspection?.Inspection?.ListofRecallActivity?.RecallActivity;
                self.recallActivity = InspectionProductRecallModelBC.create({
                    recallQuantity: recallActivity?.RecallQuantity,
                    recallUnit: recallActivity?.Unit
                });
            }

            let products = response?.ListOfInspection?.Inspection?.ListofProducts?.Products;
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

            // Create Product object and save data
            for (let index = 0; index < products?.length; index++) {
                let product = products[index];
                let alertList = [];
                let checklistList = [];
                let sampleResultList = [];
                let finalStatus = null;
                let finalStatusToShow = null;
                let contravention = null;
                let remarks = null;
                let contraventionToShow = null;
                let remarksToShow = null;

                if (product) {
                    // If inspection is available in DB and has some products, retreive matching product to populate data
                    let productFromDb = (inspectionFromDb && inspectionFromDb?.listOfProducts?.length && inspectionFromDb?.listOfProducts?.find((productDb: any) => productDb?.productId === product?.ProductId)) ?? {};
                    let alerts = product?.ListofAlerts?.Alerts;
                    let checklists = product?.ListofChecklist?.CheckList;
                    let sampleResults = product?.ListofSamples?.Sample;

                    // Creating a brands list to maintain an array for filtering products with only available brands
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

                    // Creating a countries list to maintain an array for filtering products with only available countries
                    if (product?.CountryofOrigin) {
                        // To avoid duplicates of countries
                        let isCountryPresent = countriesList?.find((tempCountry: any) => tempCountry?.default === product?.CountryofOrigin);
                        if (!isCountryPresent) {
                            let countryItem = InspectionChecklistAnswerModelBC.create({
                                answer: product?.CountryofOrigin,
                                default: product?.CountryofOrigin,
                            });
                            countriesList.push(countryItem);
                        }
                    }

                    // Create Alert object and save data
                    if (alerts) {
                        for (let index = 0; index < alerts?.length; index++) {
                            let alert = alerts[index];
                            // If product is available in DB and has some alerts, retreive matching alert to populate data
                            let alertFromDb = (productFromDb && productFromDb?.listOfAlerts?.length && productFromDb?.listOfAlerts?.find((alertDb: any) => alertDb?.alertId === alert?.AlertId)) ?? {};
                            let tempAlert = InspectionAlertModelBC.create({
                                alertComments: alert?.AlertComments,
                                alertDescription: alert?.AlertDescription,
                                alertId: alert?.AlertId,
                                alertNumber: alert?.AlertNumber,
                                alertType: alert?.AlertType,
                                channel: alert?.Channel,
                                name: alert?.Name,
                                productId: alert?.ProductId,
                                sRId: alert?.SRId,
                                alertEndDate: alert?.AlertEndDate,
                                alertSourceType: alert?.AlertSourceType,
                                // Set the answer from DB if applicable
                                alertAnswer: alertFromDb?.alertAnswer || null
                            });
                            alertList.push(tempAlert);
                        }
                    }

                    // Create checklist object and save data
                    if (checklists) {
                        for (let index = 0; index < checklists?.length; index++) {
                            let checklist = checklists[index];
                            // If product is available in DB and has some checklists, retreive matching checklist to populate data
                            let checklistFromDb = (productFromDb && productFromDb?.listOfChecklist?.length && productFromDb?.listOfChecklist?.find((checklistDb: any) => checklistDb?.name === checklist?.Name)) ?? {};
                            let answersList = [];
                            let answers = checklist?.ListofAnswers?.Answers;
                            if (answers) {
                                for (let index = 0; index < answers?.length; index++) {
                                    const answer = answers[index];
                                    let tempAnswer = InspectionChecklistAnswerModelBC.create({
                                        answer: answer?.Answer,
                                        default: answer?.Default,
                                    });
                                    answersList.push(tempAnswer);
                                }
                            }
                            let tempChecklist = InspectionChecklistModelBC.create({
                                name: checklist?.Name,
                                nameARA: checklist?.NameARA,
                                // Set the answer from DB if applicable
                                status: checklistFromDb?.status || checklist?.Status || null,
                                listOfAnswers: answersList,
                                // Result will show the API received value in Review screen
                                result: checklist?.Status
                            });
                            checklistList.push(tempChecklist);
                        }
                    }

                    // Create Sample Results object and save data
                    if (sampleResults) {
                        for (let index = 0; index < sampleResults?.length; index++) {
                            let sample = sampleResults[index];
                            let tempSample = InspectionSampleResultModelBC.create({
                                finalResult: sample?.FinalResult,
                                limsNumber: sample?.LIMSNumber,
                                sampleId: sample?.SampleId,
                                sampleCode: sample?.SampleRefNumber,
                                reason: sample?.SamplingReason
                            });
                            sampleResultList.push(tempSample);
                        }
                    }

                    finalStatus = InspectionChecklistAnswerModelBC.create({
                        answer: productFromDb?.inspectionFinalStatus?.answer || product?.ProductAction || null,
                        default: productFromDb?.inspectionFinalStatus?.default || product?.ProductAction || null
                    });
                    
                    remarks = InspectionChecklistAnswerModelBC.create({
                        answer: productFromDb?.updateRemarks?.answer || product?.Remarks || null,
                        default: productFromDb?.updateRemarks?.default || product?.Remarks || null
                    });
                    
                    contravention = InspectionChecklistAnswerModelBC.create({
                        answer: productFromDb?.inspectionContravention?.answer || product?.Contravention || null,
                        default: productFromDb?.inspectionContravention?.default || product?.Contravention || null
                    });

                    // This is just to show on UI, it will not be populated in the dropdrown in confirmation screen
                    finalStatusToShow = InspectionChecklistAnswerModelBC.create({
                        answer: product?.ProductAction,
                        default: product?.ProductAction,
                    });

                    remarksToShow = InspectionChecklistAnswerModelBC.create({
                        answer: product?.Remarks,
                        default: product?.Remarks,
                    });

                    contraventionToShow = InspectionChecklistAnswerModelBC.create({
                        answer: product?.Contravention,
                        default: product?.Contravention,
                    });

                    // Save all the data on product index using deep copy
                    let tempProduct = InspectionProductModelBC.create({
                        id: product?.Id,
                        productId: product?.ProductId,
                        channel: product?.Chanel,
                        dMBarcode: product?.DMBarcode,
                        expiryDate: product?.ExpiryDate,
                        internationalBarcode: (product?.InternationalBarcode)?.toString(),
                        packageSize: product?.PackageSize,
                        packageType: product?.PackageType,
                        packingType: product?.PackingType,
                        productDescription: product?.ProductDescription,
                        productionDate: product?.ProductionDate,
                        quantity: product?.Quantity,
                        riskLevel: product?.RiskLevel,
                        sPCode: product?.SPCode,
                        unit: product?.Unit,
                        weight: product?.Weight,
                        brand: product?.Brand,
                        countryOfOrigin: product?.CountryofOrigin,
                        tradeName: product?.TradeName,
                        isSampled: utils.isProductFinalized(product?.SampleSubmittedFlag) || null, // returns (Y/N) similar to finalizeFlag
                        listOfAlerts: alertList,
                        listOfChecklist: checklistList,
                        listOfSamples: sampleResultList,
                        isFinalized: utils.isProductFinalized(product?.InspectedFlag) || null,
                        inspectionContravention: contravention,
                        updateRemarks: remarks,
                        inspectionFinalStatus: finalStatus,
                        productStatus: finalStatusToShow,
                        updateRemarksToShow: remarksToShow,
                        inspectionContraventionToShow: contraventionToShow,
                        inspectionResult: product?.InspectionResult,
                        // Get sequence to sort products based on priority
                        sequence: utils.getProductSequence(alertList?.length > 0, product?.Chanel)
                    });

                    self.listOfProducts![index] = cloneDeep(tempProduct);
                }
            }
            // Store all the brands and countries in arrays for filtering
            self.listOfBrands = cloneDeep(brandsList);
            self.listOfCountries = cloneDeep(countriesList);

            if (saveToDb) {
                // Store the inspection data in local database to maintain user actions
                RealmController.updateOrCreateInspectionBC(realm, {
                    inspectionNumber: self.inspectionNumber,
                    inspectionElapsedTimeMs: self.inspectionElapsedTimeMs,
                    listOfProducts: self.listOfProducts
                });
            }

            return response;
        }
        catch (e) {
            console.log(e)
        }
    }),

    callInspectionUpdateApi: flow(function* (inspectorId: string = '', inspectorName: string = '', bulkProducts: any = undefined, isCompleteInspection: boolean, isArabic: boolean = false, isUpdateInProgress: boolean = false) {

        let inspectionTimeDuration = self.inspectionElapsedTime
        
        try {
            let payload = apiHelpers.prepareUpdateInspectionPayload(
                inspectorId, inspectorName, self.inspectionNumber!,
                isCompleteInspection ? constants.COMPLETED_STATUS_VALUE : constants.ACKNOWLEDGED_STATUS_VALUE,
                // If bulk products received else use the selected product
                // If complete inspection, then products not needed
                isCompleteInspection ? [] :
                    bulkProducts && bulkProducts.length > 0 ? bulkProducts : [self.selectedProduct],
                isCompleteInspection, self.selectedProduct?.isGrantReleased() || false,
                undefined, undefined, undefined, isUpdateInProgress, inspectionTimeDuration
            );
            // If finalize the inspection, then delete the record from database
            if (isCompleteInspection) {
                RealmController.deleteInspectionBC(realm, self.inspectionNumber!);
            }
            // Else update the inspection in database
            else {
                RealmController.updateInspectionTimeBC(realm, self.inspectionNumber!, self.inspectionElapsedTimeMs!);
            }
            let response: any = yield webServices.updateInspectionDetails(payload, isCompleteInspection, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    callRecallProductApi: flow(function* (isArabic: boolean, quantity: any = 0, unit: any = '') {
        try {
            let payload = apiHelpers.prepareUpdateProductRecallPayload(quantity, unit, self.inspectionNumber);
            let response: any = yield webServices.updateRecallProduct(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
        }
    }),

    callProductComplianceHistoryApi: flow(function* (isArabic: boolean, productId: any) {
        try {
            let response: any = yield webServices.getProductComplianceHistory(productId || self.selectedProduct?.productId, isArabic);
            // let response = res;
            let history = response?.Product?.ComplianceHistory;
            self.selectedProduct!.setComplianceHistory(history);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
        }
    }),

    callUndertakingApi: flow(function* (isArabic: any, data: any) {
        try {
            let payload = apiHelpers.prepareUndertakingPayload(self.serviceRequest?.eServiceNumber || "", self.serviceRequest?.srId || "", data);
            let response: any = yield webServices.undertakingInspection(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    callInspectionTransferApi: flow(function* (inspectorId: string = '', inspectorName: string = '', productsList: any = undefined, isCompleteShipment: boolean, isWarehouse: boolean, isArabic: boolean = false) {
        try {
            let payload = apiHelpers.prepareTransferShipmentPayload(
                inspectorId, inspectorName, self.inspectionNumber!, productsList,
                self.goodsDescription || "", self.transferRemarks || "", self.zadNumber || "", self.transferReason?.default || "",
                self.serviceRequest?.isTransferRequired() && self.serviceRequest?.destinationEmirate ? self.serviceRequest?.destinationEmirate : self.transferEmirate?.default || "",
                isCompleteShipment, isWarehouse
            );
            let response: any = yield webServices.transferShipment(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    callBusinessActivityApi: flow(function* (licenseCode: any, isArabic: boolean) {
        try {
            // If license code is available, call the API only then
            if (licenseCode) {
                let payload = apiHelpers.prepareBusinessActivitiesPayload(licenseCode);
                let response: any = yield webServices.getBusinessActivities(payload, isArabic);
                let accountsArray: Array<any> = response?.GetChildBusinessActvities?.Account;
                for (let index = 0; index < accountsArray?.length; index++) {
                    let element: Array<any> = accountsArray[index]?.ListOfAdfcaActionAccount?.AdfcaActionAccount;
                    if (element?.length) element?.map((item: any) => self.listOfBusinessActivities!.push(item?.Description));
                }
                return response;
            }
        }
        catch (error) {
            // Catch already handled in API integration method
        }
    }),

    callSrDeclarationApi: flow(function* (isArabic: boolean, includeAttachment: string = "N") {
        try {
            let srReference = self.serviceRequest?.relatedSrNumber;
            // If SR Reference is available, call the API only then
            if (srReference) {
                let response: any = yield webServices.getSrDeclarationData(srReference, includeAttachment, isArabic);
                let srArray: Array<any> = response?.ListOfAdafsaFiemsServiceRequest;
                let srData: any = [];
                srArray.forEach(element => {
                    srData.push(InspectionDeclarationSrModelBC.create({
                        srNumber: element?.SRNumber,
                        importerName: isArabic ? element?.ImporterARAName : element?.ImporterENGName,
                        shipmentOrigin: element?.ShipmentOrigin,
                        billType: element?.BillType,
                        quantity: element?.Quantity,
                        weight: element?.Weight,
                        jobNumber: element?.JobNumber,
                        entryBorder: element?.PortBorderOfEntry,
                        id: element?.Id,
                        acknowledgeTime: element?.AckDate,
                        estimatedClosingTime: element?.EstCloseTime,
                        rejectReason: element?.RejectReason,
                        summary: element?.Summary
                    }));
                });
                self.srDeclarationList! = cloneDeep(srData);
                return response;
            }
            else {
                ToastAndroid.show(isArabic ? Strings.ar.taskDetailsBC.srDeclarationError : Strings.en.taskDetailsBC.srDeclarationError, ToastAndroid.LONG);
            }
        }
        catch (error) {
            ToastAndroid.show(isArabic ? Strings.ar.taskDetailsBC.srDeclarationError : Strings.en.taskDetailsBC.srDeclarationError, ToastAndroid.LONG);
        }
    }),

    updateNocApi: flow(function* (isArabic: any, nocNumber: string) {
        try {
            let payload = apiHelpers.prepareNocUpdatePayload(self.serviceRequest?.srId || "", nocNumber);
            let response: any = yield webServices.updateTransferNoc(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    updateReturnForReasonApi: flow(function* (srId:string, type:string, summary:string, isArabic: boolean,) {

        try {
            let payload = apiHelpers.prepareReturnForReasonPayload(srId, type, summary);
            let response: any = yield webServices.returnForReason(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    downloadReviewReportSrInformation: flow(function* (devSRNumber:any, isArabic: boolean,) {
        try {
            let response: any = yield webServices.downloadReviewReportSrInformation(devSRNumber, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),


    updateCustomsStatusApi: flow(function* (isArabic: any, status: string, reason: string = '', summary: string = '', InspectorName: string, InspectorId: string) {
        try {
            let payload = apiHelpers.prepareCustomsStatusUpdatePayload(self.srDeclarationList?.length && self.srDeclarationList[0]?.id || "", status, reason, summary, InspectorName, InspectorId);
            let response: any = yield webServices.updateCustomsStatus(payload, isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

    linkDeclarationApi: flow(function* (isArabic: any, customsNumber: string) {
        try {
            let response: any = yield webServices.linkDeclaration(customsNumber, self.serviceRequest?.srId || "", isArabic);
            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

})).views(self => ({

    getInspectionNumber() {
        return self.inspectionNumber;
    },

    getProductsList() {
        return self.listOfProducts;
    },

    getSelectedProduct() {
        return self.selectedProduct;
    },

    getSrData() {
        return self.serviceRequest;
    },

    getRecallData() {
        return self.recallActivity;
    },

    // To filter products from the previously filtered list based on the applied filters
    filterProductList(filteredProductList: Array<any>, filterValue: string, filterType: string) {
        return filteredProductList?.filter((item: any) => {
            switch (filterType) {
                case constants.PRODUCT_FILTER_TYPES.CHANNEL:
                    return utils.matchSubString(item?.channel || "", filterValue);
                case constants.PRODUCT_FILTER_TYPES.BRAND:
                    return utils.matchSubString(item?.brand || "", filterValue);
                case constants.PRODUCT_FILTER_TYPES.COUNTRY:
                    return utils.matchSubString(item?.countryOfOrigin || "", filterValue);
                case constants.PRODUCT_FILTER_TYPES.ALERT:
                    return utils.matchSubString(constants.FILTER_YES, filterValue) ? item.listOfAlerts?.length! > 0 : item.listOfAlerts?.length! === 0;
                case constants.PRODUCT_FILTER_TYPES.SEARCH:
                    return utils.matchSubString(item?.internationalBarcode?.toString() || "", filterValue) || utils.matchSubString(item?.dMBarcode || "", filterValue) || utils.matchSubString(item?.productStatus?.answer || "", filterValue);
            }
        });
    },

    // Filter products based on a search key
    getFilteredProducts(appliedFilters: Array<any> = [], productList: Array<any> = []) {
        let dataList = productList?.length > 0 ? productList : self.listOfProducts;
        if (appliedFilters?.length) {
            let filtersCount = 0;
            let filteredList: any = dataList;
            appliedFilters?.map((filter: any) => {
                if (filter?.value) {
                    filtersCount += 1;
                    // Update list to include other products as well where filters match
                    filteredList = this.filterProductList(filteredList, filter?.value, filter?.type);
                }
            });
            return filtersCount > 0 ? utils.sortProducts(filteredList) : utils.sortProducts(dataList!);
        }
        return utils.sortProducts(dataList!);
    },

    getInspectionStarted() {
        return self.isInspectionStarted;
    },

    getInspectionElapsedTime() {
        return self.inspectionElapsedTime;
    },

    getInspectionElapsedTimeMs() {
        return self.inspectionElapsedTimeMs;
    },

    // To disable/enable the button for completing inspection
    isAllProductsInspected() {
        let allInspected = true;
        self.listOfProducts?.map((item: any) => {
            if (!item?.getIsFinalized() && !item?.isTransferInitiated()) {
                allInspected = false;
                return;
            }
        });
        return allInspected;
    },

    // To disable/enable the button for completing inspection
    isAnyProductsInspected() {
        return !self.listOfProducts?.length || self.listOfProducts?.filter((item: any) => item?.getIsFinalized() || item?.isTransferInitiated())?.length! > 0;
    },

    getBulkProductsList() {
        return self.bulkProductsList;
    },

    isBulkProductListItem(product: any) {
        // If received product is in the list, then return true
        return self.bulkProductsList && self.bulkProductsList?.find((tempProduct: any) => tempProduct?.productId === product?.productId) !== undefined;
    },

    getListOfBrands() {
        return self.listOfBrands;
    },

    getListOfCountries() {
        return self.listOfCountries;
    },

    getTransferReason() {
        return self.transferReason;
    },

    getTransferRemarks() {
        return self.transferRemarks;
    },

    getGoodsDescription() {
        return self.goodsDescription;
    },

    getZadNumber() {
        return self.zadNumber;
    },

    getTransferEmirate() {
        return self.transferEmirate;
    },

    isTransferCompleteDisabled() {
        // If transfer flag is no and emirate is not selected, then disable the button
        return !self.transferReason?.answer || !self.transferRemarks || !self.goodsDescription || (!self.serviceRequest?.isTransferRequired() && !self.transferEmirate?.answer);
    },

    showBulkButton() {
        return this.getBulkProductsList()?.length! > 0;
    },

    isUndertakingDisabled() {
        // Undertaking will be disabled for Export, Recall tasks & Undertaking Required SR status
        return utils.matchSubString(self.serviceRequest?.srType!, constants.SR_STATUS.EXPORT) ||
            utils.matchSubString(self.serviceRequest?.srStatus!, constants.CHECKLIST_STATUS.UNDERTAKING_REQUIRED) ||
            utils.matchSubString(self.serviceRequest?.srType!, constants.RECALL_TASK) ||
            utils.matchSubString(self.serviceRequest?.srStatus!, constants.CHECKLIST_STATUS.CLOSED);
    },

    isTransferOrBulkDisabled(productsList?: any) {
        // Disable Transfer Shipment if any Grant Released/Transfer Initiated products
        let tempProductsList: any = productsList && productsList?.length ? productsList : self.listOfProducts;
        return tempProductsList?.find((tempProduct: any) => tempProduct?.isGrantReleased() || tempProduct?.isTransferInitiated() || tempProduct?.isReturned() || tempProduct?.isDisposalLetterIssued());
    },

    getFilteredBulkList(productsList: any) {
        return productsList?.filter((tempProduct: any) => !tempProduct?.isGrantReleased() && !tempProduct?.isTransferInitiated() && !tempProduct?.isReturned() && !tempProduct?.isDisposalLetterIssued());
    }

}));

export default InspectionDetailsModelBC;