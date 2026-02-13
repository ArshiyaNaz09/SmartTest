// Import native modules
import React, { useContext, useEffect, useState } from "react";
import { View, SafeAreaView, ImageBackground, Alert, TouchableOpacity, Image, ScrollView, ToastAndroid } from "react-native";

// Import UI components/widgets
import SpinnerComponentBC from '../components/SpinnerComponentBC';
import TextInputComponentBC from '../components/widgets/TextInputComponentBC';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import Header from '../../components/Header';
import BottomComponent from '../../components/BottomComponent';
import ScreenTitleBC from '../components/ScreenTitleBC';
import ProductCameraScanBC from '../components/ProductCameraScanBC';

// Import depdendencies
import useInject from '../../hooks/useInject';
import { RootStoreModel } from '../../store/rootStore';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import NavigationService from '../../services/NavigationService';
import { isResponseSuccess } from '../utils';
import { observer } from 'mobx-react';
import { routeNames } from "../../config/config";

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/inspectionProductEnquiryStyle';

interface Props {
};

const InspectionProductEnquiryBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionProductEnquiry: rootStore.inspectionProductEnquiryModelBC,
        productRegistrationDraft: rootStore.productRegistrationModel,
    });

    const { inspectionProductEnquiry, productRegistrationDraft } = useInject(mapStore);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        inspectionProductEnquiry?.resetFormData();
    }, []);

    const onSearchPress = async () => {
        setLoading(true);
        inspectionProductEnquiry.callToSearchProductEnquiryApi(context?.isArabic).then(async (response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
                // if (response?.ListOfProducts) NavigationService.navigate(routeNames.InspectionProductsEnquiryListBC);
                // else ToastAndroid.show(Strings[chosenLanguage].productDetailsBC.noProductAvailable, ToastAndroid.LONG);
                if (response?.ListOfProducts) {
                    NavigationService.navigate(routeNames.InspectionProductsEnquiryListBC);
                }
                else {
                    await productRegistrationDraft.callToGetDropList();

                    Alert.alert(
                        "",
                        'Product is Not Available.\n\n Do You Want To Register The Product?',
                        [
                            /*  {
                                 text: '',
                                 onPress: () => { }
                             }, */
                            {
                                text: 'Yes', onPress: async () => {
                                    //productRegistrationDraft.callToGetDropList()
                                    console.log('logFrom_InspectionProductEnquiryADAFSA',);
                                    NavigationService.navigate('ProductRegistrationForm', { title: 'Product Registration' });

                                    try {
                                    }
                                    catch (e) {
                                    }
                                }
                            },
                            {
                                text: 'Cancel',
                                onPress: () => { },
                                // style: 'cancel'
                            }

                        ],
                        { cancelable: false }
                    )
                    ToastAndroid.show(Strings[chosenLanguage].productDetailsBC.noProductAvailable, ToastAndroid.LONG);
                }
            }
        });
    }

    const onResetPress = () => {
        inspectionProductEnquiry?.resetFormData();
    }

    const onBarCodeRead = (event: any) => {
        setModalVisible(false);
        if (event && event?.data) {
            inspectionProductEnquiry?.setBarCode(event?.data);
        }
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionProductEnquiryBC.searchProduct} />
        )
    }

    const renderButtons = () => {
        return (
            <View style={commonStyles.bottomButtonsContainer}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].inspectionProductEnquiryBC.search}
                    onPress={onSearchPress}
                    disabled={inspectionProductEnquiry?.isFormData()} />
                <View style={commonStyles.separator} />
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].inspectionProductEnquiryBC.reset}
                    onPress={onResetPress}
                    disabled={inspectionProductEnquiry?.isFormData()}
                    isSecondary={true} />
            </View>
        )
    }

    const showCameraModal = () => {
        return (
            <ProductCameraScanBC showModal={isModalVisible} closeModal={(event: any) => onBarCodeRead(event)} />
        )
    }

    const renderTextInput = (label: any, placeholder: any, value: any = "", onChange: any = undefined, editable: boolean = true, keyboardType: string = 'default', maxLength: number = 30, error: boolean | string = "", onSubmit: any = undefined) => {
        let showBarCode = label === Strings[chosenLanguage].inspectionProductEnquiryBC.internationalBarcode;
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
                {
                    showBarCode ?
                        <TouchableOpacity disabled={!inspectionProductEnquiry?.isFormDataHasValue(false)}
                            onPress={() => setModalVisible(true)} style={[styles.scannerIcon, context?.isArabic ? styles.scannerIconAr : styles.scannerIconEn]}>
                            <Image style={styles.cameraIcon} source={require('../../assets/images/scan.png')} />
                        </TouchableOpacity>
                        : null
                }
            </View>
        )
    }

    const renderProductForm = () => {
        return (
            <ScrollView style={commonStyles.listStyle}
                nestedScrollEnabled={true}
                contentContainerStyle={commonStyles.listContentContainer}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}>
                {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.internationalBarcode, Strings[chosenLanguage].inspectionProductEnquiryBC.barcode, inspectionProductEnquiry?.getBarCode()!, inspectionProductEnquiry?.setBarCode, inspectionProductEnquiry?.isFormDataHasValue(false))}
                {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.adBarcode, Strings[chosenLanguage].inspectionProductEnquiryBC.adBarcode, inspectionProductEnquiry?.getADBarCode()!, inspectionProductEnquiry?.setADBarcode, inspectionProductEnquiry?.isFormDataHasValue(true))}
                {/* {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.package, Strings[chosenLanguage].inspectionProductEnquiryBC.package, inspectionProductEnquiry?.getPackage()!, inspectionProductEnquiry?.setPackage, !inspectionProductEnquiry?.isOtherFieldsDisabled())} */}
                {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.countryofOrigin, Strings[chosenLanguage].inspectionProductEnquiryBC.countryofOrigin, inspectionProductEnquiry?.getCountryOfOrigin()!, inspectionProductEnquiry?.setCountryOfOrigin, !inspectionProductEnquiry?.isOtherFieldsDisabled(), 'default', 30, inspectionProductEnquiry.isCountryValidation(context?.isArabic))}
                {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.brandName, Strings[chosenLanguage].inspectionProductEnquiryBC.brandName, inspectionProductEnquiry?.getBrandName()!, inspectionProductEnquiry?.setBrandName, !inspectionProductEnquiry?.isOtherFieldsDisabled(), 'default', 30, inspectionProductEnquiry.isBrandValidation(context?.isArabic))}
                {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.tradeName, Strings[chosenLanguage].inspectionProductEnquiryBC.tradeName, inspectionProductEnquiry?.getTradeName()!, inspectionProductEnquiry?.setTradeName, !inspectionProductEnquiry?.isOtherFieldsDisabled(), 'default', 30, inspectionProductEnquiry.isTradeValidation(context?.isArabic))}
                {isModalVisible ? showCameraModal() : null}
            </ScrollView>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderProductForm()}
                    {renderButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    )
}

export default observer(InspectionProductEnquiryBC);