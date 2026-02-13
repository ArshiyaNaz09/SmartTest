import { constants } from "../../config/constants";
import { getFormattedDate } from "../utils";

// To be used for Transfer Shipment, Update Inspection, Complete Inspection, & Bulk (Transfer, Update)
export const prepareProductsPayload = (products: any, isFinalStatusGranted: boolean, transferData: any = undefined, isCompleteShipment: boolean = false, isWarehouse: boolean = false, isUpdateInProgress: boolean = false) => {
    let productsPayload: any[] = [];
    products?.forEach((element: any) => {
        let tempProduct = {
            "InitiateTransferFlag": transferData ? (isWarehouse ? "N" : isCompleteShipment ? "N" : "Y") : undefined,
            "MovetoWarehouse": transferData ? (isWarehouse ? "Y" : "N") : undefined,
            "InspectedFlag": transferData ? (element?.isFinalized ? "Y" : "N") : isUpdateInProgress ? "N" : "Y", // This flag is required to pass to inform server that inspection has been updated and finalized
            "DMBarcode": element?.dMBarcode,
            "InternationalBarcode": element?.internationalBarcode,
            "Id": element?.id,
            "Brand": element?.brand,
            "ProductId": element?.productId,
            "Contravention": transferData || isFinalStatusGranted ? undefined : element?.inspectionContravention?.default,
            "Remarks": transferData ? undefined : element?.updateRemarks?.default,
            "ProductAction": transferData ? element?.productStatus?.answer : element?.inspectionFinalStatus?.default || element?.productStatus?.answer,
            "ExpiryDate": element?.expiryDate ? getFormattedDate(element?.expiryDate, constants.SIEBEL_DEFAULT_DATE_FORMAT) : undefined,
            "ProductionDate": element?.productionDate ? getFormattedDate(element?.productionDate, constants.SIEBEL_DEFAULT_DATE_FORMAT) : undefined,
            "InspectionResult": element?.inspectionResult,
            "ListofChecklist": {
                "CheckList": prepareChecklistPayload(element?.listOfChecklist)
            }
        };
        productsPayload.push(tempProduct);
    });
    return productsPayload;
};

export const prepareChecklistPayload = (checklists: any) => {
    let checklistPayload: { Name: any; Status: any; }[] = [];
    checklists?.forEach((element: any) => {
        let tempChecklist = {
            "Name": element?.name,
            "Status": element?.status
        };
        checklistPayload.push(tempChecklist);
    });
    return checklistPayload;
};

// Same API is being used for completing the inspection where products will not be passed
export const prepareUpdateInspectionPayload = (inspectorId: string, inspectorName: string, reference: string, status: string, products: any, isCompleteInspection: boolean, isFinalStatusGranted: boolean, transferData: any = undefined, isCompleteShipment: boolean = false, isWarehouse: boolean = false, isUpdateInProgress: boolean = false, inspectionTimeDuration: string | null) => {
    return {
        "ListOfInspection": {
            "Inspection": {
                ...transferData,
                "InProgressFlag": "Y", // To mark the inspection as in progress
                "InspectionNumber": reference,
                "Status": status,
                "InspectionTime" : inspectionTimeDuration,
                "ActualInspectionDate": getFormattedDate(new Date() as any, constants.DATE_TIME_FORMAT_ACKNOWLEDGE),
                "Longitude": "",
                "Latitude": "",
                "IdNumber": inspectorId,
                "Contact": inspectorName,
                "Phone": "",
                "ListofProducts": isCompleteInspection ? undefined : {
                    "Products": prepareProductsPayload(products, isFinalStatusGranted, transferData, isCompleteShipment, isWarehouse, isUpdateInProgress)
                }
            }
        }
    }
};

export const prepareTransferShipmentPayload = (inspectorId: string, inspectorName: string, reference: string, products: any, goodsDescription: string, remarks: string, zadNumber: string, reason: string, emirate: string, isCompleteShipment: boolean, isWarehouse: boolean) => {
    const transferData : any = {
        "TransfershipmentMobile": isWarehouse ? "N" : "Y",
        "FullConsignmentShipmentMobile": isWarehouse ? "N" : isCompleteShipment ? "Y" : "N",
        "PatialConsignmentShipmentMobile": isWarehouse ? "N" : isCompleteShipment ? "N" : "Y",
    };
    return {
        "GoodsDesc": goodsDescription,
        "TransferRemarks": remarks,
        "TransferReason": reason,
        "DestEmirate": isWarehouse ? undefined : emirate,
        "ZADRefNumber": zadNumber,
        "TransferRequest": isWarehouse ? "N" : "Y",
        "WarehouseFlag": isWarehouse ? "Y" : "N",
        ...prepareUpdateInspectionPayload(inspectorId, inspectorName, reference, constants.ACKNOWLEDGED_STATUS_VALUE, products, false, false, transferData, isCompleteShipment, isWarehouse, false, "")
    }
};

