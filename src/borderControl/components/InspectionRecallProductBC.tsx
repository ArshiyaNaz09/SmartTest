import React, { useContext, useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import { getChannelColor, getFormattedDate, isDateExpired, isResponseSuccess, removeAlphaCharacters } from "../utils";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { fontColor } from "../../config/config";

// Import components/widgets
import CompliantStatusIllustrationBC from "./CompliantStatusIllustrationBC";
import ButtonComponentBC from "./widgets/ButtonComponentBC";
import TextInputComponentBC from "./widgets/TextInputComponentBC";
import WarningIllustrationBC from "./WarningIllustrationBC";
import PickerComponentBC from "./widgets/PickerComponentBC";
import SpinnerComponentBC from "./SpinnerComponentBC";

// Import styles
import { styles } from '../styles/inspectionProductStyle';
import { styles as textStyles } from '../styles/textStyles';

interface Props {
    product: any;
    refreshProducts: () => any;
    onAlertPress: () => void;
};

// Component to render Recall Product
// Only to be used in case of SR type having Warehouse Recall Task
const InspectionRecallProductBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [product, setProduct] = useState(props.product || {});
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState({ answer: '', default: '' });
    const [initialQuantity, setInitialQuantity] = useState(0);
    const [enableEditing, setEnableEditing] = useState(false);
    const [openedListName, setOpenedListName] = useState('');

    const [loading, setLoading] = useState(false);

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC
    });
    const { inspectionDetailsDraft, inspectionMasterDataDraft } = useInject(mapStore);

    useEffect(() => {
        // Initially, the RecallData will be null
        // Once user has updated the Recall request, upon refresh RecallData will be available
        // The updated quantity will be available in RecallData
        setProduct(props?.product || {});
        setInitialQuantity(parseInt(inspectionDetailsDraft.getRecallData()?.getRecallQuantity() || product?.quantity || '0'));
        setQuantity(inspectionDetailsDraft.getRecallData()?.getRecallQuantity() || product?.quantity?.toString());
        setUnit({
            default: inspectionDetailsDraft.getRecallData()?.getRecallUnit() || product?.unit,
            answer: inspectionDetailsDraft.getRecallData()?.getRecallUnit() || product?.unit
        });
    }, [props?.product]);

    const handleButtonPress = () => {
        if (enableEditing) {
            setLoading(true);
            inspectionDetailsDraft.callRecallProductApi(context?.isArabic, quantity, unit?.default).then((response: any) => {
                setLoading(false);
                setEnableEditing(false);
                if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
                    if (props?.refreshProducts) props?.refreshProducts()?.then(() => NavigationService.goBack());
                }
            });
        }
        else setEnableEditing(true);
    }

    const onBackgroundPress = () => {
        setOpenedListName('');
    }

    const onQuantityChange = (quantity: any) => {
        let tempQuantity = removeAlphaCharacters(quantity);
        setQuantity(tempQuantity);
    }

    const onUnitChange = (unit: any) => {
        setUnit({
            default: unit?.default,
            answer: unit?.answer
        });
    }

    const onAlertPress = () => {
        props?.onAlertPress && props.onAlertPress();
    }

    const renderCompliantImage = (isCompliant: boolean) => {
        return (
            <View style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginEnd: 5 }]}>
                <CompliantStatusIllustrationBC compliant={isCompliant} />
            </View>
        );
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    const renderTextInput = () => {
        return (
            <View style={[styles.textFieldStyle, context?.isArabic ? styles.textFieldStyleAR : styles.textFieldStyleEN]}>
                <TextInputComponentBC
                    value={quantity}
                    onTextChange={(text: any) => onQuantityChange(text)}
                    placeholder={Strings[chosenLanguage].productDetailsBC.quantity}
                    keyboardType={'numeric'}
                    maxLength={8}
                    // error={!quantity ? "Required" : parseInt(quantity) > initialQuantity ? "Should be less than total quantity" : undefined}
                    editable
                />
            </View>
        )
    }

    const renderDropdown = () => {
        if (!enableEditing) return null;
        return (
            <View style={styles.dropdownWrapper}>
                <PickerComponentBC
                    name={Strings[chosenLanguage].samplingBC.unit + ":"}
                    openedListName={openedListName}
                    setOpenedListName={setOpenedListName}
                    data={inspectionMasterDataDraft.getRecallUnitsList()}
                    selectedItem={unit?.answer}
                    onSelectItem={(unit: any) => onUnitChange(unit)}
                    isHorizontal
                    pickerAreaStyle={styles.dropdownStyle}
                />
            </View>
        );
    }

    const renderRow = (name: string, value: any, isCompliant: any = undefined, isTextField: boolean = false) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: isTextField ? 'center' : 'flex-start' }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                {
                    isTextField ? renderTextInput() :
                        <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                            <Text style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                            {isCompliant === true ? renderCompliantImage(true) : isCompliant === false ? renderCompliantImage(false) : null}
                        </View>
                }
            </View>
        );
    }

    const renderActionButton = () => {
        let isButtonDisabled = enableEditing && (!quantity || parseInt(quantity) > initialQuantity);
        return (
            <ButtonComponentBC
                buttonText={enableEditing ? Strings[chosenLanguage].inspectionReviewBC.confirm : Strings[chosenLanguage].inspectionReviewBC.edit}
                onPress={() => handleButtonPress()}
                buttonStyle={[styles.actionButtonStyle, { borderColor: isButtonDisabled ? fontColor.mildGrey : fontColor.greenShade }]}
                isSecondary={!enableEditing}
                disabled={isButtonDisabled} />
        )
    }

    const renderDate = (text: string, date: any, compliant: boolean) => {
        return renderRow(text, date ? getFormattedDate(date) : undefined, date ? compliant : undefined);
    }

    const renderAlertWarning = () => {
        // Inform user whether the current product has any alerts or not
        let hasAlerts = product?.listOfAlerts?.length;
        if (!hasAlerts || hasAlerts < 1) return null;
        return <WarningIllustrationBC isRightAligned={!context?.isArabic} onPress={onAlertPress} />
    }

    return (
        <TouchableOpacity activeOpacity={1}
            onPress={onBackgroundPress}
            style={[styles.productItem, context?.isArabic ? { ...styles.productItemAR, borderEndColor: getChannelColor(product?.channel) } : { ...styles.productItemEN, borderStartColor: getChannelColor(product?.channel) }]}>
            {renderAlertWarning()}
            {renderRow(Strings[chosenLanguage].productDetailsBC.barcode, product?.dMBarcode)}
            {renderRow(Strings[chosenLanguage].productDetailsBC.description, product?.productDescription)}
            {renderRow(Strings[chosenLanguage].productDetailsBC.weight, context?.isArabic ? (unit?.answer || "") + ' ' + (product?.weight || Strings[chosenLanguage].taskListBC.notAvailable) : (product?.weight || Strings[chosenLanguage].taskListBC.notAvailable) + ' ' + (unit?.answer || ""))}
            {renderRow(Strings[chosenLanguage].productDetailsBC.quantity, quantity, undefined, enableEditing)}
            {renderDropdown()}
            {renderRow(Strings[chosenLanguage].inspectionConfirmationBC.productAction, product?.productStatus?.answer)}
            {/* Production date will always be compliant */}
            {renderDate(Strings[chosenLanguage].productDetailsBC.productionDate, product?.productionDate, true)}
            {/* Expiry date should be greater than today's date */}
            {renderDate(Strings[chosenLanguage].productDetailsBC.expiryDate, product?.expiryDate, !isDateExpired(product?.expiryDate))}
            {renderActionButton()}
            {renderSpinner()}
        </TouchableOpacity>
    )
}

export default observer(InspectionRecallProductBC);