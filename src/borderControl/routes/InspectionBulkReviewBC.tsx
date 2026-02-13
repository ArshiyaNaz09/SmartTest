import React, { useContext, useEffect, useRef, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, BackHandler, Alert } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { useFocusEffect } from "@react-navigation/native";
import { isResponseSuccess } from "../utils";
import { routeNames } from "../../config/config";

// Import Components
import InspectionProductBC from "../components/InspectionProductBC";
import SpinnerComponentBC from "../components/SpinnerComponentBC";
import Header from "../../components/Header";
import TitleWithIdAndTimerBC from "../components/TitleWithIdAndTimerBC";
import ScreenTitleBC from "../components/ScreenTitleBC";
import { EmptyComponentBC, SeparatorComponentBC } from "../components/ListHelperComponentsBC";
import BottomComponent from "../../components/BottomComponent";
import ButtonComponentBC from "../components/widgets/ButtonComponentBC";

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/inspectionProductStyle'

interface Props {
    route: any;
};

const InspectionBulkReviewBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        loginDraft: rootStore.loginModel,
    });
    const { inspectionDetailsDraft, loginDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);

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

    const isAllProductsInBulk = () => {
        return inspectionDetailsDraft.getProductsList()?.length &&
            inspectionDetailsDraft.getBulkProductsList()?.length! === inspectionDetailsDraft.getProductsList()?.length;
    }

    const reloadProducts = (response: any) => {
        if (isResponseSuccess(response?.Status)) {
            NavigationService.navigate(routeNames.InspectionProductsBC, { reloadProducts: true });
        }
    }

    const transferPress = () => {
        // if full transfer && CD details completed, then navigate to transfer, else show CD screen
        if (isAllProductsInBulk() && !inspectionDetailsDraft.getSrData()?.isFinalizeOrTransferAllowed()) {
            onSrPress(true);
        }
        else {
            NavigationService.navigate(routeNames.InspectionTransferBC, { isPartialTransfer: !isAllProductsInBulk() });
        }
    }

    const bulkInspectionPress = () => {
        setLoading(true);
        // isCompleteInspection to be passed as false because this is product level inspection
        inspectionDetailsDraft.callInspectionUpdateApi(loginDraft.getInspectorId(), loginDraft.getUsername(), inspectionDetailsDraft.getBulkProductsList(), false, context?.isArabic).then((response: any) => {
            setLoading(false);
            reloadProducts(response);
        });
    }

    const onSrPress = (showWarning: boolean = false) => {
        NavigationService.navigate(routeNames.InspectionCustomDeclarationBC, { showWarning });
    }

    const onBulkUpdatePress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionTransferBC.confirmAction,
            isAllProductsInBulk() ? Strings[chosenLanguage].inspectionTransferBC.confirmInspectionOrFullTransfer : Strings[chosenLanguage].inspectionTransferBC.confirmInspectionOrTransfer, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => null,
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].inspectionTransferBC.bulkInspection,
                onPress: () => bulkInspectionPress(),
            },
            {
                text: isAllProductsInBulk() ? Strings[chosenLanguage].inspectionTransferBC.completeTransfer : Strings[chosenLanguage].inspectionTransferBC.partialTransfer,
                onPress: () => transferPress(),
            }
        ]);
    }

    const renderProductItem = (product: any) => {
        return (
            <InspectionProductBC product={product} disableSelection />
        );
    }

    const renderEmptyListView = () => {
        return (
            <EmptyComponentBC value={Strings[chosenLanguage].productDetailsBC.noProductAvailable} />
        )
    }

    const renderItemSeparator = () => {
        return (
            <SeparatorComponentBC />
        )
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionTransferBC.transferReview} />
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
                <Header isArabic={context?.isArabic} onBackNavigation={handleBackPress} />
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

    const renderProductsList = () => {
        return (
            <FlatList
                style={[styles.productListStyle, { marginTop: 20 }]}
                contentContainerStyle={[commonStyles.listContentContainer, inspectionDetailsDraft.showBulkButton() ? {} : commonStyles.extendedContainer]}
                keyExtractor={(item, index) => index?.toString()}
                data={inspectionDetailsDraft.getBulkProductsList()}
                renderItem={({ item, index }) => renderProductItem(item)}
                ItemSeparatorComponent={() => renderItemSeparator()}
                ListEmptyComponent={() => renderEmptyListView()}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={100}
            />
        )
    }

    const renderBulkUpdateButton = () => {
        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].inspectionConfirmationBC.confirm}
                buttonStyle={{ marginVertical: 20 }}
                onPress={onBulkUpdatePress}
            />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderProductsList()}
                    {renderBulkUpdateButton()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionBulkReviewBC);