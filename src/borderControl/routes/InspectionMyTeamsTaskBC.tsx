import React, { useContext, useEffect, useRef, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, BackHandler, Dimensions, Alert } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { constants } from "../../config/constants";

// Import Components
import SpinnerComponentBC from "../components/SpinnerComponentBC";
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

const InspectionMyTeamsTaskBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    
    let realm = RealmController.getRealmInstance();

    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [taskList, setTaskList] = useState(new Array());
    const [initTaskList, setInitTaskList] = useState(Array());
    const [searchValue, setSearchValue] = useState("");

    const [currentPage, setCurrentPage] = useState(1);


    //fetch data from local db
    let myTasksListFromDB = RealmController.getTasksInformationBC(realm, SCHEMA_TYPE_BC.MY_TEAMS_TASKS_BC);

    useEffect(() => {
        if (props.route?.params?.reloadTasks) {
            taskList.length = 0 ;
            initTaskList.length = 0 ;
            try {
                setSearchValue("");
            }
            catch (e) { }
        }
        getTeamsTasks();
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, [props.route?.params]);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const getTeamsTasks = (isLazyLoading?: boolean) => {
        
        try {
            //Don't apply pagination, If searchbar has value.
            if (!props.route?.params?.reloadTasks) {
                if (searchValue?.length > 2) return;
            }
           
            if (myTasksListFromDB) {
                let tasksListDraftLength: any = Object.values(myTasksListFromDB);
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
        if (str && str !== "" && str.length > 2) {
            if (myTasksListFromDB) {
                let tasksListDraftLength: any = Object.values(myTasksListFromDB);
                let tempTask: any = [];
                let searchText = str?.toLowerCase();
                tempTask = tasksListDraftLength.filter((task: any) =>
                    (task?.PortalRefNumber && task?.PortalRefNumber.toLowerCase().includes(searchText)) ||
                    (task?.PortOfEntry && task?.PortOfEntry.toLowerCase().includes(searchText)) ||
                    (task?.SRNumber && task?.SRNumber.toLowerCase().includes(searchText)) ||
                    (task?.DeclarationNo && task?.DeclarationNo.toLowerCase().includes(searchText)) ||
                    (task?.TaskStatus && task?.TaskStatus.toLowerCase().includes(searchText)) ||
                    (task?.TaskId && task?.TaskId.toLowerCase().includes(searchText)) ||
                    (task?.Sector && task?.Sector.toLowerCase().includes(searchText)) ||
                    (task?.BusinessActivity && task?.BusinessActivity.toLowerCase().includes(searchText)) ||
                    (task?.Description && task?.Description.toLowerCase().includes(searchText)));

                setSearchValue(str);
                setTaskList(tempTask);
                return
            }
        } else {
            setSearchValue("");
            setTaskList(initTaskList);
        }
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].inspectionMyTeamsTaskBC.myTeamTask} />
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC />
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

    const renderBorderTasksList = () => {
        return (
            <FlatList
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item, index) => index?.toString()}
                data={taskList}
                renderItem={({ item, index }) => <InspectionTasksBC task={item} parentScreen={constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS} />}
                ItemSeparatorComponent={() => <SeparatorComponentBC />}
                ListEmptyComponent={() => <EmptyComponentBC value={Strings[context.isArabic ? 'ar' : 'en'].EMPTY_LIST_ERROR} />}
                fadingEdgeLength={100}
                onEndReached={() => taskList.length && getTeamsTasks(true)}
                onEndReachedThreshold={0.1}
            />
        )
    }

    const renderSearchComponent = () => {
        return (
            <View style={{ alignSelf: 'center', width: Dimensions.get('window').width * 0.88, height: 50, marginTop: 10 }}>
                <SearchComponent isArabic={context.isArabic} onChangeSearch={(val: string) => searchTaskList(val)} isReloadTask={props.route?.params?.reloadTasks} />
            </View>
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
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionMyTeamsTaskBC);