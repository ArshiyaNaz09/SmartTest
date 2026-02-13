import React, { useContext, useEffect, useRef } from "react";
import { View, ImageBackground, SafeAreaView, FlatList, Text, BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";

// Import Components
import Header from "../../components/Header";
import TitleWithIdAndTimerBC from "../components/TitleWithIdAndTimerBC";
import ScreenTitleBC from "../components/ScreenTitleBC";
import BottomComponent from "../../components/BottomComponent";
import { EmptyComponentBC, VerticalBarSeparatorComponentBC } from "../components/ListHelperComponentsBC";
import ButtonComponentBC from "../components/widgets/ButtonComponentBC";

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/inspectionProductStyle';

interface Props {
    route: any;
};

const InspectionSamplingHistoryBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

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

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const onConfirmPress = () => {
        NavigationService.goBack();
    }

    const renderHeaderComponent = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].samplingBC.sampleResults} />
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
                <BottomComponent isArabic={context?.isArabic} />
            </View>
        )
    }

    const renderRow = (name: string, value: any,) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    <Text style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                </View>
            </View>
        );
    }

    const renderHistoryItem = (item: any) => {
        return (
            <>
                {renderRow(Strings[chosenLanguage].samplingBC.sampleId, item?.sampleId)}
                {renderRow(Strings[chosenLanguage].samplingBC.sampleCode, item?.sampleCode)}
                {renderRow(Strings[chosenLanguage].samplingBC.limsNumber, item?.limsNumber)}
                {renderRow(Strings[chosenLanguage].samplingBC.samplingReason, item?.reason)}
                {renderRow(Strings[chosenLanguage].samplingBC.finalResult, item?.finalResult)}
            </>
        )
    }

    const renderEmptyListView = () => {
        return (
            <EmptyComponentBC value={Strings[chosenLanguage].samplingBC.samplingResultsNa} />
        )
    }

    const renderVerticalSeparator = () => {
        return (
            <VerticalBarSeparatorComponentBC />
        )
    }

    const renderHistory = () => {
        return (
            <View style={commonStyles.subContainer}>
                <FlatList
                    contentContainerStyle={commonStyles.listContentContainer}
                    nestedScrollEnabled={true}
                    data={inspectionDetailsDraft.getSelectedProduct()?.getSamplingResults()}
                    keyExtractor={(item, index) => index?.toString()}
                    renderItem={({ item, index }) => renderHistoryItem(item)}
                    showsVerticalScrollIndicator={false}
                    fadingEdgeLength={50}
                    ItemSeparatorComponent={() => renderVerticalSeparator()}
                    ListEmptyComponent={() => renderEmptyListView()}
                />
            </View>
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[commonStyles.bottomButtonsContainer, { flex: 0 }]}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].foodAlertBC.done}
                    onPress={onConfirmPress} />
            </View>
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderHistory()}
                    {renderBottomButtons()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionSamplingHistoryBC);