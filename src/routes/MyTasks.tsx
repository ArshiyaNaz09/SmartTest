import React, { useContext, useState, useEffect, useRef } from 'react';
import { Image, View, FlatList, Linking, SafeAreaView, TouchableOpacity, Text, ImageBackground, Dimensions, ScrollView, Alert, PermissionsAndroid, ToastAndroid, BackHandler, Platform, TextInput } from "react-native";
import { useIsFocused } from '@react-navigation/native';
import NavigationService from '../services/NavigationService';
import Header from '../components/Header';
import KeyValueComponent from '../components/KeyValueComponent';
import BottomComponent from '../components/BottomComponent';
import { observer } from 'mobx-react';
import { Context, value } from '../utils/Context';
import Strings from '../config/strings';
import { fontFamily, fontColor, isDev } from '../config/config';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import ButtonComponent from '../components/ButtonComponent';
import Dropdown from '../components/dropdown';
import { RealmController } from '../database/RealmController';
import SearchComponent from '../../src/components/SearchComponent';
import EstablishmentSchema from '../database/EstablishmentSchema';
import AllEstablishmentSchema from '../database/AllEstablishmentSchema';
let realm = RealmController.getRealmInstance();
import Spinner from 'react-native-loading-spinner-overlay';
import TaskSchema from '../database/TaskSchema';
import Swipeout from 'react-native-swipeout';
import TextComponent from '../components/TextComponent';
import LOVSchema from '../database/LOVSchema';
import LoginSchema from '../database/LoginSchema';

/// Border Control Changes ///
import InspectionTaskBC from '../borderControl/components/InspectionTaskBC';
import { EmptyComponentBC, SeparatorComponentBC } from '../borderControl/components/ListHelperComponentsBC';
import { BORDER_TASKS_FILTER_OPTIONS_EN, BORDER_TASKS_INSPECTION_OPTIONS_EN, BORDER_TASKS_SORT_OPTIONS_EN, constants } from '../config/constants';
import { isTaskDelayed, isTaskScheduled, matchSubString } from '../borderControl/utils';
import { indexOf } from 'lodash';
/// Border Control Changes ///

const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
let moment = require('moment');

const MyTasks = (props: any) => {
    const context: any = useContext(Context);

    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    const [taskList, setTaskList] = useState(Array());
    const [optimedTaskList, setOptimizedTaskList] = useState(Array());
    const [spinnerVisible, setSpinnerVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    const [sortType, setSortType] = useState('');
    const [filterBy, setFilterBy] = useState('');
    const [pastdays, setPastdays] = useState('Past 30 days');
    //let initialTaskList = Array();
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);
    const [OPAarrayValue, setOPAarrayValue] = useState(['Wheat Cultivation - small producers', 'Corn Cultivation- small producers', 'Barley Cultivation - small producers', 'Growing Of Vegetables Crops - small producers',
        'Growing Of Oil Seeds - small producers', 'Vegetables Cultivation - small producers', 'Growing Of Roots And Tubers - small producers', 'Growing Of Melons - small producers', 'Flowers And Buds Cultivation - small producers',
        'Palm Cultivation - small producers', 'Fruits and Citrus Cultivation - small producers', 'Growing Of Fruit Seeds - small producers', 'Crops Cultivation From Which Spices Are Extracted - small producers',
        'Growing Of Aromatic Crops - small producers'])
    const [initialTaskList, setInitialTaskList] = useState(Array());
    const [item, setItem] = useState(Object());
    const [itemOPA, setItemOPA] = useState('');
    const [index, setIndex] = useState(0);

    let dropdownRef4 = useRef(null);
    let dropdownRef3 = useRef(null);
    let dropdownRef1 = useRef(null);
    let dropdownRef2 = useRef(null);
    const isFocused = useIsFocused();

    const mapStore = (rootStore: RootStoreModel) => ({
        adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel, myTasksDraft: rootStore.myTasksModel, efstDraft: rootStore.eftstModel, licenseMyTasksDraft: rootStore.licenseMyTaskModel, documantationDraft: rootStore.documentationAndReportModel, alertDraft: rootStore.foodAlertsModel, establishmentDraft: rootStore.establishmentModel, licenseDraft: rootStore.licenseMyTaskModel, condemnationDraft: rootStore.condemnationModel, samplingDraft: rootStore.samplingModel, detentionDraft: rootStore.detentionModel,
        // LoginModel to check the type of user
        loginDraft: rootStore.loginModel
    });

    const { myTasksDraft, adhocTaskEstablishmentDraft, alertDraft, establishmentDraft, licenseDraft, documantationDraft, efstDraft, licenseMyTasksDraft, condemnationDraft, detentionDraft, samplingDraft,
        loginDraft,
    } = useInject(mapStore)

    let isBorderInspector = myTasksDraft.isBorderInspector(loginDraft.getInspectionArea());

    const filterByArray = isBorderInspector ? BORDER_TASKS_FILTER_OPTIONS_EN : [
        { label: 'No Filter', value: '' },
        { label: 'Sector', value: 'Sector' },
        { label: 'Licence Number', value: 'Licence Number' },
        { label: 'Inspection', value: 'Inspection' }
    ];

    const dateByArray = [{ label: 'Past 30 days', value: 'Past 30 days' }, { label: 'More than 30 days', value: 'More than 30 days' }, { label: 'All', value: 'All' }]
    useEffect(() => {
        if (myTasksDraft.dataArray1 == '' && myTasksDraft.myTaskCount !== '0') {
            setLoading(true)
            myTasksDraft.setState('pending')
            myTasksDraft.setLoadingState('Fetching Tasks')
        }

    }, [myTasksDraft.dataArray1])


    useEffect(() => {
        setItemOPA(loginDraft.getLOVOPAResponsec())
        if (establishmentDraft.state == 'AccountSyncSuccess') {
            let currentInspection = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask) : {};
            let objFromlist = Object();
            //    myTasksDraft.callToGetChecklistNewApi(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
            if ((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'temporary routine inspection')) {
                if (isDev) {
                    if (itemOPA == 'N') {
                        if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                        } else {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                        }
                    } else if (itemOPA == 'Y') {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                    } else {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                    }
                    //myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                }
                else {
                    if (itemOPA == 'N') {
                        if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                        } else {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                        }
                    } else if (itemOPA == 'Y') {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                    } else {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                    }
                    // myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');
                }
            }

            if (myTasksDraft.isMyTaskClick === 'myTask') {
                let newTaskArray = myTasksDraft.dataArray1 != '' ? JSON.parse(myTasksDraft.dataArray1) : [];
                objFromlist = newTaskArray.filter((i: any) => i.TaskId == myTasksDraft.taskId);
                objFromlist = objFromlist.length ? objFromlist[0] : Object();
                objFromlist.EstablishmentName = establishmentDraft.establishmentName;
                objFromlist.LicenseCode = establishmentDraft.licenseCode;
                // console.log('JSON.stringify(objFromlist)', JSON.stringify(objFromlist));
                myTasksDraft.setSelectedTask(JSON.stringify(objFromlist));

                newTaskArray = newTaskArray.map((u: any) => u.TaskId !== objFromlist.TaskId ? u : objFromlist)
                myTasksDraft.setDataArray1(JSON.stringify(newTaskArray));
                myTasksDraft.setMyTaskCount(newTaskArray.length.toString());
                let lc = establishmentDraft.licenseCode
                const firstTwoChars = lc.slice(0, 2)
                let cn = 'CN-' + establishmentDraft.licenseCode

                if ((currentInspection.TaskType?.toString().toLowerCase() == 'routine inspection') || (currentInspection.TaskType?.toString().toLowerCase() == 'temporary routine inspection')) {
                    if (!isBorderInspector) {
                        myTasksDraft.callToMergeTask(context.isArabic, true, establishmentDraft.licenseCode)
                    }
                }
                setTaskList(newTaskArray);
            }
            else if (myTasksDraft.isMyTaskClick === 'OptimizedTask') {
                let newTaskArray = myTasksDraft.dataOptimizedArray1 != '' ? JSON.parse(myTasksDraft.dataOptimizedArray1) : [];
                objFromlist = newTaskArray.filter((i: any) => i.TaskId == myTasksDraft.taskId);
                objFromlist = objFromlist.length ? objFromlist[0] : Object();
                objFromlist.EstablishmentName = establishmentDraft.establishmentName;
                objFromlist.LicenseCode = establishmentDraft.licenseCode;
                myTasksDraft.setSelectedTask(JSON.stringify(objFromlist));

                newTaskArray = newTaskArray.map((u: any) => u.TaskId !== objFromlist.TaskId ? u : objFromlist)
                myTasksDraft.setDataArray1(JSON.stringify(newTaskArray));
                myTasksDraft.setMyTaskCount(newTaskArray.length.toString());
                let lc = establishmentDraft.licenseCode
                const firstTwoChars = lc.slice(0, 2)
                let cn = 'CN-' + establishmentDraft.licenseCode

                if ((currentInspection.TaskType?.toString().toLowerCase() == 'routine inspection') || (currentInspection.TaskType?.toString().toLowerCase() == 'temporary routine inspection')) {
                    myTasksDraft.callToMergeTask(context.isArabic, true, establishmentDraft.licenseCode)
                }
                setOptimizedTaskList(newTaskArray);
            }
            else if (myTasksDraft.isMyTaskClick === 'license') {
                let newTaskArray = myTasksDraft.NOCList != '' ? JSON.parse(myTasksDraft.NOCList) : [];
                objFromlist = newTaskArray.filter((i: any) => i.TaskId == myTasksDraft.taskId);
                objFromlist = objFromlist.length ? objFromlist[0] : Object();
                objFromlist.EstablishmentName = establishmentDraft.establishmentName;
                objFromlist.LicenseCode = establishmentDraft.licenseCode;
                newTaskArray = newTaskArray.map((u: any) => u.TaskId !== objFromlist.TaskId ? u : objFromlist)
                myTasksDraft.setNocList(JSON.stringify(newTaskArray));
                myTasksDraft.setLicenseCount(newTaskArray.length.toString());
                setTaskList(newTaskArray);
            }
            else if (myTasksDraft.isMyTaskClick === 'case') {
                let newTaskArray = myTasksDraft.complaintAndFoodPosioningList != '' ? JSON.parse(myTasksDraft.complaintAndFoodPosioningList) : [];
                objFromlist = newTaskArray.filter((i: any) => i.TaskId == myTasksDraft.taskId);
                objFromlist = objFromlist.length ? objFromlist[0] : Object();
                objFromlist.EstablishmentName = establishmentDraft.establishmentName;
                objFromlist.LicenseCode = establishmentDraft.licenseCode;
                newTaskArray = newTaskArray.map((u: any) => u.TaskId !== objFromlist.TaskId ? u : objFromlist)
                myTasksDraft.setComplaintAndFoodPosioningList(JSON.stringify(newTaskArray));
                myTasksDraft.setCaseCount(newTaskArray.length.toString());
                setTaskList(newTaskArray);
            }
            else if (myTasksDraft.isMyTaskClick === 'campaign') {
                let newTaskArray = myTasksDraft.campaignList != '' ? JSON.parse(myTasksDraft.campaignList) : [];
                objFromlist = newTaskArray.filter((i: any) => i.TaskId == myTasksDraft.taskId);
                objFromlist = objFromlist.length ? objFromlist[0] : Object();
                objFromlist.EstablishmentName = establishmentDraft.establishmentName;
                objFromlist.LicenseCode = establishmentDraft.licenseCode;
                newTaskArray = newTaskArray.map((u: any) => u.TaskId !== objFromlist.TaskId ? u : objFromlist)
                myTasksDraft.setCampaignList(JSON.stringify(newTaskArray));
                myTasksDraft.setCampaignCount(newTaskArray.length.toString());
                setTaskList(newTaskArray);
            }
            establishmentDraft.setState('done')
        }
    }, [establishmentDraft.state])

    useEffect(() => {
        try {
            const searchText = props.route ? props.route.params ? props.route.params.filter : '' : '';
            // myTasksDraft.callToGetChecklistNewApi(item, context.isArabic, false, item.Description, establishmentDraft.ehsRiskClassification, 'no');

            if (searchText != '') {
                onChangeSearchAfterFilter(searchText)
                myTasksDraft.setIsMyTaskClick('myTask')
            }
            let currentTaskList = Array();
            debugger
            // myTasksDraft.setState('pending')
            if (myTasksDraft.isMyTaskClick == 'myTask') {

                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.dataArray1Past != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        currentTaskList = JSON.parse(myTasksDraft.dataArray1Past);
                    }
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.dataArray1 != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        currentTaskList = JSON.parse(myTasksDraft.dataArray1);
                    }
                }
                else {
                    let a = myTasksDraft.dataArray1Past != '' ? JSON.parse(myTasksDraft.dataArray1Past) : [], b = myTasksDraft.dataArray1 != '' ? JSON.parse(myTasksDraft.dataArray1) : [];
                    let tmp = Array()
                    if (myTasksDraft.dataArray1Past != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        tmp = [...tmp, ...a]
                    }
                    if (myTasksDraft.dataArray1 != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'case') {
                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.complaintAndFoodPosioningListPast != '')
                        currentTaskList = JSON.parse(myTasksDraft.complaintAndFoodPosioningListPast);
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.complaintAndFoodPosioningList != '')
                        currentTaskList = JSON.parse(myTasksDraft.complaintAndFoodPosioningList);
                }
                else {
                    let a = myTasksDraft.complaintAndFoodPosioningListPast != '' ? JSON.parse(myTasksDraft.complaintAndFoodPosioningListPast) : [], b = myTasksDraft.complaintAndFoodPosioningList != '' ? JSON.parse(myTasksDraft.complaintAndFoodPosioningList) : [];
                    let tmp = Array()
                    if (myTasksDraft.complaintAndFoodPosioningListPast != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        tmp = [...tmp, ...a]
                    }
                    if (myTasksDraft.complaintAndFoodPosioningList != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.complaintAndFoodPosioningList));
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'license') {
                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.NOCListPast != '')
                        // setTaskList(JSON.parse(myTasksDraft.NOCList));
                        currentTaskList = JSON.parse(myTasksDraft.NOCListPast);
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.NOCList != '')
                        // setTaskList(JSON.parse(myTasksDraft.NOCList));
                        currentTaskList = JSON.parse(myTasksDraft.NOCList);
                }
                else {
                    let a = myTasksDraft.NOCListPast != '' ? JSON.parse(myTasksDraft.NOCListPast) : [], b = myTasksDraft.NOCList != '' ? JSON.parse(myTasksDraft.NOCList) : [];
                    let tmp = Array()
                    if (myTasksDraft.NOCListPast != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        tmp = [...tmp, ...a]
                    }
                    if (myTasksDraft.NOCList != '') {
                        //    setTaskList(JSON.parse(myTasksDraft.NOCList));
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'tempPermit') {
                if (InspectorType == 'Agriculture Inspector') {

                    if (pastdays == "More than 30 days") {
                        if (myTasksDraft.farmTaskArrayPast != '')
                            //    setTaskList(JSON.parse(myTasksDraft.eventsList));
                            currentTaskList = JSON.parse(myTasksDraft.farmTaskArrayPast);
                    }
                    else if (pastdays == "Past 30 days") {
                        if (myTasksDraft.farmTaskArray != '')
                            //    setTaskList(JSON.parse(myTasksDraft.farmTaskArray));
                            currentTaskList = JSON.parse(myTasksDraft.farmTaskArray);
                    }
                    else {
                        let tmp = Array()
                        let a = myTasksDraft.farmTaskArrayPast != '' ? JSON.parse(myTasksDraft.farmTaskArrayPast) : [], b = myTasksDraft.farmTaskArray != '' ? JSON.parse(myTasksDraft.farmTaskArray) : [];
                        if (myTasksDraft.farmTaskArrayPast != '') {
                            tmp = [...tmp, ...a]
                        }
                        if (myTasksDraft.farmTaskArray != '') {
                            tmp = [...tmp, ...b]
                        }
                        currentTaskList = tmp;
                    }

                } else if (InspectorType == 'Animal Inspector') {

                    if (pastdays == "More than 30 days") {
                        if (myTasksDraft.RanchTaskArrayPast != '')
                            //    setTaskList(JSON.parse(myTasksDraft.eventsList));
                            currentTaskList = JSON.parse(myTasksDraft.RanchTaskArrayPast);
                    }
                    else if (pastdays == "Past 30 days") {
                        if (myTasksDraft.RanchTaskArray != '')
                            //    setTaskList(JSON.parse(myTasksDraft.RanchTaskArray));
                            currentTaskList = JSON.parse(myTasksDraft.RanchTaskArray);
                    }
                    else {
                        let tmp = Array()
                        let a = myTasksDraft.RanchTaskArrayPast != '' ? JSON.parse(myTasksDraft.RanchTaskArrayPast) : [], b = myTasksDraft.RanchTaskArray != '' ? JSON.parse(myTasksDraft.RanchTaskArray) : [];
                        if (myTasksDraft.RanchTaskArrayPast != '') {
                            tmp = [...tmp, ...a]
                        }
                        if (myTasksDraft.RanchTaskArray != '') {
                            tmp = [...tmp, ...b]
                        }
                        currentTaskList = tmp;
                    }

                } else {
                    if (pastdays == "More than 30 days") {
                        if (myTasksDraft.eventsListPast != '') {
                            //    setTaskList(JSON.parse(myTasksDraft.eventsList));
                            currentTaskList = JSON.parse(myTasksDraft.eventsListPast);
                        }
                    }
                    else if (pastdays == "Past 30 days") {
                        if (myTasksDraft.eventsList != '') {
                            //    setTaskList(JSON.parse(myTasksDraft.eventsList));
                            currentTaskList = JSON.parse(myTasksDraft.eventsList);
                        }
                    }
                    else {
                        console.log('else_filter',);
                        let tmp = Array()
                        let a = myTasksDraft.eventsListPast != '' ? JSON.parse(myTasksDraft.eventsListPast) : [], b = myTasksDraft.eventsList != '' ? JSON.parse(myTasksDraft.eventsList) : [];
                        if (myTasksDraft.eventsListPast != '') {
                            tmp = [...tmp, ...a]
                        }
                        if (myTasksDraft.eventsList != '') {
                            tmp = [...tmp, ...b]
                        }
                        currentTaskList = tmp;
                    }
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'campaign') {
                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.campaignListPast != '') {
                        // setTaskList(JSON.parse(myTasksDraft.campaignList));
                        currentTaskList = JSON.parse(myTasksDraft.campaignListPast);
                    }
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.campaignList != '') {
                        // setTaskList(JSON.parse(myTasksDraft.campaignList));
                        currentTaskList = JSON.parse(myTasksDraft.campaignList);
                    }
                }
                else {
                    let tmp = Array()
                    let a = myTasksDraft.campaignListPast != '' ? JSON.parse(myTasksDraft.campaignListPast) : [], b = myTasksDraft.campaignList != '' ? JSON.parse(myTasksDraft.campaignList) : [];
                    if (myTasksDraft.campaignListPast != '') {
                        tmp = [...tmp, ...a]
                    }
                    if (myTasksDraft.campaignList != '') {
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'OptimizedTask') {
                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.campaignListPast != '') {
                        // setTaskList(JSON.parse(myTasksDraft.campaignList));
                        currentTaskList = JSON.parse(myTasksDraft.dataOptimizedArray1);
                    }
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.campaignList != '') {
                        // setTaskList(JSON.parse(myTasksDraft.campaignList));
                        currentTaskList = JSON.parse(myTasksDraft.dataOptimizedArray1);
                    }
                }
                else {
                    let tmp = Array()
                    let a = myTasksDraft.dataOptimizedArray1 != '' ? JSON.parse(myTasksDraft.dataOptimizedArray1) : [],
                        b = myTasksDraft.dataOptimizedArray1 != '' ? JSON.parse(myTasksDraft.dataOptimizedArray1) : [];
                    // if (myTasksDraft.campaignListPast != '') {
                    //     tmp = [...tmp, ...a]
                    // }
                    if (myTasksDraft.dataOptimizedArray1 != '') {
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            else {
                if (pastdays == "More than 30 days") {
                    if (myTasksDraft.dataOptimizedArray1 != '')
                        // setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        currentTaskList = JSON.parse(myTasksDraft.dataOptimizedArray1);
                }
                else if (pastdays == "Past 30 days") {
                    if (myTasksDraft.dataOptimizedArray1 != '')
                        // setTaskList(JSON.parse(myTasksDraft.dataArray1));
                        currentTaskList = JSON.parse(myTasksDraft.dataOptimizedArray1);
                }
                else if (pastdays == "All") {
                    let a = myTasksDraft.dataOptimizedArray1 != "" ? JSON.parse(myTasksDraft.dataOptimizedArray1) : [], b = myTasksDraft.dataOptimizedArray1 != '' ? JSON.parse(myTasksDraft.dataOptimizedArray1) : [];
                    let tmp = Array()
                    if (myTasksDraft.dataArray1Past != '') {
                        tmp = [...tmp, ...a]
                    }
                    if (myTasksDraft.dataArray1 != '') {
                        tmp = [...tmp, ...b]
                    }
                    currentTaskList = tmp;
                }
            }
            debugger
            let temp = currentTaskList
            if (myTasksDraft.isMyTaskClick == 'OptimizedTask') {
                setOptimizedTaskList(temp);

            } else {
                setTaskList(temp);

            }
            setInitialTaskList(temp);

        }
        catch (error) {
        }

    }, [pastdays, isFocused]);

    let mergedFollowUpsArray = RealmController.getMergeTask(realm);
    mergedFollowUpsArray = mergedFollowUpsArray['0'] ? Object.values(mergedFollowUpsArray) : Array()

    // useEffect(() => {

    // if (myTasksDraft.rescheduledTaskList != '' && JSON.parse(myTasksDraft.rescheduledTaskList).length > 0) {
    //     let rescheduledTaskList = JSON.parse(myTasksDraft.rescheduledTaskList);
    //     myTasksDraft.callToSubmitResheduledTasks(context.isArabic ? 'ARA' : 'ENU', rescheduledTaskList);
    // }

    // }, []);

    const sortArr = isBorderInspector ? BORDER_TASKS_SORT_OPTIONS_EN : [
        { label: 'Status', value: 'Status' },
        { label: 'Date', value: 'Date' },
        { label: 'Priority', value: 'Priority' },
        { label: 'Sector', value: 'Sector' },
        // { label: 'Inspection', value: 'Inspection' },
    ];

    const sortArr1 = isBorderInspector ? BORDER_TASKS_INSPECTION_OPTIONS_EN : [
        { type: 'Direct Inspection', value: 'Direct Inspection' },

        { type: 'Direct Farm Inspection', value: 'Direct Farm Inspection' },
        { type: 'Routine Inspection', value: 'Routine Inspection' },
        { type: 'Routine Farm Inspection', value: 'Routine Farm Inspection' },
        { type: 'Farm Re Opening Inspection', value: 'Farm Re Opening Inspection' },
        { type: 'Follow-Up', value: 'Follow-Up' },
        { type: 'NOC', value: 'NOC' },
        { type: 'Food Poisoning', value: 'food pois' },
        { type: 'Complaints', value: 'Complaints' },
    ];

    // const swipeoutBtnRight =
    //     [{
    //         text: "Establishment Details",
    //         right: [
    //             { buttonWidth: '80%', text: 'Establishment Details', backgroundColor: '#abcfbf', color: '#abcfbf', onPress: function () { Alert.alert('Est pressed') }, },
    //         ],
    //         autoClose: true,
    //         onPress: () => {
    //             // alert(JSON.stringify(item));
    //             callToEstablishmentDetails(item, index, 'estClick');

    //         },
    //     }]

    // const swipeoutBtnLeft =
    //     [{
    //         text: "Inspection Details",
    //         left: [
    //             { buttonWidth: '80%', text: 'Inspection Details', type: 'primary', backgroundColor: '#abcfbf', color: '#abcfbf', onPress: function () { Alert.alert('Inspection pressed') }, },
    //         ],
    //         autoClose: true,
    //         onPress: () => {
    //             // alert(JSON.stringify(item));
    //             callToEstablishmentDetails(item, index, 'inspClick');

    //         },
    //     }]


    const swipeoutBtnRight =
        [{
            text: "Request for closure",
            right: [
                { buttonWidth: '80%', text: 'Establishment Details', backgroundColor: '#abcfbf', color: '#abcfbf', onPress: function () { Alert.alert('Est pressed') }, },
            ],
            autoClose: true,
            onPress: () => {

                let temp1 = establishmentDraft.allEstablishmentData != '' ? JSON.parse(establishmentDraft.allEstablishmentData) : '';
                temp1 = temp1.length ? temp1.filter((i: any) => i.LicenseNumber == item.LicenseNumber) : []
                if (temp1 && temp1[0]) {
                    establishmentDraft.setEstablishmentName(context.isArabic ? temp1[0].ArabicName ? temp1[0].ArabicName : '' : temp1[0].EnglishName ? temp1[0].EnglishName : '')
                }

                myTasksDraft.setTaskId(item.TaskId);
                myTasksDraft.setSelectedTask(JSON.stringify(item));

                NavigationService.navigate('RequestForClouser', { title: 'Request For Closure' })

            },
        }];

    const swipeoutBtnLeft =
        [{
            text: "On Hold Request",
            left: [
                { buttonWidth: '80%', text: 'Inspection Details', type: 'primary', backgroundColor: '#abcfbf', color: '#abcfbf', onPress: function () { Alert.alert('Inspection pressed') }, },
            ],
            autoClose: true,
            onPress: () => {
                // alert(JSON.stringify(item));
                let temp1 = establishmentDraft.allEstablishmentData != '' ? JSON.parse(establishmentDraft.allEstablishmentData) : '';
                temp1 = temp1.length ? temp1.filter((i: any) => i.LicenseNumber == item.LicenseNumber) : []
                if (temp1 && temp1[0]) {
                    establishmentDraft.setEstablishmentName(context.isArabic ? temp1[0].ArabicName ? temp1[0].ArabicName : '' : temp1[0].EnglishName ? temp1[0].EnglishName : '')
                }

                myTasksDraft.setTaskId(item.TaskId);

                myTasksDraft.setSelectedTask(JSON.stringify(item))
                NavigationService.navigate('OnHoldRequest', { title: 'On Hold Request' })
                // callToEstablishmentDetails(item, index, 'inspClick');

            },
        }]


    const onChangeSearchAfterFilter = (str: string) => {
        if (str != '') {
            let arr = Array()
            let inspType = str.split(',')[1] ? str.split(',')[1] : "", search = str.split(',')[0];
            setSearchText(str.split(',')[0]);

            if (inspType.toLowerCase() == 'complaints') {
                arr = myTasksDraft.complaintAndFoodPosioningList != '' ? JSON.parse(myTasksDraft.complaintAndFoodPosioningList) : [];
            }
            else if (inspType.toLowerCase() == 'noc') {
                arr = myTasksDraft.NOCList != '' ? JSON.parse(myTasksDraft.NOCList) : [];
            }
            else {
                arr = myTasksDraft.dataArray1 != '' ? JSON.parse(myTasksDraft.dataArray1) : [];
            }

            let temp = [];
            // alert(inspType+"::"+search)
            // alert(arr.length)
            inspType = inspType.toLowerCase();
            search = search.toLowerCase();
            temp = arr.filter((item) => {
                item.LicenseCode = item.LicenseCode ? item.LicenseCode : '';
                item.EstablishmentName = item.EstablishmentName ? item.EstablishmentName : '';

                if (((item.TaskType.toString().toLowerCase().indexOf(inspType) > -1)
                    && (item.EstablishmentName.toString().toLowerCase().indexOf(search) > -1)) ||
                    ((item.TaskType.toString().toLowerCase().indexOf(inspType) > -1)
                        && (item.LicenseCode.toString().toLowerCase().indexOf(search) > -1))
                    // || (item.EstablishmentNameAR ? item.EstablishmentNameAR.toString().indexOf(str) :-1 > -1)
                ) {
                    return item;
                }
            });
            setTaskList(temp);
        }
        // else {
        //     let temp = initialTaskList;
        //     if (temp.length) {
        //         setTaskList(initialTaskList);
        //     }
        // }
    }

    useEffect(() => {
        const searchText = props.route ? props.route.params ? props.route.params.filter : '' : '';

        if (searchText != '') {

            if (searchText.split(',')[1] == 'Complaints') {
                myTasksDraft.setIsMyTaskClick('case')
            }
            else if (searchText.split(',')[1] == 'noc') {
                myTasksDraft.setIsMyTaskClick('license')
            }
            else {
                myTasksDraft.setIsMyTaskClick('myTask')
            }
            onChangeSearchAfterFilter(searchText)
        }
    }, [initialTaskList]);

    useEffect(() => {
        if (myTasksDraft.state != 'pending') {
            setSpinnerVisible(false)
        }
    }, [myTasksDraft.state]);

    const onChangeSearch = (str: string) => {
        if (str && (str != '')) {
            let temp = [];
            // alert(str)  FarmAgriCard
            str = str != "" ? str.toLowerCase() : "";
            temp = initialTaskList.filter((item) => {

                item.LicenseCode = item.LicenseCode ? item.LicenseCode : '';
                item.Sector = item.Sector ? item.Sector : '';
                item.BusinessActivity = item.BusinessActivity ? item.BusinessActivity : '';
                item.EstablishmentName = item.EstablishmentName ? item.EstablishmentName : '';
                item.Description = item.Description ? item.Description : '';
                item.FarmNum = item.FarmNum ? item.FarmNum : '';
                item.FarmAgriCard = item.FarmAgriCard ? item.FarmAgriCard : '';
                item.DeclarationNo = item?.DeclarationNo ? item.DeclarationNo : '';
                item.PortalRefNumber = item?.PortalRefNumber ? item?.PortalRefNumber : '';
                item.PortOfEntry = item?.PortOfEntry ? item?.PortOfEntry : '';
                item.SRNumber = item?.SRNumber ? item?.SRNumber : '';

                if ((item.TaskId.toString().toLowerCase().indexOf(str) > -1) || (item.TaskType.toString().toLowerCase().indexOf(str) > -1)
                    || (item.TaskStatus.toString().toLowerCase().indexOf(str) > -1)
                    || (item.LicenseCode.toString().toLowerCase().indexOf(str) > -1)
                    || (item.Sector.toString().toLowerCase().indexOf(str) > -1)
                    || (item.BusinessActivity.toString().toLowerCase().indexOf(str) > -1) || (item.Description.toString().toLowerCase().indexOf(str) > -1)
                    || (item.EstablishmentName.toString().toLowerCase().indexOf(str) > -1) || (item.FarmNum.toString().toLowerCase().indexOf(str) > -1)
                    || (item.FarmAgriCard.toString().toLowerCase().indexOf(str) > -1)
                    || (item?.DeclarationNo.toString().toLowerCase().indexOf(str) > -1)
                    || (item?.PortalRefNumber.toString().toLowerCase().indexOf(str) > -1)
                    || (item?.PortOfEntry.toString().toLowerCase().indexOf(str) > -1)
                    || (item?.SRNumber.toString().toLowerCase().indexOf(str) > -1)
                ) {
                    return item;
                }
            });

            setTaskList(temp);
        }
        else {
            let temp = initialTaskList;
            if (temp.length) {
                setTaskList(initialTaskList);
            }
        }
    }

    const onChangeInspectionSearch = (str: string) => {
        if (str && (str != '')) {
            let temp = [];
            // alert(str)
            str = str != "" ? str.toLowerCase() : "";

            if (isBorderInspector) {
                temp = initialTaskList.filter((item) => matchSubString(item?.TaskType, str));
            }
            else {
                temp = taskList.filter((item) => {
                    item.LicenseCode = item.LicenseCode ? item.LicenseCode : '';
                    item.BusinessActivity = item.BusinessActivity ? item.BusinessActivity : '';
                    item.EstablishmentName = item.EstablishmentName ? item.EstablishmentName : '';
                    item.Description = item.Description ? item.Description : '';
                    //console.log('temp', temp);
                    if ((item.TaskId.toString().toLowerCase().indexOf(str) > -1) || (item.TaskType.toString().toLowerCase().indexOf(str) > -1)
                        || (item.TaskStatus.toString().toLowerCase().indexOf(str) > -1)
                        || (item.LicenseCode.toString().toLowerCase().indexOf(str) > -1)
                        || (item.BusinessActivity.toString().toLowerCase().indexOf(str) > -1) || (item.Description.toString().toLowerCase().indexOf(str) > -1) ||
                        (item.EstablishmentName.toString().toLowerCase().indexOf(str) > -1)
                        // || (item.EstablishmentNameAR ? item.EstablishmentNameAR.toString().indexOf(str) :-1 > -1)
                    ) {
                        return item;
                    }
                });
                // console.log('temp', temp);
            }

            setTaskList(temp);
        }
        else {
            let temp = initialTaskList;
            if (temp.length) {
                setTaskList(initialTaskList);
            }
        }
    }

    const addFilterSearch = (str: string) => {
        if (str && (str != '')) {
            let temp = [];
            str = str != "" ? str.toLowerCase() : "";

            if (str == 'Sector') {
                temp = taskList.filter((item) => {
                    item.Sector = item.Sector ? item.Sector : '';
                    if ((item.Sector.toString().toLowerCase().indexOf(searchText) > -1)) {
                        return item;
                    }
                });
                setTaskList(temp);
            }
            else if (str == 'Licence Number') {
                temp = taskList.filter((item) => {
                    item.LicenseCode = item.LicenseCode ? item.LicenseCode : '';
                    if ((item.LicenseCode.toString().toLowerCase().indexOf(searchText) > -1)) {
                        return item;
                    }
                });
                setTaskList(temp);
            }
            else if (str == 'Inspection') {
                temp = taskList.filter((item) => {
                    item.TaskType = item.TaskType ? item.TaskType : '';
                    if ((item.TaskType.toString().toLowerCase().indexOf(searchText) > -1)) {
                        return item;
                    }
                });
                setTaskList(temp);
            }
            // Above branch is comparing in Sentence case however, the value is set to lowercase
            // Resulting in always false, so defining a new branch for Border Control Inspector
            else if (isBorderInspector && str === constants.TASK_FILTER_INSPECTION) {
                // Set the task list to original state
                setTaskList(initialTaskList);
            }
            else if (str === constants.TASK_FILTER_DELAYED) {
                // Check if the task contains delayed schedule, then return
                temp = initialTaskList.filter((item) => isTaskDelayed(item?.completionDateWithDayRemaining));
                setTaskList(temp);
            }
            else if (str === constants.TASK_FILTER_SCHEDULED) {
                // Check if the task contains scheduled status, then return
                temp = initialTaskList.filter((item) => isTaskScheduled(item?.TaskStatus));
                setTaskList(temp);
            }

        }
        else {
            let temp = initialTaskList;
            if (temp.length) {
                setTaskList(initialTaskList);
            }
        }
    }

    const onSortBy = (value: string) => {

        let data;
        setSortType(value)
        if (value === 'Status') {
            let temp = [];
            temp = [...taskList].sort((a: any, b: any) => a.TaskStatus.localeCompare(b.TaskStatus));

            setTaskList(temp);

        }
        if (value === 'Sector') {

            let temp = [];
            temp = [...taskList].sort(function (a: any, b: any) {
                let txtA = a.Sector ? a.Sector : "", txtB = b.Sector ? b.Sector : "";
                // if (txtA && txtB) {
                return txtA.localeCompare(txtB);
                // }
                // else {
                // }
            });
            setTaskList(temp);
        }
        if (value === 'Priority') {
            let temp = [];
            temp = [...taskList].sort((a: any, b: any) => a.TaskPriority == null ? 0 : a.TaskPriority.localeCompare(b.TaskPriority));
            setTaskList(temp);
        }
        if (value === 'Date') {
            let temp = [];
            temp = [...taskList].sort((a: any, b: any) => {
                let bVal = b.CompletionDate
                let aVal = a.CompletionDate

                return new Date(moment(aVal)).valueOf() - new Date(moment(bVal)).valueOf()
            });
            setTaskList(temp);
        }
        if (value === 'Completion Date') {
            let temp = [];
            temp = [...taskList].sort((a: any, b: any) => a.CompletionDate.localeCompare(b.CompletionDate));
            setTaskList(temp);
        }
    };

    const callToGetBA = async (inspectionDetails: any) => {

        debugger;
        myTasksDraft.setTaskId(inspectionDetails.TaskId);
        if (myTasksDraft.isMyTaskClick == 'license' || myTasksDraft.isMyTaskClick == 'case') {

            debugger;

            if (inspectionDetails.TaskType == 'Complaints') {
                console.log('testComplaints',);
                myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails))
                myTasksDraft.setTaskId(inspectionDetails.TaskId);
                // myTasksDraft.setDesc(inspectionDetails.Description);
                myTasksDraft.callToGetBAApi(inspectionDetails, false);
                if (inspectionDetails.Description != '' && inspectionDetails.Description != null && inspectionDetails.Description != 'null') {
                    myTasksDraft.setDesc(inspectionDetails.Description);
                    //  myTasksDraft.callToGetBAApi(inspectionDetails, false);
                    // myTasksDraft.callToGetChecklistApi(inspectionDetails, context.isArabic, false);
                }
                // else {
                //     //ToastAndroid.show('No Checklist Available', 1000);
                // }
            }
            // else if (inspectionDetails.TaskType == 'Temporary Routine Inspection') {

            //     if (inspectionDetails.EstablishmentId && inspectionDetails.EstablishmentId != '') {
            //         if (inspectionDetails.Description != '' && inspectionDetails.Description != null && inspectionDetails.Description != 'null') {
            //             myTasksDraft.setDesc(inspectionDetails.Description);
            //             myTasksDraft.callToGetBAApi(inspectionDetails);
            //         }
            //     }
            //     else {
            //         myTasksDraft.callToGetChecklistApi(inspectionDetails, context.isArabic);
            //     }
            // }
            else if (inspectionDetails.TaskType.toLowerCase().includes('noc')) {
                if (inspectionDetails.Description == 'Importing' || inspectionDetails.Description == 'Exporting') {
                    Alert.alert(
                        "",
                        inspectionDetails.Description + ' is not a Main BA. Please Change the BA in Task',
                        [
                            {
                                text: 'OK',
                                onPress: () => NavigationService.goBack(),
                            },
                        ],
                        {
                            cancelable: false,
                        }
                    )
                } else {
                    licenseDraft.callToGetNocChecklist(inspectionDetails.TaskType, context.isArabic, inspectionDetails.Description);
                }
            }
            else {

                licenseDraft.setTaskId(inspectionDetails.TaskId);
                // if (inspectionDetails.Description != '' && inspectionDetails.Description != null && inspectionDetails.Description != 'null') {
                // myTasksDraft.setDesc(inspectionDetails.Description);
                //licenseDraft.callToGetNocChecklist(inspectionDetails.TaskType, context.isArabic, inspectionDetails.Description);
                if (inspectionDetails.Description == 'Importing' || inspectionDetails.Description == 'Exporting') {
                    Alert.alert(
                        "",
                        inspectionDetails.Description + ' is not a Main BA.',
                        [
                            {
                                text: 'Please click here to download the latest build',
                                onPress: () => Linking.openURL(''),
                            },
                        ],
                        {
                            cancelable: false,
                        }
                    )
                } else {
                    licenseDraft.callToGetNocChecklist(inspectionDetails.TaskType, context.isArabic, inspectionDetails.Description);
                }
                // }
            }
        }
        else if (inspectionDetails.TaskType.toString().toLowerCase() == 'follow-up') {
            let TaskId = inspectionDetails.TaskId;
            // myTasksDraft.callToGetQuestionaries(context.isArabic ? 'ARA' : 'ENU', TaskId);
        }
        else if (inspectionDetails.TaskType.toString().toLowerCase() == 'bazar inspection' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'direct lm. biosecurity' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'direct s. biosecurity' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'routine lm. biosecurity' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'routine s. biosecurity' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'Final FSMS Audit Inspection' ||
            inspectionDetails.TaskType.toString().toLowerCase() == 'routine controller observation' ||
            /*  inspectionDetails.TaskType.toString().toLowerCase() == 'flw inspection' || */

            inspectionDetails.TaskType.toString().toLowerCase() == 'direct controller observation') {
            console.log('flw_flw',);
            let taskData = RealmController.getLovDataByKey(realm, LOVSchema.name, 'ADFCA_BAZAR_TASK_ID'), taskIdArray = [];
            if (taskData && taskData['0']) {
                let TaskId = (inspectionDetails.TaskType.toString().toLowerCase() == 'direct lm. biosecurity' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'direct s. biosecurity' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'routine lm. biosecurity' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'routine s. biosecurity' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'Final FSMS Audit Inspection' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'flw inspection' ||

                    inspectionDetails.TaskType.toString().toLowerCase() == 'routine controller observation' ||
                    inspectionDetails.TaskType.toString().toLowerCase() == 'direct controller observation') ? inspectionDetails.TaskId : taskData['0'].Value;
                // myTasksDraft.setTaskId(TaskId);
                myTasksDraft.callToGetAssessment(context.isArabic ? 'AR' : 'ENU', TaskId, inspectionDetails.TaskId);
            }
            else {
                Alert.alert('', 'no checklist');
            }
        }
        else if (inspectionDetails.TaskType.toString().toLowerCase() == 'final fsms audit inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'flw inspection') {
            console.log('final fsms audit inspection123',);
            let taskData = RealmController.getLovDataByKey(realm, LOVSchema.name, 'ADFCA_BAZAR_TASK_ID'), taskIdArray = [];
            // if (taskData && taskData['0']) {
            // console.log('taskData',taskData['0'] );
            let TaskId = (inspectionDetails.TaskType.toString().toLowerCase() == 'final fsms audit inspection') ? inspectionDetails.TaskId : taskData['0'].Value;
            // myTasksDraft.setTaskId(TaskId);
            myTasksDraft.fetchFSMSGetAssessmentAPI(context.isArabic ? 'AR' : 'ENU', TaskId, inspectionDetails.TaskId);
            // }
            // else {
            //     Alert.alert('', 'no checklist');
            // }
        }
        else if (inspectionDetails.TaskType.toString().toLowerCase() == 'campaign inspection') {
            let TaskId = inspectionDetails.TaskId;
            let campaignType = '';
            if (inspectionDetails.CampaignType == null) {
                campaignType = '';
            }
            else {
                campaignType = inspectionDetails.CampaignType;
            }
            //myTasksDraft.callToGetCampaignChecklistApi(campaignType);
        }
        else if (inspectionDetails.TaskType.toString().toLowerCase() == 'supervisory inspections' || inspectionDetails.TaskType.toString().toLowerCase() == 'monitor inspector performance') {
            let TaskId = inspectionDetails.TaskId;
            console.log('testSuperChecklist',);
            myTasksDraft.callToSupervisoryGetQuestionarie(context.isArabic ? 'AR' : 'ENU', TaskId);
            //myTasksDraft.callToGetCampaignChecklistApi(campaignType);
        }
        else {
            myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails))
            myTasksDraft.setTaskId(inspectionDetails.TaskId);
            if (inspectionDetails.Description != '' && inspectionDetails.Description != null && inspectionDetails.Description != 'null') {
                myTasksDraft.setDesc(inspectionDetails.Description);
                await myTasksDraft.callToGetBAApi(inspectionDetails, false);
                // myTasksDraft.callToGetChecklistApi(inspectionDetails, context.isArabic);
            }
            else {
                // ToastAndroid.show('No Checklist Available', 1000);
            }
        }

    }

    const callToEstablishmentDetails = async (item: any, index: number, isEstClick: boolean) => {
        if ((item.TaskType.toString().toLowerCase() == 'follow-up' && item.BusinessActivity == 'Agricultural Production Ranch') || item.TaskType.toString().toLowerCase() == 'routine farm inspection' || item.TaskType.toString().toLowerCase() == 'direct holding inspection' || item.TaskType.toString().toLowerCase() == 'routine holding inspection' || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || item.TaskType.toString().toLowerCase() == 'direct farm inspection' || (item.TaskType.toString().toLowerCase() == 'follow-up' && item.BusinessActivity == 'Agricultural Production Farms')) {

            establishmentDraft.callToGetFarmDetails(item.EstablishmentId, item.TaskType)
        }
        console.log('establishment call')

        //  let parseData=typeof (item.ListOfAdfcaAccountThinBc) == 'string' ? JSON.parse(item.ListOfAdfcaAccountThinBc) :item.ListOfAdfcaAccountThinBc

        let temp = RealmController.getEstablishmentById(realm, EstablishmentSchema.name, item.EstablishmentId);
        let temp1 = establishmentDraft.allEstablishmentData != '' ? JSON.parse(establishmentDraft.allEstablishmentData) : '';
        temp1 = temp1.length ? temp1.filter((i: any) => ((i.LicenseNumber == item.LicenseNumber/* ||i.LicenseNumber == parseData?.Establishment[0]?.FinAcctCurrentBank */)
            && (i.LicenseCode == item.LicenseCode/* ||i.LicenseCode == parseData?.Establishment[0]?.Name */))) : []
        // temp = temp.length ? temp.filter((i: any) => ((i.LicenseNumber == item.LicenseNumber) && (i.LicenseCode == item.LicenseCode))) : []
        let retry = 0;
        myTasksDraft.setRetryCount(retry.toString());
        myTasksDraft.setContactName('');
        myTasksDraft.setMobileNumber('');
        myTasksDraft.setEmiratesId('');
        myTasksDraft.setEvidanceAttachment1('')
        myTasksDraft.setEvidanceAttachment1Url('')
        myTasksDraft.setEvidanceAttachment2('')
        myTasksDraft.setEvidanceAttachment2Url('')
        myTasksDraft.setLicencesAttachment1('')
        myTasksDraft.setLicencesAttachment1Url('');
        myTasksDraft.setLicencesAttachment2('')
        myTasksDraft.setLicencesAttachment2Url('')
        myTasksDraft.setEmiratesIdAttachment1('')
        myTasksDraft.setEmiratesIdAttachment1Url('')
        myTasksDraft.setEmiratesIdAttachment2('')
        myTasksDraft.setEmiratesIdAttachment2Url('')
        myTasksDraft.setZadnaAttachment1('')
        myTasksDraft.setZadnaAttachment1Url('')
        myTasksDraft.setZadnaAttachment2('')
        myTasksDraft.setZadnaAttachment2Url('')
        myTasksDraft.setNoCheckList('')
        myTasksDraft.setResult('')
        myTasksDraft.setFinalComment('')
        myTasksDraft.setFlashlightValue(false)
        myTasksDraft.setFoodalertSampling(false);
        myTasksDraft.setThermometerCBValue(false)
        myTasksDraft.setDataLoggerCBValue(false)
        myTasksDraft.setLuxmeterCBValue(false)
        myTasksDraft.setUVlightCBValue(false)
        myTasksDraft.setIsAlertApplicableToCurrentEst(false)
        myTasksDraft.setIsAlertApplicableNoToCurrentEst(false)
        myTasksDraft.setLatitude('')
        myTasksDraft.setLongitude('')
        myTasksDraft.setPercentage('')
        myTasksDraft.setTotalScore('')
        myTasksDraft.setMaxScore('')
        myTasksDraft.setGrade('')
        documantationDraft.setFileBuffer('')
        myTasksDraft.setHistoryChecklist(false);
        licenseMyTasksDraft.setIsRejectBtnClick(false);
        establishmentDraft.setLicenseCode(item.LicenseCode ? item.LicenseCode : '');
        myTasksDraft.setTaskId(item.TaskId ? item.TaskId : '');
        myTasksDraft.setSelectedTask(JSON.stringify(item));
        myTasksDraft.setNoCheckList('');
        samplingDraft.setSamplingArray('')
        condemnationDraft.setCondemnationArray('')
        detentionDraft.setDetentionArray('')
        efstDraft.setEfstDataBlank()
        debugger;
        await callToGetBA(item);
        let dbEHSRiskClassification = temp[0] && temp[0].EHSRiskClassification ? temp[0].EHSRiskClassification : '';
        let licenceEHSRiskClassification = temp1[0] && temp1[0].EHSRiskClassification ? temp1[0].EHSRiskClassification : '';
        if (myTasksDraft.isMyTaskClick == 'adhoc') {
            NavigationService.navigate('ViolationDetails')
        }
        else if (myTasksDraft.isMyTaskClick == 'campaign') {
            NavigationService.navigate('CampaignDetails', { 'inspectionDetails': item })
        }
        else {
            console.log('else_establishment',);
            debugger

            if (temp && temp[0]) {
                console.log('establishment call 0')

                let addressObj = temp[0].addressObj && typeof (temp[0].addressObj) == 'string' ? JSON.parse(temp[0].addressObj) : []
                let address = addressObj[0] ? ((addressObj[0].AddressLine1 ? addressObj[0].AddressLine1 : '') + ',' + (addressObj[0].AddressLine2 ? addressObj[0].AddressLine2 : '')) : '';

                establishmentDraft.setAddress(address)
                // establishmentDraft.setAddress(temp[0].PrimaryAddressId ? temp[0].PrimaryAddressId : '')
                establishmentDraft.setEstablishmentId(temp[0]?.Id ? temp[0]?.Id : '')
                establishmentDraft.setArea(temp[0]?.Area ? temp[0]?.Area : '')
                establishmentDraft.setSector(item?.Sector ? item?.Sector : '')
                establishmentDraft.setCity(temp[0]?.City ? temp[0]?.City : '')
                // establishmentDraft.setSector(temp[0].Sector ? temp[0].Sector : '')
                establishmentDraft.setContactDetails(temp[0]?.Mobile ? temp[0]?.Mobile : '')
                establishmentDraft.setEHSRiskClassification(dbEHSRiskClassification)
                establishmentDraft.setEstablishmentName(context.isArabic ? temp[0]?.ArabicName ? temp[0]?.ArabicName : '' : temp[0]?.EnglishName ? temp[0]?.EnglishName : '')
                establishmentDraft.setLicenseEndDate(temp[0]?.LicenseExpiryDate ? temp[0]?.LicenseExpiryDate : '')
                establishmentDraft.setLicenseStartDate(temp[0]?.LicenseRegDate ? temp[0]?.LicenseRegDate : '')
                establishmentDraft.setLicenseNumber(temp[0]?.LicenseNumber ? temp[0]?.LicenseNumber : '')
                establishmentDraft.setLicenseSource(temp[0]?.LicenseSource ? temp[0]?.LicenseSource : '')
                let cn = 'CN-' + establishmentDraft.licenseNumber

                if ((item.TaskType.toString().toLowerCase() == 'routine inspection') || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || (item.TaskType.toString().toLowerCase() == 'routine farm inspection') || (item.TaskType.toString().toLowerCase() == 'temporary routine inspection')) {
                    console.log('merge_test',);
                    myTasksDraft.callToMergeTask(context.isArabic, true, establishmentDraft.licenseCode)
                }

                if ((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'zadna rating inspection') || (item.TaskType.toString().toLowerCase() == 'routine holding inspection') || (item.TaskType.toString().toLowerCase() == 'temporary routine inspection') || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || (item.TaskType.toString().toLowerCase() == 'routine farm inspection')) {
                    if (isDev) {

                        if (itemOPA == 'N') {
                            if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                            } else {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                            }
                        } else if (itemOPA == 'Y') {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                        } else {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                        }
                        //  myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                    }
                    else {
                        if (itemOPA == 'N') {
                            if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                            } else {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                            }
                        } else if (itemOPA == 'Y') {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                        } else {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                        }
                        //myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, dbEHSRiskClassification, 'no');
                    }
                }
            }
            else if (temp1 && temp1[0]) {
                console.log('establishment call 1')

                let addressObj = temp1[0].addressObj && typeof (temp1[0].addressObj) == 'string' ? JSON.parse(temp1[0].addressObj) : []
                let address = addressObj[0] ? ((addressObj[0].AddressLine1 ? addressObj[0].AddressLine1 : '') + ',' + (addressObj[0].AddressLine2 ? addressObj[0].AddressLine2 : '')) : '';

                establishmentDraft.setAddress(address)
                //establishmentDraft.setAddress(temp1[0].PrimaryAddressId ? temp1[0].PrimaryAddressId : '')
                establishmentDraft.setEstablishmentId(temp1[0]?.Id ? temp1[0]?.Id : '')
                establishmentDraft.setArea(temp1[0]?.Area ? temp1[0]?.Area : '')
                establishmentDraft.setSector(item?.Sector ? item?.Sector : '')
                establishmentDraft.setCity(temp1[0]?.City ? temp1[0]?.City : '')
                // establishmentDraft.setSector(temp1[0]?.Sector ? temp1[0]?.Sector : '')
                establishmentDraft.setContactDetails(temp1[0]?.Mobile ? temp1[0]?.Mobile : '')
                establishmentDraft.setEHSRiskClassification(licenceEHSRiskClassification)
                establishmentDraft.setEstablishmentName(context.isArabic ? temp1[0]?.ArabicName ? temp1[0]?.ArabicName : '' : temp1[0]?.EnglishName ? temp1[0]?.EnglishName : '')
                establishmentDraft.setLicenseEndDate(temp1[0]?.LicenseExpiryDate ? temp1[0]?.LicenseExpiryDate : '')
                establishmentDraft.setLicenseStartDate(temp1[0]?.LicenseRegDate ? temp1[0]?.LicenseRegDate : '')
                establishmentDraft.setLicenseNumber(temp1[0]?.LicenseNumber ? temp1[0]?.LicenseNumber : '')
                establishmentDraft.setLicenseSource(temp1[0]?.LicenseSource ? temp1[0]?.LicenseSource : '')
                let cn = 'CN-' + establishmentDraft.licenseCode
                if ((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'temporary routine inspection')) {
                    if (!isBorderInspector) {
                        myTasksDraft.callToMergeTask(context.isArabic, true, establishmentDraft.licenseCode)
                    }
                }

                if ((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'zadna rating inspection') || (item.TaskType.toString().toLowerCase() == 'routine holding inspection') || (item.TaskType.toString().toLowerCase() == 'temporary routine inspection')) {
                    if (isDev) {
                        callToGetBA(item);

                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                    }
                    else {
                        if (itemOPA == 'N') {
                            if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                            } else {
                                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                            }
                        } else if (itemOPA == 'Y') {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                        } else {
                            myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                        }
                        // myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, licenceEHSRiskClassification, 'no');
                    }
                }
            }
            else if (item.TaskType.toString().toLowerCase() == 'routine farm inspection' || (item.TaskType.toString().toLowerCase() == 'routine holding inspection') || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || item.TaskType.toString().toLowerCase() == 'direct farm inspection') {
                console.log('establishment call 2')

                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, 'Agriculture plant production farm - Individual', licenceEHSRiskClassification, 'no');

            }
            else if ((item.TaskType.toString().toLowerCase() == 'routine holding inspection') || item.TaskType.toString().toLowerCase() == 'direct holding inspection') {
                console.log('establishment call 2')

                myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, 'Agricultural Production Ranch', licenceEHSRiskClassification, 'no');

            }
            else {
                establishmentDraft.callToAccountSyncService(item.LicenseNumber/* ==null?item.ListOfAdfcaAccountThinBc.Establishment[0].FinAcctCurrentBank:item.LicenseNumber */, context.isArabic, true);
            }
            NavigationService.navigate('EstablishmentDetails', { 'inspectionDetails': item, 'flag': isEstClick });
        }

        // console.log('item_Descriptionitem_Description', item.Description);
        // console.log('item_Descriptionitem_Description00', ((item.Description != null)));
        if ((item.TaskType.toString().toLowerCase() == 'complaints' && (item.Description != null)) || item.TaskType.toString().toLowerCase() == 'direct inspection' || item.TaskType.toString().toLowerCase() == 'direct food poisoning') {
            // console.log('item_Descriptionitem_Description0',);
            if (isDev) {
                let EHSRiskClassification = (dbEHSRiskClassification && dbEHSRiskClassification != "") ? dbEHSRiskClassification : (licenceEHSRiskClassification && licenceEHSRiskClassification != "") ? licenceEHSRiskClassification : ""
                if (itemOPA == 'N') {
                    if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                    } else {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                    }
                } else if (itemOPA == 'Y') {
                    myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                } else {
                    myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                }
            }
            else {
                if (itemOPA == 'N') {
                    if ((itemOPA == 'N') && OPAarrayValue.indexOf(item.Description) !== -1) {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                    } else {
                        myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                    }
                } else if (itemOPA == 'Y') {
                    myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                } else {
                    myTasksDraft.callToGetChecklistApiNew(item, context.isArabic, false, item.Description, '', 'no');
                }
                //myTasksDraft.callToGetChecklistApi(item, context.isArabic, false, item.Description, '', 'no');
            }
        }
        else if (item.TaskType.toString().toLowerCase() == 'condemnation') {
            myTasksDraft.callToGetFoodDisposal(item);
        }
        else if (item.TaskType.toString().toLowerCase() == 'follow-up' || item.TaskType.toString().toLowerCase() == 'temporary routine follow-up') {
            let mergeTask = mergedFollowUpsArray.filter((itemMerg: any) => itemMerg.FollowupId == item.TaskId)
            if (mergeTask.length) {
                console.log('if condition',);
                Alert.alert("", "This Task is merged with Task :- " + mergeTask[0].TaskId)
                RealmController.deleteTaskById(realm, item.TaskId, () => {
                    if (myTasksDraft.isMyTaskClick === 'myTask') {
                        let newTaskArray = myTasksDraft.dataArray1 != '' ? JSON.parse(myTasksDraft.dataArray1) : [];
                        newTaskArray = newTaskArray.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                        myTasksDraft.setDataArray1(JSON.stringify(newTaskArray));
                        myTasksDraft.setMyTaskCount(newTaskArray.length.toString());

                        let newTaskArrayPast = myTasksDraft.dataArray1Past != '' ? JSON.parse(myTasksDraft.dataArray1Past) : [];
                        newTaskArrayPast = newTaskArrayPast.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                        myTasksDraft.setDataArray1Past(JSON.stringify(newTaskArrayPast));

                        setTaskList(newTaskArray)
                    }
                })
                NavigationService.goBack()
            } else {
                console.log('else condition',);
                myTasksDraft.setState('pending');

                myTasksDraft.callToGetQuestionaries(context.isArabic ? 'ARA' : 'ENU', item.TaskId, itemOPA);
            }
        }
    }
    const reloadOptimizeTasks = (list: any) => {
        let obj = RealmController.getLoginData(realm, LoginSchema.name);
        obj = obj['0'] ? obj['0'] : {};

        if (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) {
            myTasksDraft.callToGetOptimizedTaskApi(obj, true, context.isArabic);
        }
        myTasksDraft.setState('pending');
        myTasksDraft.setLoadingState('Fetching Tasks');

        myTasksDraft.callToSendOptimizedTaskApi(list[0]?.scheduleId);

        setSpinnerVisible(true)
    }
    const reloadTasks = async (list: any) => {
        let obj = RealmController.getLoginData(realm, LoginSchema.name);
        obj = obj['0'] ? obj['0'] : {};


        myTasksDraft.setState('pending');
        myTasksDraft.setLoadingState('Fetching Tasks');

        await myTasksDraft.callToGetOptimizedTaskApi(obj, true, context.isArabic);
        myTasksDraft.setState('done');
        myTasksDraft.setLoadingState('');
        setSpinnerVisible(true)
    }
    const renderMyTask = (item: any, index: number) => {

        let TaskType = item.TaskType ? item.TaskType : ''
        return (

            <Swipeout buttonWidth={150} onOpen={(sectionID, rowId, direction: string) => {
                setItem(item);
                setIndex(index);
            }} right={swipeoutBtnRight} left={swipeoutBtnLeft} autoClose={true} >

                <TouchableOpacity
                    onPress={() => {
                        adhocTaskEstablishmentDraft.setSelectedItem(JSON.stringify(item))
                        myTasksDraft.setIsInsHistoryClick('InsHistory');
                        setItem(item);
                        callToEstablishmentDetails(item, index, true);
                    }}
                    key={item.inspectionId}
                    style={[context.isArabic ? { borderTopLeftRadius: 10, borderBottomLeftRadius: 10, borderRightColor: '#d51e17', borderRightWidth: 5, borderLeftColor: '#5C666F' } : { borderTopRightRadius: 10, borderBottomRightRadius: 10, borderLeftColor: '#d51e17', borderLeftWidth: 5, borderRightColor: '#5C666F' }, {
                        height: 100, width: '100%', alignSelf: 'center', justifyContent: 'center', borderWidth: 1, shadowRadius: 1, backgroundColor: 'white', borderTopColor: '#5C666F', borderBottomColor: '#5C666F', shadowOpacity: 15, shadowColor: 'grey', elevation: 0
                    }]}>

                    {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.violationID)} value={item.TaskId} /> : null}

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                        {(item.TaskId && item.TaskId != '') ?
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskId} />
                            : null}
                        {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.status)} value={item.TaskStatus} />
                            : <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskType == 'Final FSMS Audit Inspection' ? 'Final FSMS Audit' : item.TaskType} />}
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                        {item.completionDateWithDayRemaining && item.completionDateWithDayRemaining != '' ?
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.completionDateWithDayRemaining} />
                            : null}
                        {
                            item.LicenseCode && item.LicenseCode != '' ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.LicenseCode ? item.LicenseCode : ''} />
                                : null}
                        {
                            item.FarmNum && item.FarmNum != '' ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmNum ? item.FarmNum : ''} /> : null}
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                        {item.completionDateWithDayRemaining && item.completionDateWithDayRemaining != '' ?
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.CompletionDate ? moment(item.CompletionDate).format('L') : null} />
                            : null}


                        {
                            (item.TaskType == 'Direct Farm Inspection' || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || item.TaskType == 'Routine Farm Inspection') ?
                                item.FarmAgriCard && item.FarmAgriCard != '' ?
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmAgriCard ? item.FarmAgriCard : ''} />
                                    : null
                                :
                                <KeyValueComponent numberOfLines={2} isArabic={context.isArabic} keyName={''} value={context.isArabic ? item.EstablishmentNameAR ? item.EstablishmentNameAR : (item.EstablishmentName ? item.EstablishmentName : null) : item.EstablishmentName ? item.EstablishmentName : null} />
                        }
                    </View>

                    <View style={{ flex: 0.5, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start' }}>

                        {/*  (inspectionDetails.TaskType == "Routine Farm Inspection")?establishmentDraft.farmCenter   {(((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'direct inspection')) && (item.Description == '' || item.Description == null)) ? */}
                        <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskStatus} taskStatus={true} />
                        {/* : null} */}
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                        {(((TaskType.toString().toLowerCase() == 'routine inspection') || (TaskType.toString().toLowerCase() == 'zadna rating inspection') || (TaskType.toString().toLowerCase() == 'farm re opening inspection') || (TaskType.toString().toLowerCase() == 'routine farm inspection') || (TaskType.toString().toLowerCase() == 'direct inspection') || (TaskType.toString().toLowerCase() == 'direct food poisoning')) && (item.Description == '' || item.Description == null)) ?
                            <KeyValueComponent isError={true} isArabic={context.isArabic} keyName={''} value={'No Checklist'} />
                            : null}
                    </View>
                </TouchableOpacity>

            </Swipeout>
        )
    }

    const renderMyOptimizedTask = (item: any, index: number) => {
        let TaskType = item?.task?.adafsaConstraints?.taskType ? item.task.adafsaConstraints.taskType : ''
        //console.log('optimizetask', item);
        return (
            <Swipeout buttonWidth={150} onOpen={(sectionID, rowId, direction: string) => {
                setItem(item);
                setIndex(index);
            }} right={swipeoutBtnRight} left={swipeoutBtnLeft} autoClose={true} >
                {TaskType == 'NOC Inspection' ? <TouchableOpacity

                    onPress={() => {
                        let listOrder = optimedTaskList.filter((listItem, index) => {
                            return listItem.taskOrder !== 0 && listItem.taskOrder < item.taskOrder
                        })
                        // if (listOrder && listOrder.length) {
                        //     Alert.alert(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.taskOrderMessage)
                        // } else {
                        myTasksDraft.callToGetTaskApi(loginData, true, context.isArabic);
                        myTasksDraft.setIsMyTaskClick('license');
                        // NavigationService.navigate('MyTasks');
                        adhocTaskEstablishmentDraft.setSelectedItem(JSON.stringify(item))
                        myTasksDraft.setIsInsHistoryClick('InsHistory');
                        setItem(item);
                        callToEstablishmentDetails(item, index, true);
                        // }
                    }}
                    key={item.inspectionId}
                    style={[context.isArabic ? { borderTopLeftRadius: 10, borderBottomLeftRadius: 10, borderRightColor: '#d51e17', borderRightWidth: 5, borderLeftColor: item.taskOrder ? '#5C666F' : '#d51e17' } : { borderTopRightRadius: 10, borderBottomRightRadius: 10, borderLeftColor: item.taskOrder ? '#5C666F' : '#d51e17', borderLeftWidth: 5, borderRightColor: '#5C666F' }, {
                        height: 120, width: '100%', alignSelf: 'center', justifyContent: 'center', borderWidth: 1, shadowRadius: 1, backgroundColor: 'white', borderTopColor: '#5C666F', borderBottomColor: '#5C666F', shadowOpacity: 15, shadowColor: 'grey', elevation: 0
                    }]}
                >
                    {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.violationID)} value={item.TaskId} /> : null}

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                        {(item.TaskId && item.TaskId != '') ?
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskId} />
                            : null}
                        {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.status)} value={item.TaskStatus} />
                            : <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskType} />}
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 7 }}>
                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start' }}>

                            {/*  (inspectionDetails.TaskType == "Routine Farm Inspection")?establishmentDraft.farmCenter   {(((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'direct inspection')) && (item.Description == '' || item.Description == null)) ? */}
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskStatus} taskStatus={true} />
                            {/* : null} */}
                        </View>
                        {
                            item.LicenseCode && item.LicenseCode != '' ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.LicenseCode ? item.LicenseCode : ''} />
                                : null}
                        {/*  {
                            item.FarmNum && item.FarmNum != '' ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmNum ? item.FarmNum : ''} /> : null} */}
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 7 }}>
                        {item.completionDateWithDayRemaining && item.completionDateWithDayRemaining != '' ?
                            <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.CompletionDate ? moment(item.CompletionDate).format('L') : null} />
                            : null}


                        {
                            (item.TaskType == 'Direct Farm Inspection' || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || item.TaskType == 'Routine Farm Inspection') ?
                                item.FarmAgriCard && item.FarmAgriCard != '' ?
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmAgriCard ? item.FarmAgriCard : ''} />
                                    : null
                                :
                                <KeyValueComponent numberOfLines={2} isArabic={context.isArabic} keyName={''} value={context.isArabic ? item.EstablishmentNameAR ? item.EstablishmentNameAR : (item.EstablishmentName ? item.EstablishmentName : null) : item.EstablishmentName ? item.EstablishmentName : null} />
                        }
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 5 }}>
                        {(item.TaskId && item.TaskId != '') ?
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 2 }}>
                                <Text style={{ color: 'gray', fontSize: 12 }}>Start Time : </Text>
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.arrivaltime} />
                            </View>
                            : null}
                        {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.status)} value={item.TaskStatus} />
                            :
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 2 }}>
                                <Text style={{ color: 'gray', fontSize: 12 }}>End Time : </Text>
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.finishtime} />
                            </View>}
                    </View>


                    {
                        (item.taskOrder == 0) ?
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 5 }}>
                                <Text style={{ color: 'gray', fontSize: 12 }}>TaskOrder: </Text>
                                <KeyValueComponent isError={true} isArabic={context.isArabic} keyName={''} value={'No Location'} />

                            </View>
                            :

                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 5 }}>
                                <Text style={{ color: 'gray', fontSize: 12 }}>TaskOrder: </Text>
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.taskOrder} />

                            </View>
                    }

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                        {(((TaskType.toString().toLowerCase() == 'routine inspection') || (TaskType.toString().toLowerCase() == 'zadna rating inspection') || (TaskType.toString().toLowerCase() == 'farm re opening inspection') || (TaskType.toString().toLowerCase() == 'routine farm inspection') || (TaskType.toString().toLowerCase() == 'direct inspection') || (TaskType.toString().toLowerCase() == 'direct food poisoning')) && (item.Description == '' || item.Description == null)) ?
                            <KeyValueComponent isError={true} isArabic={context.isArabic} keyName={''} value={'No Checklist'} />
                            : null}
                    </View>



                </TouchableOpacity> :

                    <TouchableOpacity
                        onPress={() => {
                            let listOrder = optimedTaskList.filter((listItem, index) => {
                                return listItem.taskOrder !== 0 && listItem.taskOrder < item.taskOrder
                            })
                            // if (listOrder && listOrder.length) {
                            //     Alert.alert(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.taskOrderMessage)
                            // } else {
                            adhocTaskEstablishmentDraft.setSelectedItem(JSON.stringify(item))
                            myTasksDraft.setIsInsHistoryClick('InsHistory');
                            setItem(item);
                            callToEstablishmentDetails(item, index, true);
                            // }
                        }}
                        key={item.inspectionId}
                        style={[context.isArabic ? { borderTopLeftRadius: 10, borderBottomLeftRadius: 10, borderRightColor: '#d51e17', borderRightWidth: 5, borderLeftColor: item.taskOrder ? '#5C666F' : '#d51e17' } : { borderTopRightRadius: 10, borderBottomRightRadius: 10, borderLeftColor: item.taskOrder ? '#5C666F' : '#d51e17', borderLeftWidth: 5, borderRightColor: '#5C666F' }, {
                            height: 120, width: '100%', alignSelf: 'center', justifyContent: 'center', borderWidth: 1, shadowRadius: 1, backgroundColor: 'white', borderTopColor: '#5C666F', borderBottomColor: '#5C666F', shadowOpacity: 15, shadowColor: 'grey', elevation: 0
                        }]}>

                        {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.violationID)} value={item.TaskId} /> : null}

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            {(item.TaskId && item.TaskId != '') ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskId} />
                                : null}
                            {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.status)} value={item.TaskStatus} />
                                : <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskType} />}
                        </View>

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 7, justifyContent: 'space-between' }}>
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start' }}>

                                {/*  (inspectionDetails.TaskType == "Routine Farm Inspection")?establishmentDraft.farmCenter   {(((item.TaskType.toString().toLowerCase() == 'routine inspection') || (item.TaskType.toString().toLowerCase() == 'direct inspection')) && (item.Description == '' || item.Description == null)) ? */}
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.TaskStatus} taskStatus={true} />
                                {/* : null} */}
                            </View>
                            {
                                item.LicenseCode && item.LicenseCode != '' ?
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.LicenseCode ? item.LicenseCode : ''} />
                                    : null}
                            {/*  {
                                item.FarmNum && item.FarmNum != '' ?
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmNum ? item.FarmNum : ''} /> : null} */}
                        </View>

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 7 }}>
                            {item.completionDateWithDayRemaining && item.completionDateWithDayRemaining != '' ?
                                <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.CompletionDate ? moment(item.CompletionDate).format('L') : null} />
                                : null}


                            {
                                (item.TaskType == 'Direct Farm Inspection' || item.TaskType.toString().toLowerCase() == 'farm re opening inspection' || item.TaskType == 'Routine Farm Inspection') ?
                                    item.FarmAgriCard && item.FarmAgriCard != '' ?
                                        <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.FarmAgriCard ? item.FarmAgriCard : ''} />
                                        : null
                                    :
                                    <KeyValueComponent numberOfLines={2} isArabic={context.isArabic} keyName={''} value={context.isArabic ? item.EstablishmentNameAR ? item.EstablishmentNameAR : (item.EstablishmentName ? item.EstablishmentName : null) : item.EstablishmentName ? item.EstablishmentName : null} />
                            }
                        </View>



                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingTop: 5 }}>
                            {(item.TaskId && item.TaskId != '') ?
                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 2 }}>
                                    <Text style={{ color: 'gray', fontSize: 12 }}>Start Time : </Text>
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.arrivaltime} />
                                </View>
                                : null}
                            {myTasksDraft.isMyTaskClick == 'adhoc' ? <KeyValueComponent isArabic={context.isArabic} keyName={(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.status)} value={item.TaskStatus} />
                                :
                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 2 }}>
                                    <Text style={{ color: 'gray', fontSize: 12 }}>End Time : </Text>
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.finishtime} />
                                </View>}
                        </View>

                        {
                            (item.taskOrder == 0) ?
                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 5 }}>
                                    <Text style={{ color: 'gray', fontSize: 12 }}>TaskOrder  : </Text>
                                    <KeyValueComponent isError={true} isArabic={context.isArabic} keyName={''} value={'No Location'} />

                                </View>
                                :

                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingLeft: 5, paddingTop: 2 }}>
                                    <Text style={{ color: 'gray', fontSize: 12 }}>TaskOrder  : </Text>
                                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.taskOrder} />

                                </View>
                        }
                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            {(((TaskType.toString().toLowerCase() == 'routine inspection') || (TaskType.toString().toLowerCase() == 'zadna rating inspection') || (TaskType.toString().toLowerCase() == 'farm re opening inspection') || (TaskType.toString().toLowerCase() == 'routine farm inspection') || (TaskType.toString().toLowerCase() == 'direct inspection') || (TaskType.toString().toLowerCase() == 'direct food poisoning')) && (item.Description == '' || item.Description == null)) ?
                                <KeyValueComponent isError={true} isArabic={context.isArabic} keyName={''} value={'No Checklist'} />
                                : null}
                        </View>



                    </TouchableOpacity>
                }
            </Swipeout>
        )

    }


    /// BORDER CONTROL CHANGES ///
    const deleteTaskList = (taskId: any) => {
        const filteredData = taskList.filter(item => item.TaskId !== taskId);
        taskList.length = 0;
        setTaskList(filteredData);
    }

    /// BORDER CONTROL CHANGES ///
    const renderBorderTasksList = () => {
        return (
            <FlatList
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item, index) => index?.toString()}
                data={taskList}
                renderItem={({ item, index }) => <InspectionTaskBC task={item} parentScreen={constants.DASHBOARD_TASK_TYPES.MY_TASKS} updatedList={(taskId: any) => deleteTaskList(taskId)} />}
                ItemSeparatorComponent={() => <SeparatorComponentBC />}
                ListEmptyComponent={() => <EmptyComponentBC value={Strings[context.isArabic ? 'ar' : 'en'].EMPTY_LIST_ERROR} />}
                fadingEdgeLength={100}
            />
        )
    }

    /// BORDER CONTROL CHANGES ///

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>

                <Spinner
                    visible={loading}
                    textContent={'Loading...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />

                <Spinner
                    visible={((licenseDraft.state == 'pending') || (myTasksDraft.state == 'pending')) ? true : false}
                    textContent={'Loading...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />
                <View style={{ flex: 1.5 }}>
                    <Header isArabic={context.isArabic} />
                </View>

                {
                    myTasksDraft.isMyTaskClick == 'OptimizedTask' &&
                    <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 0.5 : 0.3 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 1.5 : 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily, fontSize: 18, fontWeight: 'bold' }}>{myTasksDraft.isMyTaskClick == 'CompletedTask' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.completedTesk : myTasksDraft.isMyTaskClick == 'case' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.cases : myTasksDraft.isMyTaskClick == 'license' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.licenses : myTasksDraft.isMyTaskClick == 'adhoc' ? Strings[context.isArabic ? 'ar' : 'en'].violationDetails.adhoc : myTasksDraft.isMyTaskClick == 'scheduled' ? Strings[context.isArabic ? 'ar' : 'en'].scheduled.scheduled :
                                (InspectorType == 'Agriculture Inspector' && myTasksDraft.isMyTaskClick == 'tempPermit') ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.directandroutinefarm :
                                    (InspectorType == 'Animal Inspector' && myTasksDraft.isMyTaskClick == 'tempPermit') ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.ranches :
                                        myTasksDraft.isMyTaskClick == 'tempPermit' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits : myTasksDraft.isMyTaskClick == 'campaign' ? Strings[context.isArabic ? 'ar' : 'en'].campaignDetails.campaign : Strings[context.isArabic ? 'ar' : 'en'].myTask.myoptiTask}</Text>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 0.5 : 0.3 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>
                    </View>
                }
                {myTasksDraft.isMyTaskClick !== 'OptimizedTask' &&
                    <View style={{ flex: 1.8 }}>

                        <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                            <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 0.5 : 1 }}>
                                <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                                <View style={{ flex: 0.5 }}></View>
                            </View>

                            <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 1.5 : 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ color: fontColor.TitleColor, fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily, fontSize: 18, fontWeight: 'bold' }}>{myTasksDraft.isMyTaskClick == 'CompletedTask' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.completedTesk : myTasksDraft.isMyTaskClick == 'case' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.cases : myTasksDraft.isMyTaskClick == 'license' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.licenses : myTasksDraft.isMyTaskClick == 'adhoc' ? Strings[context.isArabic ? 'ar' : 'en'].violationDetails.adhoc : myTasksDraft.isMyTaskClick == 'scheduled' ? Strings[context.isArabic ? 'ar' : 'en'].scheduled.scheduled :
                                    (InspectorType == 'Agriculture Inspector' && myTasksDraft.isMyTaskClick == 'tempPermit') ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.directandroutinefarm :
                                        (InspectorType == 'Animal Inspector' && myTasksDraft.isMyTaskClick == 'tempPermit') ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.ranches :
                                            myTasksDraft.isMyTaskClick == 'tempPermit' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits : myTasksDraft.isMyTaskClick == 'campaign' ? Strings[context.isArabic ? 'ar' : 'en'].campaignDetails.campaign : Strings[context.isArabic ? 'ar' : 'en'].myTask.myTask}</Text>
                            </View>

                            <View style={{ flex: myTasksDraft.isMyTaskClick == 'tempPermit' ? 0.5 : 1 }}>
                                <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                                <View style={{ flex: 0.5 }}></View>
                            </View>
                        </View>

                        <View style={{ flex: 0.6, width: '85%', alignSelf: 'center' }}>
                            <SearchComponent isArabic={context.isArabic}
                                onChangeSearch={(val: string) => {
                                    if (sortType == 'Inspection') {
                                        onChangeInspectionSearch(val)
                                    } else {
                                        onChangeSearch(val)
                                    }
                                    setSearchText(val)
                                }} />
                        </View>

                        <View style={{ flex: 0.5, width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start', alignItems: 'flex-start', alignSelf: 'flex-start' }}>
                            <View style={{ flex: 3, justifyContent: 'center', alignItems: 'center' }}>
                                <TouchableOpacity onPress={() => {
                                    dropdownRef4 && dropdownRef4.current.focus();
                                }}
                                    style={{
                                        height: '100%', alignSelf: 'center', flexDirection: context.isArabic ? 'row-reverse' : 'row'
                                    }} >

                                    <View style={{ justifyContent: 'center' }}>
                                        <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].dashboard.sort) + ':'} </Text>
                                    </View>

                                    {/* <TouchableOpacity onPress={() => {
                                    dropdownRef4 && dropdownRef4.current.focus();
                                }} style={{ flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 0.2, borderRadius: 5 }}>

                                    <TouchableOpacity onPress={() => {
                                        dropdownRef4 && dropdownRef4.current.focus();
                                    }} style={{ width: '60%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            ref={dropdownRef4}
                                            onChangeText={onSortBy}
                                            value={'Select'}
                                            itemTextStyle={{ width: '80%', height: '100%', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, textAlign: context.isArabic ? 'center' : 'center', fontSize: 12, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'center' }}
                                            data={sortArr}
                                        />
                                    </TouchableOpacity>
                                    
                                </TouchableOpacity> */}

                                    <TouchableOpacity
                                        onPress={() => {
                                            dropdownRef4 && dropdownRef4.current.focus();
                                        }}
                                        disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                        style={{
                                            height: '70%', width: '65%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}>

                                        <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                            <Dropdown
                                                ref={dropdownRef4}
                                                onChangeText={onSortBy}
                                                value={'Select'}
                                                itemTextStyle={{ width: '80%', height: '100%', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                                containerStyle={{ width: '100%', height: '100%', alignSelf: 'center' }}
                                                data={sortArr}
                                            />
                                        </View>

                                        <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>

                                            <Image
                                                source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                                style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                                resizeMode={"contain"} />

                                        </View>

                                    </TouchableOpacity>

                                </TouchableOpacity>
                            </View>

                            <View style={{ flex: 3, justifyContent: 'center', alignItems: 'center' }}>
                                <TouchableOpacity onPress={() => {
                                    dropdownRef3 && dropdownRef3.current.focus();
                                }}
                                    style={{
                                        height: '100%', alignSelf: 'center', flexDirection: context.isArabic ? 'row-reverse' : 'row'
                                    }} >

                                    <View style={{ justifyContent: 'center' }}>
                                        <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].dashboard.filter) + ':'} </Text>
                                    </View>

                                    {/* <TouchableOpacity onPress={() => {
                                    dropdownRef4 && dropdownRef4.current.focus();
                                }} style={{ flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 0.2, borderRadius: 5 }}>

                                    <TouchableOpacity onPress={() => {
                                        dropdownRef4 && dropdownRef4.current.focus();
                                    }} style={{ width: '60%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            ref={dropdownRef4}
                                            onChangeText={onSortBy}
                                            value={'Select'}
                                            itemTextStyle={{ width: '80%', height: '100%', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, textAlign: context.isArabic ? 'center' : 'center', fontSize: 12, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'center' }}
                                            data={sortArr}
                                        />
                                    </TouchableOpacity>
                                    
                                </TouchableOpacity> */}

                                    <TouchableOpacity
                                        onPress={() => {
                                            dropdownRef3 && dropdownRef3.current.focus();
                                        }}
                                        disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                        style={{
                                            height: '70%', width: '65%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}>

                                        <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                            <Dropdown
                                                ref={dropdownRef3}
                                                value={filterBy}
                                                disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                                onChangeText={(val: string) => {
                                                    setFilterBy(val)
                                                    addFilterSearch(val);
                                                }}
                                                itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                                containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                                data={filterByArray}
                                            />
                                        </View>

                                        <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>

                                            <Image
                                                source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                                style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                                resizeMode={"contain"} />

                                        </View>

                                    </TouchableOpacity>

                                </TouchableOpacity>
                            </View>




                        </View >



                    </View >
                }
                {
                    (myTasksDraft.isMyTaskClick == 'adhoc') ?
                        <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderRadius: 18, backgroundColor: '#c4ddd2' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].violationDetails.violationList)} </Text>
                        </View>
                        :
                        myTasksDraft.isMyTaskClick == 'scheduled' ?
                            <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderRadius: 18, backgroundColor: '#c4ddd2' }}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].scheduled.complaints)} </Text>
                            </View>
                            :
                            null
                    // <View style={{ flex: 0.4, flexDirection: 'row', width: '80%'}}/>
                }
                {myTasksDraft.isMyTaskClick !== 'OptimizedTask' &&
                    <View style={{ flex: 0.5, width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start', alignItems: 'flex-start', alignSelf: 'center' }}>
                        <View style={{ flex: 0.9, justifyContent: 'center', alignItems: context.isArabic ? 'flex-start' : 'flex-end' }}>

                            {
                                filterBy == 'Inspection' ?
                                    <TouchableOpacity onPress={() => {
                                        dropdownRef2 && dropdownRef2.current.focus();
                                    }}
                                        style={{
                                            height: '100%', justifyContent: context.isArabic ? 'flex-start' : 'flex-end', flexDirection: context.isArabic ? 'row-reverse' : 'row'
                                        }} >

                                        {/* <View style={{ justifyContent: 'center' }}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].dashboard.visibleTask) + ':'} </Text>
                            </View> */}

                                        <TouchableOpacity
                                            onPress={() => {
                                                dropdownRef2 && dropdownRef2.current.focus();
                                            }}
                                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                            style={{
                                                height: '70%', width: '75%', flexDirection: context.isArabic ? 'row-reverse' : 'row', alignItems: context.isArabic ? 'flex-end' : 'flex-start',
                                                alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}>

                                            <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                                <Dropdown
                                                    ref={dropdownRef2}
                                                    value={isBorderInspector ? 'Inspection Type' : ''}
                                                    disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                                    onChangeText={(val: string) => {
                                                        onChangeInspectionSearch(val);
                                                    }}
                                                    itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                                    containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                                    data={sortArr1}
                                                />
                                            </View>

                                            <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center' }}>

                                                <Image
                                                    source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                                    style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                                    resizeMode={"contain"} />

                                            </View>

                                        </TouchableOpacity>

                                    </TouchableOpacity>
                                    :
                                    null
                            }

                        </View>



                        <View style={{ flex: 1.1, justifyContent: 'center', alignItems: 'center' }}>
                            <TouchableOpacity onPress={() => {
                                dropdownRef1 && dropdownRef1.current.focus();
                            }}
                                style={{
                                    height: '100%', alignSelf: 'center', flexDirection: context.isArabic ? 'row-reverse' : 'row'
                                }} >

                                <View style={{ justifyContent: 'center' }}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].dashboard.visibleTask) + ':'} </Text>
                                </View>

                                <TouchableOpacity
                                    onPress={() => {
                                        dropdownRef1 && dropdownRef1.current.focus();
                                    }}
                                    disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                    style={{
                                        height: '70%', width: '60%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}>

                                    <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            ref={dropdownRef1}
                                            value={pastdays}
                                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                                            onChangeText={(val: string) => {
                                                setPastdays(val);
                                            }}
                                            itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                            data={dateByArray}
                                        />
                                    </View>

                                    <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>

                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                            resizeMode={"contain"} />

                                    </View>

                                </TouchableOpacity>

                            </TouchableOpacity>
                        </View>



                    </View >

                }
                <View style={{ display: 'flex', flexDirection: 'row' }}>
                    <>
                        {
                            (myTasksDraft.isMyTaskClick === 'OptimizedTask' && myTasksDraft.dataOptimizedButton == false) &&
                            <View style={{ paddingLeft: 40, alignItems: 'flex-start', justifyContent: 'flex-start' }}>

                                <ButtonComponent
                                    style={{
                            /* height: '100%', width: '100%', */ backgroundColor: fontColor.ButtonBoxColor,
                                        borderRadius: 8,
                                        textAlign: 'center',
                                        paddingHorizontal: 20,
                                        paddingVertical: 8
                                    }}
                                    isArabic={context.isArabic}
                                    buttonClick={async () => {
                                        try {
                                            reloadOptimizeTasks(optimedTaskList)
                                        } catch (err) {
                                            console.warn('exception 1::' + err);
                                        }
                                    }}
                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.optimize)}
                                />

                            </View>

                        }
                    </>
                    {myTasksDraft.isMyTaskClick === 'OptimizedTask' &&
                        <View style={{ paddingLeft: 40, alignItems: 'flex-start', justifyContent: 'flex-start' }}>

                            <ButtonComponent
                                style={{
                                    backgroundColor: fontColor.ButtonBoxColor,
                                    borderRadius: 8,
                                    textAlign: 'center',
                                    paddingHorizontal: 20,
                                    paddingVertical: 8
                                }}
                                isArabic={context.isArabic}
                                buttonClick={async () => {
                                    try {
                                        reloadTasks(optimedTaskList)
                                    } catch (err) {
                                        console.warn('exception 1::' + err);
                                    }
                                }}
                                textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].myTask.reloadROTask)}
                            />

                        </View>
                    }
                </View>


                <View style={{ flex: myTasksDraft.isMyTaskClick ? 5.1 : 6, width: '80%', alignSelf: 'center' }}>
                    <View style={{ height: myTasksDraft.isMyTaskClick ? 18 : 30 }} />
                    {
                        isBorderInspector ?
                            renderBorderTasksList()
                            :
                            <FlatList
                                nestedScrollEnabled={true}
                                keyExtractor={(item, index) => item.TaskId}
                                data={myTasksDraft.isMyTaskClick === 'OptimizedTask' ? optimedTaskList : taskList}
                                renderItem=

                                {({ item, index }) => {
                                    if (myTasksDraft.isMyTaskClick === 'OptimizedTask') {
                                        return (
                                            renderMyOptimizedTask(item, index)
                                        )
                                    }
                                    return (
                                        renderMyTask(item, index)
                                    )
                                }}
                                ItemSeparatorComponent={() => <View style={{ height: 18 }} />}
                                ListEmptyComponent={() => <TextComponent
                                    textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                                    label={"No Task Available"}
                                />}
                            />
                    }
                </View>
                <View style={{ flex: 1 }}>
                    <BottomComponent isArabic={context.isArabic} />
                </View>
            </ImageBackground >

        </SafeAreaView >
    )
}


export default observer(MyTasks);
