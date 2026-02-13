import React, { useContext, useEffect, useRef, useState } from "react";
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
import SpinnerComponentBC from "../components/SpinnerComponentBC";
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
import { getFormattedDate } from "../utils";

interface Props {
    route: any;
};

const InspectionProductHistoryBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";
    const isSearchFlow = props?.route?.params?.isSearchFlow;

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    let productId = props?.route?.params?.productId || '';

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
        fetchComplianceHistory();
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const fetchComplianceHistory = () => {
        setLoading(true);
        inspectionDetailsDraft.callProductComplianceHistoryApi(context?.isArabic, productId)?.then(() => {
            setLoading(false);
        });
    }

    const onConfirmPress = () => {
        NavigationService.goBack();
    }

    const renderHeaderComponent = () => {
        if (isSearchFlow) return null;
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].productDetailsBC.complianceHistory} />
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

    const renderDate = (text: string, date: any) => {
        return renderRow(text, date ? getFormattedDate(date) : undefined);
    }

    const renderHistoryItem = (item: any) => {
        return (
            <>
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.inspectionRef, item?.referenceNumber)}
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.type, item?.type)}
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.status, item?.status)}
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.sRNum, item?.sRNumber)}
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.channel, item?.channel)}
                {renderRow(Strings[chosenLanguage].complianceHistoryBC.riskLevel, item?.riskLevel)}
                {renderDate(Strings[chosenLanguage].complianceHistoryBC.createdDate, item?.createdDate)}
            </>
        )
    }

    const renderEmptyListView = () => {
        return (
            <EmptyComponentBC value={Strings[chosenLanguage].productDetailsBC.complianceHistoryNotAvailable} />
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
                    data={inspectionDetailsDraft.getSelectedProduct()?.getProductComplianceHistory()}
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
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionProductHistoryBC);