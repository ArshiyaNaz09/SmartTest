// Import native modules
import React, { useContext, useRef, useEffect, useState } from "react";
import { View, SafeAreaView, ImageBackground, Text, TouchableOpacity, Alert, Image, ScrollView, ToastAndroid } from "react-native";

// Import UI components/widgets
import SpinnerComponentBC from '../borderControl/components/SpinnerComponentBC';
import TextInputComponentBC from '../borderControl/components/widgets/TextInputComponentBC';
import ButtonComponentBC from '../borderControl/components/widgets/ButtonComponentBC';
import Header from '../components/Header';
import BottomComponent from '../components/BottomComponent';
import ScreenTitleBC from '../borderControl/components/ScreenTitleBC';
import ProductCameraScanBC from '../borderControl/components/ProductCameraScanBC';
import Spinner from 'react-native-loading-spinner-overlay';
import { fontFamily, fontColor, isDev } from '../config/config';
import Dropdown from '../components/dropdown';
import { useIsFocused } from '@react-navigation/native';

// Import depdendencies
import useInject from '../hooks/useInject';
import { RootStoreModel } from '../store/rootStore';
import { Context } from '../utils/Context';
import Strings from '../config/strings';
import { RealmController } from '../database/RealmController';
let realm = RealmController.getRealmInstance();
import NavigationService from '../services/NavigationService';
import { isResponseSuccess } from '../borderControl/utils';
import { observer } from 'mobx-react';
import { routeNames } from "../config/config";
import LoginSchema from '../database/LoginSchema';

// Import styles
import { styles as commonStyles } from '../borderControl/styles/commonStyles';
import { styles } from '../borderControl/styles/inspectionProductEnquiryStyle';

interface Props {
    route: any;
};

