// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Import UI components/widgets
import { SafeAreaView, ImageBackground, View, BackHandler, FlatList, Alert } from "react-native";
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import PickerComponentBC from '../components/widgets/PickerComponentBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitleBC from '../components/ScreenTitleBC';

// Import depdendencies
import NavigationService from '../../services/NavigationService';
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { routeNames } from '../../config/config';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { isResponseSuccess, matchSubString } from '../utils';
import { Context } from '../../utils/Context';
import { constants } from '../../config/constants';
import { RealmController } from '../../database/RealmController';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/confirmationStyles';

let realm = RealmController.getRealmInstance();

const InspectionConfirmationBC: React.FC = () => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        loginDraft: rootStore.loginModel,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC
    });
    const { inspectionDetailsDraft, loginDraft, inspectionMasterDataDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    const [openedListName, setOpenedListName] = useState('');
    const flatListRef = useRef<FlatList>(null);

    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    useFocusEffect(
        React.useCallback(() => {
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
        // Fetch again if confirmation data is not available
        if (inspectionMasterDataDraft.getContraventionList()?.length! < 1 || inspectionMasterDataDraft.getRemarksList()?.length! < 1 || inspectionMasterDataDraft.getFinalStatusList()?.length! < 1) {
            setLoading(true);
            inspectionMasterDataDraft.fetchMasterData(context?.isArabic, true).then(() => {
                setLoading(false);
                updateFinalStatus();
            });
        }
        else updateFinalStatus();

        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const updateFinalStatus = () => {
        // If final status not set by user or received in API or is not valid entry like "Transfer Initiated", then update to default values
        let productFromDb = RealmController.getProductByIdBC(realm, inspectionDetailsDraft?.inspectionNumber!, inspectionDetailsDraft?.getSelectedProduct()?.productId!);
        let isValid: boolean = inspectionMasterDataDraft.isFinalStatusValid(productFromDb?.inspectionFinalStatus?.default);
        if (!isValid) {
            let grantReleased = inspectionMasterDataDraft.getGrantReleasedFinalStatus();
            let forwardSampling = inspectionMasterDataDraft.getForwardForSamplingtFinalStatus();

            // set product action as Forward for Sampling for Red channel
            if (matchSubString(inspectionDetailsDraft.getSelectedProduct()?.channel!, constants.CHANNEL_COLORS.RED)) {
                inspectionDetailsDraft.getSelectedProduct()?.updateInspectionFinalStatus(forwardSampling?.answer!, forwardSampling?.default!, inspectionDetailsDraft.inspectionNumber!);
            }
            // set product action as Grant Released for Green & Yellow
            else inspectionDetailsDraft.getSelectedProduct()?.updateInspectionFinalStatus(grantReleased?.answer!, grantReleased?.default!, inspectionDetailsDraft.inspectionNumber!);
        }
    }

    const confirmationData = () => {
        const data = [
            {
                name: Strings[chosenLanguage].inspectionConfirmationBC.productAction,
                data: inspectionMasterDataDraft.getFinalStatusList(),
                selectedValue: inspectionDetailsDraft.getSelectedProduct()?.getSelectedInspectionFinalStatus()?.answer,
                onSelectItem: (status: any) => {
                    // Reset data of other fields when Product Action is changed
                    inspectionDetailsDraft.getSelectedProduct()?.updateInspectionContravention("", "", inspectionDetailsDraft.inspectionNumber!);
                    inspectionDetailsDraft.getSelectedProduct()?.updateInspectionUpdateRemarks("", "", inspectionDetailsDraft.inspectionNumber!);
                    inspectionDetailsDraft.getSelectedProduct()?.updateInspectionFinalStatus(status?.answer, status?.default, inspectionDetailsDraft.inspectionNumber!);
                }
            },
            {
                name: Strings[chosenLanguage].inspectionConfirmationBC.contravention,
                data: inspectionMasterDataDraft.getContraventionList(),
                selectedValue: inspectionMasterDataDraft.getRelatedContravention(inspectionDetailsDraft.getSelectedProduct()?.getSelectedInspectionContravention()?.answer || ""),
                onSelectItem: (status: any) => { inspectionDetailsDraft.getSelectedProduct()?.updateInspectionContravention(status?.answer, status?.default, inspectionDetailsDraft.inspectionNumber!); }
            },
            {
                name: Strings[chosenLanguage].inspectionConfirmationBC.remarks,
                data: inspectionMasterDataDraft.getRemarksList(),
                selectedValue: inspectionMasterDataDraft.getRelatedRemarks(inspectionDetailsDraft.getSelectedProduct()?.getSelectedInspectionUpdateRemarks()?.answer || ""),
                onSelectItem: (status: any) => { inspectionDetailsDraft.getSelectedProduct()?.updateInspectionUpdateRemarks(status?.answer, status?.default, inspectionDetailsDraft.inspectionNumber!); }
            }
        ];
        return data;
    }

    const getFilteredConfirmationData = () => {
        // If final status is compliant, then skip contravention field
        if (inspectionDetailsDraft.getSelectedProduct()?.isGrantReleased(true)) {
            return confirmationData().filter((item) => item.name !== Strings[chosenLanguage].inspectionConfirmationBC.contravention);
        }
        return confirmationData();
    }

    const onReviewPress = () => {
        NavigationService.navigate(routeNames.InspectionReviewBC, { parentScreen: routeNames.InspectionConfirmationBC });
    }

    const completeConfirmPress = () => {
        // Execute the function passed from parent to save time elapsed for current inspection
        updateInspectionTime?.current(); // = inspectionDetailsDraft.updateInspectionElapsedTimeMs(time)
        setLoading(true);
        // isCompleteInspection to be passed as false because this is product level inspection
        // BulkProducts to be passed as undefined as it is single product inspection
        inspectionDetailsDraft.callInspectionUpdateApi(loginDraft.getInspectorId(), loginDraft.getUsername(), undefined, false, context?.isArabic).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                NavigationService.navigate(routeNames.InspectionProductsBC, { reloadProducts: true });
            }
        });
    }

    const onConfirmPress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionConfirmationBC.confirm, Strings[chosenLanguage].inspectionConfirmationBC.confirmSubmission, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => null,
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => completeConfirmPress(),
            }
        ]);
    }

    const renderBottomButtons = () => {
        return (
            <View style={styles.buttonContainer}>
                <ButtonComponentBC buttonText={Strings[chosenLanguage].inspectionConfirmationBC.review} onPress={onReviewPress} isSecondary disabled={!inspectionDetailsDraft.getSelectedProduct()?.isConfirmationDataValid()} />
                <View style={{ margin: 5 }} />
                <ButtonComponentBC buttonText={Strings[chosenLanguage].inspectionConfirmationBC.confirm} onPress={onConfirmPress} disabled={!inspectionDetailsDraft.getSelectedProduct()?.isConfirmationDataValid()} />
            </View>
        )
    }

    const renderDropdownItem = (index: any, item: any, length: any) => {
        return (
            <PickerComponentBC
                name={item?.name}
                openedListName={openedListName}
                setOpenedListName={setOpenedListName}
                data={item?.data}
                selectedItem={item?.selectedValue}
                onSelectItem={(status: any) => item?.onSelectItem(status)}
            />
        );
    }

    const renderInspectionList = () => {
        // If all checklists are compliant then only show final status field
        return (
            <FlatList
                ref={flatListRef}
                contentContainerStyle={commonStyles.listContentContainer}
                nestedScrollEnabled
                style={commonStyles.listStyle}
                data={getFilteredConfirmationData()}
                renderItem={({ item, index }) => renderDropdownItem(index, item, inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductChecklist()?.length)}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item, index) => index?.toString()}
                fadingEdgeLength={20}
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

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionConfirmationBC.inspectionConfirmation} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderInspectionList()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    )
}

export default observer(InspectionConfirmationBC);