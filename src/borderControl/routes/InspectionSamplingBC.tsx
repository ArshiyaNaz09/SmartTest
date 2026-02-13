// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Import UI components/widgets
import { SafeAreaView, ImageBackground, View, ScrollView, Alert, TouchableOpacity, Text, ToastAndroid } from "react-native";
import Header from '../../components/Header';
import TextInputComponentBC from '../components/widgets/TextInputComponentBC';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitle from '../components/ScreenTitleBC';
import BottomComponent from '../../components/BottomComponent';
import SpinnerComponentBC from '../components/SpinnerComponentBC';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import DateInputComponentBC from '../components/widgets/DateInputComponentBC';
import PickerComponentBC from '../components/widgets/PickerComponentBC';

// Import depdendencies
import { Context } from '../../utils/Context';
import { observer } from 'mobx-react';
import Strings from '../../config/strings';
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { isResponseSuccess } from '../utils';
import NavigationService from '../../services/NavigationService';
import { constants } from '../../config/constants';
import { routeNames } from '../../config/config';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/samplingStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles as productStyles } from '../styles/inspectionProductStyle';

const InspectionSamplingBC: React.FC = () => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const MAX_SAMPLING_QUANTITY: number = 100;

    const [openedListName, setOpenedListName] = useState('');

    const mapStore = (rootStore: RootStoreModel) => ({
        loginDraft: rootStore.loginModel,
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionSamplingDraft: rootStore.inspectionSamplingModelBC,
        inspectionDownloadPDF: rootStore.inspectionDownloadPDFModelBC,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC
    });

    const { inspectionDetailsDraft, inspectionSamplingDraft, inspectionDownloadPDF, inspectionMasterDataDraft, loginDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);

    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    const product = inspectionDetailsDraft.getSelectedProduct();
    const inspectionNumber = inspectionDetailsDraft.getInspectionNumber();
    let samplingCount: any = inspectionDetailsDraft.getSelectedProduct()?.getSamplingResults()?.length;

    useEffect(() => {
        fetchMasterData();
    }, []);

    useFocusEffect(
        React.useCallback(() => {
            setTimeout(() => {
                inspectionDetailsDraft.setInspectionStarted(true);
            }, 0);
            return () => {
                updateInspectionTime?.current();
                inspectionDetailsDraft.setInspectionStarted(false);
            };
        }, [])
    );

    const reloadInspectionDetails = () => {
        setLoading(true);
        let inspectionReference = inspectionDetailsDraft.getInspectionNumber();
        let payload = { InspectionReference: inspectionReference };
        inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic)?.then(() => {
            setLoading(false);
            // Set updated product data in screen to avoid resampling
            let updatedProduct = inspectionDetailsDraft.getProductsList()?.filter((tempProduct: any) => product?.id === tempProduct?.id);
            inspectionDetailsDraft.setSelectedProduct(updatedProduct![0] || product);
            // NavigationService.goBack();
        });
    }

    const setSamplingData = () => {
        let samplingReason = inspectionMasterDataDraft.getRelatedSamplingReason(inspectionDetailsDraft.getSrData()?.srType || "");
        // Set product data in fields
        inspectionSamplingDraft.setSamplingData(
            product,
            inspectionNumber || "",
            samplingReason?.answer || "",
            samplingReason?.default || "",
        );
    }

    const fetchMasterData = () => {
        if (!inspectionMasterDataDraft.getSamplingReasonsList()?.length) {
            setLoading(true);
            inspectionMasterDataDraft.fetchMasterData(context?.isArabic, true).then(() => {
                setSamplingData();
                setLoading(false);
            });
        }
        else {
            setSamplingData();
        }
    }

    const onSubmitContinue = () => {
        setLoading(true);
        inspectionSamplingDraft.callToCreateSampleApi(loginDraft.getInspectorId(), loginDraft.getUsername(), context?.isArabic).then((response: any) => {
            setLoading(false);
            // Reload the inspection details upon submission of sampling
            if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
                reloadInspectionDetails();
            }
        });
    }

    const onDownloadPress = () => {
        setLoading(true);
        inspectionDownloadPDF.callDownloadReviewReportAPI(
            inspectionDetailsDraft?.getSrData()?.srId!, constants.REPORT_TYPES.SAMPLE, context?.isArabic, product?.id!, inspectionDetailsDraft?.inspectionNumber!
        ).then((response) => {
            setLoading(false);
        });
    }

    const onSamplingResultPress = () => {
        NavigationService.navigate(routeNames.InspectionSamplingResultBC);
    }

    const onBackgroundPress = () => {
        setOpenedListName('');
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitle screenTitle={Strings[chosenLanguage].samplingBC.sampling} />
        );
    }

    const renderDateInput = (label: any, value: any = undefined, disabled: boolean = false, onChange: any = {}) => {
        return (
            <View style={styles.fieldSeparator}>
                <DateInputComponentBC
                    dateValue={value}
                    onDateChange={(date: any) => onChange(date)}
                    label={label}
                    disabled={disabled}
                    maximumDate={new Date()} // Today is the maximum date for sampling collection
                />
            </View>
        )
    }

    const renderTextInput = (label: any, placeholder: any, value: any = "", onChange: any = undefined, editable: boolean = true, keyboardType: string = 'default', maxLength: number = 30, error: boolean | string = "", onSubmit: any = undefined) => {
        return (
            <View style={styles.fieldSeparator}>
                <TextInputComponentBC
                    value={value}
                    onTextChange={(text: any) => onChange(text)}
                    label={label}
                    placeholder={placeholder}
                    editable={editable}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    error={error}
                    onSubmitEditing={onSubmit ? (text: any) => onSubmit(text) : undefined}
                />
            </View>
        )
    }

    const renderDropdown = (name: string, data: any, selectedItem: string, onSelect: any) => {
        return (
            <PickerComponentBC
                name={name}
                openedListName={openedListName}
                setOpenedListName={setOpenedListName}
                data={data}
                selectedItem={selectedItem}
                onSelectItem={(status: any) => onSelect(status)}
                isHorizontal
            />
        );
    }

    const renderSamplingForm = () => {
        return (
            <ScrollView style={commonStyles.listStyle}
                nestedScrollEnabled={true}
                contentContainerStyle={commonStyles.listContentContainer}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}>
                {
                    renderDropdown(
                        Strings[chosenLanguage].samplingBC.samplingReason,
                        inspectionMasterDataDraft.getSamplingReasonsList(),
                        inspectionSamplingDraft.getSamplingReason()?.answer!,
                        (status: any) => inspectionSamplingDraft.setSamplingReason(status?.answer, status?.default)
                    )}
                {renderDateInput(Strings[chosenLanguage].samplingBC.sampleCollectionDate, inspectionSamplingDraft.getDateOfCollection(), true, inspectionSamplingDraft.setDateOfCollection)}
                {renderTextInput(Strings[chosenLanguage].samplingBC.quantity, Strings[chosenLanguage].samplingBC.quantity, inspectionSamplingDraft.getSamplingQuantity()?.toString(), inspectionSamplingDraft.updateSamplingQuantity, true, 'numeric', 6, inspectionSamplingDraft.isQuantityInvalid(product?.quantity || MAX_SAMPLING_QUANTITY, context?.isArabic))}
            </ScrollView>
        )
    }

    const renderHeader = () => {
        return (
            <View style={commonStyles.header}>
                <Header isArabic={context?.isArabic} />
            </View>
        )
    }

    const renderBottomBar = () => {
        return (
            <View style={commonStyles.bottomBar}>
                <BottomComponent isArabic={context?.isArabic} isNavigate={true} />
            </View>
        )
    }

    const renderHeaderComponent = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime}
                />
            </View>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    const onSubmitPress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionConfirmationBC.confirm, Strings[chosenLanguage].samplingBC.confirmSubmission, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => { },
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => onSubmitContinue(),
            }
        ]);
    }

    const renderButtonItem = (text: string, onPress: any, style: any = {}, isSecondary: boolean = false, enabled: boolean = true, icon: any = undefined) => {
        return (
            <ButtonComponentBC buttonStyle={[{ flex: 1 }, style]} buttonText={text} isSecondary={isSecondary} onPress={onPress} disabled={!enabled} icon={icon} />
        )
    }

    const renderSamplingButtons = () => {
        return (
            <View style={[productStyles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderButtonItem(Strings[chosenLanguage].inspectionConfirmationBC.samplingForm, onDownloadPress, {}, true, inspectionDetailsDraft.getSelectedProduct()?.isSampled!, require('../../assets/images/utils/icon-download.png'))}
                <View style={commonStyles.separator} />
                {renderButtonItem(Strings[chosenLanguage].inspectionConfirmationBC.samplingReport, onSamplingResultPress, {}, true, product?.isSamplingResultAvailable())}
            </View>
        )
    }

    const isSamplingDisabled = () => {
        let isDisabled: boolean = true
        inspectionSamplingDraft.isDataInvalid(product?.quantity || MAX_SAMPLING_QUANTITY, context?.isArabic) == false ?  isDisabled = false : isDisabled = true
        samplingCount && samplingCount > 0 ? isDisabled = true : isDisabled = false
        return isDisabled
    }

    const renderButtons = () => {
        return (
            <View style={styles.buttonWrapper}>
                {renderSamplingButtons()}
                <ButtonComponentBC buttonText={Strings[chosenLanguage].samplingBC.submit} onPress={onSubmitPress}
                    disabled={isSamplingDisabled()}
                />
            </View>
        )
    }

    const renderSamplingCount = () => {
        if (samplingCount && samplingCount > 0) {
            return <Text style={textStyles.warningText}>{Strings[chosenLanguage].samplingBC.sampleSubmitCount}</Text>
        }
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <TouchableOpacity activeOpacity={1} onPress={onBackgroundPress}>
                <ImageBackground style={commonStyles.imageBg}
                    source={context.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                    {renderHeader()}
                    <View style={commonStyles.listContainer}>
                        {renderScreenTitle()}
                        {renderHeaderComponent()}
                        {renderSamplingForm()}
                        {renderSamplingCount()}
                        {renderButtons()}
                        {renderSpinner()}
                    </View>
                    {renderBottomBar()}
                </ImageBackground>
            </TouchableOpacity>
        </SafeAreaView>
    )
}

export default observer(InspectionSamplingBC);