const InspectionProductEnquiryADAFSA: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";
    const isFocused = useIsFocused();

    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionProductEnquiry: rootStore.inspectionProductEnquiryModelADAFSA,
        productRegistrationDraft: rootStore.productRegistrationModel,
        adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel

    });

    const { inspectionProductEnquiry, productRegistrationDraft, adhocTaskFarmdetailsDraft } = useInject(mapStore);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setModalVisible] = useState(false);
    const [dropdownDataState, setDropdownDataState] = useState('');
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);

    let dropdownRef1 = useRef(null);

    const dropdownData = [
        { label: 'Cooked', value: 'Cooked' },
        { label: 'Food', value: 'Food' },
        { label: 'Farm', value: 'Farm' }
    ];
    useEffect(() => {
        inspectionProductEnquiry?.resetFormData();
    }, []);
    useEffect(() => {
        if (dropdownDataState == '') {
            Alert.alert("", 'Please Select Product Type')
        }
    }, [isFocused])
    useEffect(() => {
        if (dropdownDataState == 'Cooked' || dropdownDataState == 'Food') {
            inspectionProductEnquiry?.setPlotidBarcode('')
            inspectionProductEnquiry?.setTradeL(inspectionDetails.LicenseCode ? inspectionDetails.LicenseCode : licenseProduct)

        } else if (dropdownDataState == 'Farm') {
            let mappingData = inspectionDetails.mappingData ? typeof (inspectionDetails.mappingData) == 'string' ? JSON.parse(inspectionDetails.mappingData) : inspectionDetails.mappingData : [{}];
            inspectionProductEnquiry?.setTradeL('');
            let plotId: any;
            let plotIdInspection: any;
            if (mappingData && mappingData[0] && mappingData[0].PlotId) {
                plotIdInspection = mappingData[0].PlotId;
            }
            let temp =
                adhocTaskFarmdetailsDraft.farmResponse != ""
                    ? JSON.parse(adhocTaskFarmdetailsDraft.farmResponse)
                    : [];
            plotId = temp[0]?.PlotId;
            inspectionProductEnquiry?.setPlotidBarcode(plotId ? plotId : plotIdInspection)
        }
    }, [dropdownDataState])
    let serialNumber = props?.route?.params?.serialNumber || '';
    let title = props?.route?.params?.title || '';
    let flagI = props?.route?.params?.flagI || '';
    let licenseProduct = props?.route?.params?.licenseProduct || '';
    let establishmentName = props?.route?.params?.establishmentName || '';
    let taskType = props?.route?.params?.taskType || '';
    let pageViewOnly = props?.route?.params?.pageViewOnly || '';
    let inspectionDetails = props?.route?.params?.inspectionDetails || '';

    const onSearchPress = async () => {
        setLoading(true);
        inspectionProductEnquiry.callToSearchProductEnquiryApi(context?.isArabic, dropdownDataState).then(async (response: any) => {

            setLoading(false);
            if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
                if (response?.ListOfProducts) {
                    await productRegistrationDraft.callToGetDropList();

                    NavigationService.navigate(routeNames.InspectionProductsEnquiryListADAFSA, { serialNumber: serialNumber, title: title, flagI: flagI });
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
                                    NavigationService.navigate('ProductRegistrationForm', { serialNumber: serialNumber, title: 'Product Registration', flagI: flagI, licenseProduct: licenseProduct, establishmentName: establishmentName });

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
            <View style={{
                flex: 1,
                justifyContent: 'flex-end',
                // marginVertical: 20
            }}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].inspectionProductEnquiryBC.search}
                    onPress={onSearchPress}
                    disabled={inspectionProductEnquiry?.isFormData()}
                />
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
            <View style={{ marginBottom: 5, }}>
                <TextInputComponentBC
                    value={value}
                    onTextChange={(text: any) => {
                        onChange(text);
                    }}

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
                            <Image style={styles.cameraIcon} source={require('../assets/images/scan.png')} />
                        </TouchableOpacity>
                        : null
                }
            </View>
        )
    }
    const onSortBy = (value: string) => {
        setDropdownDataState(value)
    }
    const renderProductForm = () => {
        return (
            <>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 15 }}>
                    <TouchableOpacity onPress={() => {
                        dropdownRef1 && dropdownRef1.current.focus();
                    }}
                        style={{
                            height: 50, alignSelf: 'center', flexDirection: context.isArabic ? 'row-reverse' : 'row'
                        }} >

                        <View style={{ justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].dashboard.filterbyproduct) + ':'} </Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => {
                                dropdownRef1 && dropdownRef1.current.focus();
                            }}
                            style={{
                                height: '70%', width: '35%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                            }}>

                            <View style={{ width: '60%', justifyContent: 'center', alignItems: 'center' }}>
                                <Dropdown
                                    ref={dropdownRef1}
                                    onChangeText={onSortBy}
                                    value={'Select'}
                                    itemTextStyle={{ width: '100%', height: '100%', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, textAlign: context.isArabic ? 'center' : 'center', fontSize: 12, padding: 0, color: fontColor.TextBoxTitleColor }}
                                    containerStyle={{ width: '100%', height: '100%', alignSelf: 'center' }}
                                    data={dropdownData}
                                />
                            </View>

                            <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>

                                <Image
                                    source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                    style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                    resizeMode={"contain"} />

                            </View>

                        </TouchableOpacity>
                    </TouchableOpacity>
                </View>
                {dropdownDataState !== '' &&

                    <ScrollView style={commonStyles.listStyle}
                        nestedScrollEnabled={true}
                        contentContainerStyle={commonStyles.listContentContainer}
                        showsVerticalScrollIndicator={false}
                        fadingEdgeLength={50}>
                        {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.internationalBarcode, Strings[chosenLanguage].inspectionProductEnquiryBC.barcode, inspectionProductEnquiry?.getBarCode()!, inspectionProductEnquiry?.setBarCode, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */)}
                        {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.adBarcode, Strings[chosenLanguage].inspectionProductEnquiryBC.adBarcode, inspectionProductEnquiry?.getADBarCode()!, inspectionProductEnquiry?.setADBarcode, true /* !inspectionProductEnquiry?.isOtherFieldsDisabled() */)}
                        {/* {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.package, Strings[chosenLanguage].inspectionProductEnquiryBC.package, inspectionProductEnquiry?.getPackage()!, inspectionProductEnquiry?.setPackage, !inspectionProductEnquiry?.isOtherFieldsDisabled())} */}
                        {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.countryofOrigin, Strings[chosenLanguage].inspectionProductEnquiryBC.countryofOrigin, inspectionProductEnquiry?.getCountryOfOrigin()!, inspectionProductEnquiry?.setCountryOfOrigin, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */, 'default', 30/* , inspectionProductEnquiry.isCountryValidation(context?.isArabic) */)}
                        {/* {((licenseProduct || InspectorType !== 'Agriculture Inspector') || (taskType !== 'Direct Farm Inspection' && taskType !== 'Routine Farm Inspection' && !(adhocTaskFarmdetailsDraft.farmResponse &&  adhocTaskFarmdetailsDraft.farmResponse.length))) &&  */}
                        {dropdownDataState !== 'Farm' && renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.tradeL, Strings[chosenLanguage].inspectionProductEnquiryBC.tradeL, inspectionProductEnquiry?.getTradeL()!, inspectionProductEnquiry?.setTradeL, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */, 'default', 30/* , inspectionProductEnquiry.isTradeLValidation(context?.isArabic) */)}
                        {/* {(!licenseProduct && InspectorType == 'Agriculture Inspector' && adhocTaskFarmdetailsDraft.farmResponse || (taskType == 'Direct Farm Inspection' || taskType == 'Routine Farm Inspection')) && */}
                        {dropdownDataState == 'Farm' && renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.plotidBarcode, Strings[chosenLanguage].inspectionProductEnquiryBC.plotidBarcode, inspectionProductEnquiry?.getPlotidBarcode()!, inspectionProductEnquiry?.setPlotidBarcode, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */, 'default', 30, inspectionProductEnquiry.isPlotIdValidation(context?.isArabic))}
                        {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.brandName, Strings[chosenLanguage].inspectionProductEnquiryBC.brandName, inspectionProductEnquiry?.getBrandName()!, inspectionProductEnquiry?.setBrandName, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */, 'default', 30/* , inspectionProductEnquiry.isBrandValidation(context?.isArabic) */)}
                        {renderTextInput(Strings[chosenLanguage].inspectionProductEnquiryBC.tradeName, Strings[chosenLanguage].inspectionProductEnquiryBC.tradeName, inspectionProductEnquiry?.getTradeName()!, inspectionProductEnquiry?.setTradeName, true/* !inspectionProductEnquiry?.isOtherFieldsDisabled() */, 'default', 30/* , inspectionProductEnquiry.isTradeValidation(context?.isArabic) */)}
                        {isModalVisible ? showCameraModal() : null}

                    </ScrollView>
                }
            </>

        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('../assets/images/backgroundimgReverse.jpg') : require('../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    <Spinner
                        visible={productRegistrationDraft.state == 'pending' ? true : false}
                        textContent={productRegistrationDraft.loadingState != '' ? productRegistrationDraft.loadingState : 'Loading ...'}
                        //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')} />}
                        overlayColor={'rgba(0,0,0,0.3)'}
                        color={'#b6a176'}
                        textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}

                    />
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

export default observer(InspectionProductEnquiryADAFSA);