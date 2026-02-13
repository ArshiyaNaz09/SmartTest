
import React, { useState, useEffect, useContext } from 'react';
import { Image, View, FlatList, BackHandler, StyleSheet, SafeAreaView, Linking, Alert, TouchableOpacity, Text, ImageBackground, Dimensions, ToastAndroid } from "react-native";
import BottomComponent from '../components/BottomComponent';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor, routeNames } from '../config/config';
import Strings from '../config/strings';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import NavigationService from '../services/NavigationService';
import SearchComponent from '../components/SearchComponent';
import Header from '../components/Header';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import Spinner from 'react-native-loading-spinner-overlay';
import AlertComponentWithoutHeader from '../components/AlertComponentWithoutHeader/AlertComponentWithoutHeader';
import { RealmController } from '../database/RealmController';
import LoginSchema from '../database/LoginSchema';
import ButtonComponent from '../components/ButtonComponent';
import TaskSchema from '../database/TaskSchema';
import { fetchGetQuestionarieApi, followUpMergeApi, fetchAcknowldgeApi } from '../services/WebServices';
import ClosureInspection from './ClosureInspection';
import CheckListSchema from '../database/CheckListSchema';
import { useIsFocused } from '@react-navigation/native';
import EstablishmentSchema from '../database/EstablishmentSchema';
import { constants } from '../config/constants';
import TransferTaskSchemaBC from '../database/schemasBC/TransferTaskSchemaBC';
import CompletedTaskSchemaBC from '../database/schemasBC/CompletedTaskSchemaBC';
import MyTeamsTasksSchemaBC from '../database/schemasBC/MyTeamsTasksSchemaBC';
let realm = RealmController.getRealmInstance();
let moment = require('moment');

const Dashboard = (props: any) => {

    const context = useContext(Context);

    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    //const [loginDta, setLoginDta] = useState(loginData[0].InspectionArea&&loginData[0].InspectionArea)
    const [DashBoardIcons, setDashBoardIcons] = useState([
        { image: require('./../assets/images/Dashboard_images/dashboard/myTask.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.myTasks, navigationScreenName: 'MyTasks' },
        { image: require('./../assets/images/Dashboard_images/dashboard/licenses.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.licenses },
        { image: require('./../assets/images/Dashboard_images/dashboard/cases.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.cases },
        { image: require('./../assets/images/Dashboard_images/dashboard/campaign.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.campaign },
        { image: require('./../assets/images/Dashboard_images/dashboard/temporaryPermits.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits },
        { image: require('./../assets/images/Dashboard_images/dashboard/adhocTasks.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.adhocTasks },
        { image: require('./../assets/images/Dashboard_images/dashboard/foodAlerts.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.foodAlerts },
        { image: require('./../assets/images/Dashboard_images/dashboard/completedTask.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.completedTesk },
        { image: require('./../assets/images/Dashboard_images/dashboard/history.png'), name: Strings[context.isArabic ? 'ar' : 'en'].dashboard.history },
    ]);

    const mapStore = (rootStore: RootStoreModel) => ({ myTasksDraft: rootStore.myTasksModel, adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, productRegistrationDraft: rootStore.productRegistrationModel, establishmentDraft: rootStore.establishmentModel, loginDraft: rootStore.loginModel, TemporaryPermitsServiceRequestDraft: rootStore.temporaryPermitsServiceRequestModel, foodalertDraft: rootStore.foodAlertsModel, completedTaskDraft: rootStore.completdMyTaskModel, licenseMyTasksDraft: rootStore.licenseMyTaskModel, actionTaskDraft: rootStore.actionModel, bottomBarDraft: rootStore.bottomBarModel, documantationDraft: rootStore.documentationAndReportModel, closureInspectionDraft: rootStore.closureInspectionModel, alertDraft: rootStore.foodAlertsModel, tasksListDraft: rootStore.inspectionTasksListModelBC })
    const { licenseMyTasksDraft, productRegistrationDraft, myTasksDraft, adhocTaskEstablishmentDetailsDraft, foodalertDraft, completedTaskDraft, actionTaskDraft, establishmentDraft, loginDraft, bottomBarDraft, TemporaryPermitsServiceRequestDraft, documantationDraft, closureInspectionDraft, tasksListDraft } = useInject(mapStore);


    const isFocused = useIsFocused();
    const [myTaskCount, setMyTaskCount] = useState('0');
    const [myTaskOptimizeCount, setMyTaskOptimizeCount] = useState('0');
    const [licenseCount, setLicenseCount] = useState('0');
    const [caseCount, setCaseCount] = useState('0');
    const [timeCount, setTimeCount] = useState('00:00:00');
    const [completedTaskNumber, setCompletedTaskCount] = useState(0);
    const [campaignCount, setCampaignCount] = useState('0');
    const [tempPermitCount, setTempPermit] = useState('0');
    const [farmTaskCount, setFarmTaskCount] = useState('0');
    const [ranchTaskCount, setRanchTaskCount] = useState('0');
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [spinnerVisible, setSpinnerVisible] = useState(false);
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);
    const [isBcTasksLoading, setIsBcTasksLoading] = useState(false);

    let isBorderInspector = loginDraft.isBorderInspector();

    // const [dataArray, setDataArray] = useState(Array());

    // useEffect(() => {
    //     bottomBarDraft.setDashboardClisk(true)
    //     bottomBarDraft.setCalenderClisk(false)
    //     bottomBarDraft.setCategoryClisk(false)
    //     bottomBarDraft.setProfileClisk(false)
    // }, [isFocused])
    useEffect(() => {

        if (myTasksDraft.getTaskApiResponse != '') {

            myTasksDraft.callToMergeTask(context.isArabic, false, '');
        }

    }, [myTasksDraft.getTaskApiResponse])



    useEffect(() => {
        setTimeCount("00:00:00")
        loginDraft.callAppVersion();
        let allest = RealmController.getAllEstablishments(realm, EstablishmentSchema.name);
        establishmentDraft.setAllEstablishmentData(JSON.stringify(allest));

        foodalertDraft.callToFetchFoodAlertService();
        if (!loginDraft.isOnline) {
            let obj = {
                username: loginData.username,
                password: loginData.password
            }
            myTasksDraft.callToLoginService(obj);
        }
        /* comment RO start*/
        reloadTasks();

        let obj = RealmController.getLoginData(realm, LoginSchema.name);
        obj = obj['0'] ? obj['0'] : {};

        if (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) {
            myTasksDraft.callToGetOptimizedTaskApi(obj, true, context.isArabic);
        }
        // myTasksDraft.callToGetOptimizedTaskApi(loginData, false, context.isArabic);
        /* comment RO end*/

        myTasksDraft.callToGetTaskApi(loginData, false, context.isArabic);

        // START - BC CHANGES
        // Fetch border control tasks just for border inspector
        if (isBorderInspector) reloadTasks();
        // END - BC CHANGES

        // myTasksDraft.setSelectedTask('')
        TemporaryPermitsServiceRequestDraft.callToFecthSrDetails();
        establishmentDraft.callToAccountSyncService("", context.isArabic, false);

        debugger
        bottomBarDraft.setDashboardClisk(true)
        bottomBarDraft.setCalenderClisk(false)
        bottomBarDraft.setCategoryClisk(false)
        bottomBarDraft.setProfileClisk(false)

    }, [])

    useEffect(() => {
        setMyTaskCount(myTasksDraft.myTaskCount)
        setMyTaskOptimizeCount(myTasksDraft.myTaskOptimizedCount)
        setLicenseCount(myTasksDraft.licenseCount)
        setCaseCount(myTasksDraft.caseCount)
        setCampaignCount(myTasksDraft.campaignCount)
        setTempPermit(myTasksDraft.tempPermit)
        setFarmTaskCount(myTasksDraft.farmCount)
        setRanchTaskCount(myTasksDraft.ranchCount)
    }, [myTasksDraft.myTaskCount, myTasksDraft.myTaskOptimizedCount, myTasksDraft.farmCount, myTasksDraft.ranchCount, myTasksDraft.caseCount, myTasksDraft.licenseCount, myTasksDraft.campaignCount, myTasksDraft.tempPermit])

    useEffect(() => {

        setTimeCount("00:00:00")
        if (completedTaskDraft.completedTaskArray !== '') {

            // let completedtskArray = completedTaskDraft.completedTaskArray == '' ? [] : JSON.parse(completedTaskDraft.completedTaskArray)
            // let timeCount: any = '00:00:00';
            // let completedTaskNumberTemp = 0;
            // completedtskArray.length && completedtskArray.map((item: any, index: number) => {
            //     let aa = item.mappingData ? item.mappingData : [];
            //     // console.log('aa',typeof aa);

            //     let bb = aa.length && (typeof aa === 'string' ? JSON.parse(aa) : aa)
            //     // let bb = aa
            //     let cc = bb && bb[0]?.reqResponseArr ? JSON.parse(bb[0]?.reqResponseArr) : []

            //     if (item.TaskType == 'Routine Inspection' /* || item.TaskType == 'Supervisory Inspections' */ || item.TaskType == 'Direct Inspection' || item.TaskType == 'Follow-Up') {

            //         cc = bb && bb[0].reqResponseArr ? JSON.parse(bb[0].reqResponseArr) : []

            //         let date = moment(new Date()).format("YYYY-MM-DD")
            //         let reduceDate = cc.length && cc[0].payload.InspectionCheckList && moment(cc[0].payload.InspectionCheckList.Inspection.ActualInspectionDate).format("YYYY-MM-DD");
            //         if ((moment(reduceDate).isSame(moment(date)))) {
            //             completedTaskNumberTemp++;
            //             timeCount = moment.duration(cc[0].payload.TimeStamp).add(moment.duration(timeCount));
            //         }
            //     } else {
            //         cc = []
            //     }
            //     if (index == completedtskArray.length - 1) {
            //         setTimeCount(timeCount == '00:00:00' ? timeCount : moment.utc(timeCount.as('milliseconds')).format("HH:mm:ss"));
            //         setCompletedTaskCount(completedTaskNumberTemp);
            //     }
            // })
        }


        try {
            debugger
            if (myTasksDraft.getIsSuccess() || myTasksDraft.state == 'navigate' || actionTaskDraft.state == 'navigate' || closureInspectionDraft.state == 'clouserSubmit') {
                setSpinnerVisible(false)
                // myTasksDraft.setContactName('');
                // myTasksDraft.setMobileNumber('');
                // myTasksDraft.setEmiratesId('');
                // myTasksDraft.setEvidanceAttachment1('')
                // myTasksDraft.setEvidanceAttachment1Url('')
                // myTasksDraft.setEvidanceAttachment2('')
                // myTasksDraft.setEvidanceAttachment2Url('')
                // myTasksDraft.setLicencesAttachment1('')
                // myTasksDraft.setLicencesAttachment1Url('');
                // myTasksDraft.setLicencesAttachment2('')
                // myTasksDraft.setLicencesAttachment2Url('')
                // myTasksDraft.setEmiratesIdAttachment1('')
                // myTasksDraft.setEmiratesIdAttachment1Url('')
                // myTasksDraft.setEmiratesIdAttachment2('')
                // myTasksDraft.setEmiratesIdAttachment2Url('')
                // myTasksDraft.setNoCheckList('')
                // myTasksDraft.setResult('')
                // myTasksDraft.setFinalComment('')
                // myTasksDraft.setFlashlightValue(false)
                // myTasksDraft.setThermometerCBValue(false)
                // myTasksDraft.setDataLoggerCBValue(false)
                // myTasksDraft.setLuxmeterCBValue(false)
                // myTasksDraft.setUVlightCBValue(false)
                // myTasksDraft.setLatitude('')
                // myTasksDraft.setLongitude('')
                // myTasksDraft.setPercentage('')
                // myTasksDraft.setTotalScore('')
                // myTasksDraft.setGrade('')
                // myTasksDraft.setMaxScore('')
                documantationDraft.setFileBuffer('')
                licenseMyTasksDraft.setIsRejectBtnClick(false);
                myTasksDraft.callToUpdateCompletedTasks(loginData)

                if (!actionTaskDraft.isPostPoned) {
                    let CompletedTaskArray = completedTaskDraft.completedTaskArray == '' ? [] : JSON.parse(completedTaskDraft.completedTaskArray)

                    if (CompletedTaskArray.length) {
                        let newArray = Array()
                        newArray = CompletedTaskArray.filter((e: any) => e.TaskId == myTasksDraft.taskId)
                        if (newArray.length == 0) {
                            CompletedTaskArray.push(JSON.parse(myTasksDraft.selectedTask))

                            completedTaskDraft.setCompletedTaskArray(JSON.stringify(CompletedTaskArray));
                        }
                    }
                    else {
                        CompletedTaskArray.push(JSON.parse(myTasksDraft.selectedTask))

                        completedTaskDraft.setCompletedTaskArray(JSON.stringify(CompletedTaskArray));
                    }

                }
                if (actionTaskDraft.state == 'navigate') {

                    try {
                        if (myTasksDraft.taskId != '') {
                            let temp = [], temp1 = [];
                            if (myTasksDraft.isMyTaskClick == 'myTask') {
                                if (myTasksDraft.dataArray1 != '') {
                                    temp = JSON.parse(myTasksDraft.dataArray1);
                                    let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setMyTaskCount(sectionIndex.length.toString());
                                    myTasksDraft.setDataArray1(JSON.stringify(sectionIndex));
                                }
                                if (myTasksDraft.dataArray1Past != '') {
                                    temp1 = JSON.parse(myTasksDraft.dataArray1Past);
                                    let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setDataArray1Past(JSON.stringify(sectionIndex));
                                }
                            }
                            else if (myTasksDraft.isMyTaskClick == 'OptimizedTask') {
                                if (myTasksDraft.dataOptimizedArray1 != '') {
                                    temp = JSON.parse(myTasksDraft.dataOptimizedArray1);
                                    let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    // myTasksDraft.setMyTaskCount(sectionIndex.length.toString());
                                    // setMyTaskOptimizeCount(myTasksDraft.myTaskOptimizedCount)

                                    myTasksDraft.setDataOptimizedArray1(JSON.stringify(sectionIndex));
                                }
                            }

                            else if (myTasksDraft.isMyTaskClick == 'case') {
                                if (myTasksDraft.complaintAndFoodPosioningList != '') {
                                    temp = JSON.parse(myTasksDraft.complaintAndFoodPosioningList);
                                    temp1 = JSON.parse(myTasksDraft.complaintAndFoodPosioningListPast);
                                    let sectionIndex = JSON.parse(myTasksDraft.complaintAndFoodPosioningList).filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setCaseCount(sectionIndex.length.toString());
                                    myTasksDraft.setComplaintAndFoodPosioningList(JSON.stringify(sectionIndex));
                                }
                                if (myTasksDraft.complaintAndFoodPosioningListPast != '') {
                                    temp1 = JSON.parse(myTasksDraft.complaintAndFoodPosioningListPast);
                                    let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setComplaintAndFoodPosioningList(JSON.stringify(sectionIndex));
                                }

                            }
                            else if (myTasksDraft.isMyTaskClick == 'license') {

                                if (myTasksDraft.NOCList != '') {
                                    temp = JSON.parse(myTasksDraft.NOCList);
                                    let sectionIndex = JSON.parse(myTasksDraft.NOCList).filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setLicenseCount(sectionIndex.length.toString());
                                    myTasksDraft.setNocList(JSON.stringify(sectionIndex));

                                }
                                if (myTasksDraft.NOCListPast != '') {
                                    temp1 = JSON.parse(myTasksDraft.NOCListPast);
                                    let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setNocListPast(JSON.stringify(sectionIndex));

                                }

                            }
                            else if (myTasksDraft.isMyTaskClick == 'farmTasks') {

                                if (myTasksDraft.NOCList != '') {
                                    temp = JSON.parse(myTasksDraft.NOCList);
                                    let sectionIndex = JSON.parse(myTasksDraft.NOCList).filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setLicenseCount(sectionIndex.length.toString());
                                    myTasksDraft.setNocList(JSON.stringify(sectionIndex));

                                }
                                if (myTasksDraft.NOCListPast != '') {
                                    temp1 = JSON.parse(myTasksDraft.NOCListPast);
                                    let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setNocListPast(JSON.stringify(sectionIndex));

                                }

                            }
                            else if (myTasksDraft.isMyTaskClick == 'tempPermit') {
                                if (InspectorType == 'Agriculture Inspector') {
                                    if (myTasksDraft.farmTaskArray != '') {
                                        temp = JSON.parse(myTasksDraft.farmTaskArray);
                                        let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setFarmTaskCount(sectionIndex.length.toString());
                                        myTasksDraft.setFarmTaskArray(JSON.stringify(sectionIndex));

                                    }
                                    if (myTasksDraft.farmTaskArrayPast != '') {
                                        temp1 = JSON.parse(myTasksDraft.farmTaskArrayPast);
                                        let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setFarmTaskArrayPast(JSON.stringify(sectionIndex));

                                    }
                                } else if (InspectorType == 'Animal Inspector') {
                                    if (myTasksDraft.RanchTaskArray != '') {
                                        temp = JSON.parse(myTasksDraft.RanchTaskArray);
                                        let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setRanchTaskCount(sectionIndex.length.toString());
                                        myTasksDraft.setRanchTaskCount(JSON.stringify(sectionIndex));

                                    }
                                    if (myTasksDraft.RanchTaskArrayPast != '') {
                                        temp1 = JSON.parse(myTasksDraft.RanchTaskArrayPast);
                                        let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setRanchTaskArrayPast(JSON.stringify(sectionIndex));

                                    }
                                } else {
                                    if (myTasksDraft.eventsList != '') {
                                        temp = JSON.parse(myTasksDraft.eventsList);
                                        let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setTempPermitCount(sectionIndex.length.toString());
                                        myTasksDraft.setEventsList(JSON.stringify(sectionIndex));

                                    }
                                    if (myTasksDraft.eventsListPast != '') {
                                        temp1 = JSON.parse(myTasksDraft.eventsListPast);
                                        let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                        myTasksDraft.setEventsListPast(JSON.stringify(sectionIndex));

                                    }
                                }

                            }
                            else if (myTasksDraft.isMyTaskClick == 'campaign') {
                                if (myTasksDraft.campaignList != '') {
                                    temp = JSON.parse(myTasksDraft.campaignList);
                                    let sectionIndex = temp.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setCampaignCount(sectionIndex.length.toString());
                                    myTasksDraft.setCampaignList(JSON.stringify(sectionIndex));

                                }
                                if (myTasksDraft.campaignListPast != '') {
                                    temp1 = JSON.parse(myTasksDraft.campaignListPast);
                                    let sectionIndex = temp1.filter((i: any) => i.TaskId != myTasksDraft.taskId);
                                    myTasksDraft.setCampaignListPast(JSON.stringify(sectionIndex));

                                }
                            }

                            // RealmController.addTaskDetails(realm, taskDetails, TaskSchema.name, () => {
                            //     // ToastAndroid.show('Task objct successfully ', 1000);
                            // });
                        }
                    } catch (error) {

                    }
                }
                myTasksDraft.setState('done');
                bottomBarDraft.setProfileClisk(false);
                actionTaskDraft.setIsPostPoned(false)
            }
            if (myTasksDraft.state != 'pending') {
                setSpinnerVisible(false)
            }
        }
        catch (error) {
        }
    }, [myTasksDraft.state, actionTaskDraft.state, closureInspectionDraft.state]);

    // START - Call Border Control APIs

    const fetchBcTasks = (isReload: boolean = false) => {
        // If tasks already present, then do not fetch again
        if (isReload || !tasksListDraft.getTransferTasks()?.length!) {
            callBcTasksApi(constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS, constants.DASHBOARD_TASK_TYPES.PENDING_TASKS, constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS);
        }
        if (isReload || !tasksListDraft.getCompletedTasks()?.length!) {
            callBcTasksApi(constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS, constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS, constants.DASHBOARD_TASK_TYPES.ALL_TASKS);
        }
        if (isReload || !tasksListDraft.getMyTeamsTasks()?.length!) {
            callBcTasksApi(constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS, constants.DASHBOARD_TASK_TYPES.PENDING_TASKS, constants.DASHBOARD_TASK_TYPES.ALL_TASKS);
        }
    }

    const callBcTasksApi = (taskAction: string, taskStatus: string, taskType: string) => {
        if (!isBcTasksLoading) setIsBcTasksLoading(true);
        tasksListDraft.getTasksList(context?.isArabic, taskAction, taskStatus, loginDraft.getInspectorId(), taskType, 0, constants.TRANSFER_PAGE_SIZE)?.then((res) => {
            setIsBcTasksLoading(false);
        });
    }

    // END - Call Border Control APIs

    // const backButtonHandler: any = () => {


    const addTwoHours = (ft: any, st: any) => {
        let firstTime = ft.split(':');
        let secondTime = st.split(':');
        const now = moment();
        const expiration = moment().add({ hour: firstTime[0], minute: firstTime[1], second: firstTime[2] }).add({ hour: secondTime[0], minute: secondTime[1], second: secondTime[2] });
        const diff = expiration.diff(now);
        const diffDuration = moment.duration(diff);

        return {
            /* "years": diffDuration.years(),
            "months": diffDuration.months(),
            "days": diffDuration.days(), */
            "hours": diffDuration.hours(),
            "minutes": diffDuration.minutes(),
            "Seconds": diffDuration.seconds(),
            "yourAnswer": `${expiration.diff(now, 'hours')}:${diffDuration.minutes()}:${diffDuration.seconds()}`
        }
    }
    const renderRowIcons = (item: any, index: number) => {

        return (

            <TouchableOpacity
                onPress={() => {
                    NavigationService.navigate(item.navigationScreenName)
                }}
                style={{
                    flex: 1, justifyContent: 'center', alignItems: 'flex-end',
                    width: '100%', borderColor: 'transparent'
                }}>

                <View style={{ flex: 0.5, width: '100%', alignItems: 'center' }}>
                    <Image resizeMode={'contain'}
                        source={item.image} />
                </View>

                <View style={{ flex: 0.3 }} />

                <View style={{ flex: 0.2, width: '100%', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <Text style={[styles.text, {
                        fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily,
                    }]}>{item.name}</Text>
                </View>

            </TouchableOpacity>
        )
    }

    const onChangeSearchText = (searchText: string) => {
        NavigationService.navigate('SearchScreen', { 'searchText': searchText });
    }

    const closeAlert = () => {
        setIsAlertVisible(false);
    }

    const okAlert = () => {
        setIsAlertVisible(false);
    }

    const createAdhocClick = () => {
        // myTasksDraft.setIsMyTaskClick('tempPermit');
        // setIsAlertVisible(false);
        // NavigationService.navigate('MyTasks');
        setIsAlertVisible(false);
        NavigationService.navigate('EstablishmentDetailsTempPermit');
    }

    const perfExisting = () => {
        // setIsAlertVisible(false);
        // NavigationService.navigate('EstablishmentDetailsTempPermit');
        myTasksDraft.setIsMyTaskClick('tempPermit');
        setIsAlertVisible(false);
        NavigationService.navigate('MyTasks');
    }
    useEffect(() => {
        if (myTasksDraft.setfetchTaskloaded && myTasksDraft.setOptimizeloaded && (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector)) {
            myTasksDraft.setLoadingState('');
            console.log('testBoredr',);
            myTasksDraft.setState('done')
        }
        if (myTasksDraft.setfetchTaskloaded && InspectorType !== 'Food Inspector') {
            myTasksDraft.setState('done')
            myTasksDraft.setLoadingState('');

        }
        return () => {
            myTasksDraft.setFetchTaskloaded(false);
            myTasksDraft.setOptimizedloaded(false)
        };

        // console.log('fetchtask', myTasksDraft.setfetchTaskloaded, myTasksDraft.setOptimizeloaded)
    }, [myTasksDraft.setfetchTaskloaded, myTasksDraft.setOptimizeloaded])

    const reloadTasks = async () => {

        let obj = RealmController.getLoginData(realm, LoginSchema.name);
        obj = obj['0'] ? obj['0'] : {};
        myTasksDraft.setState('pending');
        myTasksDraft.setLoadingState('Fetching Tasks');
        /* comment RO start*/
        //console.log('InspectorType', InspectorType);
        myTasksDraft.callToGetTaskApi(obj, true, context.isArabic);
        myTasksDraft.callToUpdateCompletedTasks(loginData)

        // if (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) {
        //     myTasksDraft.callToGetOptimizedTaskApi(obj, true, context.isArabic);
        // }
        /* comment RO end*/

        // START - BC CHANGES
        // Fetch border control tasks just for border inspector
        if (isBorderInspector) fetchBcTasks(true);
        // END - BC CHANGES
        // console.log('isBcTasksLoading', isBcTasksLoading);
        // console.log('spinnerVisible', spinnerVisible);
        // console.log('myTasksDraft.loadingState', myTasksDraft.loadingState);
        setSpinnerVisible(true)
    }

    // BORDER CONTROL CHANGES //

    const renderActionCount = (count?: string) => {
        if (!count) return (
            <View style={styles.actionTileCountWrapper} />
        );
        return (
            <View style={[styles.actionTileCountView, { right: context.isArabic ? +25 : -25 }]}>
                <Text style={[styles.text, styles.actionTileCountText, { fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }]}>{count}</Text>
            </View>
        );
    }

    const renderActionTile = (label: string, icon: any, onPress: any, count?: string) => {
        return (
            <TouchableOpacity style={styles.actionTileView}
                onPress={onPress}>
                <View style={styles.actionTileSubView}>
                    {renderActionCount(count)}
                    <View style={styles.actionTileImageWrapper}>
                        <Image resizeMode={'contain'}
                            style={styles.actionTileImage}
                            source={icon} />
                    </View>
                </View>
                <View style={{ height: WIDTH * 0.015 }} />
                <Text style={[styles.text, { fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }]}>{label}</Text>
            </TouchableOpacity>
        )
    }

    const onMyTaskPress = () => {
        myTasksDraft.setIsMyTaskClick('myTask');
        onActionTilePress(routeNames.MyTasks);
    }

    const onActionTilePress = (routeName: string) => {
        NavigationService.navigate(routeName);
    }

    const renderMyTaskActionsRow = () => {
        let myTeamTasksListFromDB = RealmController.getTasksInformationBC(realm, MyTeamsTasksSchemaBC.name);
        let myTeamsTasksListLength: any = 0;
        if (myTeamTasksListFromDB) {
            myTeamsTasksListLength = Object.values(myTeamTasksListFromDB);
        }
        return (
            <View style={[styles.actionTilesRow, { flexDirection: context.isArabic ? 'row-reverse' : 'row' }]}>
                {renderActionTile(
                    Strings[context.isArabic ? 'ar' : 'en'].dashboard.myTasks,
                    require('./../assets/images/Dashboard_images/completedTask.png'),
                    onMyTaskPress,
                    parseInt(myTaskCount) > 9 ? '9+' : myTaskCount
                )}
                {renderActionTile(
                    Strings[context.isArabic ? 'ar' : 'en'].dashboard.myTeamTask,
                    require('./../assets/images/taskList/staff.png'),
                    () => onActionTilePress(routeNames.InspectionMyTeamsTaskBC),
                    myTeamsTasksListLength && myTeamsTasksListLength.length > 9 ? '9+' : myTeamsTasksListLength && myTeamsTasksListLength.length
                )}
            </View>
        )
    }

    const renderTransferHistoryActionsRow = () => {
        let transferTasksListFromDB = RealmController.getTasksInformationBC(realm, TransferTaskSchemaBC.name);
        let completedTasksListFromDB = RealmController.getTasksInformationBC(realm, CompletedTaskSchemaBC.name);
        let tasksListDraftLength: any = 0;
        let completedTasksListLength: any = 0;
        if (transferTasksListFromDB) {
            tasksListDraftLength = Object.values(transferTasksListFromDB);
        }
        if (completedTasksListFromDB) {
            completedTasksListLength = Object.values(completedTasksListFromDB);
        }
        return (
            <View style={[styles.actionTilesRow, { flexDirection: context.isArabic ? 'row-reverse' : 'row' }]}>
                {renderActionTile(
                    Strings[context.isArabic ? 'ar' : 'en'].dashboard.transfer,
                    require('./../assets/images/Dashboard_images/dashboard/myTasksNew.png'),
                    () => onActionTilePress(routeNames.InspectionTransferInitiatedBC),
                    tasksListDraftLength && tasksListDraftLength.length > 9 ? '9+' : tasksListDraftLength && tasksListDraftLength.length
                )}
                {renderActionTile(
                    Strings[context.isArabic ? 'ar' : 'en'].dashboard.taskHistory,
                    require('./../assets/images/Dashboard_images/dashboard/historyNew.png'),
                    () => onActionTilePress(routeNames.InspectionTaskHistoryBC),
                    completedTasksListLength && completedTasksListLength.length > 9 ? '9+' : completedTasksListLength && completedTasksListLength.length
                )}
            </View>
        )
    }

    const renderProductEnquiryAction = () => {
        return renderActionTile(
            Strings[context.isArabic ? 'ar' : 'en'].dashboard.productEnquiry,
            require('./../assets/images/scan.png'),
            () => onActionTilePress(routeNames.InspectionProductEnquiryBC)
        )
    }

    const renderBorderDashBoardView = () => {
        return (
            <View style={styles.actionTilesContainer}>
                {renderMyTaskActionsRow()}
                {renderProductEnquiryAction()}
                {renderTransferHistoryActionsRow()}
            </View>
        )
    }

    // BORDER CONTROL CHANGES //

    return (

        <SafeAreaView style={{ flex: 1 /* ,backgroundColor:(InspectorType=='Animal Inspector')?'#C3D48B':'white' */ }}>

            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={
                context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')


                /* context.isArabic ?
                (InspectorType == 'Animal Inspector') ? require('./../assets/images/ani.jpeg') : (InspectorType == 'Agriculture Inspector') ? require('./../assets/images/agri1.jpeg') :
                    require('./../assets/images/backgroundimgReverse.jpg')
                :
                ((InspectorType == 'Animal Inspector') ? require('./../assets/images/ani.jpeg') : (InspectorType == 'Agriculture Inspector') ? require('./../assets/images/agri1.jpeg') : require('./../assets/images/backgroundimg.jpg')) */}>
                {/* <View style={{ height: HEIGHT, width: WIDTH }}> */}
                {
                    myTasksDraft.loadingState != 'Logging In' ?
                        <Spinner
                            visible={isBcTasksLoading || myTasksDraft.state == 'pending' ? true : false}
                            textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading ...'}
                            //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                            overlayColor={'rgba(0,0,0,0.3)'}
                            color={'#b6a176'}
                            textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                        />
                        :
                        null
                }

                <Spinner
                    visible={isBcTasksLoading || spinnerVisible}
                    textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading ...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />
                {
                    isAlertVisible ?
                        <AlertComponentWithoutHeader
                            title={Strings[context.isArabic ? 'ar' : 'en'].temporaryPermits.alertTitle}
                            okmsg={Strings[context.isArabic ? 'ar' : 'en'].temporaryPermits.performExisting}
                            cancelmsg={Strings[context.isArabic ? 'ar' : 'en'].temporaryPermits.createAdhoc}
                            closeAlert={closeAlert}
                            okAlert={okAlert}
                            createAdhoc={createAdhocClick}
                            perfExisting={perfExisting}
                        />
                        : null
                }

                <View style={{ flex: 1.5 }}>
                    <Header reloadTasks={() => reloadTasks()} isArabic={context.isArabic} isDashboradSync={true} isDashborad={true} />
                </View>

                <View style={{ flex: 0.1 }} />

                <View style={styles.container1}>
                    <SearchComponent isArabic={context.isArabic} onChangeSearch={onChangeSearchText} />
                </View>

                {isBorderInspector ? <></> :
                    <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', }}>
                        <View>
                            <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end', padding: 10 }}>
                                <Text style={[styles.text, {
                                    fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                }]}>
                                    {Strings[context.isArabic ? 'ar' : 'en'].dashboard.completeTask}
                                </Text>
                                <Text style={styles.text}>{myTasksDraft.getTaskCountDash() != '' ? myTasksDraft.getTaskCountDash() : 0}</Text>
                            </View>
                            <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10 }}>
                                <Text style={[styles.text, {
                                    fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                }]}>
                                    {Strings[context.isArabic ? 'ar' : 'en'].dashboard.timer}
                                </Text>
                                <Text style={styles.text}>{myTasksDraft.getTaskTimeCount() != '' ? JSON.parse(myTasksDraft.getTaskTimeCount()) : '00:00:00'}</Text>
                            </View>
                        </View>
                        <View style={{ paddingHorizontal: 40 }}>
                            <TouchableOpacity onPress={() => {
                                // onActionTilePress(routeNames.InspectionProductEnquiryBC);
                                // onActionTilePress(routeNames.InspectionProductEnquiryBC);
                                NavigationService.navigate('InspectionProductEnquiryADAFSA', {})
                                productRegistrationDraft.setProductRegFlagDashboard('true')
                            }}
                                style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                <Image resizeMode={'contain'}
                                    source={require('./../assets/images/scan.png')} />
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                {/* <TouchableOpacity 
                 onPress={ () => Linking.openSettings()}
                > 
                    <Text>clear storage</Text>
                </TouchableOpacity> */}
                <View style={{ flex: 0.5 }} >
                    {/* <TouchableOpacity
                        onPress={() => {
                            myTasksDraft.callToGetTaskApi(loginData,true);
                        }}
                        style={{ position: 'absolute', right: 50 }}>
                        <Image style={{ height: 32, width: 32 }} source={require('./../assets/images/sync.png')} />

                    </TouchableOpacity> */}
                    {/* <ButtonComponent
                        style={{
                            height: '80%', width: '20%',position:'absolute',right:20, backgroundColor: "#ffd700",
                            borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                            textAlign: 'center'
                        }}
                        golive={true}
                        isArabic={context.isArabic}
                        buttonClick={() => {
                            myTasksDraft.setState('pending')
                            myTasksDraft.setLoadingState('Merging Tasks')
                            myTasksDraft.callToMergeTask(context.isArabic);
                        }}
                        textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: "#000000" }}
                        buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.mergeTask)}
                    /> */}
                </View>
                {
                    isBorderInspector ? renderBorderDashBoardView() :
                        <View style={{ flex: 4, width: '100%', alignSelf: 'center', justifyContent: 'center' }}>

                            <TouchableOpacity
                                onPress={() => {
                                    myTasksDraft.setIsMyTaskClick('myTask');
                                    NavigationService.navigate('MyTasks');
                                }}
                                style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' }}>

                                <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                    <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, borderWidth: 0.2, alignSelf: 'center', backgroundColor: 'red' }}>
                                        <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{myTaskCount}</Text>
                                    </View>

                                    <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                        <Image resizeMode={'contain'}
                                            source={require('./../assets/images/Dashboard_images/dashboard/myTasksNew.png')} />
                                    </View>
                                </View>

                                <View style={{ height: WIDTH * 0.015 }} />

                                <Text style={[styles.text, {


                                    fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                }]}>
                                    {Strings[context.isArabic ? 'ar' : 'en'].dashboard.myTasks}
                                </Text>

                            </TouchableOpacity>

                            <View

                                style={{ flex: 1, width: '100%', justifyContent: 'space-evenly', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <TouchableOpacity
                                    onPress={() => {
                                        myTasksDraft.setIsMyTaskClick('license');
                                        NavigationService.navigate('MyTasks');
                                        // NavigationService.navigate('SearchScreen');
                                    }}
                                    style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{licenseCount}</Text>
                                        </View>

                                        <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                            <Image resizeMode={'contain'}
                                                source={require('./../assets/images/Dashboard_images/dashboard/licensesNew.png')} />
                                        </View>

                                    </View>

                                    <View style={{ height: WIDTH * 0.05, width: WIDTH * 0.25, justifyContent: 'center', alignItems: 'center', }} >

                                        <Text style={[styles.text, {

                                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                        }]}>{Strings[context.isArabic ? 'ar' : 'en'].dashboard.licenses}</Text>

                                    </View>

                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => {
                                        myTasksDraft.setIsMyTaskClick('case');
                                        NavigationService.navigate('MyTasks');
                                    }}
                                    style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>
                                        {/* <View style={{
                                    height: WIDTH * 0.15, width: WIDTH * 0.15, right: -20, top: -15, borderWidth: 0, borderRadius: 25, borderColor: 'transparent', position: 'absolute', backgroundColor: 'transparent', zIndex: 99999999, justifyContent: 'center', alignItems: 'center', alignSelf: 'center'
                                }}>
                                    <View style={{ height: WIDTH * 0.08, width: WIDTH * 0.08, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                        <Text style={[styles.text, { color: 'white' }]}>{'2'}</Text>
                                    </View>
                                </View> */}
                                        <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{caseCount}</Text>
                                        </View>

                                        <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                            <Image resizeMode={'contain'}
                                                source={require('./../assets/images/Dashboard_images/dashboard/casesNew.png')} />
                                        </View>

                                    </View>

                                    <View style={{ height: WIDTH * 0.05, width: WIDTH * 0.25, justifyContent: 'center', alignItems: 'center', }} >

                                        <Text style={[styles.text, {


                                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                        }]}>{Strings[context.isArabic ? 'ar' : 'en'].dashboard.cases}</Text>

                                    </View>

                                </TouchableOpacity>

                            </View>

                            {isAlertVisible ?

                                <View

                                    style={{ flex: 1, width: '100%', justifyContent: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white' }]}>{tempPermitCount}</Text>
                                        </View>

                                        <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>

                                            <Image resizeMode={'contain'}
                                                source={require('./../assets/images/Dashboard_images/dashboard/temporaryPermitsNew.png')} />
                                        </View>

                                    </View>

                                    <View style={{ height: WIDTH * 0.015 }} />

                                    <Text numberOfLines={2} style={[styles.text, {


                                        fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                    }]}>{InspectorType == 'Agriculture Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.directandroutinefarm :
                                        InspectorType == 'Animal Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.ranches :
                                            Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits}</Text>

                                </View>
                                :
                                <TouchableOpacity
                                    onPress={() => {
                                        if (InspectorType == 'Agriculture Inspector') {
                                            //  console.log('check_farm_inspection_tab',);
                                            setIsAlertVisible(false);
                                            // myTasksDraft.setIsMyTaskClick('farmTasks'); 
                                            myTasksDraft.setIsMyTaskClick('tempPermit');

                                            NavigationService.navigate('MyTasks');
                                        } else if (InspectorType == 'Animal Inspector') {
                                            setIsAlertVisible(false);
                                            // myTasksDraft.setIsMyTaskClick('farmTasks'); 
                                            myTasksDraft.setIsMyTaskClick('tempPermit');

                                            NavigationService.navigate('MyTasks');
                                        } else {
                                            setIsAlertVisible(true);
                                        }
                                    }}
                                    style={{ flex: 1, width: '100%', justifyContent: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white', fontSize: 10 }]}>{InspectorType == 'Agriculture Inspector' ? farmTaskCount : InspectorType == 'Animal Inspector' ? ranchTaskCount : tempPermitCount}</Text>
                                        </View>

                                        <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>

                                            <Image resizeMode={'contain'}
                                                source={require('./../assets/images/Dashboard_images/dashboard/temporaryPermitsNew.png')} />
                                        </View>

                                    </View>

                                    <View style={{ height: WIDTH * 0.015 }} />

                                    <Text numberOfLines={2} style={[styles.text, {


                                        fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                    }]}>{InspectorType == 'Agriculture Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.directandroutinefarm :
                                        InspectorType == 'Animal Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.ranches :
                                            Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits}</Text>

                                </TouchableOpacity>
                            }

                            <View style={{ flex: 1, width: '100%', justifyContent: 'center', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <TouchableOpacity
                                    onPress={() => {
                                        myTasksDraft.setIsMyTaskClick('campaign');
                                        NavigationService.navigate('MyTasks');
                                        // NavigationService.navigate('FoodAlertDetails')
                                    }}
                                    style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{campaignCount}</Text>
                                        </View>

                                        <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>

                                            <Image resizeMode={'contain'}
                                                source={require('./../assets/images/Dashboard_images/dashboard/campaignNew.png')} />
                                        </View>

                                    </View>

                                    <View style={{ height: WIDTH * 0.015 }} />

                                    <View style={{ height: WIDTH * 0.05, width: WIDTH * 0.25, justifyContent: 'center', alignItems: 'center', }} >
                                        <Text style={[styles.text, {


                                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                        }]}>{InspectorType == 'Agriculture Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.campaign/* directfarminspection */ : Strings[context.isArabic ? 'ar' : 'en'].dashboard.campaign}</Text>
                                    </View>

                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => {
                                        myTasksDraft.setIsMyTaskClick('History');
                                        adhocTaskEstablishmentDetailsDraft.setTaskType('')

                                        NavigationService.navigate('AdhocEstablishmentAndVehical', { fromHistorySearch: true });
                                    }}
                                    style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        {/* <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}> */}

                                        <Image resizeMode={'contain'}
                                            source={require('./../assets/images/Dashboard_images/dashboard/historyNew.png')} />
                                        {/* </View> */}

                                    </View>

                                    <View style={{ height: WIDTH * 0.015 }} />

                                    <Text numberOfLines={2} style={[styles.text, {


                                        fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                    }]}>{Strings[context.isArabic ? 'ar' : 'en'].dashboard.history}</Text>

                                </TouchableOpacity>

                            </View>
                            <View style={{ flex: 1, width: '100%', marginVertical: (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) ? 30 : 0, paddingHorizontal: 70, justifyContent: 'space-evenly', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                {(InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) &&
                                    <TouchableOpacity
                                        onPress={() => {
                                            myTasksDraft.setIsMyTaskClick('OptimizedTask');
                                            NavigationService.navigate('MyTasks');
                                        }}
                                        style={{ flex: 1, justifyContent: 'space-between', alignItems: 'center' }}>

                                        <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                            <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, borderWidth: 0.2, alignSelf: 'center', backgroundColor: 'red' }}>
                                                <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{myTaskOptimizeCount}</Text>
                                            </View>

                                            <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                                <Image resizeMode={'contain'}
                                                    source={require('./../assets/images/Dashboard_images/dashboard/myTasksNew.png')} />
                                            </View>
                                        </View>

                                        <View style={{ height: WIDTH * 0.015 }} />

                                        <Text style={[styles.text, {


                                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                        }]}>
                                            {Strings[context.isArabic ? 'ar' : 'en'].dashboard.optimize}
                                        </Text>

                                    </TouchableOpacity>
                                }
                                <TouchableOpacity
                                    onPress={() => {
                                        myTasksDraft.setIsMyTaskClick('CompletedTask');
                                        NavigationService.navigate('CompletedTask');
                                        //console.log('completedTaskDraft.completedTaskArray.length', completedTaskDraft.completedTaskArray);
                                    }}
                                    style={{ flex: 1, justifyContent: 'space-between', alignItems: 'center' }}>

                                    <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                                        {/* <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                            <Text style={[styles.text, { color: 'white', fontSize: 10 }]}>
                                                {completedTaskDraft.completedTaskArray != '' ? JSON.parse(completedTaskDraft.completedTaskArray).length > 20 ? '20' : JSON.parse(completedTaskDraft.completedTaskArray).length : '0'}
                                            </Text>
                                        </View> */}

                                        {/* <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}> */}

                                        <Image resizeMode={'contain'}
                                            source={require('./../assets/images/Dashboard_images/dashboard/adhocTasksNew.png')} />
                                        {/* </View> */}

                                    </View>

                                    <View style={{ height: WIDTH * 0.015 }} />

                                    <Text style={[styles.text, {


                                        fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                                    }]}>{Strings[context.isArabic ? 'ar' : 'en'].bottomText.completedTasks}</Text>

                                </TouchableOpacity>


                            </View>

                        </View>
                }
                {/* optimization task */}

                {/* <View style={{ flex: 1, width: '100%', marginVertical: 30, paddingHorizontal: 70, justifyContent: 'space-evenly', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                    <TouchableOpacity
                        onPress={() => {
                            myTasksDraft.setIsMyTaskClick('OptimizedTask');
                            NavigationService.navigate('MyTasks');
                        }}
                        style={{ flex: 1, justifyContent: 'space-between', alignItems: 'center' }}>

                        <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                            <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, borderWidth: 0.2, alignSelf: 'center', backgroundColor: 'red' }}>
                                <Text style={[styles.text, { color: 'white', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 10 }]}>{myTaskOptimizeCount}</Text>
                            </View>

                            <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>
                                <Image resizeMode={'contain'}
                                    source={require('./../assets/images/Dashboard_images/dashboard/myTasksNew.png')} />
                            </View>
                        </View>

                        <View style={{ height: WIDTH * 0.015 }} />

                        <Text style={[styles.text, {


                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                        }]}>
                            {Strings[context.isArabic ? 'ar' : 'en'].dashboard.optimize}
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => {
                            myTasksDraft.setIsMyTaskClick('CompletedTask');
                            NavigationService.navigate('CompletedTask');
                        }}
                        style={{ flex: 1, justifyContent: 'space-between', alignItems: 'center' }}>

                        <View style={{ height: WIDTH * 0.18, width: WIDTH * 0.18, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'white', borderWidth: 0.2, alignSelf: 'center', shadowOpacity: 15, shadowColor: 'grey', elevation: 10 }}>

                            <View style={{ height: WIDTH * 0.06, width: WIDTH * 0.06, right: context.isArabic ? +25 : -25, top: -8, justifyContent: 'center', alignItems: 'center', borderColor: 'gray', borderRadius: 50, backgroundColor: 'red', borderWidth: 0.2, alignSelf: 'center' }}>
                                <Text style={[styles.text, { color: 'white', fontSize: 10 }]}>
                                   
                                    {completedTaskDraft.completedTaskArray != '' ? JSON.parse(completedTaskDraft.completedTaskArray).length > 20 ? '20' : JSON.parse(completedTaskDraft.completedTaskArray).length : '0'}

                                   
                                </Text>
                            </View>

                            <View style={{ height: WIDTH * 0.1, width: WIDTH * 0.1, justifyContent: 'center', alignItems: 'center', top: -10 }}>

                                <Image resizeMode={'contain'}
                                    source={require('./../assets/images/Dashboard_images/dashboard/adhocTasksNew.png')} />
                            </View>

                        </View>

                        <View style={{ height: WIDTH * 0.015 }} />

                        <Text style={[styles.text, {


                            fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily
                        }]}>{Strings[context.isArabic ? 'ar' : 'en'].bottomText.completedTasks}</Text>

                    </TouchableOpacity>


                </View>
 */}


                {/* optimization task */}
                <View style={{ flex: 1 }} />

                <BottomComponent isArabic={context.isArabic} />

                {/* </View> */}
            </ImageBackground>

        </SafeAreaView >

    )
}

const styles = StyleSheet.create({

    containter: {
        flex: 1
    },
    fixed: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    scrollview: {
        backgroundColor: 'transparent'
    },
    text: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
        color: fontColor.TitleColor
        // fontFamily: fontFamily.textFontFamily
    },
    container2: {
        flex: 1,
        width: '100%',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: "center"

    },
    container1: {
        flex: 0.6,
        width: '85%',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: "center"

    },
    actionTilesContainer: {
        flex: 4,
        width: '100%',
        alignSelf: 'center',
        justifyContent: 'center'
    },
    actionTilesRow: {
        flex: 1,
        width: '100%',
        justifyContent: 'space-evenly'
    },
    actionTileView: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    actionTileSubView: {
        height: WIDTH * 0.18,
        width: WIDTH * 0.18,
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: 'gray',
        borderRadius: 50,
        backgroundColor: 'white',
        borderWidth: 0.2,
        alignSelf: 'center',
        shadowOpacity: 15,
        shadowColor: 'grey',
        elevation: 10
    },
    actionTileCountView: {
        height: WIDTH * 0.06,
        width: WIDTH * 0.06,
        top: -8,
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: 'gray',
        borderRadius: 50,
        borderWidth: 0.2,
        alignSelf: 'center',
        backgroundColor: 'red'
    },
    actionTileCountText: {
        color: 'white',
        fontSize: 10
    },
    actionTileCountWrapper: {
        height: WIDTH * 0.06,
        width: WIDTH * 0.06,
        top: -8
    },
    actionTileImageWrapper: {
        height: WIDTH * 0.1,
        width: WIDTH * 0.1,
        justifyContent: 'center',
        alignItems: 'center',
        top: -10
    },
    actionTileImage: {
        tintColor: 'gray'
    },
});

export default observer(Dashboard);