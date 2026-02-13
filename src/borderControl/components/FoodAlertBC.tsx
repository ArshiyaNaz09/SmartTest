// Import native modules
import React, { useContext, useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, Image } from "react-native";

// Import UI components/widgets
import ButtonComponentBC from './widgets/ButtonComponentBC';

// Import dependencies
import { fontColor } from '../../config/config';
import { constants } from '../../config/constants';
import Strings from '../../config/strings';
import { Context } from '../../utils/Context';
import { observer } from 'mobx-react';

// Import styles
import { styles as dropddownStyles } from '../styles/dropdownStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/foodAlertStyles';
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { getFormattedDate } from '../utils';

interface Props {
    alertData: any;
    expandedAlert: any;
    setExpandedAlert: any;
    scrollToEnd?: () => void;
};

// Food alert component that renders in Food Alert modal
const FoodAlertBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({ inspectionDetailsDraft: rootStore.inspectionDetailsModelBC });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const [selectedAnswer, setSelectedAnswer] = useState(props.alertData?.alertAnswer || '');
    const [selectedInformationToggle, setSelectedInformationToggle] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        // If any alert is opened from parent, then show it expanded
        setIsExpanded(props.expandedAlert === props.alertData?.alertId);
    }, [props?.alertData]);

    const onDropdownToggle = () => {
        setIsExpanded(!isCurrentAlertExpanded());
        props.setExpandedAlert && props.setExpandedAlert(props.alertData?.alertId);
        // If last item, then scroll to end to show to the user
        setTimeout(() => {
            props.scrollToEnd && props.scrollToEnd();
        }, 200);
    }

    const handleButtonPress = (answer: string = '') => {
        setSelectedAnswer(answer);
        // Save the selected answer into model
        inspectionDetailsDraft.getSelectedProduct()?.updateInspectionFoodAlertItem(inspectionDetailsDraft.inspectionNumber!, props.alertData?.alertId, answer);
        setIsExpanded(false);
    }

    // Based on selected toggle option, render the view
    const getSelectedToggleDetails = () => {
        switch (selectedInformationToggle) {
            case 0:
                return props.alertData?.alertDescription;
            case 1:
                return props.alertData?.alertComments;
            case 2:
                return props.alertData?.alertNumber;
            default:
                return "";
        }
    }

    const isCurrentAlertExpanded = () => {
        return isExpanded && props.expandedAlert === props.alertData?.alertId;
    }

    const renderAlertHeader = () => {
        return (
            <TouchableOpacity activeOpacity={0.5}
                style={[dropddownStyles.dropdownContainer, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { backgroundColor: selectedAnswer ? fontColor.greenShade : fontColor.mildGrey }]}
                onPress={() => onDropdownToggle()}>
                <Text style={[dropddownStyles.dropdownTitle, { textAlign: 'center' }]}>{props.alertData?.name}</Text>
                <View style={dropddownStyles.iconContainer}>
                    <Image style={dropddownStyles.icon}
                        source={
                            isCurrentAlertExpanded()
                                ? require('./../../assets/images/utils/icon-chevron-down.png')
                                : context?.isArabic ?
                                    require('./../../assets/images/utils/icon-chevron-left.png')
                                    : require('./../../assets/images/utils/icon-chevron-right.png')
                        }
                    />
                </View>
            </TouchableOpacity>
        )
    }

    const renderInformationField = (label: any, value: any) => {
        // if (!value) return null;
        return (
            <View style={[styles.informationRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                <Text style={[styles.alertLabelText, context?.isArabic ? { marginStart: 5 } : { marginEnd: 5 }, { flex: 1 }]}>{label}</Text>
                <View style={styles.informationValueView}>
                    <Text style={[styles.alertLabelValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                </View>
            </View>
        )
    }

    const renderButtonItem = (text: string, onPress: any = () => { }, style: any = {}, isPrimary: boolean = true) => {
        return (
            <ButtonComponentBC
                buttonStyle={[{ flex: 1, padding: 5 }, style]}
                buttonText={text}
                onPress={onPress}
                isSecondary={!isPrimary} />
        )
    }

    const renderButtons = () => {
        return (
            <View style={[styles.buttonContainer, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderButtonItem(Strings[chosenLanguage].foodAlertBC.yes, () => handleButtonPress(constants.ALERT_APPLICABLE), context?.isArabic ? { marginStart: 5 } : { marginEnd: 5 }, selectedAnswer === constants.ALERT_APPLICABLE)}
                {renderButtonItem(Strings[chosenLanguage].foodAlertBC.no, () => handleButtonPress(constants.ALERT_NOT_APPLICABLE), context?.isArabic ? { marginEnd: 5 } : { marginStart: 5 }, selectedAnswer === constants.ALERT_NOT_APPLICABLE)}
            </View>
        )
    }

    const renderToggleButtonItem = (index: number, label: any, icon: any, style: any = {}) => {
        return (
            <TouchableOpacity activeOpacity={0.5} style={[styles.toggleButton, style]} onPress={() => setSelectedInformationToggle(index)}>
                <Image source={icon} style={[styles.infoIcon, { tintColor: selectedInformationToggle === index ? fontColor.greenShade : fontColor.grey }]} />
                <Text numberOfLines={1} style={[styles.alertLabelText, { color: selectedInformationToggle === index ? fontColor.greenShade : fontColor.grey }]}>{label}</Text>
            </TouchableOpacity>
        )
    }

    const renderToggleButtons = () => {
        return (
            <View style={[styles.toggleButtonsRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderToggleButtonItem(0, Strings[chosenLanguage].foodAlertBC.productInfo, require('../../assets/images/utils/icon-info.png'))}
                {renderToggleButtonItem(1, Strings[chosenLanguage].foodAlertBC.comments, require('../../assets/images/utils/icon-comment.png'), { marginHorizontal: 5 })}
                {/* {renderToggleButtonItem(2, 'Attachments', require('../../assets/images/foodAlert/Attachments.png'))} */}
            </View>
        )
    }

    const renderProductInfo = () => {
        return (
            <View style={styles.toggleDetailsView}>
                <Text style={styles.alertLabelText}>{getSelectedToggleDetails() || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
            </View>
        )
    }

    const renderAlertBody = () => {
        if (isCurrentAlertExpanded()) {
            return (
                <View style={styles.alertBody}>
                    {renderInformationField(Strings[chosenLanguage].foodAlertBC.type, props.alertData?.alertType)}
                    {renderInformationField(Strings[chosenLanguage].foodAlertBC.toDate, getFormattedDate(props.alertData?.alertEndDate))}
                    {renderInformationField(Strings[chosenLanguage].foodAlertBC.sourceType, props.alertData?.alertSourceType)}
                    <Text style={[styles.alertLabelText, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn, { marginTop: 5 }]}>{Strings[chosenLanguage].foodAlertBC.alertApplicable}</Text>
                    {renderButtons()}
                    <View style={styles.separator} />
                    {renderToggleButtons()}
                    <View style={styles.separatorThin} />
                    {renderProductInfo()}
                </View>
            )
        }
        else return null;
    }

    return (
        <View style={dropddownStyles.root}>
            {renderAlertHeader()}
            {renderAlertBody()}
        </View>
    )
}

export default observer(FoodAlertBC);