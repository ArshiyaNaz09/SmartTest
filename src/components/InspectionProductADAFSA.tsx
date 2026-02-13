import React, { useContext, useEffect, useState } from "react";
import { View, TouchableOpacity, Clipboard, Linking, Text, Alert } from "react-native";

// Import widgets
import CompliantStatusIllustrationBC from "../borderControl/components/CompliantStatusIllustrationBC";
import WarningIllustrationBC from "../borderControl/components/WarningIllustrationBC";
import CustomCheckBoxComponentBC from "../borderControl/components/widgets/CustomCheckBoxComponentBC";

// Import depdendencies
import { RootStoreModel } from '../store/rootStore';
import useInject from '../hooks/useInject';
import { observer } from "mobx-react";
import { getChannelColor, getFormattedDate, isDateExpired, matchSubString } from "../borderControl/utils";
import Strings from "../config/strings";
import { Context } from "../utils/Context";
import NavigationService from "../services/NavigationService";
import { routeNames } from '../config/config';
import { constants } from "../config/constants";
import AlertComponentForBarcode from './AlertComponentForBarcode';

// Import styles
import { styles } from '../borderControl/styles/inspectionProductStyle';
import { styles as textStyles } from '../borderControl/styles/textStyles';
import { styles as commonStyles } from '../borderControl/styles/commonStyles';

interface Props {
    product: any;
    onPress?: () => void;
    isSelectedForBulk?: boolean;
    serialNumber: any;
    title: any;
    flagI: any;
    onSelectionForBulk?: (product: any) => void;
    disableSelection?: boolean;
    isProductSearch?: boolean;
};

// This component is for Product Item
// Render in the FlatList of ProductList
const InspectionProductADAFSA: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const product = props?.product || {};

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const [isSelectedForBulk, setSelectedForBulk] = useState(props?.isSelectedForBulk);
    const [showCommentAlert, setShowCommentAlert] = useState(false);
    const [barcode, setShowBarcode] = useState('');

    useEffect(() => {
        setSelectedForBulk(props?.isSelectedForBulk);
    }, [inspectionDetailsDraft.getBulkProductsList()?.length]);

    const onLongPres = (barcode) => {
        setShowBarcode(barcode)
        setShowCommentAlert(true)
    }
    const onProductPress = (isAlertAction: boolean = false) => {
        props?.onPress && props.onPress();
        inspectionDetailsDraft.setSelectedProduct(product).then(() => {
            if (props.flagI == 'sampling') {
                NavigationService.navigate('SamplingForm', { serialNumber: props.serialNumber, title: props.title, viewOnly: false, product, pageViewOnly: 'No' })

            } else if (props.flagI == 'condemnation') {
                NavigationService.navigate('CondemnationForm', { serialNumber: props.serialNumber, title: props.title, viewOnly: false, product })

            } else if (props.flagI == 'detention') {
                NavigationService.navigate('DetentionForm', { serialNumber: props.serialNumber, title: props.title, viewOnly: false, product })

            }
        });
    }

    const isBulkDisabled = () => {
        // TODO: Update when required from BA
        if (props?.disableSelection) {
            return true
        }
        return false;
    }

    const renderCompliantImage = (isCompliant: boolean) => {
        return (
            <View style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginEnd: 5 }]}>
                <CompliantStatusIllustrationBC compliant={isCompliant} />
            </View>
        );
    }

    const renderRow = (name: string, value: any, isCompliant: any = undefined) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    {isCompliant === true ? renderCompliantImage(true) : isCompliant === false ? renderCompliantImage(false) : null}
                    <Text selectable style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                </View>
            </View>
        );
    }
    const renderBarcodeRow = (name: string, value: any, isCompliant: any = undefined) => {
        return (
            < TouchableOpacity activeOpacity={0.5}
                onLongPress={()=>{onLongPres(value)}}
            >
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                    </View>
                    <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                        {isCompliant === true ? renderCompliantImage(true) : isCompliant === false ? renderCompliantImage(false) : null}
                        <Text
                            // onPress={() => { Linking.openURL(`tel:${value}`); }}
                            selectable={true} style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                    </View>

                </View>
            </TouchableOpacity>
        );
    }

    const renderDate = (text: string, date: any, compliant: boolean) => {
        return renderRow(text, date ? getFormattedDate(date) : undefined, date ? compliant : undefined);
    }

    const renderFinalStatus = () => {
        return (
            renderRow(Strings[chosenLanguage].productDetailsBC.inspectionStatus,
                product?.isFinalized ?
                    Strings[chosenLanguage].productDetailsBC.completed :
                    Strings[chosenLanguage].productDetailsBC.pending,
                product?.isFinalized ? true : undefined)
        )
    }

    const renderAlertWarning = () => {
        // Inform user whether the current product has any alerts or not
        let hasAlerts = product?.listOfAlerts?.length;
        if (!hasAlerts || hasAlerts < 1) return null;
        return <WarningIllustrationBC isRightAligned={!context?.isArabic} onPress={() => onProductPress(true)} />
    }

    // To show a checkbox to select a product for bulk inspection
    const renderBulkSelection = () => {
        // Hide for grant released products or transfer initiated
        if (isBulkDisabled()) {
            return null;
        }
        return (
            <View style={context?.isArabic ? styles.checkBoxContainerAr : styles.checkBoxContainer}>
                <CustomCheckBoxComponentBC
                    onPress={() => props.onSelectionForBulk && props.onSelectionForBulk(props.product)}
                    isSelected={isSelectedForBulk || false} />
                <View style={commonStyles.separator} />
            </View>
        )
    }

    const renderProductSearchDetails = () => {

        return (
            <>
                {renderBarcodeRow(Strings[chosenLanguage].productDetailsBC.barcode, product?.dMBarcode)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.description, product?.productDescription)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.brand, product?.brand)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.tradeName, product?.tradeName)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.status, product?.status)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.country, product?.countryOfOrigin)}
            </>
        )
    }

    const renderProductDetails = () => {
        return (
            <>
                {renderAlertWarning()}
                {renderRow(Strings[chosenLanguage].productDetailsBC.barcode, product?.dMBarcode)}
                {/* {renderRow(Strings[chosenLanguage].productDetailsBC.description, product?.productDescription)} */}
                {renderRow(Strings[chosenLanguage].productDetailsBC.weight, (product?.weight || Strings[chosenLanguage].taskListBC.notAvailable) + ' ' + (product?.unit || ""))}
                {renderRow(Strings[chosenLanguage].productDetailsBC.quantity, product?.quantity)}
                {renderRow(Strings[chosenLanguage].inspectionConfirmationBC.productAction, product?.productStatus?.answer)}
                {/* Production date will always be compliant */}
                {renderDate(Strings[chosenLanguage].productDetailsBC.productionDate, product?.productionDate, true)}
                {/* Expiry date should be greater than today's date */}
                {renderDate(Strings[chosenLanguage].productDetailsBC.expiryDate, product?.expiryDate, !isDateExpired(product?.expiryDate))}
                {renderFinalStatus()}
            </>
        )
    }

    return (
        <View style={[styles.productItemWithCheck, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
            {renderBulkSelection()}
            {
                showCommentAlert ?
                    <AlertComponentForBarcode
                        okmsg={'Ok'}
                        cancelmsg={'Cancel'}
                        title={'Barcode'}
                        comment={

                            barcode ? barcode : ''

                        }
                        disabled={false}

                        closeAlert={() => {
                            setShowCommentAlert(false);
                        }}
                        okAlert={() => {
                            setShowCommentAlert(false);
                        }}
                    />
                    :
                    null
            }
            <TouchableOpacity activeOpacity={0.5}
                onPress={() => onProductPress()}
                key={product?.inspectionId}
                // disabled={props?.disableSelection}
                style={[styles.productItem, context?.isArabic ? { ...styles.productItemAR, borderEndColor: getChannelColor(product?.channel) } : { ...styles.productItemEN, borderStartColor: getChannelColor(product?.channel) }]}>
                {props?.isProductSearch ? renderProductSearchDetails() : renderProductDetails()}
            </TouchableOpacity>
        </View>
    )
}

export default observer(InspectionProductADAFSA);