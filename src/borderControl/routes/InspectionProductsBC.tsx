import React, { useContext, useEffect, useRef, useState } from "react";
import { FlatList, View, Text, ImageBackground, SafeAreaView, BackHandler, Alert, Keyboard, TouchableWithoutFeedback } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { useFocusEffect } from "@react-navigation/native";
import { constants } from "../../config/constants";
import * as consts from "../../config/constants";
import { routeNames } from "../../config/config";

// Import Components
import InspectionFoodAlertsBC from "./InspectionFoodAlertsBC";
import InspectionRecallProductBC from "../components/InspectionRecallProductBC";
import InspectionProductBC from "../components/InspectionProductBC";
import SearchBarComponentBC from "../components/widgets/SearchBarComponentBC";
import SpinnerComponentBC from "../components/SpinnerComponentBC";
import Header from "../../components/Header";
import TitleWithIdAndTimerBC from "../components/TitleWithIdAndTimerBC";
import ScreenTitleBC from "../components/ScreenTitleBC";
import { EmptyComponentBC, SeparatorComponentBC } from "../components/ListHelperComponentsBC";
import BottomComponent from "../../components/BottomComponent";
import ClassicPickerComponentBC from "../components/widgets/ClassicPickerComponentBC";
import ButtonComponentBC from "../components/widgets/ButtonComponentBC";
import ProductCameraScanBC from "../components/ProductCameraScanBC";
import CustomCheckBoxComponentBC from "../components/widgets/CustomCheckBoxComponentBC";
import PickerViolationComponentBC from '../components/widgets/PickerViolationComponentBC'
// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/inspectionProductStyle'
import { cloneDeep } from "lodash";

interface Props {
    route: any;
};

const InspectionProductsBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        loginDraft: rootStore.loginModel,
        inspectionMasterDataDraft: rootStore.inspectionMasterDataModelBC,
        violationChecklistDraft: rootStore.violationChecklistBC,

    });
    const { inspectionDetailsDraft, loginDraft, inspectionMasterDataDraft, violationChecklistDraft } = useInject(mapStore);

    const flatListRef = useRef<FlatList>(null);

    const [loading, setLoading] = useState(false);
    const [showFoodAlert, setShowFoodAlert] = useState(false);
    const [openedListName, setOpenedListName] = useState('');
    const [productList, setProductList] = useState(Array<any>);
    const [appliedFilters, setAppliedFilters] = useState(Array<any>);
    const [isCameraVisible, setCameraVisible] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [selectAll, setSelectAll] = useState(false);

    const [violationChecklist, setViolationChecklist] = useState(Array<any>);
    const [showFilters, setShowFilters] = useState(true);

    const isRecallTask = inspectionDetailsDraft.getSrData()?.isRecallTask();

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
        setViolationChecklist(cloneDeep(violationChecklistDraft.violationChecklist));

        fetchMasterData();
        setAppliedFilters(consts.PRODUCT_FILTERS_DATA);
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    useEffect(() => {
        // Show Alerts only if Recall task
        if (isRecallTask) {
            let alertList = inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts();
            if (alertList && alertList?.length > 0) {
                setTimeout(() => {
                    setShowFoodAlert(true);
                }, 200);
            }
        }
    }, []);

    // Execute when user comes back to this screen after submitting inspection
    useEffect(() => {
        // set bulk list to empty
        inspectionDetailsDraft.resetBulkProductsList();

        // fetch new product details
        if (props?.route?.params?.reloadProducts) {
            inspectionDetailsDraft.resetProductsList();
            reloadInspectionDetails();
            // setting prop to false to allow reload on as many re-renders
            props.route.params.reloadProducts = false;
        }

        // Set products list with initial data
        setProductList(inspectionDetailsDraft.getFilteredProducts());
    }, [props?.route?.params?.reloadProducts]);

    useEffect(() => {
        let bulkProductsSize = getBulkListSize();
        // If bulk list length is less than products list length, then uncheck Select All option on list update
        if (inspectionDetailsDraft.getBulkProductsList()?.length! < bulkProductsSize) {
            setSelectAll(false);
        }
        // If bulk list length is equal to products list length, then check Select All option on list update
        else if (bulkProductsSize && inspectionDetailsDraft.getBulkProductsList()?.length! === bulkProductsSize) {
            setSelectAll(true);
        }
    }, [inspectionDetailsDraft.getBulkProductsList()?.length, productList?.length]);

    // Triggered on success of barcode reading from product
    const onBarCodeRead = (event: any) => {
        if (event && event?.data) setSearchValue(event?.data);
        setCameraVisible(false);
    }

    const getBulkListSize = () => {
        // TODO: Update when required from BA
        // return inspectionDetailsDraft.getFilteredBulkList(productList)?.length;
        return productList?.length;
    }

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

    const fetchMasterData = () => {
        // If units are not present, then fetch data
        if (inspectionMasterDataDraft.getRecallUnitsList()?.length! < 1) {
            // Show loader only for recall task as units are required for user to complete action
            if (isRecallTask) setLoading(true);
            inspectionMasterDataDraft.fetchMasterData(context?.isArabic).then((response: any) => {
                setLoading(false);
            });
        }
    }

    // Reload products once inspection has been updated
    const reloadInspectionDetails = () => {
        // set bulk list to empty
        inspectionDetailsDraft.resetBulkProductsList();
        setSelectAll(false);
        setLoading(true);
        let inspectionReference = props.route.params?.inspectionReference;
        let payload = { InspectionReference: inspectionReference };
        inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic)?.then(() => {
            setProductList(inspectionDetailsDraft.getFilteredProducts());
            setLoading(false);
        });
    }

    // Handling for each dropdown filter
    const getFilterData = (name: string, data: any, onSelect: any) => {
        const filterData = {
            name: name,
            data: data,
            onSelectItem: onSelect
        };
        return filterData;
    }

    // Taking data for dropdown filter
    const getFiltersData = (filterType: string) => {
        switch (filterType) {
            case constants.PRODUCT_FILTER_TYPES.CHANNEL:
                return getFilterData(
                    Strings[chosenLanguage].productDetailsBC.channel,
                    context?.isArabic ? consts.PRODUCT_CHANNEL_OPTIONS_AR : consts.PRODUCT_CHANNEL_OPTIONS_EN,
                    (filter: any) => onFilterProduct(filter?.default, filterType)
                );
            case constants.PRODUCT_FILTER_TYPES.BRAND:
                return getFilterData(
                    Strings[chosenLanguage].productDetailsBC.brand,
                    inspectionDetailsDraft.getListOfBrands(),
                    (filter: any) => onFilterProduct(filter?.default, filterType)
                );
            case constants.PRODUCT_FILTER_TYPES.ALERT:
                return getFilterData(
                    Strings[chosenLanguage].productDetailsBC.alert,
                    context?.isArabic ? consts.PRODUCT_ALERT_OPTIONS_AR : consts.PRODUCT_ALERT_OPTIONS_EN,
                    (filter: any) => onFilterProduct(filter?.default, filterType)
                );
            case constants.PRODUCT_FILTER_TYPES.COUNTRY:
                return getFilterData(
                    Strings[chosenLanguage].productDetailsBC.country,
                    inspectionDetailsDraft.getListOfCountries(),
                    (filter: any) => onFilterProduct(filter?.default, filterType)
                );
        }
    }

    // To filter products based on any filter option changed
    const onFilterProduct = (filter: string, filterType: string) => {
        let updateFilters: any = appliedFilters?.map((tempFilter: any) => {
            if (filterType === tempFilter?.type) tempFilter.value = filter;
            return tempFilter;
        });
        // Reset bulk list on filter change to clear the items from cache
        inspectionDetailsDraft.resetBulkProductsList();
        setAppliedFilters(updateFilters);
        setProductList(inspectionDetailsDraft.getFilteredProducts(updateFilters));

        // Reset search value used for barcode reading
        if (searchValue) setSearchValue('');
    }

    const closeFoodAlert = () => {
        handleBackPress(() => {
            setTimeout(() => {
                setShowFoodAlert(false);
                setTimeout(() => {
                    // Timeouts kept to avoid navigation glitch while closing modal & alert
                    NavigationService.goBack();
                }, 200);
            }, 200);
            return true;
        });
    }

    const onBackgroundPress = () => {
        Keyboard.dismiss();
        setOpenedListName('');
    }

    // Add the product into Bulk List
    const selectProductForBulk = (product: any) => {
        // If already in the list, then remove it
        if (inspectionDetailsDraft.isBulkProductListItem(product)) inspectionDetailsDraft.removeProductFromBulkList(product);
        else inspectionDetailsDraft.addProductForBulkInspection(product);
    }

    const onBulkUpdatePress = () => {
        NavigationService.navigate(routeNames.InspectionBulkReviewBC);
    }

    const toggleFilters = () => {
        setShowFilters(!showFilters);
    }

    const toggleSelectAll = () => {
        // If user unchecks Select All, execute IF to unselect all products, else add all the products to bulk list
        inspectionDetailsDraft.resetBulkProductsList();
        if (!selectAll) {
            setLoading(true);
            setTimeout(() => {
                inspectionDetailsDraft.addProductsToBulkList(productList);
                setLoading(false);
            }, 100);
        }
        setSelectAll(!selectAll);
    }

    const isSelectAllDisabled = () => {
        return !getBulkListSize();
    }

    const onClickScoreListViolationItem = async (item: any, index: any,) => {
        let dataList: any = cloneDeep(violationChecklist);
        dataList[index].check = !dataList[index].check;
        setViolationChecklist(dataList);
        violationChecklistDraft.setViolationChecklist(dataList);
    }

    const renderProductItem = (product: any) => {
        if (isRecallTask) {
            return (
                <InspectionRecallProductBC product={product} refreshProducts={reloadInspectionDetails} onAlertPress={() => setShowFoodAlert(!showFoodAlert)} />
            )
        }
        let isBulkProduct: boolean = inspectionDetailsDraft.isBulkProductListItem(product) || false;
        return (
            <>
                <InspectionProductBC product={product}
                    onPress={onBackgroundPress}
                    isSelectedForBulk={isBulkProduct}
                    onSelectionForBulk={selectProductForBulk} />
            </>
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
            <ScreenTitleBC screenTitle={isRecallTask ? Strings[chosenLanguage].productDetailsBC.productDetails : Strings[chosenLanguage].productDetailsBC.productList} />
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
                <Header isArabic={context?.isArabic} onBackNavigation={(callback: any) => handleBackPress(callback)} />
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

    const renderSearchBar = () => {
        if (isRecallTask) return null;
        return (
            <View style={commonStyles.searchBar}>
                <SearchBarComponentBC
                    onSearchChange={(text: string) => onFilterProduct(text, constants.PRODUCT_FILTER_TYPES.SEARCH)}
                    placeholder={Strings[chosenLanguage].productDetailsBC.searchText}
                    onBarCodePressed={() => setCameraVisible(true)}
                    searchText={searchValue}
                    isBarCodeShown={true} />
            </View>
        )
    }

    const renderFilterItem = (filter: any) => {
        return (
            <View style={styles.filterItem}>
                <ClassicPickerComponentBC
                    name={filter?.name}
                    openedListName={openedListName}
                    setOpenedListName={setOpenedListName}
                    data={filter?.data}
                    selectedItem={Strings[chosenLanguage].productDetailsBC.allFilter}
                    onSelectItem={(status: any) => filter?.onSelectItem(status)}
                />
            </View>
        );
    }

    const renderFilterRow = (filter1: any, filter2: any) => {
        return (
            <View style={context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn}>
                {renderFilterItem(filter1)}
                <View style={styles.filerColumnSeparator} />
                {renderFilterItem(filter2)}
            </View>
        )
    }

    const renderFilters = () => {
        if (isRecallTask) return null;
        return (
            <View style={styles.filterViewStyle}>
                {renderFilterRow(getFiltersData(constants.PRODUCT_FILTER_TYPES.CHANNEL), getFiltersData(constants.PRODUCT_FILTER_TYPES.ALERT))}
                {renderFilterRow(getFiltersData(constants.PRODUCT_FILTER_TYPES.COUNTRY), getFiltersData(constants.PRODUCT_FILTER_TYPES.BRAND))}
            </View>
        )
    }

    const renderFilterOptions = () => {
        return (
            <>
                {
                    showFilters ? <>
                        {renderSearchBar()}
                        {renderFilters()}
                    </> : <View style={styles.hiddenFilterView} />
                }
                {renderShowHideRow()}
            </>
        )
    }

    const renderCheckBox = (label: string, isSelected: boolean, onPress: any, disabled: boolean = false) => {
        return (
            <View style={styles.checkBoxWrapper}>
                <CustomCheckBoxComponentBC isHeading
                    disabled={disabled}
                    label={label}
                    onPress={onPress}
                    isSelected={isSelected} />
            </View>
        )
    }

    const renderShowHideRow = () => {
        if (isRecallTask) return null;
        return (
            <View style={[context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { justifyContent: 'center' }]}>
                {renderCheckBox(Strings[chosenLanguage].productDetailsBC.selectAll, selectAll, toggleSelectAll, isSelectAllDisabled())}
                <View style={styles.filerColumnSeparator} />
                {renderCheckBox(Strings[chosenLanguage].productDetailsBC.showFilters, showFilters, toggleFilters)}
            </View>
        )
    }
    const renderCustomDropDown = (index: any, item: any, length: any) => {
        return (
            <PickerViolationComponentBC
                type={constants.PICKER_TYPES.CHECKLIST}
                name={context?.isArabic ? item?.QuestionNameArabic : item?.QuestionNameEnglish}
                openedListName={openedListName}
                setOpenedListName={setOpenedListName}
                data={item?.parameter_type}
                selectedItem={item?.QuestionNameArabic}
                onSelectItem={(checklist: any) => inspectionDetailsDraft.getSelectedProduct()?.updateInspectionChecklistItem(inspectionDetailsDraft.inspectionNumber!, checklist)}
                scrollToEnd={() => index === (length - 1) ? flatListRef.current?.scrollToEnd() : {}}
            />
        )
    }
    const renderProductsList = () => {
        return (
            <>
                <PickerViolationComponentBC
                    type={constants.PICKER_TYPES.CHECKLIST}
                    name={/* context?.isArabic ? 'Issue Violation' : */ 'Issue Violation'}
                    openedListName={openedListName}
                    setOpenedListName={setOpenedListName}
                    data={violationChecklist}
                    onClickScoreListViolationItem={onClickScoreListViolationItem}
                    selectedItem={violationChecklist[0]}
                    onSelectItem={(checklist: any) => inspectionDetailsDraft.getSelectedProduct()?.updateInspectionChecklistItem(inspectionDetailsDraft.inspectionNumber!, checklist)}
                //scrollToEnd={() => index === (length - 1) ? flatListRef.current?.scrollToEnd() : {}}
                />
                <FlatList
                    style={[styles.productListStyle, isRecallTask ? { marginTop: 20 } : { marginTop: 10 }]}
                    contentContainerStyle={[commonStyles.listContentContainer, inspectionDetailsDraft.showBulkButton() ? {} : commonStyles.extendedContainer]}
                    keyExtractor={(item, index) => index?.toString()}
                    data={productList}
                    renderItem={({ item, index }) => renderProductItem(item)}
                    ItemSeparatorComponent={() => renderItemSeparator()}
                    ListEmptyComponent={() => renderEmptyListView()}
                    showsVerticalScrollIndicator={false}
                    fadingEdgeLength={100}
                    nestedScrollEnabled
                />
            </>
        )
    }

    const renderBulkUpdateButton = () => {
        if (!inspectionDetailsDraft.showBulkButton()) return null;

        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].inspectionTransferBC.proceed}
                buttonStyle={{ marginVertical: 20 }}
                onPress={onBulkUpdatePress}
            />
        )
    }

    const showFoodAlertModal = () => {
        return (
            <InspectionFoodAlertsBC showModal={showFoodAlert} closeModal={() => closeFoodAlert()} toggleModal={() => setShowFoodAlert(!showFoodAlert)} />
        )
    }

    const showCameraModal = () => {
        return (<ProductCameraScanBC showModal={isCameraVisible} closeModal={(event: any) => onBarCodeRead(event)} />)
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <TouchableWithoutFeedback onPress={onBackgroundPress}>
                <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                    {renderHeader()}
                    <View style={commonStyles.listContainer}>
                        {renderScreenTitle()}
                        {renderHeaderComponent()}
                        {renderFilterOptions()}
                        {renderProductsList()}
                        {renderBulkUpdateButton()}
                        {renderSpinner()}
                        {isCameraVisible ? showCameraModal() : null}
                    </View>
                    {renderBottomBar()}
                    {/* If recall task, then show food alerts if any */}
                    {isRecallTask && inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts() ? showFoodAlertModal() : null}
                </ImageBackground>
            </TouchableWithoutFeedback>
        </SafeAreaView>
    );
}

export default observer(InspectionProductsBC);