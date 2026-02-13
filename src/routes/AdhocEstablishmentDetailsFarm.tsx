import React, { useState, useEffect, useContext, useRef } from 'react';
import { Image, View, ScrollView, FlatList, BackHandler, StyleSheet, SafeAreaView, Alert, TouchableOpacity, Text, ImageBackground, Dimensions, ToastAndroid } from "react-native";
import BottomComponent from '../components/BottomComponent';
import Header from '../components/Header';
import ButtonComponent from '../components/ButtonComponent';
import TextInputComponent from '../components/TextInputComponent';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor } from '../config/config';
import Strings from '../config/strings';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import NavigationService from '../services/NavigationService';
import Dropdown from '../components/dropdown';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject"
import { RealmController } from '../database/RealmController';
import TaskSchema from '../database/TaskSchema';
import LoginSchema from '../database/LoginSchema';
let realm = RealmController.getRealmInstance();
import Spinner from 'react-native-loading-spinner-overlay';
import { useIsFocused } from '@react-navigation/native';
let moment = require('moment');
import LOVSchema from '../database/LOVSchema';
import EstablishmentSchema from '../database/EstablishmentSchema';

const AdhocEstablishmentDetailsFarm = (props: any) => {
    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    const context = useContext(Context);
    const isFocused = useIsFocused();
    let dropdownRef1 = useRef(null);
    let dropdownRef2 = useRef(null);
    let dropdownRef3 = useRef();
    let dropdownRef4 = useRef(null);
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);
    const [inspectionDetails, setInspectionDetails] = useState(Object());
    const [farmArray, setFarmArray] = useState(Array());

    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel,
        adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel, loginDraft: rootStore.loginModel, establishmentDraft: rootStore.establishmentModel, adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel,
        adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, documantationDraft: rootStore.documentationAndReportModel
    })
    const { myTasksDraft, adhocTaskEstablishmentDraft, loginDraft, establishmentDraft, adhocTaskFarmdetailsDraft, adhocTaskEstablishmentDetailsDraft, documantationDraft } = useInject(mapStore)

    const establishmentHistoryArray = [
        { image: require('./../assets/images/History/ServiceRequest.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.serviceRequest, code: 'serviceRequest' },
        { image: require('./../assets/images/History/Violation.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.violation, code: 'violation' },
        // InspectorType == 'Food Inspector'&&
        { image: require('./../assets/images/History/VehicleDetail.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.vehicleDetails, code: 'vehicleDetail' },
        { image: require('./../assets/images/History/Inspection.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.inspection, code: 'Inspection' },

    ]

    // const unitArr = [
    //     { type: 'Direct Inspection', value: 'Direct Inspection' },
    //     //  { type: 'Direct Farm Inspection', value: 'Direct Farm Inspection' },
    //     { type: 'Bazar Inspection', value: 'Bazar Inspection' },
    //     { type: 'Sampling', value: 'Sampling' },
    //     { type: 'Condemnation', value: 'Condemnation' },
    //     { type: 'Detention', value: 'Detention' },
    //     { type: 'Direct LM. Biosecurity', value: 'Direct LM. Biosecurity' },
    //     { type: 'Direct S. Biosecurity', value: 'Direct S. Biosecurity' },
    //     { type: 'Direct Controller Observation', value: 'Direct Controller Observation' },
    // ]
    const unitArr = [
        { type: 'Direct Farm Inspection', value: 'Direct Farm Inspection' },
    ]

    const [clickedItemArray, setClickedItemArray] = useState(Object());
    const [businessActivityArray, setBusinessActivityArray] = useState(Array());
    const [bazarNameArray, setBazarNameArray] = useState(Array());
    const [subBusinessActivityArray, setsubBusinessActivityArray] = useState(Array());
    const [address, setAddress] = useState("");
    const [riskCategory, setRiskCategory] = useState("");
    const [hasBAActivity, setHasActivity] = useState(false);
    const [BASuccessFlag, setBASuccessFlag] = useState(false);
    const [isCampaign, setIsCampaign] = useState(false);
    const [isButtonClick, setIsButtonClick] = useState(false);
    const [spinner, setSpinner] = useState(false);



    useEffect(() => {
        if (!BASuccessFlag && !hasBAActivity) {
            let tempArray: any = [];
            if ((adhocTaskEstablishmentDraft.getSelectedItem() &&
                adhocTaskEstablishmentDraft.getSelectedItem() != "")) {

                tempArray.push(JSON.parse(adhocTaskEstablishmentDraft.getSelectedItem()))

                setSpinner(true)
                myTasksDraft.setState('pending');
                myTasksDraft.setLoadingState('Fetching BA');
                myTasksDraft.callToGetBAApi(JSON.parse(adhocTaskEstablishmentDraft.clikedItem), false);
            }
        }

    }, [isFocused]);

    const FetchBa = () => {
        if ((adhocTaskEstablishmentDraft.getSelectedItem() &&
            adhocTaskEstablishmentDraft.getSelectedItem() != "")) {
            let tempArray: any = [];

            tempArray.push(JSON.parse(adhocTaskEstablishmentDraft.getSelectedItem()))


            bussinessactivivyData()
            myTasksDraft.setState('pending');
            myTasksDraft.setLoadingState('Fetching BA');
            myTasksDraft.callToGetBAApi(JSON.parse(adhocTaskEstablishmentDraft.clikedItem), false);
            setSpinner(true)
        }
    }

    useEffect(() => {

        debugger;
        try {
            let tempArray: any = [];
            if (unitArr[0].value) {
                adhocTaskEstablishmentDetailsDraft.setTaskType(unitArr[0].value)
            }

            if (adhocTaskEstablishmentDraft.clikedItem != '') {
                let tempA = JSON.parse(adhocTaskEstablishmentDraft.clikedItem)
                let tempAddress: any = (tempA.addressObj && (tempA.addressObj != '')) ? (JSON.parse(tempA.addressObj) && JSON.parse(tempA.addressObj).length ? JSON.parse(tempA.addressObj)[0] : {}) : {}
                // let tempAddress: any = temp.EstablishmentAddress[0]
                adhocTaskEstablishmentDetailsDraft.setLicenseNumber(tempA.LicenseCode ? tempA.LicenseCode : '')
                adhocTaskEstablishmentDetailsDraft.setAccountType(tempA.AccountType ? tempA.AccountType : '')
                adhocTaskEstablishmentDetailsDraft.setLicenseStartDate(tempA.LicenseRegDate ? tempA.LicenseRegDate : '')
                adhocTaskEstablishmentDetailsDraft.setLicenseEndDate(tempA.LicenseExpiryDate ? tempA.LicenseExpiryDate : "")
                adhocTaskEstablishmentDetailsDraft.setAddress1(tempAddress.AddressLine1 ? tempAddress.AddressLine1 : "")
                adhocTaskEstablishmentDetailsDraft.setAddress2(tempAddress.AddressLine2 ? tempAddress.AddressLine2 : "")
                adhocTaskEstablishmentDetailsDraft.setCity(tempA.City ? tempA.City : '')
                setAddress((tempAddress.AddressLine1 ? tempAddress.AddressLine1 : "") + " " + (tempAddress.AddressLine2 ? tempAddress.AddressLine2 : "") + " " + (tempAddress.PostalCode ? tempAddress.PostalCode : "") + " " + (tempAddress.City ? tempAddress.City : "") + " " + (tempAddress.State ? tempAddress.State : "") + " " + (tempAddress.Country ? tempAddress.Country : ""))
                tempArray.push(tempA)
                setClickedItemArray(tempA)
                // myTasksDraft.setState('pending')
                // myTasksDraft.setLoadingState('Fetching Missing EstblishmentDetails')
                // establishmentDraft.callToAccountSyncService(JSON.parse(adhocTaskEstablishmentDraft.clikedItem).LicenseNumber, context.isArabic,true);
                // myTasksDraft.setLoadingState('')
            }
            myTasksDraft.setState('done');
            adhocTaskEstablishmentDetailsDraft.setState('done')
            if ((adhocTaskEstablishmentDraft.getSelectedItem() &&
                adhocTaskEstablishmentDraft.getSelectedItem() != "")) {

                myTasksDraft.setState('pending');
                myTasksDraft.setLoadingState('Fetching BA');
                myTasksDraft.callToGetBAApi(JSON.parse(adhocTaskEstablishmentDraft.clikedItem), false);
                setSpinner(true)
            }

            let bazarNameData = RealmController.getLovDataByKey(realm, LOVSchema.name, 'ADFCA_BAZAR_NAME'), bazarNameArr = [];

            for (let indexBazarName = 0; indexBazarName < bazarNameData.length; indexBazarName++) {
                const element = bazarNameData[indexBazarName];
                bazarNameArr.push({ type: element.Value, value: element.Value })
            }
            setBazarNameArray(bazarNameArr)
            // }
        } catch (error) {
        }

    }, [])

    useEffect(() => {
        debugger;
        try {


            if (((myTasksDraft.bastate == "getBASuccess"))) {
                myTasksDraft.setLoadingState('')
                setBASuccessFlag(true)
                setBusinessActivityArray(myTasksDraft.businessActivityArray != '' ? JSON.parse(myTasksDraft.businessActivityArray) : [])
                setSpinner(false)

            }
            else {
                setSpinner(false)
            }
        } catch (error) {

        }

    }, [myTasksDraft.bastate])

    useEffect(() => {

        try {

            if (adhocTaskFarmdetailsDraft.getState() == "adhocSuccess") {
                if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation') {
                    myTasksDraft.setState('pending')
                }
                else {
                }


                if (adhocTaskEstablishmentDetailsDraft.taskType == 'Sampling') {
                    NavigationService.navigate('Sampling', { title: 'Sampling' });
                }
                else if (adhocTaskEstablishmentDetailsDraft.taskType == 'Condemnation') {
                    NavigationService.navigate('Condemnation', { title: 'Condemnation' });
                }
                else if (adhocTaskEstablishmentDetailsDraft.taskType == 'Detention') {
                    NavigationService.navigate('Detention', { title: 'Detention' });
                }
                else {
                    if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection' ||
                        adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                        adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                        adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation' ||
                        adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity'
                        || adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                        adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation') {

                        if (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'bazar inspection' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') {
                            let taskData = RealmController.getLovDataByKey(realm, LOVSchema.name, 'ADFCA_BAZAR_TASK_ID'), taskIdArray = [];
                            if (taskData && taskData['0']) {
                                let TaskId = (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity' ||
                                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') ? adhocTaskEstablishmentDetailsDraft.taskId : taskData['0'].Value;
                                myTasksDraft.setTaskId(TaskId);
                                myTasksDraft.callToGetAssessment(context.isArabic ? 'AR' : 'ENU', TaskId, adhocTaskEstablishmentDetailsDraft.taskId);
                            }
                            else {
                                Alert.alert('', 'no checklist');
                            }
                        }
                    }
                    else {

                        if (myTasksDraft.checkliststate == "checklistLength") {
                            let obj: any = {};
                            obj.checkList = myTasksDraft.checkListArray;
                            obj.taskId = adhocTaskFarmdetailsDraft.taskId;
                            obj.timeElapsed = '';
                            obj.timeStarted = '';

                            RealmController.addCheckListInDB(realm, obj, () => {
                                adhocTaskFarmdetailsDraft.callToScheduleTaskDetails()
                            });
                        }
                    }
                }
            }
            else if (adhocTaskFarmdetailsDraft.getState() == "scheduleTaskSuccess") {
                myTasksDraft.setState('pending')

                if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') {
                    let taskData = RealmController.getLovDataByKey(realm, LOVSchema.name, 'ADFCA_BAZAR_TASK_ID'), taskIdArray = [];

                    if (taskData && taskData['0']) {
                        let TaskId = (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                            adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') ? adhocTaskEstablishmentDetailsDraft.taskId : taskData['0'].Value;
                        myTasksDraft.setTaskId(TaskId);
                        myTasksDraft.callToGetAssessment(context.isArabic ? 'AR' : 'ENU', TaskId, adhocTaskEstablishmentDetailsDraft.taskId);
                    }
                    else {
                        Alert.alert('', 'no checklist');
                    }
                }
                else {
                    setSpinner(false)
                    NavigationService.navigate('EstablishmentDetails', { 'inspectionDetails': inspectionDetails, 'flag': true });
                }
            }
        } catch (e) {
        }

    }, [adhocTaskFarmdetailsDraft.state])

    useEffect(() => {
        if (myTasksDraft.createAdhoc) {

            let tempObj = {
                Description: adhocTaskEstablishmentDetailsDraft.businessActivity,
                BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                TaskType: 'Direct Inspection'
            }

            if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity'
                || adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') {

                if (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'bazar inspection' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity'
                    || adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                    adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') {
                    adhocTaskEstablishmentDetailsDraft.callToAdhocInspection(loginDraft.getUsername())
                }
            }
            else {
                myTasksDraft.setState('pending')
                myTasksDraft.setLoadingState('Fetching Checklist')
                //myTasksDraft.callToGetChecklistApi(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
                myTasksDraft.callToGetChecklistApiNew(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
            }
        }
    }, [myTasksDraft.createAdhoc])

    useEffect(() => {
        if ((myTasksDraft.getState() == "getAssessmentSuccess")) {
            if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection') {
            }

            myTasksDraft.setHistoryChecklist(false);
            myTasksDraft.setLoadingState('')

            if (adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'bazar inspection' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct lm. biosecurity' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct s. biosecurity' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine lm. biosecurity'
                || adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine s. biosecurity' ||

                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'routine controller observation' ||
                adhocTaskEstablishmentDetailsDraft.taskType.toLowerCase() == 'direct controller observation') {
                setSpinner(false)

                NavigationService.navigate('EstablishmentDetails', { 'inspectionDetails': inspectionDetails, 'flag': true });
            }

        }
        else if (myTasksDraft.state == 'error') {
            setSpinner(false);
        }
    }, [myTasksDraft.state]);

    useEffect(() => {
        if ((myTasksDraft.noCheckList == "NocheckListAvailable")) {
            setSpinner(false);
        }
    }, [myTasksDraft.noCheckList]);

    useEffect(() => {
        if (myTasksDraft.checkliststate == "checklistLength") {
            adhocTaskEstablishmentDetailsDraft.setState('pending');
            myTasksDraft.setHistoryChecklist(false);
            myTasksDraft.setLoadingState('')
            adhocTaskFarmdetailsDraft.callToAdhocInspectionFarm()

        }

    }, [myTasksDraft.checkliststate]);



    let tempArray: any = []
    useEffect(() => {
        debugger;
        let temp = adhocTaskFarmdetailsDraft.farmResponse != '' ? JSON.parse(adhocTaskFarmdetailsDraft.farmResponse) : [];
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
    const splitDate = (date: any) => {
        let tempDate1 = '';
        if (date && date != "") {
            let tempDate = date.split("-")
            tempDate1 = tempDate;//[0].split("-")
        }
        return tempDate1;
    }

    const renderData = (item: any, index: number) => {
        return (
            <TouchableOpacity
                onPress={() => {
                    if (item.code == 'serviceRequest') {
                        NavigationService.navigate('ServiceRequstList')
                    }
                    if (item.code == 'violation') {
                        NavigationService.navigate('ViolationList')
                    }
                    if (item.code == 'vehicleDetail') {
                        NavigationService.navigate('VehicleDetails')
                    }
                    if (item.code == 'Inspection') {
                        NavigationService.navigate('InspectionList')
                    }
                }}
                style={{
                    flex: 1, justifyContent: 'center', alignItems: 'flex-end',
                    width: '100%', borderColor: 'transparent'
                }}>

                <View style={{ flex: 0.5, width: '100%', alignItems: 'center' }}>
                    <Image style={{ transform: [{ rotateY: props.isArabic ? '180deg' : '0deg' }] }}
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

    const placeArr = [
        { type: 'Burning Area', value: 'Burning Area' },
        { type: 'In Site', value: 'In Site' },
    ]

    const reasonsArr = [
        { type: 'Damaged', value: 'Damaged' },
        { type: 'Expired', value: 'Expired' },
        { type: 'Non-Compliant', value: 'Non-Compliant' },
    ]

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>

                <Spinner
                    visible={((myTasksDraft.state == 'pending')) ? true : false}
                    textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />
                <Spinner
                    visible={spinner}
                    textContent={myTasksDraft.loadingState != '' ? myTasksDraft.loadingState : 'Loading...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />
                <Spinner
                    visible={adhocTaskEstablishmentDetailsDraft.state == 'pending' ? true : false}
                    textContent={adhocTaskEstablishmentDetailsDraft.loadingState != '' ? adhocTaskEstablishmentDetailsDraft.loadingState : 'Loading...'}
                    // textContent={'Loading...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
                />

                <View style={{ flex: 1.5 }}>
                    <Header adhocestDetails={true} isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.6 }}>
                    <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 1.2 : 0.9 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 0.8 : 1.2, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 16, fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily }}>{(myTasksDraft.isMyTaskClick == 'History' ? Strings[context.isArabic ? 'ar' : 'en'].history.history : Strings[context.isArabic ? 'ar' : 'en'].adhocTask.adhocTask)}</Text>
                        </View>
                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 1.2 : 0.9 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>
                    </View>
                </View>

                <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>

                    <Text style={{ color: '#5C666F', textAlign: 'center', fontSize: 13, fontWeight: 'bold' }}>{farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-'}</Text>

                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 0.4, backgroundColor: '#abcfbe', flexDirection: 'row', width: '80%', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>

                    <Text style={{ color: '#5C666F', textAlign: 'center', fontSize: 13, fontWeight: 'bold' }}>{Strings[context.isArabic ? 'ar' : 'en'].adhocTask.farmdetails}</Text>

                </View>

                <View style={{ flex: 0.2 }} />


                <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 4.6 : 5, width: '80%', alignSelf: 'center' }}>

                    <ScrollView style={{ flex: 1 }}>

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmCenter)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    editable={false}
                                    value={farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-'}
                                    onChange={(val: string) => {
                                        adhocTaskEstablishmentDetailsDraft.setEstablishmentName(val)
                                    }}
                                />

                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmNo)} </Text>
                            </View>
                            <View style={styles.space} />
                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.FarmNumber ? farmArray[0]?.FarmNumber : '-'}
                                    onChange={(val: string) => {
                                        adhocTaskEstablishmentDetailsDraft.setLicenseNumber(val)
                                    }}
                                />
                            </View>
                        </View>





                        <View style={{ flex: 0.2 }} />

                        {!isCampaign ? <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.businessActivity)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    onPress={() => {
                                        if ((myTasksDraft.getBusinessActivityRes() != '')) {
                                            bussinessactivivyData()
                                            dropdownRef2 && dropdownRef2.current.focus();
                                        }
                                        else if ((businessActivityArray.length == 0) && !BASuccessFlag) {
                                            FetchBa()
                                        }
                                        else if ((businessActivityArray.length == 0) && BASuccessFlag) {
                                            Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.bussinessActivitynotfound));
                                        }
                                        else {
                                            dropdownRef2 && dropdownRef2.current.focus();
                                        }
                                    }}
                                    style={{
                                        height: '70%', width: '100%', zIndex: 100, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }} >
                                    <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            focus={() => {
                                                if ((myTasksDraft.getBusinessActivityRes() != '')) {
                                                    bussinessactivivyData()
                                                    dropdownRef2 && dropdownRef2.current.focus();
                                                }
                                                else if ((businessActivityArray.length == 0) && !BASuccessFlag) {
                                                    FetchBa()
                                                }
                                                else if ((businessActivityArray.length == 0) && BASuccessFlag) {
                                                    Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.bussinessActivitynotfound));
                                                }
                                                else {
                                                    dropdownRef2 && dropdownRef2.current.focus();
                                                }
                                            }}
                                            ref={dropdownRef2}
                                            value={adhocTaskEstablishmentDetailsDraft.businessActivity != '' ? adhocTaskEstablishmentDetailsDraft.businessActivity : Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.selectBusinessActivity}
                                            onChangeText={(val: string) => {
                                                if (val == "") {
                                                    Alert.alert("", "Unable to proceed. The description of this bussiness activity is null. Please contact FIS administrator.")
                                                } else {
                                                    adhocTaskEstablishmentDetailsDraft.setBusinessActivity(val)
                                                    let businessActivityArray = myTasksDraft.businessActivityArray != '' ? JSON.parse(myTasksDraft.businessActivityArray) : []
                                                    let temp = businessActivityArray.filter((item: any) => (item.value == val))
                                                    /*  let temp = "Corn Cultivation"
                                                     setRiskCategory('temp[0].RiskCategory') */

                                                    if (temp.length) {
                                                        setRiskCategory(temp[0].RiskCategory)
                                                    }
                                                    setIsButtonClick(false)
                                                }

                                            }}
                                            itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                            //data={'myTasksDraft.businessActivityArray != '' ? JSON.parse(myTasksDraft.businessActivityArray) : []'}
                                            data={[{ "lable": "Agriculture plant production farm - Individual", "value": "Agriculture plant production farm - Individual", "RiskCategory": "Medium" }]}
                                        //data={[{"lable":"Corn Cultivation","value":"Corn Cultivation","RiskCategory":"High"}]}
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

                        </View>
                            : null}

                        <View style={{ flex: 0.2, }} />


                        {!isCampaign ? <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.taskType)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    onPress={() => {
                                        dropdownRef4 && dropdownRef4.current.focus();
                                    }}
                                    style={{
                                        height: '70%', width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }} >
                                    <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            ref={dropdownRef4}
                                            value={adhocTaskEstablishmentDetailsDraft.taskType}
                                            onChangeText={(val: string) => {
                                                adhocTaskEstablishmentDetailsDraft.setTaskType(val)
                                            }}
                                            itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                            data={unitArr}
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

                        </View> : null}

                        <View style={{ flex: 0.2, }} />



                        {!isCampaign ? <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.arabicFarmName)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-'}
                                    onChange={(val: string) => {
                                        //adhocTaskEstablishmentDetailsDraft.setarabicEstablishmentName(val)
                                    }}
                                />
                            </View>


                        </View>
                            : null}

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text selectable={true} style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.contactDetails)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.CUTPhoneNumber ? farmArray[0]?.CUTPhoneNumber : '-'}
                                    onChange={(val: string) => {
                                        //adhocTaskEstablishmentDetailsDraft.setContactDetails(val)
                                    }}
                                />
                            </View>

                        </View>

                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.household)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.HouseholdHeadOccupation ? farmArray[0]?.HouseholdHeadOccupation : '-'}
                                    onChange={(val: string) => {
                                        // adhocTaskEstablishmentDetailsDraft.setEmailId(val)
                                    }}
                                />
                            </View>

                        </View>
                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.address)} </Text>
                            </View>

                            <View style={styles.space} />

                            <TouchableOpacity onPress={() => Alert.alert("", address)} style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.Area ? farmArray[0]?.Area : '-'}
                                    onChange={(val: string) => {
                                        // adhocTaskEstablishmentDetailsDraft.setAddress(val)
                                    }}
                                />
                            </TouchableOpacity>

                        </View>


                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.emailid)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={''}
                                    editable={false}
                                    style={{
                                        height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                        fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }}
                                    value={farmArray[0]?.Area ? farmArray[0]?.Area : '-'}
                                    onChange={(val: string) => {
                                        // adhocTaskEstablishmentDetailsDraft.setEmailId(val)
                                    }}
                                />
                            </View>

                        </View>





                    </ScrollView>

                </View>

                {myTasksDraft.isMyTaskClick == 'History' ?
                    null :
                    <View style={{ flex: 0.1 }} />
                }
                {(myTasksDraft.isMyTaskClick == 'History' && InspectorType !== 'Agriculture Inspector') ?

                    <View style={{ flex: 1, alignSelf: 'center', width: "80%", justifyContent: 'center', borderRadius: 8, borderWidth: .5, borderColor: '#abcfbf', padding: 5 }}>

                        <FlatList
                            // nestedScrollEnabled={false}
                            data={establishmentHistoryArray}
                            contentContainerStyle={{ padding: 5, justifyContent: 'center' }}
                            columnWrapperStyle={{ flexDirection: context.isArabic ? 'row-reverse' : 'row' }}
                            initialNumToRender={3}
                            renderItem={({ item, index }) => {
                                return (
                                    renderData(item, index)
                                )
                            }}
                            ItemSeparatorComponent={() => (<View style={{ width: 5 }} />)}
                            numColumns={4}
                        />

                    </View>
                    : null}
                {/* {myTasksDraft.isMyTaskClick == 'History' ? <View style={{ flex: 0.1 }} /> : null} */}
                {true ? //myTasksDraft.isMyTaskClick == 'History' ?
                    <View style={{ flex: 0.6, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '70%', alignSelf: 'center' }}>
                        <View style={{ flex: 0.5 }} />
                        {!isCampaign ? <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                            <ButtonComponent
                                delayPressOut={3000}
                                style={{
                                    height: '70%', width: '100%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center'
                                }}
                                isArabic={context.isArabic}
                                buttonClick={() => {

                                    let obj: any = {};
                                    obj.LicenseCode = adhocTaskEstablishmentDetailsDraft.getLicenseNumber()
                                    obj.Description = adhocTaskEstablishmentDetailsDraft.getBusinessActivity()

                                    setIsButtonClick(true)
                                    if ((adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Inspection' ||
                                        adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Food Poisoning'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Bazar Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Farm Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Holding Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Sampling'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Condemnation'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Detention'
                                    ) && (adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == null || adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == "")) {
                                        Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.bussinessActivitynotfound));
                                    }
                                    else if (adhocTaskEstablishmentDetailsDraft.taskType == null || adhocTaskEstablishmentDetailsDraft.taskType == "") {
                                        Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.selectTaskType));
                                    }
                                    else {
                                        myTasksDraft.setState('pending')
                                        myTasksDraft.setLoadingState('Fetching BA')
                                        myTasksDraft.callToGetBAApi(obj, true)
                                        setIsButtonClick(true)
                                        if (clickedItemArray.EnglishName && clickedItemArray.EnglishName.toLowerCase() == 'adfca test' && adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == 'Hotel') {

                                        }
                                        else {
                                            setSpinner(true)
                                        }

                                    }

                                }}
                                textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.createNewTask)}
                            />
                        </View> : null}

                        <View style={{ flex: 0.2 }} />
                        <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                            <ButtonComponent
                                style={{
                                    height: '70%', width: '100%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center'
                                }}
                                isArabic={context.isArabic}
                                buttonClick={() => {
                                    NavigationService.navigate('efstDetails');
                                }}
                                textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].history.efst)}
                            />
                        </View>
                        <View style={{ flex: 0.5 }} />
                    </View>
                    :

                    <View style={{ flex: 0.7, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '80%', alignSelf: 'center' }}>

                        <View style={{ flex: 1.2 }} />

                        <ButtonComponent
                            delayPressOut={3000}
                            style={{ height: '55%', width: '35%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}
                            buttonClick={() => {
                                adhocTaskEstablishmentDetailsDraft.callToAdhocInspection(loginDraft.getUsername())
                            }}
                            textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                            buttonText={Strings[context.isArabic ? 'ar' : 'en'].adhocTask.createNewTask}
                        />

                        <View style={{ flex: 1.2 }} />

                    </View>
                }


                <View style={{ flex: 0.05 }} />


                <View style={{ flex: 1 }}>
                    <BottomComponent isArabic={context.isArabic} />
                </View>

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
    TextInputContainer: {
        flex: 0.6,
        justifyContent: "center",
        alignSelf: 'center',

    },
    space: {
        flex: 0.0,

    },

    textContainer: {
        flex: 0.4,
        justifyContent: 'center'
    },
    text: {
        fontSize: 12,
        textAlign: 'center',
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        //fontFamily: fontFamily.textFontFamily
    }

});

export default observer(AdhocEstablishmentDetailsFarm);

