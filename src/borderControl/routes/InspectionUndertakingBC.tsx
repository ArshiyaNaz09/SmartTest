// Import native modules
import { observer } from 'mobx-react';
import React, { useContext, useEffect, useRef, useState } from 'react';

// Import UI components/widgets
import { View, SafeAreaView, ImageBackground, Alert, FlatList } from "react-native";
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import Header from '../../components/Header';
import BottomComponent from '../../components/BottomComponent';
import ScreenTitleBC from '../components/ScreenTitleBC';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';
import CustomCheckBoxComponentBC from '../components/widgets/CustomCheckBoxComponentBC';
import { EmptyComponentBC } from '../components/ListHelperComponentsBC';

// Import depdendencies
import useInject from '../../hooks/useInject';
import { RootStoreModel } from '../../store/rootStore';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import NavigationService from '../../services/NavigationService';
import { isResponseSuccess } from '../utils';
import { constants } from '../../config/constants';
import { routeNames } from '../../config/config';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/undertakingStyles';

interface Props {
    route: any;
};

const InspectionUndertakingBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC,
    });

    const { inspectionDetailsDraft, inspectionMasterDataDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    const [undertakingData, updateUndertakingData] = useState(inspectionMasterDataDraft.getUndertakingData(context?.isArabic));

    // Clear all the reasons on screen launch or refresh
    useEffect(() => {
        clearUndertakingReasons();
        if (inspectionMasterDataDraft.getFinancialUndertakingList()?.length! < 1 || inspectionMasterDataDraft.getNormalUndertakingList()?.length! < 1) {
            setLoading(true);
            inspectionMasterDataDraft.fetchMasterData(context?.isArabic)?.then(() => {
                setLoading(false);
            });
        }
    }, []);

    const completeConfirmPress = () => {
        setLoading(true);
        inspectionDetailsDraft.callUndertakingApi(context?.isArabic, undertakingData).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                setLoading(true);
                // On success, call inspection details api to disable the button in task details
                let payload = { InspectionReference: props?.route?.params?.taskId };
                inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic)?.then((res: any) => {
                    setLoading(false);
                    NavigationService.navigate(routeNames.InspectionTaskDetailsBC, { undertakingSubmitted: true });
                });
            }
        });
    }

    const onConfirmPress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionConfirmationBC.confirm, Strings[chosenLanguage].undertakingInspectionBC.inspectionUndertakingWarning, [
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

    const clearUndertakingReasons = (undertakingType?: any) => {
        if (undertakingType) {
            undertakingType?.reasons?.map((tempReason: any) => {
                tempReason.isSelected = false;
                return tempReason;
            });
        }
        // Else clear all the data
        else {
            updateUndertakingData(
                undertakingData?.map((tempType: any) => {
                    if (tempType?.flagName !== constants.UNDERTAKING_FINALIZE_FLAG) {
                        tempType?.reasons?.map((tempReason: any) => {
                            tempReason.isSelected = false;
                        });
                        tempType.isSelected = false;
                        tempType.selectedCount = 0;
                    }
                    return tempType;
                })
            );
        }
    }

    // Update the type for undertaking to selected or not
    const updateUndertakingType = (type: string) => {
        updateUndertakingData(
            undertakingData?.map((tempType: any) => {
                if (tempType?.type === type) {
                    if (tempType?.isSelected) {
                        tempType.selectedCount = 0;
                        clearUndertakingReasons(tempType);
                    }
                    tempType.isSelected = !tempType?.isSelected;
                }
                return tempType;
            })
        );
    }

    // Update the reasons for undertaking types to selected or not
    const updateUndertakingReason = (type: string, reason: string) => {
        updateUndertakingData(
            // Iterate through parent list to find the matching type
            undertakingData?.map((tempType: any) => {
                if (tempType?.type === type) {
                    // If a child is selected and parent is not selected, then auto select the parent as well
                    if (!tempType?.isSelected) tempType.isSelected = true;
                    tempType?.reasons?.map((tempReason: any) => {
                        if (tempReason?.answer === reason) {
                            if (tempReason.isSelected) tempType.selectedCount -= 1;
                            else tempType.selectedCount += 1;
                            tempReason.isSelected = !tempReason?.isSelected;
                        }
                    });
                }
                return tempType;
            })
        );
    }

    const isButtonEnabled = () => {
        // If none of the reason is selected, then disable the button
        let isButtonEnabled = true;
        let selectedData = undertakingData?.filter((tempType: any) => tempType?.flagName !== constants.UNDERTAKING_FINALIZE_FLAG && tempType?.isSelected);
        if (selectedData?.length < 1) return false;
        else selectedData?.map((tempType: any) => { if (tempType?.selectedCount < 1) isButtonEnabled = false; });
        return isButtonEnabled;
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].taskDetailsBC.inspectionUndertaking} />
        )
    }

    const renderHeaderTitle = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC hideTimer />
            </View>
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[styles.buttonContainer]}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].taskDetailsBC.undertaking}
                    disabled={!isButtonEnabled()}
                    onPress={onConfirmPress} />
            </View>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    const renderEmptyListView = (flagName: string) => {
        if (flagName === constants.UNDERTAKING_FINALIZE_FLAG) return null;
        return (
            <EmptyComponentBC />
        )
    }

    const renderUndertakingDetails = (undertakingDetails: any) => {
        return (
            <FlatList
                contentContainerStyle={commonStyles.listContentContainer}
                keyExtractor={(item, index) => index?.toString()}
                data={undertakingDetails?.reasons}
                renderItem={({ item, index }) => renderCheckBoxDetails(item, undertakingDetails?.type)}
                ItemSeparatorComponent={() => renderCheckBoxSeparator()}
                ListEmptyComponent={() => renderEmptyListView(undertakingDetails?.flagName)}
                scrollEnabled={false}
            />
        )
    }

    const renderCheckBoxDetails = (item: any, type: string) => {
        return (
            <CustomCheckBoxComponentBC
                label={item?.answer}
                isSelected={item?.isSelected}
                onPress={() => updateUndertakingReason(type, item?.answer)}
            />
        )
    }

    const renderCheckBox = (item: any) => {
        return (
            <View style={styles.checkBoxContainer}>
                <CustomCheckBoxComponentBC
                    label={item?.type}
                    isSelected={item?.isSelected}
                    onPress={() => updateUndertakingType(item?.type)}
                    isHeading={true}
                    disabled={item?.flagName === constants.UNDERTAKING_FINALIZE_FLAG}
                />
                <View style={context?.isArabic ? styles.checkBoxSubContainerAr : styles.checkBoxSubContainer}>
                    {renderUndertakingDetails(item)}
                </View>
            </View>
        )
    }

    const renderCheckBoxSeparator = () => {
        return (
            <View style={commonStyles.separator} />
        )
    }

    const renderUndertakingForm = () => {
        return (
            <View style={commonStyles.subContainer}>
                <FlatList
                    contentContainerStyle={commonStyles.listContentContainer}
                    keyExtractor={(item, index) => index?.toString()}
                    data={undertakingData}
                    renderItem={({ item, index }) => renderCheckBox(item)}
                    ItemSeparatorComponent={() => renderCheckBoxSeparator()}
                    fadingEdgeLength={100}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderTitle()}
                    {renderUndertakingForm()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    )
}
export default observer(InspectionUndertakingBC);