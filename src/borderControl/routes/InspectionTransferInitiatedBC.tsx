import React, { useContext, useEffect, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, BackHandler, Dimensions } from "react-native";

// Import depdendencies
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { constants } from "../../config/constants";

// Import Components
import Header from "../../components/Header";
import ScreenTitleBC from "../components/ScreenTitleBC";
import { EmptyComponentBC, SeparatorComponentBC } from "../components/ListHelperComponentsBC";
import BottomComponent from "../../components/BottomComponent";
import InspectionTasksBC from '../components/InspectionTaskBC';
import SearchComponent from "../../components/SearchComponent";

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';

//Impoort database
import { RealmController, SCHEMA_TYPE_BC } from "../../database/RealmController";

interface Props {
    route: any;
};

const InspectionTransferInitiatedBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);

    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [taskList, setTaskList] = useState(Array());
    const [initTaskList, setInitTaskList] = useState(Array());

    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState("");

    let realm = RealmController.getRealmInstance();

    //fetch data from local db
    let transferTasksListFromDB = RealmController.getTasksInformationBC(realm, SCHEMA_TYPE_BC.TRANSFER_TASKS_BC);

    useEffect(() => {
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    useEffect(() => {
        if (props.route?.params?.reloadTasks) {
            try {
                setSearchValue("");
            }
            catch (e) { }
        } 
        getTransferTasks();
    }, [props.route?.params?.reloadTasks]);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const getTransferTasks = (isLazyLoading?: boolean) => {
        try {
        
            //Don't apply pagination, If searchbar has value.
            if (!props.route?.params?.reloadTasks) {
                if (searchValue?.length > 2) return;
            }

            if (transferTasksListFromDB) {
                let tasksListDraftLength: any = Object.values(transferTasksListFromDB);
                //Do pagination, if isLazyLoading is true
                if (isLazyLoading) {
                    setCurrentPage(currentPage + 1);
                    //fetch first and last page index i.e (10, 20) (20,30) (30,40)
                    const firstPageIndex = (currentPage + 1 - 1) * constants.TASK_PAGE_SIZE;
                    const lastPageIndex = firstPageIndex + constants.TASK_PAGE_SIZE;
                    let list = tasksListDraftLength?.slice(firstPageIndex, lastPageIndex);
                    if (list.length > 0) {
                        setTaskList(initTaskList.concat(list));
                        setInitTaskList(initTaskList.concat(list));
                    }
                } else {
                    //fetch first and last page index i.e (0, 10)
                    const firstPageIndex = (currentPage - 1) * constants.TASK_PAGE_SIZE;
                    const lastPageIndex = firstPageIndex + constants.TASK_PAGE_SIZE;
                    if (tasksListDraftLength.length > 0) {
                        let list = tasksListDraftLength?.slice(firstPageIndex, lastPageIndex);
                        setTaskList(initTaskList.concat(list));
                        setInitTaskList(initTaskList.concat(list));
                    }
                }
            }
        } catch (error) {

        }
    }

    //Search event to fetch list on search basis
    const searchTaskList = (str: any) => {
        if (str && str !== "" && str.length >= 2) {
            if (transferTasksListFromDB) {
                let transferTasksList: any = Object.values(transferTasksListFromDB);
                let tempTask: any = [];
                let searchText = str?.toLowerCase();
                tempTask = transferTasksList?.filter((task: any) =>
                    (task.PortalRefNumber && task.PortalRefNumber.toLowerCase().includes(searchText)) ||
                    (task.PortOfEntry && task.PortOfEntry.toLowerCase().includes(searchText)) ||
                    (task.SRNumber && task.SRNumber.toLowerCase().includes(searchText)) ||
                    (task.DeclarationNo && task.DeclarationNo.toLowerCase().includes(searchText)) ||
                    (task.TaskStatus && task.TaskStatus.toLowerCase().includes(searchText)) ||
                    (task.TaskId && task.TaskId.toLowerCase().includes(searchText)) ||
                    (task.Sector && task.Sector.toLowerCase().includes(searchText)) ||
                    (task.BusinessActivity && task.BusinessActivity.includes(searchText)) ||
                    (task.Description && task.Description.toLowerCase().includes(searchText)))
                setTaskList(tempTask);
            }
        } else {
            setSearchValue("");
            setTaskList(initTaskList)
        }
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionTransferInitiatedBC.transfer} />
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

    const renderSearchComponent = () => {
        return (
            <View style={{ alignSelf: 'center', width: Dimensions.get('window').width * 0.88, height: 50, marginTop: 20 }}>
                <SearchComponent isArabic={context.isArabic} onChangeSearch={(val: string) => searchTaskList(val)} isReloadTask={props.route?.params?.reloadTasks}  />
            </View>
        )
    }

    const renderBorderTasksList = () => {
        return (
            <FlatList
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item, index) => index?.toString()}
                data={taskList}
                renderItem={({ item, index }) => <InspectionTasksBC task={item} parentScreen={constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS} />}
                ItemSeparatorComponent={() => <SeparatorComponentBC />}
                ListEmptyComponent={() => <EmptyComponentBC value={Strings[context.isArabic ? 'ar' : 'en'].EMPTY_LIST_ERROR} />}
                fadingEdgeLength={100}
                onEndReached={() => taskList.length && getTransferTasks(true)}
                onEndReachedThreshold={0.1}
            />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderSearchComponent()}
                    {renderBorderTasksList()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionTransferInitiatedBC);