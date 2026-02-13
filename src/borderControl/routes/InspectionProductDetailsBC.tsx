// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, ImageBackground, SafeAreaView, ScrollView, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

// Import UI components/widgets
import { routeNames } from '../../config/config';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import ScreenTitleBC from '../components/ScreenTitleBC';
import CompliantStatusIllustrationBC from '../components/CompliantStatusIllustrationBC';
import DateInputComponentBC from '../components/widgets/DateInputComponentBC';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';

// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import NavigationService from '../../services/NavigationService';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { getChannelColor, getFormattedDate, isDateExpired } from '../utils';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/inspectionProductStyle';
import { constants } from '../../config/constants';
import { useIsFocused } from "@react-navigation/native";

interface Props {
    route: any;
};

const InspectionProductDetailsBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";
    const isFocused = useIsFocused();


    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

    //let product = inspectionDetailsDraft.getSelectedProduct();


    const [isEdit, setIsEdit] = useState(false);
    const [loading, setLoading] = useState(false);
    const [product, setProduct] = useState<any>()


    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    useFocusEffect(
        React.useCallback(() => {
            // Timer avoid to avoid timer value change glitch
            setTimeout(() => {
                inspectionDetailsDraft.setInspectionStarted(true);
            }, 0);
            return () => {
                // Execute the function passed from parent to save time elapsed for current inspection
                updateInspectionTime?.current(); // = inspectionDetailsDraft.updateInspectionElapsedTimeMs(time)
                inspectionDetailsDraft.setInspectionStarted(false);
            };
        }, [])
    );

    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);


    useEffect(() => {
        setProduct(inspectionDetailsDraft.getSelectedProduct())
    }, [isFocused])

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const onHistoryPress = () => {
        NavigationService.navigate(routeNames.InspectionProductHistoryBC, { productid: product?.productId });
    }

    const onEditPress = () => {
        setIsEdit(!isEdit);
    }

    const onContinuePress = () => {
        NavigationService.navigate(routeNames.InspectionChecklistBC);
    }

    const onReviewPress = () => {
        NavigationService.navigate(routeNames.InspectionReviewBC, { finalStatus: product?.productStatus?.answer });
    }

    const onSamplingPress = () => {

        NavigationService.navigate(routeNames.InspectionSamplingBC);
        
        //TO DO Replace
        // if(product?.productStatus?.answer == constants.CHECKLIST_STATUS.FORWARD_FOR_SAMPLING)
        // {
        //     NavigationService.navigate(routeNames.InspectionSamplingBC);
        // }else {
        //     //TO DO Replace
        //     ToastAndroid.show("You need to set the product action to forward for sampling to proceed with sampling.", ToastAndroid.LONG);
        // }

    }

    const onDateChange = (date: any) => {
        product?.updateExpiryDate(date ? new Date(date) : new Date());
        setIsEdit(false);
    }

    const renderHeaderComponent = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime} />
            </View>
        )
    }

    const renderButtonItem = (text: string, onPress: any, style: any = {}, isSecondary: boolean = false, enabled: boolean = true) => {
        return (
            <ButtonComponentBC buttonStyle={[{ flex: 1 }, style]} buttonText={text} isSecondary={isSecondary} onPress={onPress} disabled={!enabled} />
        )
    }

    const renderInspectionReviewButtons = () => {
        return (
            <View style={[styles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderButtonItem(Strings[chosenLanguage].productDetailsBC.continue, onContinuePress, {})}
                <View style={commonStyles.separator} />
                {renderButtonItem(Strings[chosenLanguage].inspectionConfirmationBC.review, onReviewPress, {}, true, product?.isFinalized!)}
            </View>
        )
    }

    const renderSamplingButtons = () => {
        return (
            <View style={[styles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {/* TODO: Update Sampling button once confirmed from business */}
                {/* {renderButtonItem(
                    inspectionDetailsDraft.getSelectedProduct()?.isSampled ? Strings[chosenLanguage].inspectionConfirmationBC.samplingForm : Strings[chosenLanguage].inspectionConfirmationBC.sampling,
                    inspectionDetailsDraft.getSelectedProduct()?.isSampled ? onDownloadPress : onSamplingPress,
                    {}, false, inspectionDetailsDraft.getSelectedProduct()?.isSampled ? true : inspectionDetailsDraft.getSelectedProduct()?.isForwardForSampling()
                )} */}
                {renderButtonItem(Strings[chosenLanguage].inspectionConfirmationBC.sampling, onSamplingPress, {}, false, true || inspectionDetailsDraft.getSelectedProduct()?.isForwardForSampling())}
                <View style={commonStyles.separator} />
                {renderButtonItem(Strings[chosenLanguage].productDetailsBC.complianceHistory, onHistoryPress, {}, true)}
            </View>
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={styles.buttonContainer}>
                {renderSamplingButtons()}
                {renderInspectionReviewButtons()}
            </View>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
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

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].productDetailsBC.productDetails} />
        )
    }

    const renderCompliantImage = (isCompliant: boolean) => {
        return (
            <View style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginEnd: 5 }]}>
                <CompliantStatusIllustrationBC compliant={isCompliant} />
            </View>
        );
    }

    const renderEditImage = () => {
        return (
            <TouchableOpacity onPress={onEditPress}
                style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}
                hitSlop={{ top: 20, bottom: 20, right: 20, left: 20 }}>
                <Image source={require('../../assets/images/startInspection/edit.png')} style={commonStyles.editIconStyle} />
            </TouchableOpacity>
        );
    }

    const renderRow = (name: string, value: any, numberOfLines: any = undefined, isCompliant: any = undefined, editable: boolean = false) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, styles.inspectionProductRowExtended]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    {isCompliant === true ? renderCompliantImage(true) : isCompliant === false ? renderCompliantImage(false) : null}
                    <Text numberOfLines={numberOfLines} style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                    {editable ? renderEditImage() : null}
                </View>
            </View>
        );
    }

    const renderDateInput = () => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, styles.inspectionProductRowExtended]}>
                <DateInputComponentBC
                    dateValue={product?.expiryDate}
                    onDateChange={(date: any) => onDateChange(date)}
                    label={Strings[chosenLanguage].productDetailsBC.expiryDate}
                    minimumDate={product?.productionDate}
                    openPicker={isEdit}
                    onCancelPress={() => setIsEdit(false)}
                    hideDateField
                />
            </View>
        )
    }

    const renderDate = (text: string, date: any, compliant: boolean, editable: boolean = false) => {
        return renderRow(text, date ? getFormattedDate(date) : undefined, undefined, date ? compliant : undefined, editable);
    }

    const renderFinalStatus = () => {
        return (
            renderRow(Strings[chosenLanguage].productDetailsBC.inspectionStatus,
                product?.isFinalized ?
                    Strings[chosenLanguage].productDetailsBC.completed :
                    Strings[chosenLanguage].productDetailsBC.pending,
                undefined,
                product?.isFinalized ? true : undefined)
        )
    }

    const renderDetails = () => {
        return (
            <ScrollView style={[styles.productItem, { marginTop: 20 }, context?.isArabic ? { ...styles.productItemAR, borderRightColor: getChannelColor(product?.channel!) } : { ...styles.productItemEN, borderLeftColor: getChannelColor(product?.channel!) }]}
                nestedScrollEnabled={true}
                contentContainerStyle={commonStyles.scrollViewContentContainer}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}>
                {renderRow(Strings[chosenLanguage].productDetailsBC.barcode, product?.dMBarcode)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.internationalBarcode, product?.internationalBarcode)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.tradeName, product?.tradeName)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.description, product?.productDescription)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.weight, (product?.weight || Strings[chosenLanguage].taskListBC.notAvailable) + ' ' + (product?.unit || ""))}
                {renderRow(Strings[chosenLanguage].productDetailsBC.quantity, product?.quantity)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.packageSize, product?.packageSize)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.packageType, product?.packageType)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.brand, product?.brand)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.country, product?.countryOfOrigin)}
                {renderRow(Strings[chosenLanguage].inspectionConfirmationBC.productAction, product?.productStatus?.answer)}
                {/* Production date will always be compliant */}
                {renderDate(Strings[chosenLanguage].productDetailsBC.productionDate, product?.productionDate, true)}
                {/* Expiry date should be greater than today's date */}
                {
                    isEdit ? renderDateInput() :
                        renderDate(Strings[chosenLanguage].productDetailsBC.expiryDate, product?.expiryDate, !isDateExpired(product?.expiryDate!), true)
                }
                {renderFinalStatus()}
            </ScrollView>
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderDetails()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionProductDetailsBC);