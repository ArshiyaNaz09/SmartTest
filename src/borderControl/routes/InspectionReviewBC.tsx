// Import native modules
import React, { useContext, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { BackHandler, FlatList, ImageBackground, SafeAreaView, Text, View } from 'react-native';

// Import UI components/widgets
import { fontColor, routeNames } from '../../config/config';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitleBC from '../components/ScreenTitleBC';

// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import NavigationService from '../../services/NavigationService';
import { getFormattedDate } from '../utils';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { constants } from '../../config/constants';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/reviewStyles';

interface Props {
    route: any;
};

const InspectionReviewBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    const mapStore = (rootStore: RootStoreModel) => ({ inspectionDetailsDraft: rootStore.inspectionDetailsModelBC });
    const { inspectionDetailsDraft } = useInject(mapStore);

    let isInspectionFlow = props.route?.params?.parentScreen === routeNames.InspectionConfirmationBC;

    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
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

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const onDonePress = () => {
        NavigationService.goBack()
    }

    const getDateValue = (date: any) => {
        return date && getFormattedDate(date);
    }

    const renderHeaderTitle = () => {
        return (
            <View style={styles.headerTitle}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime} />
            </View>
        )
    }

    // If user came from Confirmation screen, then show his actions
    // Else show results recieved from API
    const renderReviewItem = (item: any, hideCompliant: boolean = false) => {
        let valueToShow = isInspectionFlow || !item?.result ? item?.status : item?.result;
        if (hideCompliant && valueToShow && valueToShow?.toLowerCase() === constants.CHECKLIST_STATUS.COMPLIANT) return null;
        return (
            <View style={[styles.reviewContainer, item?.style, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                <Text style={[styles.reviewTitle, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn, { color: item?.isHighlighted ? fontColor.redBorderColor : fontColor.TitleColor }]}>{(context?.isArabic ? item?.nameARA ?? item?.name : item?.name) + ': '}</Text>
                <View style={{ margin: 5 }} />
                <Text style={[styles.reviewValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{valueToShow || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
            </View>
        );
    }

    const renderButtonItem = (text: string, onPress: any, style: any = {}, isSecondary: boolean = false) => {
        return (
            <ButtonComponentBC buttonStyle={[{ flex: 1 }, style]} buttonText={text} isSecondary={isSecondary} onPress={onPress} />
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={styles.buttonContainer}>
                {
                    <View style={styles.buttonRow}>
                        {renderButtonItem(Strings[chosenLanguage].foodAlertBC.done, onDonePress)}
                    </View>
                }
            </View>
        )
    }

    const renderProductDetails = () => {
        return (
            <>
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.barcode, status: inspectionDetailsDraft?.getSelectedProduct()?.dMBarcode, isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.description, status: inspectionDetailsDraft?.getSelectedProduct()?.productDescription, isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.weight, status: (inspectionDetailsDraft?.getSelectedProduct()?.weight || Strings[chosenLanguage].taskListBC.notAvailable) + ' ' + (inspectionDetailsDraft?.getSelectedProduct()?.unit || ""), isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.quantity, status: inspectionDetailsDraft?.getSelectedProduct()?.quantity, isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.productionDate, status: getDateValue(inspectionDetailsDraft?.getSelectedProduct()?.productionDate), isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].productDetailsBC.expiryDate, status: getDateValue(inspectionDetailsDraft?.getSelectedProduct()?.expiryDate), isHighlighted: true })}
            </>
        )
    }

    // If user came from Confirmation screen, then show his actions
    // Else show results recieved from API
    const renderFinalStatus = () => {
        return (
            <>
                {renderReviewItem({ name: Strings[chosenLanguage].inspectionReviewBC.productAction, status: isInspectionFlow ? inspectionDetailsDraft?.getSelectedProduct()?.inspectionFinalStatus?.answer : inspectionDetailsDraft?.getSelectedProduct()?.productStatus?.answer, isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].inspectionReviewBC.contravention, status: isInspectionFlow ? inspectionDetailsDraft?.getSelectedProduct()?.inspectionContravention?.answer : inspectionDetailsDraft?.getSelectedProduct()?.inspectionContraventionToShow?.answer, isHighlighted: true })}
                {renderReviewItem({ name: Strings[chosenLanguage].inspectionReviewBC.remarks, status: isInspectionFlow ? inspectionDetailsDraft?.getSelectedProduct()?.updateRemarks?.answer : inspectionDetailsDraft?.getSelectedProduct()?.updateRemarksToShow?.answer, isHighlighted: true, style: { marginBottom: 0 } })}
            </>
        )
    }

    const renderReviewList = () => {
        return (
            <FlatList
                contentContainerStyle={styles.listContentContainer}
                style={styles.inspectionSummaryView}
                nestedScrollEnabled={true}
                data={inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductChecklist()}
                keyExtractor={(item, index) => index?.toString()}
                renderItem={({ item, index }) => renderReviewItem(item, true)}
                ListHeaderComponent={() => renderProductDetails()}
                ListFooterComponent={() => renderFinalStatus()}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}
            />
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionReviewBC.inspectionReview} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={styles.subContainer}>
                    {renderScreenTitle()}
                    {renderHeaderTitle()}
                    {renderReviewList()}
                    {renderBottomButtons()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView >
    );
}

export default observer(InspectionReviewBC);