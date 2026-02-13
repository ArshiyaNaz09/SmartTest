// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, FlatList, ImageBackground, SafeAreaView, View } from 'react-native';

// Import components
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import { EmptyComponentBC } from '../components/ListHelperComponentsBC';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitleBC from '../components/ScreenTitleBC';
import InspectionFoodAlertBC from './InspectionFoodAlertsBC';
import PickerComponentBC from '../components/widgets/PickerComponentBC';

// Import dependencies
import { Context } from '../../utils/Context';
import { routeNames } from '../../config/config';
import useInject from '../../hooks/useInject';
import { observer } from 'mobx-react';
import NavigationService from '../../services/NavigationService';
import { RootStoreModel } from '../../store/rootStore';
import Strings from '../../config/strings';
import { useFocusEffect } from '@react-navigation/native';
import { constants } from '../../config/constants';

// Import styles
import { styles } from '../styles/commonStyles';

const InspectionChecklistBC: React.FC = () => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({ inspectionDetailsDraft: rootStore.inspectionDetailsModelBC });
    const { inspectionDetailsDraft } = useInject(mapStore);

    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    const [openedListName, setOpenedListName] = useState('');
    const [showFoodAlert, setShowFoodAlert] = useState(false);

    const flatListRef = useRef<FlatList>(null);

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

    // Show food alerts if any configured against each product
    useEffect(() => {
        let alertList = inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts();
        if (alertList && alertList?.length > 0) {
            setTimeout(() => {
                setShowFoodAlert(true);
            }, 200);
        }
    }, []);

    const handleBackPress = (callback?: () => boolean) => {
        // TODO: Remove after confirmation
        // Taking user confirmation on backpress is not needed as now we are saving data in local database
        // Alert.alert(Strings[chosenLanguage].inspectionDetailsBC.warning, Strings[chosenLanguage].inspectionDetailsBC.warningMessage, [
        //     {
        //         text: Strings[chosenLanguage].foodAlertBC.cancel,
        //         onPress: () => null,
        //         style: 'cancel',
        //     },
        //     {
        //         text: Strings[chosenLanguage].foodAlertBC.confirm,
        //         onPress: () => {
        //             callback ? callback() : NavigationService.goBack();
        //         }
        //     }
        // ]);
        if (callback) {
            callback();
        }
        else {
            NavigationService.goBack();
        }
        return true;
    }

    const renderEmptyListView = () => {
        return (
            <EmptyComponentBC />
        )
    }

    const onNextPress = () => {
        NavigationService.navigate(routeNames.InspectionConfirmationBC);
    }

    const closeFoodAlert = () => {
        handleBackPress(() => {
            setTimeout(() => {
                setShowFoodAlert(false);
                // Add timeout to avoid glitch in navigation & modal close
                setTimeout(() => {
                    NavigationService.goBack();
                }, 200);
            }, 200);
            return true;
        });
    }

    const renderCustomDropDown = (index: any, item: any, length: any) => {
        return (
            <PickerComponentBC
                type={constants.PICKER_TYPES.CHECKLIST}
                name={context?.isArabic ? item?.nameARA : item?.name}
                openedListName={openedListName}
                setOpenedListName={setOpenedListName}
                data={item?.listOfAnswers}
                selectedItem={item?.status}
                onSelectItem={(checklist: any) => inspectionDetailsDraft.getSelectedProduct()?.updateInspectionChecklistItem(inspectionDetailsDraft.inspectionNumber!, checklist)}
                scrollToEnd={() => index === (length - 1) ? flatListRef.current?.scrollToEnd() : {}}
            />
        )
    }

    const renderHeader = () => {
        return (
            <View style={styles.header}>
                <Header isArabic={context?.isArabic} onBackNavigation={(callback: any) => handleBackPress(callback)} />
            </View>
        )
    }

    const renderBottomBar = () => {
        // isNavigate is used to show warning while navigating out
        return (
            <View style={styles.bottomBar}>
                <BottomComponent isArabic={context?.isArabic} isNavigate={true} />
            </View>
        )
    }

    const renderHeaderComponent = () => {
        return (
            <View style={styles.listHeader}>
                <TitleWithIdAndTimerBC updateInspectionTime={updateInspectionTime} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionDetailsBC.inspectionChecklist} />
        )
    }

    const renderNextButton = () => {
        return (
            <View style={{ marginVertical: 20 }}>
                <ButtonComponentBC buttonText={Strings[chosenLanguage].inspectionDetailsBC.next} onPress={() => onNextPress()}
                    disabled={!inspectionDetailsDraft.getSelectedProduct()?.isAllChecklistsSelected()}
                />
            </View>
        )
    }

    const showFoodAlertModal = () => {
        return (
            <InspectionFoodAlertBC showModal={showFoodAlert} closeModal={() => closeFoodAlert()} toggleModal={() => setShowFoodAlert(!showFoodAlert)} />
        )
    }

    const renderChecklist = () => {
        return (
            <FlatList
                ref={flatListRef}
                style={styles.listStyle}
                data={inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductChecklist()}
                renderItem={({ item, index }) => renderCustomDropDown(index, item, inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductChecklist()?.length)}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => renderEmptyListView()}
                keyExtractor={(item, index) => index?.toString()}
                fadingEdgeLength={50}
            />
        )
    }

    return (
        <SafeAreaView style={styles.root}>
            <ImageBackground style={styles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={styles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderChecklist()}
                    {renderNextButton()}
                </View>
                {renderBottomBar()}
                {inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts() ? showFoodAlertModal() : null}
            </ImageBackground>
        </SafeAreaView>
    );
};
export default observer(InspectionChecklistBC);