export const prepareCreateSamplePayload = (inspectorId: string, inspectorName: string, inspectionNumber: string, productBarcode: string, quantity: number, reason: string) => {
    return {
        "InspectorName": inspectorName,
        "InspectorId": inspectorId,
        "ProductCode": productBarcode,
        "SampleReceivedCondition": "",
        "Reason": reason,
        "InspectionNo": inspectionNumber,
        "Quantity": quantity
    }
};

export const prepareUpdateProductRecallPayload = (quantity: string, unit: any, inspectionNumber: any) => {
    return {
        "RecallQuantity": quantity,
        "RecallUnit": unit,
        "InspectionId": inspectionNumber
    };
};

export const prepareUndertakingReasons = (parentFlag: any, reasons: any) => {
    let reasonsData = {};
    reasons?.map((tempReason: any) => {
        // Assign child level flag for Financial/Normal Undertaking
        // API expects flag name with order number, hence appending sequence with flag name for children
        if (parentFlag === constants.UNDERTAKING_FINANCIAL_FLAG) reasonsData = { ...reasonsData, ["FUTFlag" + tempReason?.sequence]: tempReason?.isSelected ? "Y" : "N" };
        else if (parentFlag === constants.UNDERTAKING_NORMAL_FLAG) reasonsData = { ...reasonsData, ["NUTFlag" + tempReason?.sequence]: tempReason?.isSelected ? "Y" : "N" };
        return reasonsData;
    });
    return reasonsData;
};

export const prepareUndertakingPayload = (eServiceNumber: string, srId: string, data: any) => {
    let undertakingPayload: any = {
        "eServiceNo": eServiceNumber,
        "Id": srId,
        // Take Final flag from data separately whether its selected or not as its a mandatory param
        "UTFinalFlag": data?.find((tempData: any) => tempData?.flagName === constants.UNDERTAKING_FINALIZE_FLAG && tempData?.isSelected) ? "Y" : "N"
    };
    data?.map((tempType: any) => {
        undertakingPayload = {
            ...undertakingPayload,
            [tempType?.flagName]: tempType?.isSelected ? "Y" : "N", // Assign parent level flag for Financial/Normal Undertaking
            ...prepareUndertakingReasons(tempType?.flagName, tempType?.reasons)
        }
    });
    return {
        "SR": [{ ...undertakingPayload }]
    };
};

export const prepareBusinessActivitiesPayload = (licenseCode: string) => {
    return {
        "TradeLicense": licenseCode
    };
};

export const prepareSearchProductsPayload = (barCode: string, adBarCode: string, countryOfOrigin: string, brandName: string, tradeName: string) => {
    return {
        "Barcode": barCode,
        "DMBarcode": adBarCode,
        "CountryOfOrigin": countryOfOrigin,
        "TradeName": tradeName,
        "Brand": brandName
    };
};

export const prepareReviewReportPayload = (srId: string, reportType: string, productId: string = '', inspectionNumber: string = '') => {
    return {
        "ReportType": reportType,
        "RefNumber": srId,
        "Param1": inspectionNumber || "NA",
        "Param2": productId || "NA",
    };
};

export const prepareNocUpdatePayload = (srId: string, nocNumber: string) => {
    return {
        "SRId": srId,
        "NOCNumber": nocNumber,
        "Type": "NOCUpdate",
    };
};


export const prepareReturnForReasonPayload = (srId: string, type :string, summary: string) => {
    return {
        "SRId": srId,
        "Summary": summary,
        "Type": type,
   
    };
};


export const prepareTaskListPayload = (status: string, inspectorId: string, type?: string, pageSize?: number, startRowNumber?: number) => {
    return {
        "TaskStatus": status,
        "InspectorId": inspectorId,
        "InspectionType": type,
        "StartRowNum": startRowNumber || 0,
        "PageSize": pageSize || 100,
    };
};

export const prepareCustomsStatusUpdatePayload = (customsNumber: string, status: string, reason: string = '', summary: string = '', InspectorName: string, InspectorId: string) => {
    return {
        "CDNumber": customsNumber,
        "Status": status,
        "RejectReason": reason,
        'Summary': summary,
        'InspectorName' : InspectorName,
        'InspectorId' : InspectorId
    };
};