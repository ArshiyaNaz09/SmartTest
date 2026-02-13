import React, { useContext, useEffect, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, BackHandler, Keyboard, TouchableWithoutFeedback } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../store/rootStore';
import useInject from '../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../config/strings";
import { Context } from "../utils/Context";
import NavigationService from "../services/NavigationService";
import { constants } from "../config/constants";
import * as consts from "../config/constants";

// Import Components
import InspectionProductBC from "../borderControl/components/InspectionProductBC";
import InspectionProductADAFSA from "../components/InspectionProductADAFSA"
import SearchBarComponentBC from "../borderControl/components/widgets/SearchBarComponentBC";
import Header from "../components/Header";
import ScreenTitleBC from "../borderControl/components/ScreenTitleBC";
import { EmptyComponentBC, SeparatorComponentBC } from "../borderControl/components/ListHelperComponentsBC";
import BottomComponent from "../components/BottomComponent";
import ClassicPickerComponentBC from "../borderControl/components/widgets/ClassicPickerComponentBC";

// Import styles
import { styles as commonStyles } from '../borderControl/styles/commonStyles';
import { styles as textStyles } from '../borderControl/styles/textStyles';
import { styles } from '../borderControl/styles/inspectionProductStyle'

interface Props {
    route: any;
};

const InspectionProductsEnquiryListADAFSA: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionSearch: rootStore.inspectionProductEnquiryModelADAFSA
    });
    const { inspectionDetailsDraft, inspectionSearch } = useInject(mapStore);

    const [openedListName, setOpenedListName] = useState('');
    const [productList, setProductList] = useState(Array<any>);
    const [appliedFilters, setAppliedFilters] = useState(consts.PRODUCT_FILTERS_DATA);

    let serialNumber = props?.route?.params?.serialNumber || '';
    let title = props?.route?.params?.title || '';
    let flagI = props?.route?.params?.flagI || '';

    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    useEffect(() => {
        // Set products list with initial data
        setProductList(inspectionSearch.getProductSearchList()!);
    }, []);

    const handleBackPress = () => {
        // Handle BackPress only for Recall tasks as there is no further navigation
        NavigationService.goBack();
        return true;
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
                    inspectionSearch.getListOfBrands(),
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
                    inspectionSearch.getListOfCountries(),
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
        setAppliedFilters(updateFilters);
        setProductList(inspectionDetailsDraft.getFilteredProducts(updateFilters, inspectionSearch?.getProductSearchList()!));
    }

    const onBackgroundPress = () => {
        Keyboard.dismiss();
        setOpenedListName('');
    }

    const renderProductItem = (product: any) => {
        return (
            <InspectionProductADAFSA product={product}
            serialNumber={serialNumber}
            title={title}
            flagI={flagI}
                onPress={onBackgroundPress}
                isProductSearch={true}
                disableSelection
            />
        )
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

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].productDetailsBC.productList} />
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

    const renderSearchBar = () => {
        return (
            <View style={commonStyles.searchBar}>
                <SearchBarComponentBC onSearchChange={(text: string) => onFilterProduct(text, constants.PRODUCT_FILTER_TYPES.SEARCH)} placeholder={Strings[chosenLanguage].productDetailsBC.barcode} />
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
                    selectedItem={'All'}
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
        return (
            <View style={styles.filterViewStyle}>
                {/* {renderFilterRow(getFiltersData(constants.PRODUCT_FILTER_TYPES.CHANNEL), getFiltersData(constants.PRODUCT_FILTER_TYPES.ALERT))} */}
                {renderFilterRow(getFiltersData(constants.PRODUCT_FILTER_TYPES.COUNTRY), getFiltersData(constants.PRODUCT_FILTER_TYPES.BRAND))}
            </View>
        )
    }

    const renderProductsList = () => {
        return (
            <FlatList
                style={[styles.productListStyle, { marginTop: 10 }]}
                contentContainerStyle={[commonStyles.listContentContainer, commonStyles.extendedContainer]}
                keyExtractor={(item, index) => index?.toString()}
                data={productList}
                renderItem={({ item, index }) => renderProductItem(item)}
                ItemSeparatorComponent={() => renderItemSeparator()}
                ListEmptyComponent={() => renderEmptyListView()}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={100}
            />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <TouchableWithoutFeedback onPress={onBackgroundPress}>
                <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('../assets/images/backgroundimgReverse.jpg') : require('../assets/images/backgroundimg.jpg')}>
                    {renderHeader()}
                    <View style={commonStyles.listContainer}>
                        {renderScreenTitle()}
                        {renderSearchBar()}
                        {renderFilters()}
                        {renderProductsList()}
                    </View>
                    {renderBottomBar()}
                </ImageBackground>
            </TouchableWithoutFeedback>
        </SafeAreaView>
    );
}

export default observer(InspectionProductsEnquiryListADAFSA);