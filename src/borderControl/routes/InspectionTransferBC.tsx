// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, BackHandler, FlatList, ImageBackground, SafeAreaView, TouchableOpacity, View } from 'react-native';

// Import UI components/widgets
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitleBC from '../components/ScreenTitleBC';
import CustomRadioButtonComponentBC from '../components/widgets/CustomRadioButtonComponentBC';
import PickerComponentBC from '../components/widgets/PickerComponentBC';
import TextInputComponentBC from '../components/widgets/TextInputComponentBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';

// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import NavigationService from '../../services/NavigationService';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { constants } from '../../config/constants';
import { routeNames } from '../../config/config';
import { isResponseSuccess } from '../utils';
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/undertakingStyles';
import { styles as transferStyles } from '../styles/transferStyles';

let realm = RealmController.getRealmInstance();

interface Props {
    route: any;
};

const InspectionTransferBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    // Creating a ref for updating time in timer component
    const updateInspectionTime = useRef(() => { });

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC,
        loginDraft: rootStore.loginModel,
        myTasksDraft: rootStore.myTasksModel
    });
    const { inspectionDetailsDraft, inspectionMasterDataDraft, loginDraft, myTasksDraft } = useInject(mapStore);

    let isPartialTransfer = props?.route?.params?.isPartialTransfer || false;
    let task = props?.route?.params?.task || {};



    const isAlreadyinWarehouse = () => {
        return task?.TaskType?.includes('Warehouse');
    }
    
    const [transferProductsOptions, updateTransferProductsOptions] = useState(inspectionMasterDataDraft.getTransferProductsOptions(context?.isArabic, isAlreadyinWarehouse()));
    const [openedListName, setOpenedListName] = useState('');
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    useEffect(() => {
        inspectionDetailsDraft.resetTransferData();
        // Fetch again if dropdown data is not available
        if (inspectionMasterDataDraft.getTransferReasonsList()?.length! < 1 || inspectionMasterDataDraft.getTransferEmiratesList()?.length! < 1) {
            setLoading(true);
            inspectionMasterDataDraft.fetchMasterData(context?.isArabic, true).then(() => {
                setLoading(false);
            });
        }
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

    const onBackgroundPress = () => {
        setOpenedListName('');
    }

    const updateTransferType = (item: any) => {
        inspectionDetailsDraft.resetTransferData();
        // Set the selected item and reset all of the others
        updateTransferProductsOptions(
            transferProductsOptions?.map((tempOption: any) => {
                if (tempOption?.name === item?.name) tempOption.isSelected = !tempOption?.isSelected;
                else tempOption.isSelected = false;
                return tempOption;
            })
        )
    }

    const isButtonDisabled = () => {
        // If none of the reason is selected, then disable the button
        let selectedData = transferProductsOptions?.find((tempType: any) => tempType?.isSelected);
        // None of the field is required for Warehouse, hence disabling the validation
        return selectedData === undefined || (inspectionDetailsDraft.isTransferCompleteDisabled() && selectedData?.type === constants.TRANSFER_TYPES.EMIRATE);
    }

    const onConfirmPress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionTransferBC.transferProducts,
            isPartialTransfer ?
                Strings[chosenLanguage].inspectionTransferBC.partialTransferAlert :
                Strings[chosenLanguage].inspectionTransferBC.fullTransferAlert, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => { },
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => onCompletePress(isPartialTransfer),
            }
        ]);
    }

    const onCompleteTransferResponse = (response: any) => {
        setLoading(false);
        if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
            NavigationService.navigate(routeNames.InspectionTaskDetailsBC, { completeInspection: true });
        }
    }

    const refreshMyTasks = () => {
        let loginData = RealmController.getLoginData(realm, LoginSchema.name);
        loginData = loginData['0'] ? loginData['0'] : {};
        myTasksDraft.callToGetTaskApi(loginData, true, context.isArabic, true)
    }

    const refreshProducts = (response: any) => {
        setLoading(false);
        if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
            refreshMyTasks();
            NavigationService.navigate(routeNames.InspectionProductsBC, { reloadProducts: true });
        }
    }

    const onPartialTransferResponse = (response: any, isWarehouse: boolean = false) => {
        if (isWarehouse) {
            // Adding delay to allow Siebel to create a new task for Warehouse Inspection
            setTimeout(() => {
                refreshProducts(response);
            }, 0);
        }
        else {
            refreshProducts(response);
        }
    }

    const callCompleteTransferApi = (isWarehouse: boolean) => {
        inspectionDetailsDraft.callInspectionTransferApi(loginDraft.getInspectorId(), loginDraft.getUsername(), inspectionDetailsDraft.listOfProducts, true, isWarehouse, context?.isArabic).then((response: any) => {
            onCompleteTransferResponse(response);
        });
    }

    const callPartialTransferApi = (isWarehouse: boolean) => {
        inspectionDetailsDraft.callInspectionTransferApi(loginDraft.getInspectorId(), loginDraft.getUsername(), inspectionDetailsDraft.getBulkProductsList(), false, isWarehouse, context?.isArabic).then((response: any) => {
            onPartialTransferResponse(response, isWarehouse);
        });
    }

    const onCompletePress = (isPartialTransfer: boolean) => {
        setLoading(true);
        let isWarehouse = transferProductsOptions?.find((tempType: any) => tempType?.isSelected)?.type === constants.TRANSFER_TYPES.WAREHOUSE;
        if (isPartialTransfer) {
            callPartialTransferApi(isWarehouse);
        }
        else {
            callCompleteTransferApi(isWarehouse);
        }
    }

    const renderHeaderTitle = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC
                    updateInspectionTime={updateInspectionTime}
                />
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
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionTransferBC.transferProducts} />
        )
    }

    const renderTextInput = (label: any, placeholder: any = "", value: string | any = "", onChange: any = undefined, editable: boolean = true, keyboardType: string = 'default', maxLength: number = 30, error: boolean | string = "", onSubmit: any = undefined) => {
        return (
            <View style={transferStyles.fieldSeparator}>
                <TextInputComponentBC
                    value={value}
                    onTextChange={(text: string) => onChange && onChange(text)}
                    label={label}
                    placeholder={placeholder}
                    editable={editable}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    error={error}
                    onSubmitEditing={onSubmit ? (text: any) => onSubmit(text) : undefined}
                />
            </View>
        )
    }

    const renderDropdown = (name: string, data: any, selectedItem: string, onSelect: any) => {
        return (
            <PickerComponentBC
                name={name}
                openedListName={openedListName}
                setOpenedListName={setOpenedListName}
                data={data}
                selectedItem={selectedItem}
                onSelectItem={(status: any) => onSelect(status)}
                isHorizontal
            />
        );
    }

    const renderTransferDetails = (item: any) => {
        return (
            <View style={context?.isArabic ? transferStyles.transferDetailsViewAr : transferStyles.transferDetailsView}>
                {
                    renderDropdown(
                        Strings[chosenLanguage].inspectionTransferBC.transferReason,
                        inspectionMasterDataDraft.getTransferReasonsList(),
                        inspectionDetailsDraft.getTransferReason()?.answer!,
                        (status: any) => inspectionDetailsDraft.updateTransferReason(status?.answer, status?.default)
                    )
                }
                <View style={styles.fieldSeparator} />
                {
                    // If transfer requested, then show transfer emirate
                    // Else show a dropdown to select emirate
                    inspectionDetailsDraft.getSrData()?.isTransferRequired() && inspectionDetailsDraft.getSrData()?.destinationEmirate ?
                        renderTextInput(
                            Strings[chosenLanguage].inspectionTransferBC.transferEmirate,
                            Strings[chosenLanguage].inspectionTransferBC.transferEmirate,
                            inspectionDetailsDraft.getSrData()?.destinationEmirate || "",
                            undefined,
                            false
                        )
                        :
                        renderDropdown(
                            Strings[chosenLanguage].inspectionTransferBC.transferEmirate,
                            inspectionMasterDataDraft.getTransferEmiratesList(),
                            inspectionDetailsDraft.getTransferEmirate()?.answer!,
                            (status: any) => inspectionDetailsDraft.updateTransferEmirate(status?.answer, status?.default)
                        )
                }
                {
                    renderTextInput(
                        Strings[chosenLanguage].inspectionTransferBC.zadNumber,
                        Strings[chosenLanguage].inspectionTransferBC.zadNumber,
                        () => inspectionDetailsDraft.getZadNumber() || "",
                        inspectionDetailsDraft.updateZadNumber
                    )
                }
                {
                    renderTextInput(
                        Strings[chosenLanguage].inspectionTransferBC.transferRemarks,
                        Strings[chosenLanguage].inspectionTransferBC.transferRemarks,
                        () => inspectionDetailsDraft.getTransferRemarks() || "",
                        inspectionDetailsDraft.updateTransferRemarks,
                    )
                }
                {
                    renderTextInput(
                        Strings[chosenLanguage].inspectionTransferBC.goodsDescription,
                        Strings[chosenLanguage].inspectionTransferBC.goodsDescription,
                        () => inspectionDetailsDraft.getGoodsDescription() || "",
                        inspectionDetailsDraft.updateGoodsDescription,
                    )
                }
            </View>
        )
    }

    const renderRadioButton = (item: any) => {
        return (
            <View style={styles.checkBoxContainer}>
                <CustomRadioButtonComponentBC
                    label={item?.name}
                    isSelected={item?.isSelected}
                    onPress={() => updateTransferType(item)}
                    isHeading={true}
                />
                {item?.isSelected && item?.type === constants.TRANSFER_TYPES.EMIRATE ? renderTransferDetails(item) : null}
            </View>
        )
    }

    const renderCheckBoxSeparator = () => {
        return (
            <View style={commonStyles.separator} />
        )
    }

    const renderTransferForm = () => {
        return (
            <View style={commonStyles.subContainer}>
                <FlatList
                    contentContainerStyle={commonStyles.listContentContainer}
                    keyExtractor={(item, index) => index?.toString()}
                    data={transferProductsOptions}
                    renderItem={({ item, index }) => renderRadioButton(item)}
                    ItemSeparatorComponent={() => renderCheckBoxSeparator()}
                    fadingEdgeLength={100}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[styles.buttonContainer]}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].inspectionTransferBC.proceed}
                    disabled={isButtonDisabled()}
                    onPress={onConfirmPress} />
            </View>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <TouchableOpacity activeOpacity={1} onPress={onBackgroundPress}>
                <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                    {renderHeader()}
                    <View style={commonStyles.listContainer}>
                        {renderScreenTitle()}
                        {renderHeaderTitle()}
                        {renderTransferForm()}
                        {renderBottomButtons()}
                        {renderSpinner()}
                    </View>
                    {renderBottomBar()}
                </ImageBackground>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

export default observer(InspectionTransferBC);