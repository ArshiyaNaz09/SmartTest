import React, { useContext, useEffect, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, BackHandler, Dimensions } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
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
import { RealmController, SCHEMA_TYPE_BC } from "../../database/RealmController";


interface Props {
    route: any;
};

const InspectionTaskHistoryBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);

    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [taskList, setTaskList] = useState(Array());
    const [initTaskList, setInitTaskList] = useState(Array());
    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState("");

    const mapStore = (rootStore: RootStoreModel) => ({
        tasksListDraft: rootStore.inspectionTasksListModelBC,
    });
    const { tasksListDraft } = useInject(mapStore);

    let realm = RealmController.getRealmInstance();
    
    //fetch data from local db
    let completedTasksListFromDB = RealmController.getTasksInformationBC(realm, SCHEMA_TYPE_BC.COMPLETED_TASKS_BC);

    useEffect(() => {
        tasksListDraft.resetLastPage();
        getHistoryTasks();
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const getHistoryTasks = (isLazyLoading?: boolean) => {
        try {
            //Don't apply pagination, If searchbar has value.
            if (searchValue?.length > 2) return;

            if (completedTasksListFromDB) {
                let tasksListDraftLength: any = Object.values(completedTasksListFromDB);
                //Do pagination, if isLazyLoading is true
                if (isLazyLoading) {
                    setCurrentPage(currentPage + 1);
                    //fetch first and last page index i.e (10, 20) (20,30) (30,40)
                    const firstPageIndex = (currentPage + 1 - 1) * constants.TASK_PAGE_SIZE;
                    const lastPageIndex = firstPageIndex + constants.TASK_PAGE_SIZE;
                    let list = tasksListDraftLength?.slice(firstPageIndex, lastPageIndex);
                    if (list.length > 0) {
                        setTaskList(initTaskList?.concat(list));
                        setInitTaskList(initTaskList?.concat(list));
                    }
                } else {
                    //fetch first and last page index i.e (0, 10)
                    const firstPageIndex = (currentPage - 1) * constants.TASK_PAGE_SIZE;
                    const lastPageIndex = firstPageIndex + constants.TASK_PAGE_SIZE;
                    if (tasksListDraftLength.length > 0) {
                        let list = tasksListDraftLength?.slice(firstPageIndex, lastPageIndex);
                        setTaskList(initTaskList?.concat(list));
                        setInitTaskList(initTaskList?.concat(list));
                    }
                }
            }
        } catch (error) {
        }
    }


    // Search event to fetch list on search basis
    const searchTaskList = (str: string) => {
            let completedTasksList: any = Object.values(completedTasksListFromDB);
            if (completedTasksList.length > 0) {
                if (str != '' && str !== undefined && str !== null) {
                    let searchText = str?.toLowerCase();
                    let tempTask: any = []
                    tempTask = completedTasksList?.filter((task: any) => {
                        if (task?.TaskId?.toString().toLowerCase().indexOf(searchText) > - 1 ||
                            task?.SRNumber?.toString().toLowerCase().indexOf(searchText) > - 1 ||
                            task?.DeclarationNo?.toString().toLowerCase().indexOf(searchText) > - 1 ||
                            task?.TaskStatus?.toString().toLowerCase().includes(searchText) ||
                            task?.PortalRefNumber?.toString().toLowerCase().includes(searchText) ||
                            task?.PortOfEntry?.toString().toLowerCase().includes(searchText)) {
    
                            return task
                        }
                    })
                    setSearchValue(searchText);
                    setTaskList(tempTask)
                    
                    return
                } else {
                    setSearchValue('');
                    setTaskList(initTaskList)
                    return
                }
            }
        }


    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionTaskHistoryBC.taskHistory} />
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
            <View style={{ alignSelf: 'center', width: Dimensions.get('window').width * 0.88, height: 50, marginTop: 10 }}>
                <SearchComponent isArabic={context.isArabic} onChangeSearch={(text:string) => searchTaskList(text)} isReloadTask={props.route?.params?.reloadTasks} />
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
                renderItem={({ item, index }) => <InspectionTasksBC task={item} parentScreen={constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS} />}
                ItemSeparatorComponent={() => <SeparatorComponentBC />}
                ListEmptyComponent={() => <EmptyComponentBC value={Strings[context.isArabic ? 'ar' : 'en'].EMPTY_LIST_ERROR} />}
                fadingEdgeLength={100}
                onEndReached={() => taskList.length && getHistoryTasks(true)}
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

export default observer(InspectionTaskHistoryBC);