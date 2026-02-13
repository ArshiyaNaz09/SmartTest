import React, { useContext, useState, useEffect, useRef } from 'react';
import { Image, View, StyleSheet, SafeAreaView, Text, Modal, ImageBackground, PermissionsAndroid, Platform, TouchableOpacity, AppState, Alert, Dimensions, FlatList, ToastAndroid, DatePickerAndroid, Linking, TextInput } from "react-native";
import NavigationService from '../services/NavigationService';
import Header from '../components/Header';
import ButtonComponent from '../components/ButtonComponent';
import TextInputComponent from '../components/TextInputComponent';
import BottomComponent from '../components/BottomComponent';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import { fontFamily, fontColor, AppVersion } from '../config/config';
import Strings from '../config/strings';
import { RealmController } from '../database/RealmController';
import LoginSchema from '../database/LoginSchema';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import { getDistance, getPreciseDistance } from 'geolib';
import LoginDetailsSchema from '../database/LoginSchema';
import LocationPermissionModel from '../components/LocationPermissionModel';
import {
    Menu,
    MenuProvider,
    MenuOptions,
    MenuTrigger,
    renderers,
} from 'react-native-popup-menu';
import Spinner from 'react-native-loading-spinner-overlay';
import ModalComponent from '../components/ModalComponent/ModalComponent';
import ModalComponentSamplingReport from '../components/ModalComponentSamplingReport/ModalComponent';
import TaskSchema from '../database/TaskSchema';
import Dropdown from '../components/dropdown';
import EstablishmentSchema from '../database/EstablishmentSchema';
import AlertComponentForFoodAlert from '../components/AlertComponentForFoodAlert';
import AlertComponentForPesticides from '../components/AlertComponentForPesticides';
import { writeFile, readFile, readFileAssets, DownloadDirectoryPath } from 'react-native-fs';
import { useIsFocused } from '@react-navigation/native'
import axios from 'axios';
import InspectionDetails from './InspectionDetails';
import DocumentPicker from 'react-native-document-picker';
import Geolocation from 'react-native-geolocation-service';
import RNSettings from 'react-native-settings';
import AndroidOpenSettings from 'react-native-android-open-settings'
import CheckListSchema from '../database/CheckListSchema';
import SrDetailsSchema from '../database/SrDetailsSchema';
import * as Animatable from 'react-native-animatable';
import TextComponent from '../components/TextComponent';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
const { Popover } = renderers

let moment = require('moment');

let realm = RealmController.getRealmInstance();

var count: any = 0;
var listOfEst: any = []

const EstablishmentDetails = (props: any) => {

    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    const context: any = useContext(Context);
    const refrance = useRef();
    let dropdownRef2 = useRef();
    const isFocused = useIsFocused();
    const [inspectionDetails, setInspectionDetails] = useState(Object());
    const [licenseNum, setLicenseNum] = useState(Object());
    const [markerLocation, setMarkerLocation] = useState('');
    const [isAcknowledge, setIsAcknowledge] = useState(Boolean);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [issSampleReportModalVisible, setIsSampleReportModalVisible] = useState(false);
    const [isgoLiveLoading, setIsgoLiveLoading] = useState(false);
    const [userName, setUserName] = useState('');
    const [inspectorName, setInspectorName] = useState('');
    const [isNeverAskLocationPermissionAlert, setNeverAskLocationPermissionAlert] = useState(false);
    const [showDeleteClecklist, setShowDeleteClecklist] = useState(false);
    const [password, setPassword] = useState('');
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);

    const [masterPassword, setMasterPassword] = useState('smartcontrol@abudhabi#0000');
    const [showFoodAlert, setShowFoodAlert] = useState(false);

    const [navigateToStartInspection, setNavigateToStartInspection] = useState(false);
    const [listOfAdfcaAccount, setListOfAdfcaAccount] = useState(Object());
    const [listOfEstArray, setListOfEstArray] = useState(Array());
    const [listOfEstNames, setListOfEstNames] = useState(Array());
    const [farmArray, setFarmArray] = useState(Array());



    const mapStore = (rootStore: RootStoreModel) => ({
        establishmentDraft: rootStore.establishmentModel, loginDraft: rootStore.loginModel, myTasksDraft: rootStore.myTasksModel, adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel, actionDraft: rootStore.actionModel,
        adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel,
        licenseDraft: rootStore.licenseMyTaskModel, inspectionhistoryDraft: rootStore.inspectionhistoryModel, TemporaryPermitsServiceRequestDraft: rootStore.temporaryPermitsServiceRequestModel, efstDraft: rootStore.eftstModel, foodalertDraft: rootStore.foodAlertsModel, bottomBarDraft: rootStore.bottomBarModel
    })

    const { establishmentDraft, myTasksDraft, loginDraft, adhocTaskEstablishmentDraft, inspectionhistoryDraft, licenseDraft, efstDraft, foodalertDraft, adhocTaskFarmdetailsDraft, actionDraft, TemporaryPermitsServiceRequestDraft } = useInject(mapStore)
    let foodAlertResponse = foodalertDraft.alertResponse ? JSON.parse(foodalertDraft.alertResponse) : [];
    let isBorderInspector = loginDraft.isBorderInspector();

    const [isClick, setIsClick] = useState({
        estClick: false,
        inspClick: true
    });

    let taskType = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''
    let taskStatus = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask).TaskStatus ? JSON.parse(myTasksDraft.selectedTask).TaskStatus : '' : ''

    useEffect(() => {
        calculateDistance();
        if (inspectionDetails.TaskId && InspectorType != 'Agriculture Inspector') {
            if ((inspectionDetails.TaskType == 'Follow-Up' && inspectionDetails.BusinessActivity != 'Agricultural Production Ranch') || inspectionDetails.TaskType == 'Routine Inspection' || inspectionDetails.TaskType == 'NOC Inspection') {
                if (!inspectionDetails.PlanAlAin && !inspectionDetails.PlanAlGharbia) {
                    Alert.alert('Update Establishment Location: ', 'Click on Update to fetch the current location',
                        [
                            {
                                text: "Update", onPress: () => {
                                    updateLocation()
                                }
                            }
                        ]
                    )
                }
            }
            // setSpinner(false)
            myTasksDraft.setState('done');
        }
        // if (inspectionDetails.TaskId && InspectorType != 'Agriculture Inspector') {
        //     if (inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Routine Inspection' || inspectionDetails.TaskType == 'NOC Inspection') {
        //         if (!inspectionDetails.PlanAlAin && !inspectionDetails.PlanAlGharbia) {
        //             Alert.alert('Update Establishment Location: ', 'Click on Update to fetch the current location',
        //                 [
        //                     {
        //                         text: "Update", onPress: () => {
        //                             updateLocation()
        //                         }
        //                     }
        //                 ]
        //             )
        //         }
        //     }
        //     // setSpinner(false)
        //     myTasksDraft.setState('done');
        // }
    }, [inspectionDetails])

    let tempArray: any = []

    useEffect(() => {
        debugger;
        let temp = adhocTaskFarmdetailsDraft.farmResponse ? JSON.parse(adhocTaskFarmdetailsDraft.farmResponse) : [];
        if (temp.length) {
            adhocTaskFarmdetailsDraft.setState('done')
            if (adhocTaskFarmdetailsDraft.getFarmSelectedItem() &&
                adhocTaskFarmdetailsDraft.getFarmSelectedItem() != "") {

                tempArray.push(JSON.parse(adhocTaskFarmdetailsDraft.getFarmSelectedItem()))
                let getEstData = temp.filter((i: any) => i.TradeEngName === tempArray[0].EnglishName)
                setFarmArray(tempArray)


            }

        }
        else {
        }

    }, [adhocTaskFarmdetailsDraft.farmResponse])

    useEffect(() => {
        if (props.route && props.route.params && props.route.params.inspectionDetails) {
            setInspectionDetails(props.route.params.inspectionDetails)
        }
        if (myTasksDraft.isInsHistoryClick == 'InsHistory') {
            let taskData = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask) : {}
            adhocTaskEstablishmentDraft.setHistorySerachClearData();
            adhocTaskFarmdetailsDraft.setFarmHistorySerachClearData()
            if (taskData.PlotId) {
                adhocTaskFarmdetailsDraft.callToSearchByFarmdetailsInspectionHistoryService(taskData.PlotId)
            } else {
                adhocTaskEstablishmentDraft.callToSearchByInspectionHistoryNewService(establishmentDraft.licenseNumber);
            }
        }
        myTasksDraft.setCreateAdhoc(false);
        myTasksDraft.setState('pending')
        setNavigateToStartInspection(false)
        let obj = RealmController.getLoginData(realm, LoginDetailsSchema.name);
        if (obj) {
            let detailsObj = JSON.parse(obj['0'].loginResponse);
            let userName = obj['0'] && (obj['0'].username != '') ? obj['0'].username : 'Guest';
            let inspectorName = obj['0'] && obj['0'].loginResponse && (detailsObj.InspectorName != '') ? detailsObj.InspectorName : 'Guest';
            setUserName(userName);
            setInspectorName(inspectorName);
        }
        myTasksDraft.setState('pending');
        const flag = props.route ? props.route.params ? props.route.params.flag : null : null;
        if (flag && flag != '' && flag != null) {
            if (flag == 'estClick') {
                myTasksDraft.setState('done');
                setIsClick(prevState => {
                    return { ...prevState, estClick: true, inspClick: false }
                });
            }
            else {
                myTasksDraft.setState('done');

                setIsClick(prevState => {
                    return { ...prevState, estClick: false, inspClick: true }
                });
            }

        }
        else {
            myTasksDraft.setState('done');
            setIsClick(prevState => {
                return { ...prevState, estClick: false, inspClick: true }
            });
        }
    }, [isFocused])

    let mergedFollowUpsArray = RealmController.getMergeTask(realm);
    // console.log('mergedFollowUpsArray', mergedFollowUpsArray);
    mergedFollowUpsArray = mergedFollowUpsArray['0'] ? Object.values(mergedFollowUpsArray) : Array()

    useEffect(() => {
        try {
            if (navigateToStartInspection) {
                if (inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Temporary Routine Follow-Up') {
                    // NavigationService.navigate('FollowUpStartInspection');
                    let mergeTask = mergedFollowUpsArray.filter((itemMerg: any) => itemMerg.FollowupId == inspectionDetails.TaskId)
                    if (mergeTask.length) {
                        Alert.alert("", "This Task is merged with Task :- " + mergeTask[0].TaskId)
                    }
                    else {
                        myTasksDraft.setLoadingState('Fetching Checklist')
                        NavigationService.navigate('StartInspection', { 'inspectionDetails': inspectionDetails });
                    }
                    // myTasksDraft.callToGetQuestionaries(context.isArabic,myTasksDraft.taskId)
                }
                else if (inspectionDetails.TaskType.toLowerCase() == 'closure inspection') {
                    NavigationService.navigate('ClosureInspection', { tradeName: establishmentDraft.establishmentName, address: establishmentDraft.address, licenseNum: establishmentDraft.licenseNumber });
                }
                else if ((inspectionDetails.TaskType.toLowerCase() == 'supervisory inspections' || (inspectionDetails.TaskType.toLowerCase() == 'complaints' && myTasksDraft.state == 'getBASuccess') || inspectionDetails.TaskType.toLowerCase() == 'monitor inspector performance') && (inspectionDetails.TaskStatus.toLowerCase() != 'inprogress')) {
                    if (myTasksDraft.noCheckList == 'NocheckListAvailable' && inspectionDetails.TaskType.toLowerCase() !== 'complaints' && inspectionDetails.TaskType.toLowerCase() !== 'supervisory inspections') {
                        ToastAndroid.show('No Checklist Available', 1000);
                    }
                    else if (inspectionDetails.TaskType.toLowerCase() === 'supervisory inspections') {
                        NavigationService.navigate('AdhocEstablishmentAndVehical');

                    }
                    else if (inspectionDetails.Description != null) {

                        myTasksDraft.setLoadingState('Fetching Checklist')
                        NavigationService.navigate('StartInspection')
                    }
                    else {
                        NavigationService.navigate('AdhocEstablishmentAndVehical');
                    }
                }
                else {
                    myTasksDraft.setCheckListArray('');
                    if ((((inspectionDetails.TaskType.toString().toLowerCase() == 'routine inspection') || inspectionDetails.TaskType.toString().toLowerCase() == 'farm re opening inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'routine holding inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'routine farm inspection' || (inspectionDetails.TaskType.toString().toLowerCase() == 'routine farm inspection') || (inspectionDetails.TaskType.toString().toLowerCase() == 'direct food poisoning') /* ||(inspectionDetails.TaskType.toString().toLowerCase() == 'direct farm inspection') */ || (inspectionDetails.TaskType.toString().toLowerCase() == 'direct inspection')) && (inspectionDetails.Description == '' || inspectionDetails.Description == null))) {
                        ToastAndroid.show('No Checklist Available', 1000);
                    }
                    else if (myTasksDraft.noCheckList === 'NocheckListAvailable') {
                        ToastAndroid.show('No Checklist Available', 1000);
                    }
                    else {
                        debugger
                        // if ((((inspectionDetails.TaskType.toString().toLowerCase() == 'routine inspection') || (inspectionDetails.TaskType.toString().toLowerCase() == 'direct inspection')))) {
                        if ((((inspectionDetails.TaskType.toString().toLowerCase() == 'routine inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'zadna rating inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'farm re opening inspection' || inspectionDetails.TaskType.toString().toLowerCase() == 'routine farm inspection')))) {
                            myTasksDraft.setEfstUpdate(false)
                            myTasksDraft.setCheckListArray('')
                            // let tempInspectionDetail = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask) : {};
                            // if (tempInspectionDetail.mappingData && tempInspectionDetail.mappingData['0'] && tempInspectionDetail.mappingData['0'].EFSTFlag) {
                            myTasksDraft.setLoadingState('Fetching Checklist')
                            NavigationService.navigate('StartInspection')

                            //console.log('InspectorType1', InspectorType);

                            if (inspectionDetails.TaskId && (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector)) {
                                if (inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Routine Inspection' || inspectionDetails.TaskType == 'NOC Inspection') {
                                    if (!inspectionDetails.PlanAlAin && !inspectionDetails.PlanAlGharbia) {
                                        Alert.alert('Update Establishment Location: ', 'Click on Update to fetch the current location',
                                            [
                                                {
                                                    text: "Update", onPress: () => {
                                                        updateLocation()
                                                    }
                                                }
                                            ]
                                        )
                                    }
                                }
                                // setSpinner(false)
                                myTasksDraft.setState('done');
                            }
                            // }
                            // else {
                            //     setIsClick(prevState => {
                            //         return { ...prevState, estClick: true, inspClick: false }
                            //     });
                            //     Alert.alert("", context.isArabic ? ` ارجو تحديث تدريب العاملين` : "Please update EFST")
                            //     setNavigateToStartInspection(false)
                            // }
                        }
                        else if (inspectionDetails.TaskType == 'Complaints') {
                            myTasksDraft.setCheckListArray('')
                            if (/* inspectionDetails.Description != '' &&  */(inspectionDetails.Description != null /* || inspectionDetails.Description != 'null' */)) {

                                myTasksDraft.setLoadingState('Fetching Checklist')
                                NavigationService.navigate('StartInspection')
                            }
                            else {

                                NavigationService.navigate('AdhocEstablishmentAndVehical');
                                //ToastAndroid.show('No Checklist Available', 1000);
                            }
                        }
                        else {
                            myTasksDraft.setLoadingState('Fetching Checklist')
                            NavigationService.navigate('StartInspection')
                            //console.log('InspectorType2', InspectorType);
                            if (inspectionDetails.TaskId && (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector)) {
                                if (inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Routine Inspection' || inspectionDetails.TaskType == 'NOC Inspection') {
                                    if (!inspectionDetails.PlanAlAin && !inspectionDetails.PlanAlGharbia) {
                                        Alert.alert('Update Establishment Location: ', 'Click on Update to fetch the current location',
                                            [
                                                {
                                                    text: "Update", onPress: () => {
                                                        updateLocation()
                                                    }
                                                }
                                            ]
                                        )
                                    }
                                }
                                // setSpinner(false)
                                myTasksDraft.setState('done');
                            }
                        }
                    }
                }
            }

        } catch (error) {
        }
    }, [navigateToStartInspection])

    useEffect(() => {
        let tempArr = RealmController.getAllEstablishments(realm, EstablishmentSchema.name)

        tempArr = tempArr['0'] ? Object.values(tempArr) : Array()


        count = 0;
        listOfEst = [];

        let objct = RealmController.getTaskIsAck(realm, TaskSchema.name, myTasksDraft.taskId);

        let inspectionDetails = objct['0'] ? objct['0'] : myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask) : {}
        debugger
        let mappingData = (inspectionDetails.mappingData && (inspectionDetails.mappingData != '') && (typeof (inspectionDetails.mappingData) == 'string')) ? JSON.parse(inspectionDetails.mappingData) : [{}];
        inspectionDetails.mappingData = mappingData;

        setInspectionDetails(inspectionDetails);
        myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails));

        debugger;
        let taskData = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask) : {}
        if ((taskData.isAcknowledge) || (taskData.TaskStatus && (taskData.TaskStatus.toLowerCase() == 'acknowledged'))) {
            setIsAcknowledge(true);
        }
        else {
            setIsAcknowledge(false)
        }

        const licenseNum = props.route && props.route.params && props.route.params.inspectionDetails ? props.route.params.inspectionDetails.LicenseCode : '';
        setLicenseNum(licenseNum);

        if (taskType == "Campaign Inspection") {
            let listOfAdfcaAccountThinBc = (typeof props.route.params.inspectionDetails.ListOfAdfcaAccountThinBc == "object" ? props.route.params.inspectionDetails.ListOfAdfcaAccountThinBc : JSON.parse(props.route.params.inspectionDetails.ListOfAdfcaAccountThinBc))
            setListOfAdfcaAccount(listOfAdfcaAccountThinBc)
            establishmentDraft.setEstablishmentDataBlank()
        }

        if (myTasksDraft.isMyTaskClick == 'CompletedTask') {
            if (inspectionDetails.TaskType.toLowerCase() == 'sampling') {
                inspectionDetails.samplingFlag = true;
                setInspectionDetails(inspectionDetails)
                myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails))
            }
            else if (inspectionDetails.TaskType.toLowerCase() == 'condemnation') {
                inspectionDetails.condemnationFlag = true;
                setInspectionDetails(inspectionDetails)
                myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails))
            }
            else if (inspectionDetails.TaskType.toLowerCase() == 'detention') {
                inspectionDetails.detentionFlag = true;
                setInspectionDetails(inspectionDetails)
                myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails))
            }

        }

        return () => {
            establishmentDraft.setEstablishmentDataBlank()
            myTasksDraft.setCheckListArray('');
        }
    }, []);
    const calculateDistance = async () => {
        if (inspectionDetails.PlanAlAin && inspectionDetails.PlanAlGharbia) {
            try {

                if (AppState.currentState === "active") {
                    try {

                        const granted = await PermissionsAndroid.requestMultiple(
                            [PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                            ]
                        ).then(async (result) => {

                            if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
                                && result['android.permission.ACCESS_FINE_LOCATION'] === 'granted') {

                                RNSettings.getSetting(RNSettings.LOCATION_SETTING).then((result: any) => {
                                    if (result == RNSettings.ENABLED) {

                                        Geolocation.getCurrentPosition(
                                            (position: any) => {
                                                myTasksDraft.setLatitude(position.coords.latitude.toString())
                                                myTasksDraft.setLongitude(position.coords.longitude.toString())

                                                var dis = getDistance(
                                                    { latitude: inspectionDetails.PlanAlGharbia, longitude: inspectionDetails.PlanAlAin },
                                                    { latitude: position.coords.latitude, longitude: position.coords.longitude },
                                                );
                                                // console.log('distance', dis/1000);
                                                if ((dis / 1000) > 15) {
                                                    Alert.alert(
                                                        context.isArabic ? `You are ${dis / 1000} KM away from the destination` : `You are ${dis / 1000} KM away from the destination`

                                                    );
                                                }
                                            },
                                            async (error) => {
                                            },
                                            {
                                                enableHighAccuracy: false,
                                                timeout: 10000,
                                                maximumAge: 100000,
                                                forceRequestLocation: true,
                                                showLocationDialog: true
                                            }
                                        );

                                    } else {
                                        Alert.alert("Turn on Location", "Please turn on location to fetch current location", [
                                            {
                                                text: "Cancel",
                                                onPress: () => { },
                                                style: "cancel"
                                            },
                                            { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                        ],
                                            { cancelable: false })
                                    }
                                });
                                debugger;
                            }
                            else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'denied'
                                || result['android.permission.ACCESS_FINE_LOCATION']
                                === 'denied') {
                                debugger;
                                setNeverAskLocationPermissionAlert(true);
                            }
                            else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                                || result['android.permission.ACCESS_FINE_LOCATION']
                                === 'never_ask_again') {
                                debugger;
                                setNeverAskLocationPermissionAlert(true);
                            }
                        });
                    } catch (err) {
                        console.warn('exception ::' + err);
                    }
                }


            } catch (err) {
                console.warn('exception 1::' + err);

            }

        }
    };
    const closeAlert = () => {
        setIsModalVisible(false);
    }

    const exportPDF = () => {
        setIsModalVisible(false);
    }
    const updateLocation = async () => {
        try {

            if (AppState.currentState === "active") {
                try {

                    const granted = await PermissionsAndroid.requestMultiple(
                        [PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                        ]
                    ).then(async (result) => {

                        if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
                            && result['android.permission.ACCESS_FINE_LOCATION'] === 'granted') {

                            RNSettings.getSetting(RNSettings.LOCATION_SETTING).then((result: any) => {
                                if (result == RNSettings.ENABLED) {

                                    Geolocation.getCurrentPosition(
                                        async (position: any) => {
                                            myTasksDraft.setLatitude(position.coords.latitude.toString())
                                            myTasksDraft.setLongitude(position.coords.longitude.toString())
                                            let payload = {
                                                "Longitude": position.coords.longitude.toString(),
                                                "Attrib3": "",
                                                "License": inspectionDetails.LicenseNumber,
                                                "EstSiebelId": establishmentDraft.establishmentId,
                                                "Attrib2": "",
                                                "Latitude": position.coords.latitude.toString(),
                                                "Attrib5": "",
                                                "Attrib4": "",
                                                "Attrib1": ""
                                            }
                                            // if (establishmentDraft.establishmentId) {
                                            //     myTasksDraft.callToUpdateLocation(payload)
                                            // }
                                            await myTasksDraft.callToUpdateLocation(payload);

                                            /* comment RO start */
                                            if (InspectorType !== 'Agriculture Inspector' && InspectorType !== 'Animal Inspector' && !isBorderInspector) {
                                                await establishmentDraft.callToCreateOptimizeInspection(inspectionDetails.TaskId, position.coords.latitude.toString(), position.coords.longitude.toString(), inspectionDetails.Description, inspectionDetails.TaskType)
                                                await establishmentDraft.callToOptimize(props.route.params.inspectionDetails.scheduleId, myTasksDraft.scheduleidadhoc)
                                            }
                                            /* comment RO end */

                                        },
                                        async (error) => {
                                        },
                                        {
                                            enableHighAccuracy: false,
                                            timeout: 10000,
                                            maximumAge: 100000,
                                            forceRequestLocation: true,
                                            showLocationDialog: true
                                        }
                                    );

                                } else {
                                    Alert.alert("Turn on Location", "Please turn on location to fetch current location", [
                                        {
                                            text: "Cancel",
                                            onPress: () => { },
                                            style: "cancel"
                                        },
                                        { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                    ],
                                        { cancelable: false })
                                }
                            });
                            debugger;
                        }
                        else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'denied'
                            || result['android.permission.ACCESS_FINE_LOCATION']
                            === 'denied') {
                            debugger;
                            setNeverAskLocationPermissionAlert(true);
                        }
                        else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                            || result['android.permission.ACCESS_FINE_LOCATION']
                            === 'never_ask_again') {
                            debugger;
                            setNeverAskLocationPermissionAlert(true);
                        }
                    });
                } catch (err) {
                    console.warn('exception ::' + err);
                }
            }


        } catch (err) {
            console.warn('exception 1::' + err);

        }
    }

    const inspectionHistoryArray = [
        { image: require('./../assets/images/startInspection/documentation/Condemnation.png'), title: Strings[context.isArabic ? 'ar' : 'en'].history.stopSync, code: 'stopSync' },
        { image: require('./../assets/images/startInspection/documentation/Sampling.png'), title: Strings[context.isArabic ? 'ar' : 'en'].history.reportTask, code: 'reportTask' },
        { image: require('./../assets/images/startInspection/documentation/Detention.png'), title: Strings[context.isArabic ? 'ar' : 'en'].history.printReport, code: 'printReport' },
        { image: require('./../assets/images/startInspection/documentation/OnHold.png'), title: Strings[context.isArabic ? 'ar' : 'en'].history.viewChecklist, code: 'viewChecklist' },
    ];

    const callToAccountSync = (i: any) => {

        if (listOfEstArray.length < 1 && listOfAdfcaAccount && listOfAdfcaAccount.Establishment && listOfAdfcaAccount.Establishment.length > 0) {

            let temp = RealmController.getEstablishmentById(realm, EstablishmentSchema.name, listOfAdfcaAccount.Establishment[i].Alias);
            if (temp && temp[0]) {
                listOfEst.push(temp[0])

                count = count + 1
                if (listOfAdfcaAccount.Establishment.length - 1 >= count) {
                    callToAccountSync(count);
                }
                else {
                    let tempArray: any = [];
                    for (let i = 0; i < listOfEst.length; i++) {
                        let obj: any = {};
                        obj.type = i
                        obj.value = listOfEst[i].EnglishName
                        tempArray.push(obj)
                    }
                    setListOfEstNames(tempArray)
                    setListOfEstArray(listOfEst)

                }
            }
            // else {
            //     let licenseNumber = listOfAdfcaAccount.Establishment[i].Name
            //     if (licenseNumber == null) {
            //         let templicenseNo = listOfAdfcaAccount.Establishment[i].FinAcctCurrentBank
            //         templicenseNo = templicenseNo.split('-')
            //         licenseNumber = templicenseNo[1]
            //     }

            //     establishmentDraft.callToAccountSyncService(licenseNumber, context.isArabic,true);
            // }


        }

    }

    const setEstablishmentValues = (i: any) => {

        let temp = listOfEstArray[i]
        if (temp && temp[0]) {
            let addressObj = temp[0].addressObj && typeof (temp[0].addressObj) == 'string' ? JSON.parse(temp[0].addressObj) : []
            let address = addressObj[0] ? ((addressObj[0].AddressLine1 ? addressObj[0].AddressLine1 : '') + ',' + (addressObj[0].AddressLine2 ? addressObj[0].AddressLine2 : '')) : '';
            establishmentDraft.setAddress(address)
            establishmentDraft.setCity(temp.City ? temp.City : '')
            establishmentDraft.setArea(temp.Area ? temp.Area : '')
            establishmentDraft.setSector(temp.Sector ? temp.Sector : '')

            establishmentDraft.setContactDetails(temp.Mobile ? temp.Mobile : '')
            establishmentDraft.setEstablishmentName(context.isArabic ? temp.ArabicName ? temp.ArabicName : '' : temp.EnglishName ? temp.EnglishName : '')
            establishmentDraft.setLicenseEndDate(temp.LicenseExpiryDate ? temp.LicenseExpiryDate : '')
            establishmentDraft.setLicenseStartDate(temp.LicenseRegDate ? temp.LicenseRegDate : '')
            establishmentDraft.setLicenseNumber(temp.LicenseNumber ? temp.LicenseNumber : '')
            establishmentDraft.setLicenseSource(temp.LicenseSource ? temp.LicenseSource : '')

            myTasksDraft.setTaskId(temp.taskId)
            let object = RealmController.getTaskDetails(realm, TaskSchema.name, temp.taskId);
            if (object && object['0']) {
                let taskDetails = object['0']
                myTasksDraft.setSelectedTask(JSON.stringify(taskDetails))

            } else {
                Alert.alert("No checklist Available")
            }
        }
        else {
            debugger;
            // establishmentDraft.callToAccountSyncService(item.LicenseNumber, context.isArabic,true);
        }
    }

    useEffect(() => {
        debugger;
        if (myTasksDraft.acknowledgeState == 'acknowledgeSuccess') {
            setIsAcknowledge(true);
            myTasksDraft.setAcknowledgeState('done')
        }
    }, [myTasksDraft.acknowledgeState == 'acknowledgeSuccess']);

    const fetchEfstData = () => {
        let licenseCode = licenseNum;
        efstDraft.callToFetchEfstDataService(licenseCode);
        NavigationService.navigate('efstDetails', { 'licenseNum': licenseCode });
    }

    const goLiveClicked = () => {
        let roomId = '';
        setIsgoLiveLoading(true);
        console.log('goLiveClicked',);
        let ts = (new Date).getTime();

        if (inspectionDetails.TaskId.indexOf("T_") != -1) {
            roomId = inspectionDetails.TaskId.split('_');
        }
        else {
            roomId = inspectionDetails.TaskId.split('-');
        }
        roomId = roomId[1] + ts;
        console.log('roomIdtaskid', roomId);

        let dataObj: any = {};
        console.log('test123',);
        try {

            axios.get('https://api.ipify.org?format=json')
                .then(function (data) {
                    setIsgoLiveLoading(false);
                    dataObj.CALLER_IP = data.data.ip;
                    dataObj.ID = roomId;
                    dataObj.DATE = moment().format('DD MMM YYYY');
                    dataObj.START_TIME = new moment().format("HH:mm:ss");
                    dataObj.LICENSE_NO = inspectionDetails.mappingData[0].LicenseCode;
                    dataObj.EST_NAME = inspectionDetails.mappingData[0].CustomerName;
                    dataObj.TASK_ID = inspectionDetails.TaskId;
                    dataObj.CALLER_NAME = userName;
                    console.log('dataObj', dataObj);
                    let options = {
                        method: "POST",
                        url: 'https://adremoteinspection.com/api/update',
                        headers: {
                            "Content-Type": "application/json;charset=UTF-8",
                            "Accept": "application/json"
                        },
                        data: JSON.stringify(dataObj)
                    }
                    axios(options).then(function (response) {
                        // handle success
                        let resp = response.data.status;
                        let status = ""
                        console.log('resp', resp)
                        if (resp == "successs") {
                            status = " cdr Success";
                            if (inspectionDetails?.LicenseCode) {
                                getDeviceIds(roomId);
                            } else {
                                Alert.alert("License number is not available");
                            }
                        } else {
                            status = " cdr Failed";
                            Alert.alert("Status :" + status);
                        }
                    })
                        .catch(function (error) {
                            // handle error
                            Alert.alert(error.message);
                        });
                })
                .catch(function (error) {
                })
        }
        catch (err) {
            Alert.alert(err);
        }
        // }


    }

    const getDeviceIds = (roomId: any) => {
        let obj = {
            "_Input":
            {
                "LicenseNo": inspectionDetails?.LicenseCode
            }
        }
        console.log('testHere',);
        let options = {
            method: "POST",
            url: 'https://selfinspection.adafsa.gov.ae/ADFCASelfInspection/ADFCASelfInspectionService.svc/L3NXcTBiOU5UcGRxYUZQQ2k2ZjFvUT09/1655745110/GetDeviceDetailsByLicenseNo',
            headers: {
                "Content-Type": "application/json;charset=UTF-8",
                "Accept": "application/json"
            },
            data: JSON.stringify(obj)
        }
        console.log('testHere11',);

        setIsgoLiveLoading(true);

        axios(options).then(function (resp: any) {
            //resp = { "GetDeviceDetailsByLicenseNoResult": { "ErrorCode": "0", "ErrorDesc": "Success", "DeviceDetails": [{ "DeviceToken": "c_GDXfup0uY:APA91bFehrKF2jvzQlZ8rixArjoh3QIDgx8LyTMLe1aQY_PlXsxMQwjEXwg7YY4m8VPZnEkoapzA90BWmgklpbCFOSOQSoukUZZ6_Tabwk_yKLPhfhfEcLXjoYlyOTwcwV8CzkfzrQso", "DeviceType": "ANDROID", "Email": "jihad.abumahmoud@adfca.ae", "ID": "32806", "LicenseNO": "CN-564345" }, { "DeviceToken": null, "DeviceType": null, "Email": null, "ID": null, "LicenseNO": null }] } }
            setIsgoLiveLoading(false);
            var userList: any = [];
            // hideProgress('myTaskFISMask', 'myTaskMaskFIS');
            if (resp.data.GetDeviceDetailsByLicenseNoResult.ErrorDesc == "Success") {
                resp = resp.data.GetDeviceDetailsByLicenseNoResult.DeviceDetails;
                for (let j = 0; j < resp.length; j++) {
                    let obj: any = {};
                    if (resp[j].DeviceType) {
                        obj.deviceType = resp[j].DeviceType;
                    }
                    if (resp[j].DeviceToken) {
                        obj.deviceToken = resp[j].DeviceToken;
                        userList.push(obj);
                    }
                }

                if (userList.length) {
                    var url = "https://adremoteinspection.com/?uname=" + inspectorName + "&roomId=" + roomId;
                    Linking.canOpenURL(url).then(supported => {
                        if (supported) {
                            sendPushes(userList, roomId);
                            Linking.openURL(url);
                        } else {
                            Alert.alert("Unable to open this url");
                        }
                    });
                }
                else {
                    Alert.alert("No self inspection user for this establishment");
                }
            }
        })
            .catch(function (error) {
                // handle error
                Alert.alert(error.message);
            });

    }

    const sendPushes = async (users: any, roomId: any) => {
        // getAccessToken().then((res) => {
        //     console.log('restupid', res);
        // })
        let tokensIOSArray = [];
        let tokensAndroidArray = [];
        console.log('users', users);
        console.log('roomId', roomId);
        //https://adremoteinspection.com/api/getGoogleToken
        let options = {
            method: "GET",
            url: 'https://adremoteinspection.com/api/getGoogleToken'

        }
        setIsgoLiveLoading(true);

        let token = await axios(options).then(function (resp: any) {
            setIsgoLiveLoading(false);
            if (resp.data) {
                console.log('Tresp.data', resp.data);
                return resp.data.token
            }
        })
            .catch(function (error) {
                // handle error
                Alert.alert(error.message);
            });


        for (let i = 0; i < users.length; i++) {
            if (users[i].deviceToken != "") {
                if (users[i].deviceType == "IOS") {
                    tokensIOSArray.push(users[i].deviceToken);
                } else {
                    tokensAndroidArray.push(users[i].deviceToken);
                }
            }
        }

        if (tokensIOSArray.length > 0) {
            sendPushToIOSDevice(tokensIOSArray, roomId, token);
        }

        if (tokensAndroidArray.length > 0) {
            sendPushToAndroidDevice(tokensAndroidArray, roomId, token);
        }

    }

    const sendPushToIOSDevice = (tokensIOSArray: any, roomId: any, token: any) => {

        console.log('FinalToken', token)

        let objIOS = {
            "message": {
                //"token": "ebN7uH4KIUMuvhXcEnh8yA:APA91bHBBxVcQMhYyEBcMhuexnGGJbjCOMfmV439zqHoV46YxkEaUHfLcFGJ26B_vfQ__u19vJem00G6StGzTp163-TSmYLpmkmjgEANB5oekm6L8qzJWZI",
                "token": tokensIOSArray[0],
                "notification": {
                    "body": "Notification message!",
                    "title": "Message"
                },
                "data": {
                    "caller": inspectorName,
                    "roomId": roomId,
                    "priority": "high",
                    "sound": "default",
                    "icon": "luncher_icon",
                    "title": "Incoming Call",
                    "notificationId": "id"

                }
            }
        }
        let optionsIOS = {
            method: "post",
            url: "https://fcm.googleapis.com/v1/projects/self-inspection-4172e/messages:send",
            //For devloper account use below headers
            headers: {
                //"Authorization": "key=AAAAPO5zxXQ:APA91bGUI1r4VAdw2SzORkWs03wpA_LnpRhcqr5hx0XlPGZ2wFJoLEOBUnnKYOj0UrnIh-YR-T68UPNhxRH88ihbHTjrjPnHeSC05BeD6Hod654wbcKKYvNw8uPmoGjbkFEgrrI3S4Hp",
                'Authorization': 'Bearer ' + JSON.stringify(token),
                "Content-Type": "application/json"
            },
            //for Prod account use below headers
            // headers: {
            //     "Authorization": "key=AAAAy6ntruE:APA91bFQfMsy2JybOhCiVg9FKejfaEkdSh30rc_4i2mUqnAIPJb-k0pLq4VyasS1Gw7z7r9kA5RQhIqMq27rGv6YROIl-orOUjUp5L7eix16bmShJh5u9Fz1lvS5vfQwoGW6k1XDJShd",
            //     "Content-Type": "application/json"
            // },
            data: JSON.stringify(objIOS)
        }

        axios(optionsIOS).then(function (resp: any) {
        }).catch(function (error) {
            // handle error
            console.log('error', error.status);

            Alert.alert(error.message);
        });

    }
    // const getAccessToken = () => {

    //     return new Promise(function (resolve, reject) {
    //         const jwtClient = new google.auth.JWT(
    //             "firebase-adminsdk-ym3jb@self-inspection-4172e.iam.gserviceaccount.com",
    //             null,
    //             "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDXj1GzQHIgJK3j\nS9ACuu+QkKsdy2osRQWBGLPZQfIEOnA92WZYWbBoUi3AEvPgj1fPwICbp2HGzWyM\n+pPuMadFGiTXbvmt4Gj+uyFb+hx0mcFvwx2yTB6n0ww2YBrHMFGOqVSSX+y+M2j4\naNXo6desBZ1SQxVJFRAmWwKsYtgnF/cmp4OblHtI96UPg4ZekcU0yWLoNxXRZtXZ\n/FOmhYuUh7rY6jlhgR8OhpfWhVYE2kAE2S9GYtr/kBj/pO9iG+mgBa3uzmGOkWQH\nHtZ9PL/h+c/wyzJv8TTEqxq+csBLhqYggLLvbMSip1F07cHVNgsNyB6d/tBfL6Jn\nAm+PU/eXAgMBAAECggEAV7F0/dTyeNQjL6xob6voCOppysG1rFPaBOZtSC3VTNYP\nUoIOalP2ecIw3Yp4T3tRMHHygCBMnUl15zaLluP5VhnoMgJyLcP1QugTDq2GBQOG\nF7cLbj0cXY700WwwiKdGDqEhiDjhAZG9mw1fNJVpSZCxK0WiM6yPeOMeh83gfKo6\na0cbgpaLar52GFQgm/7baclhxCnhxgMmxgt+uLoZZXJwK+ePOc7ctL5Ii8fEB7Kf\nbQ8bXXStWIiMcc3bz2M2j/G91hOsZcHuX2AmLMvTuFRy2EQurg37qUAsNuj7ByPz\nftaiIACThJGHbNZZGHXsqYdJzXX07XY06N6DkysI2QKBgQDgebBp/vJQO0jGpzM4\nJtRbhTEfztMVMGnKZSz8gR63eRK0cakP35NxLYY3RcfftR+C9UclhIEvWIpvRd3i\n0qGjV2DCjUpSvZk1x6o6+sbz83jw+hJvtdtmTXP5gMNLLtrn3HpJsEfalthZQZ34\nTesqsX23KBFX69oI8/0kkMffTwKBgQD11RnLKat8mqT01uVsS1yS+21sQw07Jf6A\nYY0CGay6mXbEQLmQO/ubSK17SC4+HLLqp0x6aRtsPV56/Dlrp6jh6MHSutn5vuQL\nV5goaaJvfP0UNXSI/4xbzYX051CVA1TudtsmeVlHHZX7iJe/vvurYzMclTyepcMV\n+tqoC1EROQKBgH7eSAagQPN3jjo4ZYpm576SGKGRk1t2cVQiuro7f9DSbO/vDU4b\nXomo4SJ8Heshwx2Q4xUhPqIzuIoLQszfnttilx1eHZOF9QGgR2XuNmPKR6BqteDN\nN6MqQ1HQpI/pe29v/O2I5BN3De/kVhPwdek7R4Is8yBt/FzzCS+RZGWhAoGAE5Ku\nBRECSF9/tsbNaXvumP1Pzwjfqs/xnYMm2P32VL0XSbTlkWhVNh3pQiGTHPrn++rq\nGez4c/vG4//lCn9E4QfJNuANrubV/VkyEjWm6z2GYO+IocfHAyAwBDnOnq6vOnVY\nKY4L36+pW2eavXeVTiYN0b7IHtGP4NYiRrLv93ECgYAts0OoAGT2ek3y3pfDknbQ\nxYtmIDvj0uVoZcA5IPzadAomPYSf9c0ICudPTxH9b4GIQQXdby35DICYyfka7b/Y\nsVkHUdk5Qf42B8IGUgh8X0gMwubNEjXfVoxFZL3dphTMPLpdbsqN83pevgkFFNSc\ne891sr9qF8dzxCzs8c4TWQ==\n-----END PRIVATE KEY-----\n",
    //             [],
    //             null
    //         );
    //         console.log('jwtClient ', jwtClient);
    //         jwtClient.authorize(function (err, tokens) {
    //             console.log('err ', err);
    //             console.log('tokens ', tokens);
    //             if (err) {
    //                 reject(err);
    //                 return;
    //             }
    //             resolve(tokens.access_token);
    //         });
    //     });
    // }
    const sendPushToAndroidDevice = (tokensAndroidArray: any, roomId: any, token: any) => {
        let objAndroid = /* {
            "registration_ids": tokensAndroidArray,
            "badge": 1,
            "priority": "high",
            "data": {
                "badge": 1,
                "body": "Tap to interact ",
                "title": "Incoming Call",
                "color": "#00ACD4",
                "caller": inspectorName,
                "roomId": roomId,
                "priority": "high",
                "icon": "luncher_icon",
                "sound": "default",
                "notificationId": "id",
                "show_in_foreground": true,
                "location": "VideoScreen",
                "channelId": "test-channel"
            },
            "content_available": true
        } */

        {
            "message": {
                //"token": "e0JtTjN3SLuZ2L8CarOgEe:APA91bFo3toydKh2ELHcEldD7CbEtHP4VFQ94wfibV5CcZBCEZSQSDyVbZvWCCz7GRYO1GVrk3xdLh--Ga_JzQi9pOF_CgT8QkKuLjN5FTZmY5K-RvI7kKY",
                "token": tokensAndroidArray[0],
                "notification": {
                    "body": "Notification message!",
                    "title": "Message"
                },
                "data": {
                    "caller": inspectorName,
                    "roomId": roomId,
                    "priority": "high",
                    "sound": "default",
                    "icon": "luncher_icon",
                    "title": "Incoming Call",
                    "notificationId": "id"

                }
            }
        }

        let optionsAndroid = {
            method: "post",
            // url: "https://fcm.googleapis.com/fcm/send",
            url: "https://fcm.googleapis.com/v1/projects/self-inspection-4172e/messages:send",
            headers: {
                //"Authorization": "key=AAAAPO5zxXQ:APA91bGUI1r4VAdw2SzORkWs03wpA_LnpRhcqr5hx0XlPGZ2wFJoLEOBUnnKYOj0UrnIh-YR-T68UPNhxRH88ihbHTjrjPnHeSC05BeD6Hod654wbcKKYvNw8uPmoGjbkFEgrrI3S4Hp",
                'Authorization': 'Bearer ' + JSON.stringify(token),
                "Content-Type": "application/json"
            },
            data: JSON.stringify(objAndroid)
        }
        axios(optionsAndroid).then(function (resp: any) {
        }).catch(function (error) {
            // handle error
            ToastAndroid.show(error.details[0].reason, 1000)


            Alert.alert(error.message);
        });
    }

    const shwSrDetails = () => {
        let estArray = Array()
        let srFromDB = RealmController.getSrDetails(realm, SrDetailsSchema.name);
        if (srFromDB && srFromDB['0']) {
            let temp = Object.values(srFromDB);
            estArray = temp;
        }

        let loginData = RealmController.getLoginData(realm, LoginDetailsSchema.name);
        loginData = loginData['0'] ? loginData['0'] : {};

        if (estArray.length) {
            let eventArray = Object();
            let disp = '';
            let k = 0;
            let flag = true;
            z: for (var i = 0; i < estArray.length; i++) {
                //if (estArray[i].TaskId == inspectionDetails.TaskId) {
                if (estArray[i].SiebSRId == inspectionDetails.ActivitySRId) {
                    k = i;
                    flag = false;
                    break z;
                }
                else {
                    flag = true;
                }
            }
            if (!flag) {
                eventArray = estArray[k];
            }
            else {

                let msg = 'No permit Details Available. Possible reasons:';
                let reason1 = '1. Permit (SR) is not assigned to you.'
                let reason2 = '2. Permit (SR) has been expired.'
                let reason3 = '3. Permit (SR) is still pending in the system.'
                let final = 'Please contact unit head / lead inspector for assistance.'

                Alert.alert(msg, reason1 + reason2 + reason3 + final);
                // disp += '<p style="text-align: center; font-size: large;">' + msg + '<br/></p>';
                // disp += '<p style="font-size: large;">' + reason1 + '<br/>' + reason2 + '<br/>' + reason3 + '<br/></p>';

                // disp += '<p style="font-size: large;">' + final + '<br/></p>';
                // $("#showAlertMoreInfo").html(disp);
                // $(".FAMask").show();
                // $("#showAlertMoreInfo").show();
                return;
            }

            //if (eventArray.ADFCAExbFromDate && (new Date(eventArray.ADFCAExbFromDate) > new Date())) {
            if (eventArray.ADFCACertificateStartDate && (new Date(eventArray.ADFCACertificateStartDate) > new Date())) {
                let msg = 'This SR begins on ' + eventArray.ADFCACertificateStartDate;
                Alert.alert("", msg);
                return;
            }
            //if (eventArray.ADFCAExbToDate && (new Date(eventArray.ADFCAExbToDate) < new Date())) {
            if (eventArray.ADFCACertificateExpDate && (new Date(eventArray.ADFCACertificateExpDate) < new Date())) {
                let msg = 'This SR expired on ' + eventArray.ADFCACertificateExpDate;
                Alert.alert("", msg);
                return;
            }
            if (eventArray.ADFCASRInspector != loginData.username) {
                let msg = 'This SR is for ' + eventArray.ADFCASRInspector;
                Alert.alert("", msg);
                return;
            }


            if (eventArray.Application == "Temporary Permit" || eventArray.Application == "Canteen Permt in Urban Project" || eventArray.Application == "Permit UAE Food Activity") {
                TemporaryPermitsServiceRequestDraft.setServiceRequestObject(JSON.stringify(eventArray))
                NavigationService.navigate('ShowSrDetails', { NoCreate: false })

            }
            else {
                Alert.alert("", "No Details Available")
            }

        } else {
            Alert.alert("", "No Details Available")
        }
    }


    const sendPositionLatLang = async () => {

        console.log('called 0',);


        debugger
        let loginData = RealmController.getLoginData(realm, LoginDetailsSchema.name);
        loginData = loginData[0] ? loginData[0] : {};
        if (AppState.currentState === "active") {
            try {
                console.log('called 1',);
                const granted = await PermissionsAndroid.requestMultiple(
                    [PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                    ]
                ).then(async (result) => {
                    console.log('called 2',);

                    if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
                        && result['android.permission.ACCESS_FINE_LOCATION'] === 'granted') {
                        console.log('called 3',);

                        RNSettings.getSetting(RNSettings.LOCATION_SETTING).then((result: any) => {
                            if (result == RNSettings.ENABLED) {
                                console.log('called 4',);

                                Geolocation.getCurrentPosition(
                                    (position) => {
                                        myTasksDraft.setLatitude(position.coords.latitude.toString());
                                        myTasksDraft.setLongitude(position.coords.longitude.toString());

                                        (InspectorType !== 'Agriculture Inspector' && (props.route.params.inspectionDetails.scheduleId || myTasksDraft.scheduleidadhoc) && InspectorType !== 'Animal Inspector' && !isBorderInspector) && establishmentDraft.callToStartOptimizeInspection(myTasksDraft.taskId, position.coords.latitude.toString(), position.coords.longitude.toString(), props.route.params.inspectionDetails.scheduleId, myTasksDraft.scheduleidadhoc)
                                        // setShowFoodAlert(true);

                                    },
                                    async (error) => {
                                    },
                                    {
                                        enableHighAccuracy: false,
                                        timeout: 10000,
                                        maximumAge: 100000,
                                        forceRequestLocation: true,
                                        showLocationDialog: true
                                    }
                                );

                            } else {
                                Alert.alert("Turn on Location", "Please turn on location to fetch current location", [
                                    {
                                        text: "Cancel",
                                        onPress: () => { NavigationService.navigate('Dashboard') },
                                        style: "cancel"
                                    },
                                    { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                ],
                                    { cancelable: false })
                            }
                        });
                        debugger;
                    }
                    else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'denied'
                        || result['android.permission.ACCESS_FINE_LOCATION']
                        === 'denied') {
                        debugger;
                        setNeverAskLocationPermissionAlert(true);
                    }
                    else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                        || result['android.permission.ACCESS_FINE_LOCATION']
                        === 'never_ask_again') {
                        debugger;
                        setNeverAskLocationPermissionAlert(true);
                    }
                });
            } catch (err) {
                console.warn(err);
            }
        }
    };
    const renderData = (item: any, index: number) => {

        return (

            <TouchableOpacity
                onPress={() => {
                    // NavigationService.navigate(item.navigationScreenName)
                }}
                style={{
                    flex: 1, justifyContent: 'center', alignItems: 'flex-end',
                    width: '100%', borderColor: 'transparent'
                }}>

                <View style={{ flex: 0.5, width: '100%', alignItems: 'center' }}>
                    <Image style={{ transform: [{ rotateY: context.isArabic ? '180deg' : '0deg' }] }}
                        resizeMode={'contain'}
                        source={item.image} />
                </View>

                <View style={{ flex: 0.3, height: 5 }} />

                <View style={{ flex: 0.2, width: '100%', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={[styles.text, { fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }]}>{item.title}</Text>
                </View>

            </TouchableOpacity>

        )
    }

    const exportSamplePDF = () => {
        setIsSampleReportModalVisible(false);
    }

    const closeSampleAlert = () => {
        setIsSampleReportModalVisible(false);
    }

    const confirmAlert = () => {
        if (password === masterPassword) {
            // RealmController.deleteCheckListById(realm,myTasksDraft.taskId,()=>{
            if ((taskType.toLowerCase() == 'routine inspection') || (taskType.toLowerCase() == 'zadna rating inspection') || (taskType.toLowerCase() == 'temporary routine inspection')) {
                let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, (myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId));
                let checkList = checkListData['0'] && checkListData['0'].checkList ? JSON.parse(checkListData['0'].checkList) : Array();

                let ehsCount = 0, tempChecklistWOEHS = Array(), tempChecklistWithEHS = Array(), tempCheckList = Array();
                if (checkList.length) {
                    for (let index = 0; index < checkList.length; index++) {
                        const element = checkList[index];
                        if (element.parameter_type == "EHS") {
                            ehsCount = ehsCount + 1;
                            tempChecklistWithEHS.push(element)
                        }
                        else {
                            tempChecklistWOEHS.push(element)
                        }
                    }
                    if (ehsCount < 4) {
                        tempCheckList = [...tempChecklistWOEHS]
                    }
                    else {
                        tempCheckList = [...tempChecklistWOEHS, ...tempChecklistWithEHS]
                    }

                    let obj: any = {};
                    obj.checkList = JSON.stringify(tempCheckList);
                    obj.taskId = myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId;
                    obj.timeElapsed = checkListData['0'].timeElapsed.toString();
                    obj.timeStarted = checkListData['0'].startTime.toString();
                    obj.isCompleted = checkListData['0'].isCompleted ? checkListData['0'].isCompleted : "";
                    obj.sign = checkListData['0'].sign ? checkListData['0'].sign : "";
                    obj.overallcomment = checkListData['0'].overallcomment ? checkListData['0'].overallcomment : "";
                    obj.contactname = checkListData['0'].contactname ? checkListData['0'].contactname : "";
                    obj.contactnumber = checkListData['0'].contactnumber ? checkListData['0'].contactnumber : "";
                    obj.eid = checkListData['0'].eid ? checkListData['0'].eid : "";
                    RealmController.addCheckListInDB(realm, obj, function dataWrite(params: any) {
                    });

                }
                setShowDeleteClecklist(false)
                ToastAndroid.show("Success", 1000)
            }
            // })
        } else {
            ToastAndroid.show("Password didn't match", 1000)
        }
    }

    return (

        <SafeAreaView style={{ flex: 1 }}>

            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>

                <Spinner
                    visible={establishmentDraft.state == 'pending' ? true : false}
                    textContent={establishmentDraft.loadingState != '' ? establishmentDraft.loadingState : 'Loading'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />

                <Spinner
                    visible={licenseDraft.state == 'pending' ? true : false}
                    textContent={licenseDraft.loadingState != '' ? licenseDraft.loadingState : 'Loading ...'}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                />

                {
                    issSampleReportModalVisible ?
                        <ModalComponentSamplingReport
                            data={inspectionDetails}
                            sampling={(taskType.toLowerCase() == 'sampling') ? true : (taskType.toLowerCase() == 'condemnation') ? true : (taskType.toLowerCase() == 'detention') ? true : false}
                            sampleArr={(taskType.toLowerCase() == 'sampling') ? inspectionDetails.mappingData[0].samplingReport : (taskType.toLowerCase() == 'condemnation') ? inspectionDetails.mappingData[0].condemnationReport : (taskType.toLowerCase() == 'detention') ? inspectionDetails.mappingData[0].detentionReport : []}
                            establishData={establishmentDraft}
                            createPdfMsg={Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.createPdfMsg}
                            closeAlert={closeSampleAlert}
                            exportPDF={exportSamplePDF}

                        />
                        : null
                }
                {
                    isNeverAskLocationPermissionAlert ?
                        <LocationPermissionModel
                            okmsg={('Allow')}
                            isArabic={context.isArabic}
                            cancelmsg={('Cancle')}
                            message={('App need to access your live location')}
                            okAlert={() => {
                                setNeverAskLocationPermissionAlert(false);
                                Linking.openSettings();
                            }}
                            closeAlert={() => {
                                setNeverAskLocationPermissionAlert(true);
                                // BackHandler.exitApp()
                            }}
                        />
                        : null
                }

                <Modal
                    visible={showDeleteClecklist}
                    transparent={true}
                >
                    <TouchableOpacity onPress={() => { }} style={{ height: HEIGHT * 1, width: WIDTH * 1, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, justifyContent: 'center', zIndex: 8, alignItems: 'center', }}>
                        <Animatable.View duration={200} animation='zoomIn' style={[styles.textModal, { height: HEIGHT * 0.25, zIndex: 999, borderRadius: 20 }]}>
                            <View style={{ flex: 5, justifyContent: 'center', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                                <View style={{ height: HEIGHT * 0.06, backgroundColor: "#abcfbf", flexDirection: context.isArabic ? 'row-reverse' : 'row', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                                    <View style={{ flex: 9, justifyContent: 'center' }}>
                                        <TextComponent
                                            textStyle={[styles.alerttext, { color: '#5c666f', fontStyle: 'italic', textAlign: 'left', fontSize: 13, fontWeight: 'normal' }]}
                                            label={"Delete Checklist"}
                                        />
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => setShowDeleteClecklist(false)}
                                        style={{ flex: 1, justifyContent: 'center' }}>
                                        <Image
                                            resizeMode="contain"
                                            source={require("./../assets/images/alert_images/close.png")}
                                            style={{ height: '80%', width: '80%' }} />
                                    </TouchableOpacity>
                                </View>
                                <View style={{ height: HEIGHT * 0.15, justifyContent: 'center', padding: 8 }}>

                                    <TextInput
                                        style={{ borderRadius: 5, borderWidth: 0.5, padding: 5, textAlign: context.isArabic ? 'right' : 'left', fontSize: 12, backgroundColor: '#e0e0e0', borderColor: 'gray', height: props.height ? props.height : 40 }}
                                        onChangeText={(val) => {
                                            setPassword(val);

                                        }}
                                        placeholder={'Enter Master Password'}
                                        multiline={false}
                                        numberOfLines={2}
                                        // value={grace ? grace.toString() : ''}
                                        // keyboardType={'number-pad'}
                                        // editable={!props.disabled}
                                        maxLength={32}
                                    />

                                </View>
                            </View>

                            <View style={{ height: HEIGHT * 0.07, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'space-evenly', padding: 10 }}>
                                <TouchableOpacity
                                    onPress={confirmAlert}
                                    style={{ backgroundColor: "#5c666f", justifyContent: 'center', alignItems: 'center', width: 80, borderRadius: 5 }}>
                                    <Text style={{ fontWeight: 'bold', color: 'white' }}>Ok</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => setShowDeleteClecklist(false)}
                                    style={{ backgroundColor: "#5c666f", justifyContent: 'center', alignItems: 'center', width: 80, borderRadius: 5 }}>
                                    <Text style={{ fontWeight: 'bold', color: 'white' }}>Cancle</Text>
                                </TouchableOpacity>
                            </View>

                        </Animatable.View>
                    </TouchableOpacity>
                </Modal>

                <Spinner
                    visible={myTasksDraft.state == 'pending' ? true : false}
                    textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading ...'}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                />

                <Spinner
                    visible={myTasksDraft.acknowledgeState == 'pending' ? true : false}
                    textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading ...'}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                />

                <Spinner
                    visible={isgoLiveLoading}
                    textContent={'Loading ...'}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                />

                {
                    //  InspectorType == 'Food Inspector'&&
                    showFoodAlert ?
                        <AlertComponentForFoodAlert
                            okmsg={'Ok'}
                            cancelmsg={'Cancel'}
                            title={'Food Alert'}
                            comment={''}
                            message={''}
                            uik={() => {
                                setShowFoodAlert(false);
                            }}
                            showAlertComponentForFoodAlertSCD={(value: boolean) => {
                                setShowFoodAlert(false)
                                setNavigateToStartInspection(true)
                                // setAlertApplicableToCurrentTask(value)
                                // setShowFoodAlertForSCD(value);
                            }}
                        />
                        :
                        null
                }



                <View style={{ flex: 1.5 }}>
                    <Header isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.8 }}>

                    <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                        {/* <View style={{ flex: myTasksDraft.isMyTaskClick == 'history' ? 0.8 : 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'CompletedTask' ? 1.1 : myTasksDraft.isMyTaskClick == 'history' ? 0.5 : 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily, fontSize: 14, fontWeight: 'bold' }}>{myTasksDraft.isMyTaskClick == 'CompletedTask' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.completedTesk : myTasksDraft.isMyTaskClick == 'case' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.cases : myTasksDraft.isMyTaskClick == 'license' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.licenses : myTasksDraft.isMyTaskClick == 'history' ? Strings[context.isArabic ? 'ar' : 'en'].taskList.history : myTasksDraft.isMyTaskClick == 'tempPermit' ? Strings[context.isArabic ? 'ar' : 'en'].dashboard.temporaryPermits : Strings[context.isArabic ? 'ar' : 'en'].myTask.myTask}</Text>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'history' ? 0.8 : 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View> */}

                        <View style={{ flex: 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily, fontSize: (inspectionDetails && inspectionDetails.TaskType && inspectionDetails.TaskType.length) > 10 ? 12 : 14, fontWeight: 'bold' }}>{inspectionDetails && inspectionDetails.TaskType ? inspectionDetails.TaskType == 'Final FSMS Audit Inspection' ? 'Final FSMS Audit' : inspectionDetails.TaskType.toUpperCase() : ' - '}</Text>
                        </View>

                        <View style={{ flex: 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                    </View>

                </View>

                <View style={{ flex: 0.5, flexDirection: 'row', width: '85%', justifyContent: 'center', alignSelf: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>

                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#5C666F', fontSize: 13, fontWeight: 'bold' }}>{myTasksDraft.taskId ? myTasksDraft.taskId : '-'}</Text>
                    </View>

                    <View style={{ flex: 0.003, height: '50%', alignSelf: 'center', borderWidth: 0.2, borderColor: '#5C666F' }} />

                    <View style={{ flex: 0.1 }} />

                    <View style={{ flex: 0.8, alignItems: 'center', justifyContent: 'center' }}>

                        <Menu renderer={Popover} rendererProps={{ preferredPlacement: 'bottom' }}>
                            <MenuTrigger style={styles.menuTrigger}>
                                <Text numberOfLines={1} style={{ color: '#5C666F', textDecorationLine: 'underline', fontSize: 13, fontWeight: 'bold', textAlign: context.isArabic ? 'right' : 'left' }}>{establishmentDraft.establishmentName ? establishmentDraft.establishmentName : (inspectionDetails.SystemType == 'AMSFarms'/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */) ? establishmentDraft.farmCenter : '-'}</Text>
                            </MenuTrigger>
                            <MenuOptions style={styles.menuOptions}>
                                {/* <MenuOption onSelect={() => { }} > */}
                                <Text numberOfLines={1} style={{ color: '#5C666F', fontSize: 13, fontWeight: 'bold', textAlign: context.isArabic ? 'right' : 'left' }}>{establishmentDraft.establishmentName ? establishmentDraft.establishmentName : (inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Direct Farm Inspection" /* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */) ? establishmentDraft.farmCenter : '-'}</Text>
                                {/* </MenuOption> */}

                            </MenuOptions>
                        </Menu>

                    </View>

                    <View style={{ flex: 0.3 }} />

                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 0.5, flexDirection: 'row', width: '86%', alignSelf: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>

                    <View style={{ flex: 1, height: '100%', backgroundColor: isClick.inspClick ? '#abcfbe' : 'white', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderTopLeftRadius: 18, borderBottomLeftRadius: 18 }}>

                        <TouchableOpacity
                            onPress={() => {
                                setIsClick(prevState => {
                                    return { ...prevState, estClick: false, inspClick: true }
                                });
                            }}
                            style={{ width: '100%', height: '100%', backgroundColor: isClick.inspClick ? '#abcfbe' : 'white', justifyContent: 'center', borderTopLeftRadius: 18, borderBottomLeftRadius: 18 }} >
                            <Text style={{ textAlign: 'center', fontSize: 12, fontWeight: 'bold' }}>{Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.inspectionDetails}</Text>
                        </TouchableOpacity>

                    </View>
                    {/* 
                    <View style={{ flex: 1, height: '100%', backgroundColor: isClick.inspClick ? 'white' : 'white', justifyContent: 'center', alignItems: 'center', alignSelf: 'center',borderLeftColor:'gray',borderRightColor:'gray' }}>

                        <TouchableOpacity
                            onPress={() => {
                                setIsClick(prevState => {
                                    return { ...prevState, estClick: true, inspClick: false }
                                });
                            }}
                            style={{ width: '100%', height: '100%', backgroundColor: isClick.inspClick ? 'white' : 'white', justifyContent: 'center',}} >
                            <Text style={{ textAlign: 'center', fontSize: 12, fontWeight: 'bold' }}>{Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.inspectionDetails}</Text>
                        </TouchableOpacity>

                    </View> */}

                    <View style={{ flex: 1, height: '100%', justifyContent: 'center', backgroundColor: isClick.estClick ? '#abcfbe' : 'white', borderTopRightRadius: 16, borderBottomRightRadius: 16 }}>

                        <TouchableOpacity
                            onPress={() => {
                                setIsClick(prevState => {
                                    return { ...prevState, estClick: true, inspClick: false }
                                });
                                if (taskType == "Campaign Inspection") {
                                    callToAccountSync(0)
                                }
                            }}
                            style={{ width: '100%', height: '100%', justifyContent: 'center', backgroundColor: isClick.estClick ? '#abcfbe' : 'white', borderTopRightRadius: 16, borderBottomRightRadius: 16 }}>
                            <Text style={{ textAlign: 'center', fontSize: 12, fontWeight: 'bold' }}>
                                {(inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == 'Follow-Up' && inspectionDetails.BusinessActivity == 'Agricultural Production Ranch'/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */) ?
                                    Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.ranchdetails :
                                    (inspectionDetails.SystemType == 'AMSFarms') ? Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmdetails :
                                        Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.establishmentDetails}</Text>
                        </TouchableOpacity>

                    </View>

                </View>

                <View style={{ flex: 0.2 }} />

                {
                    isModalVisible ?
                        <ModalComponent
                            data={inspectionDetails}
                            establishData={establishmentDraft}
                            createPdfMsg={Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.createPdfMsg}
                            closeAlert={closeAlert}
                            exportPDF={exportPDF}

                        />
                        : null
                }

                {isClick.estClick ?

                    <View style={{ flex: 5.4, width: '85%', alignSelf: 'center' }}>

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch")/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.agriNo) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.establishmentName)} </Text>
                            </View>

                            <View style={styles.space} />

                            {taskType != "Campaign Inspection" ? <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.agriNo : establishmentDraft.establishmentName}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                    onChange={props.onChange}
                                />
                            </View>
                                :
                                <View style={styles.textInputContainer}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            dropdownRef2 && dropdownRef2.current.focus();
                                        }}
                                        style={{
                                            height: '70%', width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }} >
                                        <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                            <Dropdown
                                                ref={dropdownRef2}
                                                value={establishmentDraft.establishmentName}
                                                onChangeText={(val: string, type: string) => {
                                                    setEstablishmentValues(type)
                                                }}
                                                itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                                containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                                data={listOfEstNames}
                                            />
                                        </View>
                                        <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>
                                            <Image
                                                source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                                style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                                resizeMode={"contain"} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            }
                        </View>

                        {InspectorType != 'Animal Inspector' &&
                            <View style={{ flex: 0.2 }} />}
                        {InspectorType != 'Animal Inspector' &&
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection"/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.marketNo) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.licenseSource)} </Text>
                                </View>
                                <View style={styles.space} />
                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        editable={false}
                                        isArabic={context.isArabic}
                                        value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.marketNo : establishmentDraft.licenseSource}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange} />
                                </View>
                            </View>
                        }
                        {InspectorType != 'Animal Inspector' &&
                            <View style={{ flex: 0.2 }} />}
                        {InspectorType != 'Animal Inspector' &&
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                {/* <Text onPress={()=>{Linking.openURL('tel:119');}} style={styles.funcNavText}>119</Text> */}

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection"/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmCenter) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.licenseStartDate)} </Text>
                                </View>

                                <View style={styles.space} />

                                <TouchableOpacity
                                    style={styles.textInputContainer}
                                    onPress={() => {
                                        Alert.alert("", inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" ? establishmentDraft.farmCenter : establishmentDraft.licensestartDate, [

                                            { text: "OK", onPress: () => { } }
                                        ],
                                            { cancelable: false })
                                    }}
                                >
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.farmCenter : establishmentDraft.licensestartDate}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </TouchableOpacity>
                            </View>
                        }
                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Holding Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Direct Farm Inspection"  /* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.name) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.name)} </Text>
                            </View>

                            <View style={styles.space} />

                            <TouchableOpacity
                                style={styles.textInputContainer}
                                onPress={() => {
                                    Alert.alert("", inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.ownernameEn : '', [

                                        { text: "OK", onPress: () => { } }
                                    ],
                                        { cancelable: false })
                                }}
                            >
                                <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.ownernameEn : ''}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                    onChange={props.onChange}
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Holding Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms")/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmSize) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.licenseEndDate)} </Text>
                            </View>
                            <View style={styles.space} />
                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.farmSize : establishmentDraft.licenseEndDate}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                    onChange={props.onChange}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmNo) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.licenseNumber)} </Text>
                            </View>
                            <View style={styles.space} />
                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Routine Holding Inspection" || inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? establishmentDraft.farmNo : establishmentDraft.licenseNumber}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                    onChange={props.onChange}
                                />
                            </View>
                        </View>
                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text selectable={true} style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Holding Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") || inspectionDetails.TaskType == "Farm Re Opening Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmContact) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.contactDetails)} </Text>
                            </View>
                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <Text
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    onPress={() => { Linking.openURL(`tel:${inspectionDetails.SystemType == 'AMSFarms' || inspectionDetails.TaskType == "Farm Re Opening Inspection" || inspectionDetails.TaskType == "Routine Holding Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch") ? establishmentDraft.farmContact : establishmentDraft.contactDetails}`); }} >{inspectionDetails.SystemType == 'AMSFarms' ? establishmentDraft.farmContact : establishmentDraft.contactDetails}</Text>

                                {/* <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms'? establishmentDraft.farmContact : establishmentDraft.contactDetails}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                /> */}
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />


                        {/* added plotid,plotaddress,holdingno */}

                        {InspectorType == 'Animal Inspector' &&
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.HoldingNo)} </Text>
                                </View>
                                <View style={styles.space} />
                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={establishmentDraft.HoldingNo}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </View>
                            </View>
                        }


                        {InspectorType == 'Animal Inspector' &&
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.PlotId)} </Text>
                                </View>
                                <View style={styles.space} />
                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={establishmentDraft.PlotId}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </View>
                            </View>
                        }


                        {InspectorType == 'Animal Inspector' &&
                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.PlotAddress)} </Text>
                                </View>
                                <View style={styles.space} />
                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={establishmentDraft.PlotAddress}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </View>
                            </View>
                        }

                        {/* added plotid,plotaddress,holdingno */}

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                    {inspectionDetails.SystemType == 'AMSFarms' || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch")/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmSubarea) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.address)} </Text>
                            </View>
                            <View style={styles.space} />
                            <TouchableOpacity
                                onPress={() => {
                                    Alert.alert("", establishmentDraft.address, [

                                        { text: "OK", onPress: () => { } }
                                    ],
                                        { cancelable: false })
                                }}
                                style={styles.textInputContainer}>
                                <TextInputComponent
                                    style={{
                                        height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    isArabic={context.isArabic}
                                    editable={false}
                                    value={inspectionDetails.SystemType == 'AMSFarms' || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Ranch")/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? establishmentDraft.farmSubarea : establishmentDraft.address}
                                    maxLength={props.maxLength}
                                    numberOfLines={props.numberOfLines}
                                    placeholder={''}
                                    keyboardType={props.keyboardType}
                                    onChange={props.onChange}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 0.2 }} />

                        {myTasksDraft.isMyTaskClick == 'tempPermit' ? null :

                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {inspectionDetails.SystemType == 'AMSFarms'/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmArea) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.area)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={inspectionDetails.SystemType == 'AMSFarms'/* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? establishmentDraft.farmArea : establishmentDraft.area}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </View>
                            </View>
                        }
                        {/* Added instant violation */}
                        <View style={{ flex: 0.2 }} />

                        {myTasksDraft.isMyTaskClick == 'tempPermit' ? null :

                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>
                                        {inspectionDetails.SystemType == 'AMSFarms'/* inspectionDetails.TaskType == "Routine Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms") */ ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmCity) : (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.city)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={inspectionDetails.SystemType == 'AMSFarms' /* inspectionDetails.TaskType == "Routine Farm Inspection" || inspectionDetails.TaskType == "Direct Farm Inspection" || (inspectionDetails.TaskType == "Follow-Up" && inspectionDetails.BusinessActivity == "Agricultural Production Farms" )*/ ? establishmentDraft.region : establishmentDraft.city}
                                        maxLength={props.maxLength}
                                        numberOfLines={props.numberOfLines}
                                        placeholder={''}
                                        keyboardType={props.keyboardType}
                                        onChange={props.onChange}
                                    />
                                </View>
                            </View>
                        }
                        {/* Added instant violation */}
                        <View style={{ flex: 0.2 }} />
                        {InspectorType != 'Animal Inspector' &&

                            <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.sector)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={styles.textInputContainer}>
                                    <TextInputComponent
                                        style={{
                                            height: '75%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }}
                                        isArabic={context.isArabic}
                                        editable={false}
                                        value={establishmentDraft.sector}
                                        placeholder={''}
                                    />
                                </View>

                            </View>
                        }
                    </View>
                    :
                    <View style={{ flex: 5.4, width: '85%', alignSelf: 'center' }}>

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.taskId)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    editable={false}
                                    value={inspectionDetails.TaskId}
                                    onChange={(val) => { }}
                                />

                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.taskType)} </Text>
                            </View>
                            <View style={styles.space} />
                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    editable={false}
                                    value={inspectionDetails.TaskType}
                                    onChange={(val) => { }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.creationDate)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    editable={false}
                                    value={inspectionDetails.CreatedDate}
                                    onChange={(val) => { }}
                                />
                            </View>

                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.businessActivity)} </Text>
                            </View>

                            <View style={styles.space} />

                            <TouchableOpacity
                                style={styles.textInputContainer}
                                onPress={() => {

                                    Alert.alert("", inspectionDetails.BusinessActivity, [

                                        { text: "OK", onPress: () => { } }
                                    ],
                                        { cancelable: false })
                                }}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={inspectionDetails.BusinessActivity != 'null' ? inspectionDetails.BusinessActivity : '-'}
                                    editable={false}
                                    onChange={(val) => { }}
                                />
                            </TouchableOpacity>

                        </View>

                        <View style={{ flex: 0.2, }} />

                        {inspectionDetails.SystemType === 'AMSFarms' ?

<View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

<View style={styles.textContainer}>
    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmStatus)} </Text>
</View>

<View style={styles.space} />

<View style={styles.textInputContainer}>
    <TextInputComponent
        placeholder={''}
        style={{
            height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
        }}
        editable={false}
        value={establishmentDraft.farmStatus}
        onChange={(val) => { }}
    />
</View>

</View>:
                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.subbusinessActivity)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    editable={false}
                                    value={inspectionDetails.BusinessActivity}
                                    onChange={(val) => { }}
                                />
                            </View>

                        </View>
}
                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.description)} </Text>
                            </View>

                            <View style={styles.space} />

                            <TouchableOpacity
                                style={styles.textInputContainer}
                                onPress={() => {
                                    Alert.alert("", inspectionDetails.TaskType == 'Complaints' ? inspectionDetails.Comment : inspectionDetails.Description, [

                                        { text: "OK", onPress: () => { } }
                                    ],
                                        { cancelable: false })
                                }}
                            >
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    onChange={(val) => { }}
                                    editable={false}
                                    value={inspectionDetails.TaskType == 'Complaints' ? inspectionDetails.Comment : inspectionDetails.Description}
                                />
                            </TouchableOpacity>

                        </View>

                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.risk)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    onChange={(val) => { }}
                                    editable={false}
                                    value={inspectionDetails.RiskCategory}

                                />
                            </View>

                        </View>

                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.sheduledDate)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.textInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    onChange={(val) => { }}
                                    editable={false}
                                    value={inspectionDetails.CompletionDate ? moment(inspectionDetails.CompletionDate).format('L') : '-'}

                                />
                            </View>

                        </View>

                    </View>

                }

                <View style={{ flex: 0.2 }} />

                {isClick.estClick ?
                    <React.Fragment >
                        {/* inspectionDetails.SystemType != 'AMSFarms' && */
                            <View style={{ flex: 0.7, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '90%', alignSelf: 'center' }}>
                                {InspectorType != 'Animal Inspector' &&
                                    <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                                        <ButtonComponent
                                            style={{
                                                height: '80%', width: '100%', backgroundColor: 'red',
                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {

                                                establishmentDraft.callToGetContactList(establishmentDraft.licenseCode/* ,inspectionDetails.EstablishmentId  */)
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.contact)}
                                        />
                                    </View>
                                }
                                {/* <View style={{ flex: 0.1 }} />
                            {
                                inspectionDetails.TaskType.toLowerCase() == 'routine inspection' ?
                                    <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                                        <ButtonComponent
                                            style={{
                                                height: '80%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                fetchEfstData()
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.efst)}
                                        />
                                    </View>
                                    : null
                            } */}


                                <View style={{ flex: 0.1 }} />
                                {
                                    (taskStatus == 'Completed') || (taskStatus == 'Failed') ?
                                        null
                                        :

                                        <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                                            {(inspectionDetails.TaskType !== "Direct Holding Inspection" && inspectionDetails.TaskType !== "Routine Holding Inspection") &&
                                                <ButtonComponent
                                                    style={{
                                                        height: '80%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                        textAlign: 'center'
                                                    }}
                                                    isArabic={context.isArabic}
                                                    buttonClick={() => {
                                                        NavigationService.navigate('OnHoldRequest', { title: 'On Hold Request' })
                                                    }}
                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].startInspection.onHoldRequest)}
                                                />
                                            }
                                        </View>
                                }


                                <View style={{ flex: 0.1 }} />

                                {
                                    (taskStatus == 'Completed') || (taskStatus == 'Failed') ?
                                        null
                                        :

                                        <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                                            {
                                                <ButtonComponent
                                                    style={{
                                                        height: '80%', width: '100%', backgroundColor: 'red',
                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                        textAlign: 'center'
                                                    }}
                                                    isArabic={context.isArabic}
                                                    buttonClick={() => {
                                                        // NavigationService.navigate('OnHoldRequest', { title: 'On Hold Request' })
                                                        console.log('inspectionDetails', JSON.stringify(inspectionDetails));
                                                        setMarkerLocation('')

                                                        if (inspectionDetails && inspectionDetails.PlanAlGharbia && inspectionDetails.PlanAlAin) {
                                                            setMarkerLocation(inspectionDetails.PlanAlGharbia + ',' + inspectionDetails.PlanAlAin)
                                                            const url: string = Platform.select({
                                                                ios: "maps:" + inspectionDetails.PlanAlGharbia + ',' + inspectionDetails.PlanAlAin + "?q=" + inspectionDetails.PlanAlGharbia + ',' + inspectionDetails.PlanAlAin,//+ 'label'
                                                                android: "geo:" + inspectionDetails.PlanAlGharbia + ',' + inspectionDetails.PlanAlAin + "?q=" + inspectionDetails.PlanAlGharbia + ',' + inspectionDetails.PlanAlAin//+ 'label'
                                                            });
                                                            console.log('url_Location', url);
                                                            Linking.openURL(url);
                                                        } else {
                                                            setMarkerLocation('')

                                                            Alert.alert("Update Location", "Location is not available for this inspection", [
                                                                {
                                                                    text: "Cancel",
                                                                    onPress: () => { },
                                                                    style: "cancel"
                                                                },
                                                                { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                                            ],
                                                                { cancelable: false })
                                                        }
                                                    }
                                                    }
                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].startInspection.navigate)}
                                                />
                                            }
                                        </View>
                                }
                                <View style={{ flex: 0.1 }} />
                            </View>
                        }
                        {/* {inspectionDetails.TaskType != "Routine Farm Inspection" || inspectionDetails.TaskType != "Direct Farm Inspection" || (inspectionDetails.TaskType != "Follow-Up" && inspectionDetails.BusinessActivity != "Agricultural Production Farms") && */}
                        <View style={{ flex: 0.5, flexDirection: 'row' }} >
                            <View style={{ flex: 0.1 }} />
                            {
                                (taskStatus == 'Completed') || (taskStatus == 'Failed') ?
                                    null
                                    :
                                    ((myTasksDraft.isMyTaskClick == 'myTask') || myTasksDraft.isMyTaskClick == 'OptimizedTask' || (inspectionDetails.TaskType == 'Temporary Routine Inspection')) || (myTasksDraft.isMyTaskClick == 'campaign') ?

                                        <View style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                            <ButtonComponent
                                                style={{
                                                    height: '100%', width: '100%', backgroundColor: 'red',
                                                    borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                    textAlign: 'center'
                                                }}
                                                isArabic={context.isArabic}
                                                buttonClick={() => {
                                                    NavigationService.navigate('RequestForClouser', { title: 'Request For Closure' })
                                                }}
                                                textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].startInspection.requestforClosure)}
                                            />

                                        </View>

                                        : null
                            }

                            <View style={{ flex: 0.1 }} />

                            {
                                (taskStatus == 'Completed') || (taskStatus == 'Failed') ?
                                    null
                                    :
                                    ((myTasksDraft.isMyTaskClick == 'myTask') || myTasksDraft.isMyTaskClick == 'OptimizedTask' || (inspectionDetails.TaskType == 'Temporary Routine Inspection')) || (myTasksDraft.isMyTaskClick == 'campaign') ?

                                        <View style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                            <ButtonComponent
                                                style={{
                                                    height: '100%', width: '100%', backgroundColor: 'red',
                                                    borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                    textAlign: 'center'
                                                }}
                                                isArabic={context.isArabic}
                                                buttonClick={() => {
                                                    NavigationService.navigate('RequestForClouser', { title: 'Suspension Of BA' })
                                                }}
                                                textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].startInspection.suspension)}
                                            />

                                        </View>

                                        : null
                            }
                            <View style={{ flex: 0.1 }} />
                            {
                                myTasksDraft.isMyTaskClick != 'CompletedTask' && InspectorType != 'Animal Inspector' ?
                                    <View style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                        <ButtonComponent
                                            style={{
                                                height: '100%', width: '100%', backgroundColor: 'red',
                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={async () => {

                                                try {

                                                    if (AppState.currentState === "active") {
                                                        try {

                                                            const granted = await PermissionsAndroid.requestMultiple(
                                                                [PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                                                                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                                                                ]
                                                            ).then(async (result) => {

                                                                if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
                                                                    && result['android.permission.ACCESS_FINE_LOCATION'] === 'granted') {

                                                                    RNSettings.getSetting(RNSettings.LOCATION_SETTING).then((result: any) => {
                                                                        if (result == RNSettings.ENABLED) {

                                                                            Geolocation.getCurrentPosition(
                                                                                (position: any) => {
                                                                                    myTasksDraft.setLatitude(position.coords.latitude.toString())
                                                                                    myTasksDraft.setLongitude(position.coords.longitude.toString())
                                                                                    let payload = {
                                                                                        "Longitude": position.coords.longitude.toString(),
                                                                                        "Attrib3": "",
                                                                                        "License": inspectionDetails.LicenseNumber,
                                                                                        "EstSiebelId": establishmentDraft.establishmentId,
                                                                                        "Attrib2": "",
                                                                                        "Latitude": position.coords.latitude.toString(),
                                                                                        "Attrib5": "",
                                                                                        "Attrib4": "",
                                                                                        "Attrib1": ""
                                                                                    }
                                                                                    if (establishmentDraft.establishmentId) {
                                                                                        myTasksDraft.callToUpdateLocation(payload)
                                                                                    }
                                                                                },
                                                                                async (error) => {
                                                                                },
                                                                                {
                                                                                    enableHighAccuracy: false,
                                                                                    timeout: 10000,
                                                                                    maximumAge: 100000,
                                                                                    forceRequestLocation: true,
                                                                                    showLocationDialog: true
                                                                                }
                                                                            );

                                                                        } else {
                                                                            Alert.alert("Turn on Location", "Please turn on location to fetch current location", [
                                                                                {
                                                                                    text: "Cancel",
                                                                                    onPress: () => { },
                                                                                    style: "cancel"
                                                                                },
                                                                                { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                                                            ],
                                                                                { cancelable: false })
                                                                        }
                                                                    });
                                                                    debugger;
                                                                }
                                                                else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'denied'
                                                                    || result['android.permission.ACCESS_FINE_LOCATION']
                                                                    === 'denied') {
                                                                    debugger;
                                                                    setNeverAskLocationPermissionAlert(true);
                                                                }
                                                                else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                                                                    || result['android.permission.ACCESS_FINE_LOCATION']
                                                                    === 'never_ask_again') {
                                                                    debugger;
                                                                    setNeverAskLocationPermissionAlert(true);
                                                                }
                                                            });
                                                        } catch (err) {
                                                            console.warn('exception ::' + err);
                                                        }
                                                    }


                                                } catch (err) {
                                                    console.warn('exception 1::' + err);

                                                }

                                                // setIsModalVisible(true);
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.updateLocation)}
                                        />

                                    </View>
                                    :
                                    null
                            }
                            <View style={{ flex: 0.1 }} />
                        </View>

                        {/* } */}

                        <View style={{ flex: 0.1 }} />

                        {/* Added instant violation */}
                        {/* <View style={{ flex: 0.7, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '100%', alignSelf: 'center',alignItems:'center',justifyContent: 'center', }}>
                            <View style={{ flex: 0.5, flexDirection: 'row', height: '80%',alignItems:'center',justifyContent: 'center', }}>
                                <ButtonComponent
                                    style={{
                                        height: '80%', width: '100%', backgroundColor: 'red',
                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                        textAlign: 'center'
                                    }}
                                    isArabic={context.isArabic}
                                    buttonClick={() => {
                                        //establishmentDraft.callToGetContactList(establishmentDraft.licenseCode)
                                    }}
                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.requestforbasuspention)}
                                />
                            </View>
                            <View style={{ flex: 0.1 }} />
                        </View>
                        */}
                        {/* Added instant violation */}
                    </React.Fragment>
                    :
                    <View style={{ flex: myTasksDraft.isMyTaskClick == 'history' ? 1.1 : 0.9, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignItems: 'center', width: '85%', alignSelf: 'center' }}>

                        {myTasksDraft.isMyTaskClick == 'history' ?

                            <View style={{ flex: 1, justifyContent: 'center', borderRadius: 8, borderWidth: 0.5, borderColor: '#abcfbf', padding: 5 }}>

                                <FlatList
                                    data={inspectionHistoryArray}
                                    contentContainerStyle={{ padding: 5, justifyContent: 'center' }}
                                    columnWrapperStyle={{ flexDirection: context.isArabic ? 'row-reverse' : 'row' }}
                                    initialNumToRender={5}
                                    renderItem={({ item, index }) => {
                                        return (
                                            renderData(item, index)
                                        )
                                    }}
                                    ItemSeparatorComponent={() => (<View style={{ width: 8 }} />)}
                                    numColumns={4}
                                />

                            </View>
                            :
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: '95%', alignSelf: 'center' }}>

                                {
                                    (taskStatus == 'Completed') || (taskStatus == 'Failed') ?

                                        (taskType != "Campaign Inspection") ?

                                            <View style={{ flex: 2, width: '100%', justifyContent: 'center' }}>
                                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center' }}>
                                                    {/* <View style={{ flex: 0.1 }} /> */}

                                                    {
                                                        (taskStatus == 'Completed') ?
                                                            <View style={{ flex: 3, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                                                <ButtonComponent
                                                                    style={{
                                                                        height: '100%', width: '100%', backgroundColor: 'red',
                                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                        textAlign: 'center'
                                                                    }}
                                                                    isArabic={context.isArabic}
                                                                    buttonClick={async () => {
                                                                        let tempInspectionDetail = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask) : {};
                                                                        let temp: any;
                                                                        let time: any;
                                                                        if (tempInspectionDetail.mappingData && tempInspectionDetail.mappingData['0'] && tempInspectionDetail.mappingData['0'].reqResponseArr) {
                                                                            let reqResponseArr = typeof (tempInspectionDetail.mappingData['0'].reqResponseArr) == 'string' && (tempInspectionDetail.mappingData['0'].reqResponseArr != '') ? JSON.parse(tempInspectionDetail.mappingData['0'].reqResponseArr) : {};
                                                                            temp = new Date().valueOf();
                                                                            time = temp - new Date(tempInspectionDetail.CompletionDate).valueOf();
                                                                        }
                                                                        let diff = Math.abs(time) / 1000
                                                                        // alert(diff)
                                                                        if (diff < 20) {
                                                                            ToastAndroid.show("Please wait " + (20 - diff) + " Second", 1000);
                                                                            return;
                                                                        } else {
                                                                            try {

                                                                                const granted = await PermissionsAndroid.requestMultiple(
                                                                                    [PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                                                                                    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                                                                                    ]
                                                                                ).then(async (result) => {

                                                                                    if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'granted'
                                                                                        && result['android.permission.READ_EXTERNAL_STORAGE'] === 'granted') {

                                                                                        myTasksDraft.callToGetInspectionReport();

                                                                                    }
                                                                                    else if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'denied'
                                                                                        || result['android.permission.READ_EXTERNAL_STORAGE']
                                                                                        === 'denied') {
                                                                                        debugger;

                                                                                    }
                                                                                    else if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'never_ask_again'
                                                                                        || result['android.permission.READ_EXTERNAL_STORAGE']
                                                                                        === 'never_ask_again') {
                                                                                        debugger;
                                                                                    }
                                                                                });
                                                                            } catch (err) {
                                                                                console.warn('exception 2::' + err);

                                                                            }
                                                                        }
                                                                    }}
                                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.printSibleReport)}
                                                                />

                                                            </View>
                                                            : null
                                                    }
                                                    <View style={{ flex: 0.1 }} />

                                                    {/* <View style={{ flex: 2, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                                        <ButtonComponent
                                                            style={{
                                                                height: '100%', width: '100%', backgroundColor: 'red',
                                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                textAlign: 'center'
                                                            }}
                                                            isArabic={context.isArabic}
                                                            buttonClick={() => {
                                                                if ((taskType == "Campaign Inspection" && establishmentDraft.establishmentName != "") || taskType != "Campaign Inspection") {
                                                                    setIsModalVisible(true);
                                                                }
                                                                else if ((taskType.toLowerCase() == 'sampling') || (taskType.toLowerCase() == 'condemnation') || (taskType.toLowerCase() == 'detention')) {
                                                                    setIsSampleReportModalVisible(true);
                                                                }
                                                                else {
                                                                    Alert.alert("Please select establishment name")
                                                                }

                                                            }}
                                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.print)}
                                                        />

                                                    </View> */}

                                                    <View style={{ flex: 0.1 }} />

                                                    <View style={{ flex: 3, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                                        <ButtonComponent
                                                            style={{
                                                                height: '100%', width: '100%', backgroundColor: 'red',
                                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                textAlign: 'center'
                                                            }}
                                                            isArabic={context.isArabic}
                                                            buttonClick={() => {
                                                                myTasksDraft.setTaskSubmited(false);


                                                                if (inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Temporary Routine Follow-Up') {
                                                                    myTasksDraft.setLoadingState('Fetching Checklist')
                                                                    NavigationService.navigate('StartInspection', { 'inspectionDetails': inspectionDetails });
                                                                }
                                                                else if (inspectionDetails.TaskType.toLowerCase() == 'closure inspection') {
                                                                    NavigationService.navigate('ClosureInspection');
                                                                }
                                                                else if ((inspectionDetails.TaskType == "Campaign Inspection" && establishmentDraft.establishmentName != "")) {
                                                                    myTasksDraft.setLoadingState('Fetching Checklist')
                                                                    NavigationService.navigate('StartInspection');
                                                                }
                                                                else if (inspectionDetails.TaskType.toLowerCase() == 'sampling') {
                                                                    NavigationService.navigate('Sampling', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.sampling })
                                                                }
                                                                else if (inspectionDetails.TaskType.toLowerCase() == 'condemnation') {
                                                                    NavigationService.navigate('Condemnation', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.condemnation })
                                                                }
                                                                else if (inspectionDetails.TaskType.toLowerCase() == 'detention') {
                                                                    NavigationService.navigate('Detention', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.detention })
                                                                }
                                                                else {
                                                                    if (myTasksDraft.checkListArray == '') {
                                                                        myTasksDraft.setLoadingState('Fetching Checklist')
                                                                    }
                                                                    NavigationService.navigate('StartInspection');
                                                                }
                                                                // setIsModalVisible(true);
                                                            }}
                                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.viewChecklist)}
                                                        />
                                                    </View>

                                                    <View style={{ flex: 0.1 }} />

                                                </View>
                                                {/* {
                                                    inspectionDetails.TaskStatus == 'Failed' ? */}
                                                <View style={{ flex: 0.1 }} />
                                                {/* :
                                                        null
                                                } */}
                                                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center' }}>

                                                    {/* {
                                                        inspectionDetails.TaskStatus == 'Failed' ? */}
                                                    <View style={{ flex: 3, height: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                                        <ButtonComponent
                                                            style={{
                                                                height: '100%', width: '100%', backgroundColor: 'red',
                                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                textAlign: 'center'
                                                            }}
                                                            isArabic={context.isArabic}
                                                            buttonClick={async () => {

                                                                try {

                                                                    const granted = await PermissionsAndroid.requestMultiple(
                                                                        [PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                                                                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                                                                        ]
                                                                    ).then((result) => {

                                                                        if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'granted'
                                                                            && result['android.permission.READ_EXTERNAL_STORAGE'] === 'granted') {
                                                                            myTasksDraft.setState('pending');
                                                                            myTasksDraft.setLoadingState('Reporting Task');
                                                                            let taskDetails = RealmController.getTaskIsAck(realm, TaskSchema.name, myTasksDraft.taskId);
                                                                            taskDetails = (taskDetails['0']);

                                                                            let arrayTemp = RealmController.getbase64ListForTaskId(realm, myTasksDraft.taskId)
                                                                            let base64TEmp = (arrayTemp['0']);

                                                                            let checklistTemp = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, myTasksDraft.taskId)
                                                                            let checklist = (checklistTemp['0']);


                                                                            let temp = {
                                                                                inspectionDetails: taskDetails,
                                                                                imageBase64: base64TEmp,
                                                                                checklist: checklist,
                                                                                attachmentReqqRes: ""
                                                                            }

                                                                            var path = DownloadDirectoryPath + '/' + myTasksDraft.taskId + "_ReportTask.json";

                                                                            let submitFlag = false;
                                                                            try {
                                                                                let loginData = RealmController.getLoginData(realm, LoginDetailsSchema.name);
                                                                                loginData = loginData[0] ? loginData[0] : {};

                                                                                writeFile(path, JSON.stringify(temp), 'utf8')
                                                                                    .then((success) => {
                                                                                        readFile(path, 'base64').then(async (success) => {
                                                                                            myTasksDraft.callToReportThisTask(success);

                                                                                        })
                                                                                    })
                                                                                    .catch((err) => {
                                                                                        // self.state = 'done';
                                                                                    });
                                                                            }
                                                                            catch (e) {
                                                                            }

                                                                        }
                                                                        else if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'denied'
                                                                            || result['android.permission.READ_EXTERNAL_STORAGE']
                                                                            === 'denied') {
                                                                            debugger;

                                                                        }
                                                                        else if (result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'never_ask_again'
                                                                            || result['android.permission.READ_EXTERNAL_STORAGE']
                                                                            === 'never_ask_again') {
                                                                            debugger;
                                                                        }
                                                                    });
                                                                } catch (err) {
                                                                    console.warn('exception3 ::' + err);
                                                                }

                                                                // setIsModalVisible(true);
                                                            }}
                                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.reportThisTask)}
                                                        />

                                                    </View>
                                                    {/* :
                                                            null
                                                    } */}

                                                    <View style={{ flex: 0.1 }} />

                                                    <View style={{ flex: 3, height: '60%', alignItems: 'center', justifyContent: 'center' }}>

                                                    </View>

                                                    <View style={{ flex: 0.1 }} />

                                                </View>

                                            </View>
                                            :
                                            null
                                        // <View style={{ flex: 3, height: '60%', alignItems: 'center', justifyContent: 'center' }}>

                                        //     <ButtonComponent
                                        //         style={{
                                        //             height: '100%', width: '100%', backgroundColor: 'red',
                                        //             borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                        //             textAlign: 'center'
                                        //         }}
                                        //         isArabic={context.isArabic}
                                        //         buttonClick={() => {
                                        //             myTasksDraft.callToReportThisTask()
                                        //             // setIsModalVisible(true);
                                        //         }}
                                        //         textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                        //         buttonText={(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.reportThisTask)}
                                        //     />


                                        // </View>
                                        :
                                        <React.Fragment >

                                            {
                                                isAcknowledge ?
                                                    <>
                                                        <View style={{ flex: 1, paddingBottom: 5, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center' }}>
                                                            <View style={{ flex: 0.1 }} />

                                                            <View style={{ flex: 3, height: myTasksDraft.isMyTaskClick == 'tempPermit' ? '90%' : '90%', alignItems: 'center', justifyContent: 'center' }}>

                                                                <ButtonComponent
                                                                    style={{
                                                                        height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                        textAlign: 'center'
                                                                    }}
                                                                    isArabic={context.isArabic}
                                                                    buttonClick={async () => {
                                                                        try {

                                                                            if (AppState.currentState === "active") {

                                                                                try {

                                                                                    const granted = await PermissionsAndroid.requestMultiple(
                                                                                        [PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                                                                                        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                                                                                        ]
                                                                                    ).then(async (result) => {

                                                                                        if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
                                                                                            && result['android.permission.ACCESS_FINE_LOCATION'] === 'granted') {

                                                                                            RNSettings.getSetting(RNSettings.LOCATION_SETTING).then((result: any) => {
                                                                                                if (result == RNSettings.ENABLED) {

                                                                                                    Geolocation.getCurrentPosition(
                                                                                                        (position: any) => {
                                                                                                            actionDraft.setLatitude(position.coords.latitude.toString())
                                                                                                            actionDraft.setLongitude(position.coords.longitude.toString())
                                                                                                            NavigationService.navigate('Action', { 'inspectionDetails': inspectionDetails })

                                                                                                        },
                                                                                                        async (error) => {
                                                                                                        },
                                                                                                        {
                                                                                                            enableHighAccuracy: false,
                                                                                                            timeout: 10000,
                                                                                                            maximumAge: 100000,
                                                                                                            forceRequestLocation: true,
                                                                                                            showLocationDialog: true
                                                                                                        }
                                                                                                    );

                                                                                                } else {
                                                                                                    Alert.alert("Turn on Location", "Please turn on location to fetch current location", [
                                                                                                        {
                                                                                                            text: "Cancel",
                                                                                                            onPress: () => { },
                                                                                                            style: "cancel"
                                                                                                        },
                                                                                                        { text: "OK", onPress: () => AndroidOpenSettings.locationSourceSettings() }
                                                                                                    ],
                                                                                                        { cancelable: false })
                                                                                                }
                                                                                            });
                                                                                            debugger;
                                                                                        }
                                                                                        else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'denied'
                                                                                            || result['android.permission.ACCESS_FINE_LOCATION']
                                                                                            === 'denied') {
                                                                                            debugger;
                                                                                            setNeverAskLocationPermissionAlert(true);
                                                                                        }
                                                                                        else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                                                                                            || result['android.permission.ACCESS_FINE_LOCATION']
                                                                                            === 'never_ask_again') {
                                                                                            debugger;
                                                                                            setNeverAskLocationPermissionAlert(true);
                                                                                        }
                                                                                    });
                                                                                } catch (err) {
                                                                                    console.warn('exception ::' + err);
                                                                                }
                                                                            }


                                                                        } catch (err) {
                                                                            console.warn('exception 1::' + err);

                                                                        }
                                                                    }}
                                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.action)}
                                                                />

                                                            </View>


                                                            {/* Added instant violation *******/}


                                                            <View style={{ flex: 0.1 }} />



                                                            <View style={{ flex: 3, height: myTasksDraft.isMyTaskClick == 'tempPermit' ? '90%' : '90%', alignItems: 'center', justifyContent: 'center' }}>

                                                                <ButtonComponent
                                                                    style={{
                                                                        height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                        textAlign: 'center'
                                                                    }}
                                                                    isArabic={context.isArabic}
                                                                    buttonClick={async () => {
                                                                        try {
                                                                            NavigationService.navigate('InspectionList')



                                                                        } catch (err) {

                                                                        }
                                                                    }}
                                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                    buttonText={(inspectionDetails.TaskType.toLowerCase() == 'final fsms audit inspection') ? (Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.audithistory) : (Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.inspectionhistory)}
                                                                />

                                                            </View>

                                                            {/* Apologies Button RO */}

                                                            <View style={{ flex: 0.1 }} />
                                                            {myTasksDraft.isMyTaskClick == 'OptimizedTask' &&
                                                                <View style={{ flex: 3, height: myTasksDraft.isMyTaskClick == 'tempPermit' ? '90%' : '90%', alignItems: 'center', justifyContent: 'center' }}>

                                                                    <ButtonComponent
                                                                        style={{
                                                                            height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                            borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                            textAlign: 'center'
                                                                        }}
                                                                        isArabic={context.isArabic}
                                                                        buttonClick={async () => {
                                                                            try {
                                                                                console.log('apologies',);
                                                                                NavigationService.navigate('Apologies', { 'inspectionDetails': inspectionDetails, 'scheduleId': props.route.params.inspectionDetails.scheduleId })

                                                                            } catch (err) {

                                                                            }
                                                                        }}
                                                                        textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                        buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.apologies)}
                                                                    />

                                                                </View>
                                                            }
                                                            {/* Apologies Button RO */}

                                                            {/* Added instant violation ******/}
                                                            <View style={{ flex: 0.1 }} />














                                                            {
                                                                inspectionDetails?.LicenseCode && ((taskType.toLowerCase() == 'routine inspection') || (taskType.toLowerCase() == 'temporary routine inspection')) ?
                                                                    <View style={{ flex: 3, height: myTasksDraft.isMyTaskClick == 'tempPermit' ? '90%' : '90%', alignItems: 'center', justifyContent: 'center' }}>

                                                                        <ButtonComponent
                                                                            style={{
                                                                                height: '100%', width: '100%', backgroundColor: "#ffd700",
                                                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                                textAlign: 'center'
                                                                            }}
                                                                            golive={true}
                                                                            isArabic={context.isArabic}
                                                                            buttonClick={() => {
                                                                                goLiveClicked();
                                                                            }}
                                                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: "#000000" }}
                                                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.goLive)}
                                                                        />
                                                                        {
                                                                            AppVersion === "1.0.4" && ((taskType.toLowerCase() == 'routine inspection') || (taskType.toLowerCase() == 'temporary routine inspection')) ?
                                                                                <ButtonComponent
                                                                                    style={{
                                                                                        height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                                        borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                                        textAlign: 'center'
                                                                                    }}
                                                                                    // golive={true}
                                                                                    isArabic={context.isArabic}
                                                                                    buttonClick={() => {
                                                                                        Alert.alert('', 'Do you want to delete checklist.', [
                                                                                            {
                                                                                                text: "Ok",
                                                                                                onPress: () => {
                                                                                                    setShowDeleteClecklist(true)
                                                                                                },
                                                                                                style: "cancel"
                                                                                            },
                                                                                            {
                                                                                                text: "Cancle", onPress: () => {
                                                                                                }
                                                                                            }
                                                                                        ],
                                                                                            { cancelable: false })
                                                                                    }}
                                                                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: "#000000" }}
                                                                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.deleteCheck)}
                                                                                />
                                                                                :
                                                                                null
                                                                        }


                                                                    </View>
                                                                    :
                                                                    null
                                                            }

                                                            <View style={{ flex: 0.1 }} />

                                                            {/* <View style={{ flex: 3, height: '50%', alignItems: 'center', justifyContent: 'center' }}>

                                        <ButtonComponent
                                            style={{
                                                height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                myTasksDraft.callToGetAcknowlege(myTasksDraft.taskId);
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.acknowledge)}
                                        />

                                    </View> */}

                                                        </View>


                                                        <View style={{ flex: 1, width: '100%', height: myTasksDraft.isMyTaskClick == 'tempPermit' ? '90%' : '50%', alignItems: 'center', justifyContent: 'center' }}>

                                                            <ButtonComponent
                                                                style={{
                                                                    height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                    borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                    textAlign: 'center'
                                                                }}
                                                                isArabic={context.isArabic}
                                                                buttonClick={() => {
                                                                    // callToGetBA();
                                                                    myTasksDraft.setIsAlertApplicableToCurrentEst(false)
                                                                    myTasksDraft.setTaskSubmited(false);
                                                                    if (inspectionDetails.TaskType.toLowerCase() == 'routine inspection' || inspectionDetails.TaskType.toLowerCase() == 'zadna rating inspection' || inspectionDetails.TaskType == 'Follow-Up' || inspectionDetails.TaskType == 'Temporary Routine Follow-Up' || inspectionDetails.TaskType.toLowerCase() == 'direct food poisoning' || inspectionDetails.TaskType == ('Food Poisoning')/* .toLowerCase().includes('food') */
                                                                        || inspectionDetails.TaskType.toLowerCase() == 'complaints' || inspectionDetails.TaskType.toLowerCase() == 'temporary routine inspection' || inspectionDetails.TaskType.toLowerCase() == 'direct inspection') {

                                                                        if (myTasksDraft.isAlertApplicableNoToAll) {

                                                                            /* comment RO start */
                                                                            sendPositionLatLang();
                                                                            /* comment RO end */

                                                                            setNavigateToStartInspection(true)

                                                                        }
                                                                        else {

                                                                            if (foodAlertResponse.length && !myTasksDraft.isAlertApplicable && myTasksDraft.isMyTaskClick != 'CompletedTask') {
                                                                                /* comment RO start */
                                                                                sendPositionLatLang();
                                                                                /* comment RO end */
                                                                                setShowFoodAlert(true);

                                                                            }
                                                                            else {
                                                                                /* comment RO start */
                                                                                sendPositionLatLang();
                                                                                /* comment RO end */

                                                                                setNavigateToStartInspection(true)

                                                                            }
                                                                        }
                                                                    }
                                                                    else if (inspectionDetails.TaskType.toLowerCase() == 'sampling') {
                                                                        NavigationService.navigate('Sampling', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.sampling })
                                                                    }
                                                                    else if (inspectionDetails.TaskType.toLowerCase() == 'condemnation') {
                                                                        NavigationService.navigate('Condemnation', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.condemnation })
                                                                    }
                                                                    else if (inspectionDetails.TaskType.toLowerCase() == 'detention') {
                                                                        NavigationService.navigate('Detention', { title: Strings[context.isArabic ? 'ar' : 'en'].startInspection.detention })
                                                                    }
                                                                    else {
                                                                        sendPositionLatLang();
                                                                        setNavigateToStartInspection(true)
                                                                    }

                                                                }}
                                                                textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                buttonText={(inspectionDetails.TaskType.toLowerCase() == 'final fsms audit inspection') ? (Strings[context.isArabic ? 'ar' : 'en'].startInspection.startaudit) : (Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.startInpection)}
                                                            />

                                                        </View>


                                                        <View style={{ flex: 0.1 }} />
                                                    </>
                                                    :
                                                    <View style={{ flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' }}>

                                                        <ButtonComponent
                                                            style={{
                                                                height: '60%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                textAlign: 'center'
                                                            }}
                                                            isArabic={context.isArabic}
                                                            buttonClick={() => {
                                                                myTasksDraft.callToGetAcknowlege(myTasksDraft.taskId);
                                                            }}
                                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.acknowledge)}
                                                        />

                                                    </View>
                                            }

                                            {
                                                myTasksDraft.isMyTaskClick == 'tempPermit' ?
                                                    <View style={{ flex: 0.1 }} />
                                                    :
                                                    null
                                            }

                                            {
                                                (myTasksDraft.isMyTaskClick == 'tempPermit' && InspectorType != 'Animal Inspector') ?
                                                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center' }}>
                                                        <View style={{ flex: 0.1 }} />

                                                        <View style={{ flex: 3, height: '90%', alignItems: 'center', justifyContent: 'center' }}>

                                                            <ButtonComponent
                                                                style={{
                                                                    height: '100%', width: '100%', backgroundColor: fontColor.ButtonBoxColor,
                                                                    borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                                                    textAlign: 'center'
                                                                }}
                                                                isArabic={context.isArabic}
                                                                buttonClick={shwSrDetails}
                                                                textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.details)}
                                                            />

                                                        </View>

                                                        <View style={{ flex: 0.1 }} />

                                                        <View style={{ flex: 3, height: '50%', alignItems: 'center', justifyContent: 'center' }}>

                                                        </View>

                                                        <View style={{ flex: 0.1 }} />

                                                        <View style={{ flex: 2.8, height: '50%', alignItems: 'center', justifyContent: 'center' }}>

                                                        </View>

                                                        <View style={{ flex: 0.1 }} />

                                                    </View>
                                                    : null
                                            }

                                        </React.Fragment >
                                }
                            </View>

                        }
                    </View>

                }

                <BottomComponent isArabic={context.isArabic} />

            </ImageBackground>

        </SafeAreaView >

    )
}

const styles = StyleSheet.create({
    textModal: {
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        position: 'absolute',
        // height: HEIGHT * 0.50,
        width: WIDTH * 0.85,
        // borderRadius: 15,
        //marginTop: 200,
        // backgroundColor: '#003a5d',
        backgroundColor: 'white',
        borderRadius: 5,
        zIndex: 8
    },
    alerttext: {
        fontSize: 18,
        paddingTop: '5%',
        paddingRight: '5%',
        paddingLeft: '5%',
        paddingBottom: '5%',
        // textAlign: 'justify',
        // marginBottom: '5%',
        fontWeight: 'bold',
        color: 'white'
    },
    confirmMsg: {
        paddingTop: '5%',
        paddingRight: '5%',
        paddingLeft: '5%',
        paddingBottom: '5%',
        fontSize: 15,
        color: 'black',
    },
    buttonOkText: {
        justifyContent: 'center',
        alignItems: 'flex-end',
        fontSize: 17
    },
    textContainer: {
        flex: 0.4,
        justifyContent: 'center'
    },
    space: {
        flex: 0.0,
    },
    textInputContainer: {
        flex: 0.6,
        justifyContent: "center"
    },
    text: {
        fontSize: 12,
        textAlign: 'center',
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        //fontFamily: fontFamily.textFontFamily
    },
    container: {
        padding: 10,
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
    menuOptions: {
        padding: 10,
    },
    menuTrigger: {
        padding: 5,
    }
});

export default observer(EstablishmentDetails);

