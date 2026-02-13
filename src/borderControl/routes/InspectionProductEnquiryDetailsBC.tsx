// Import native modules
import React, { useContext, useEffect, useState } from 'react';
import { BackHandler, FlatList, Image, ImageBackground, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

// Import UI components/widgets
import { routeNames } from '../../config/config';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import ScreenTitleBC from '../components/ScreenTitleBC';
import CompliantStatusIllustrationBC from '../components/CompliantStatusIllustrationBC';
import { EmptyComponentBC } from '../components/ListHelperComponentsBC';

// Import dependencies
import { fontColor } from '../../config/config';
import NavigationService from '../../services/NavigationService';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { getFormattedDate, isDateExpired, isImageAllowed } from '../utils';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/inspectionProductStyle';
import { styles as dropdownStyles } from '../styles/dropdownStyles';
import { styles as foodAlertStyle } from '../styles/foodAlertStyles';

interface Props {
    route: any;
};

const InspectionProductEnquiryDetailsBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    let product = props?.route?.params?.product || {};

    const [isProductDetailViewExpanded, setProductDetailViewExpanded] = useState(true);
    const [isProductImageViewExpanded, setProductImageViewExpanded] = useState(false);

    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const onHistoryPress = () => {
        NavigationService.navigate(routeNames.InspectionProductHistoryBC, { productId: product?.productId, isSearchFlow: true });
    }

    const renderButtonItem = (text: string, onPress: any, style: any = {}, isSecondary: boolean = false, enabled: boolean = true) => {
        return (
            <ButtonComponentBC buttonStyle={[{ flex: 1 }, style]} buttonText={text} isSecondary={isSecondary} onPress={onPress} disabled={!enabled} />
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[styles.buttonContainer, { marginBottom: 10 }]}>
                <View style={[styles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    {renderButtonItem(Strings[chosenLanguage].productDetailsBC.complianceHistory, onHistoryPress, {})}
                </View>
            </View>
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

    const handleButtonPress = (content: string = '') => {
        if (content == Strings[chosenLanguage].productDetailsBC.productInformation) setProductDetailViewExpanded(!isProductDetailViewExpanded);
        else setProductImageViewExpanded(!isProductImageViewExpanded);
    }

    const renderCompliantImage = (isCompliant: boolean) => {
        return (
            <View style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginEnd: 5 }]}>
                <CompliantStatusIllustrationBC compliant={isCompliant} />
            </View>
        );
    }

    const renderRow = (name: string, value: any, numberOfLines: any = undefined, isCompliant: any = undefined) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, styles.inspectionProductRowExtended]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    {isCompliant === true ? renderCompliantImage(true) : isCompliant === false ? renderCompliantImage(false) : null}
                    <Text numberOfLines={numberOfLines} style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                </View>
            </View>
        );
    }

    const renderDate = (text: string, date: any, compliant: boolean) => {
        return renderRow(text, date ? getFormattedDate(date) : undefined, undefined, date ? compliant : undefined);
    }

    const renderDetails = () => {
        return (
            <View style={[foodAlertStyle.alertBody, { marginBottom: 20 }]}>
                {renderRow(Strings[chosenLanguage].productDetailsBC.barcode, product?.dMBarcode)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.description, product?.productDescription)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.quantity, product?.quantity)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.brand, product?.brand)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.tradeName, product?.tradeName)}
                {renderRow(Strings[chosenLanguage].productDetailsBC.country, product?.countryOfOrigin)}
                {/* Production date will always be compliant */}
                {renderDate(Strings[chosenLanguage].productDetailsBC.productionDate, product?.productionDate, true)}
                {renderDate(Strings[chosenLanguage].productDetailsBC.expiryDate, product?.expiryDate, !isDateExpired(product?.expiryDate!))}
            </View>
        )
    }

    const getImageSource = (item: any) => {
        return `data:image/${item?.FileExt};base64,${item?.AssetFileBuffer}`;
    }

    // TODO: refactor
    const renderImageItem = (item: any) => {
        // render only image attachments
        if (isImageAllowed(item?.FileExt)) {
            return (
                <Image style={[styles.imageHorizontalStyle]} source={{ uri: getImageSource(item) }} />
            )
        }
        return null;
    }

    const renderEmptyListView = () => {
        return (
            <EmptyComponentBC value={Strings[chosenLanguage].productDetailsBC.noProductImagesAvailable} />
        )
    }

    const renderImageList = () => {
        return (
            <View style={[foodAlertStyle.alertBody]}>
                <FlatList
                    contentContainerStyle={{justifyContent: 'center', flexGrow: 1 }}
                    horizontal={true}
                    data={product?.attachments}
                    renderItem={({ item }) => renderImageItem(item)}
                    keyExtractor={item => item?.id}
                    ListEmptyComponent={() => renderEmptyListView()}
                    showsHorizontalScrollIndicator={false}
                />
            </View>
        )
    }

    const renderTitle = (title: string, onPress: any = () => { }, isExpandedIcon: boolean) => {
        return (
            <TouchableOpacity activeOpacity={0.5}
                style={[dropdownStyles.dropdownContainer, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { backgroundColor: fontColor.greenShade }]}
                onPress={onPress}>
                <Text style={[dropdownStyles.dropdownTitle, { textAlign: 'center' }]}>{title}</Text>
                <View style={dropdownStyles.iconContainer}>
                    <Image style={dropdownStyles.icon}
                        source={
                            isExpandedIcon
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

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        fadingEdgeLength={50}
                        style={{ marginTop: 20 }}>
                        {renderTitle(Strings[chosenLanguage].productDetailsBC.productInformation, () => handleButtonPress(Strings[chosenLanguage].productDetailsBC.productInformation), isProductDetailViewExpanded)}
                        {isProductDetailViewExpanded ? renderDetails() : <View style={{ margin: 10 }} />}
                        {renderTitle(Strings[chosenLanguage].productDetailsBC.productImages, () => handleButtonPress(Strings[chosenLanguage].productDetailsBC.productImages), isProductImageViewExpanded)}
                        {isProductImageViewExpanded ? renderImageList() : null}
                    </ScrollView>
                    {renderBottomButtons()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionProductEnquiryDetailsBC);