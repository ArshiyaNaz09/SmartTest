import React, { useState, useEffect, useContext, useRef } from 'react';
import { Image, View, PermissionsAndroid, ScrollView, AppState, FlatList, BackHandler, StyleSheet, SafeAreaView, Alert, TouchableOpacity, Text, ImageBackground, Dimensions, ToastAndroid } from "react-native";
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
import RNSettings from 'react-native-settings';
import Geolocation from 'react-native-geolocation-service';
import AndroidOpenSettings from 'react-native-android-open-settings'
import AdhocFarmdetails from './AdhocFarmdetails';


const AdhocEstablishmentDetails = (props: any) => {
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
    const [ranchArray, setRanchArray] = useState(Array());

    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel,
        adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel, productRegistrationDraft: rootStore.productRegistrationModel, establishmentDraft: rootStore.establishmentModel, adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel, adhocTaskRanchdetailsDraft: rootStore.adhocTaskRanchdetailsModel,
        adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, loginDraft: rootStore.loginModel, documantationDraft: rootStore.documentationAndReportModel
    })
    const { myTasksDraft, loginDraft, productRegistrationDraft, adhocTaskEstablishmentDraft, establishmentDraft, adhocTaskFarmdetailsDraft, adhocTaskEstablishmentDetailsDraft, documantationDraft, adhocTaskRanchdetailsDraft } = useInject(mapStore)

    const establishmentHistoryArray = [
        { image: require('./../assets/images/History/ServiceRequest.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.serviceRequest, code: 'serviceRequest' },
        { image: require('./../assets/images/History/Violation.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.violation, code: 'violation' },
        { image: require('./../assets/images/scan.png'), title: Strings[props.isArabic ? 'ar' : 'en'].productDetailsBC.barcode, code: 'productReg' },
        // InspectorType == 'Food Inspector'&&
        { image: require('./../assets/images/History/VehicleDetail.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.vehicleDetails, code: 'vehicleDetail' },
        { image: require('./../assets/images/History/Inspection.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.inspection, code: 'Inspection' },
        { image: require('./../assets/images/foodAlert/Info.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.cookedFoodList, code: 'CookedFood' },

    ]
    const estArrayWithoutProductScanAndCookedfood = [
        { image: require('./../assets/images/History/ServiceRequest.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.serviceRequest, code: 'serviceRequest' },
        { image: require('./../assets/images/History/Violation.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.violation, code: 'violation' },
        // InspectorType == 'Food Inspector'&&
        { image: require('./../assets/images/History/VehicleDetail.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.vehicleDetails, code: 'vehicleDetail' },
        { image: require('./../assets/images/History/Inspection.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.inspection, code: 'Inspection' },

    ]
    const establishmentHistoryArrayFarms = [
        { image: require('./../assets/images/scan.png'), title: Strings[props.isArabic ? 'ar' : 'en'].productDetailsBC.barcode, code: 'productRegFarm' },
        { image: require('./../assets/images/foodAlert/Info.png'), title: Strings[props.isArabic ? 'ar' : 'en'].history.farmproductlist, code: 'CookedFoodFarm' },


    ]

    const unitArr = [
        { type: 'Direct Inspection', value: 'Direct Inspection' },
        { type: 'Bazar Inspection', value: 'Bazar Inspection' },
        /*  { type: 'Sampling', value: 'Sampling' },
         { type: 'Condemnation', value: 'Condemnation' },
         { type: 'Detention', value: 'Detention' }, */
        { type: 'Direct LM. Biosecurity', value: 'Direct LM. Biosecurity' },
        { type: 'Direct S. Biosecurity', value: 'Direct S. Biosecurity' },
        { type: 'Direct Controller Observation', value: 'Direct Controller Observation' },
        (InspectorType != 'Animal Inspector' || InspectorType != 'Agriculture Inspector') && { type: 'Direct Food Poisoning', value: 'Direct Food Poisoning' },

        //  { type: 'Direct Farm Inspection', value: 'Direct Farm Inspection' },

    ]
    const DFI = [
        { type: 'Direct Farm Inspection', value: 'Direct Farm Inspection' },
    ]

    const DHI = [
        { type: 'Direct Holding Inspection', value: 'Direct Holding Inspection' },
    ]

    const [clickedItemArray, setClickedItemArray] = useState(Object());
    const [businessActivityArray, setBusinessActivityArray] = useState(Array());
    const [bazarNameArray, setBazarNameArray] = useState(Array());
    const [subBusinessActivityArray, setsubBusinessActivityArray] = useState(Array());
    const [address, setAddress] = useState("");
    const [itemOPA, setItemOPA] = useState('');

    const [riskCategory, setRiskCategory] = useState("");
    const [hasBAActivity, setHasActivity] = useState(false);
    const [BASuccessFlag, setBASuccessFlag] = useState(false);
    const [isCampaign, setIsCampaign] = useState(false);
    const [isButtonClick, setIsButtonClick] = useState(false);
    const [isFarm, setIsFarm] = useState(false);
    const [isRanch, setIsRanch] = useState(false);
    const [spinner, setSpinner] = useState(false);
    const [OPAarrayValue, setOPAarrayValue] = useState(['Wheat Cultivation - small producers', 'Corn Cultivation- small producers', 'Barley Cultivation - small producers', 'Growing Of Vegetables Crops - small producers',
        'Growing Of Oil Seeds - small producers', 'Vegetables Cultivation - small producers', 'Growing Of Roots And Tubers - small producers', 'Growing Of Melons - small producers', 'Flowers And Buds Cultivation - small producers',
        'Palm Cultivation - small producers', 'Fruits and Citrus Cultivation - small producers', 'Growing Of Fruit Seeds - small producers', 'Crops Cultivation From Which Spices Are Extracted - small producers',
        'Growing Of Aromatic Crops - small producers'])

    // useEffect(()=>{
    //     const isFarm = props.route && props.route.params && props.route.params.checkFarm ? props.route.params.checkFarm : 'false';
    //     setIsFarm(isFarm)
    // })
    let TaskType = props.route && props.route.params && props.route.params.TaskType ? props.route.params.TaskType : '';
    TaskType = props.route && props.route.params && props.route.params.historyFlag ? '' : TaskType;

    useEffect(() => {
        let isFarm = props.route && props.route.params && props.route.params.checkFarm ? props.route.params.checkFarm : false;
        //let TaskType = props.route && props.route.params && props.route.params.TaskType ? props.route.params.TaskType : '';
        setIsFarm(isFarm)
        setIsRanch(false)
        setItemOPA(loginDraft.getLOVOPAResponsec())
        if (TaskType == 'Complaints') {
            adhocTaskEstablishmentDetailsDraft.setTaskType('Complaints')
        } /* else {
            // adhocTaskEstablishmentDetailsDraft.setTaskType('')
        } */
        if (!BASuccessFlag && !hasBAActivity) {
            let tempArray: any = [];
            if ((adhocTaskEstablishmentDraft.getSelectedItem() &&
                adhocTaskEstablishmentDraft.getSelectedItem() != "")) {
                adhocTaskFarmdetailsDraft.setFarmSelectedItem('')
                tempArray.push(JSON.parse(adhocTaskEstablishmentDraft.getSelectedItem()))

                setSpinner(true)
                myTasksDraft.setState('pending');
                myTasksDraft.setLoadingState('Fetching BA');
                myTasksDraft.callToGetBAApi(JSON.parse(adhocTaskEstablishmentDraft.clikedItem), false);
            }
        }
        if ((adhocTaskRanchdetailsDraft.getRanchSelectedItem() &&
            adhocTaskRanchdetailsDraft.getRanchSelectedItem() != "")) {
            // console.log('props.route.params.checkRanch', props.route.params.checkRanch);
            let tempArray: any = [];
            const isRanch = props.route && props.route.params && props.route.params.checkRanch ? props.route.params.checkRanch : 'false';
            setIsRanch(isRanch)
            tempArray.push(JSON.parse(adhocTaskRanchdetailsDraft.getRanchSelectedItem()))
        }
        if ((adhocTaskFarmdetailsDraft.getFarmSelectedItem() &&
            adhocTaskFarmdetailsDraft.getFarmSelectedItem() != "")) {
            let tempArray: any = [];
            let isFarm = props.route && props.route.params && props.route.params.checkFarm ? props.route.params.checkFarm : false;
            setIsFarm(isFarm)
            tempArray.push(JSON.parse(adhocTaskFarmdetailsDraft.getFarmSelectedItem()))
        }
        // if (myTasksDraft.getBusinessActivityRes() && myTasksDraft.getBusinessActivityRes() != "" && (businessActivityArray.length == 0)) {
        //     setBusinessActivityArray(myTasksDraft.businessActivityArray != '' ? JSON.parse(myTasksDraft.businessActivityArray) : [])
        // }
    }, [isFocused, isRanch, isFarm]);

    useEffect(() => {
        let tempArray: any = []
        setFarmArray([]);
        debugger;
        let temp = adhocTaskFarmdetailsDraft.farmResponse != '' ? JSON.parse(adhocTaskFarmdetailsDraft.farmResponse) : [];
        if (temp.length) {
            adhocTaskFarmdetailsDraft.setState('done')
            if (adhocTaskFarmdetailsDraft.getFarmSelectedItem() &&
                adhocTaskFarmdetailsDraft.getFarmSelectedItem() != "") {
                tempArray.push(JSON.parse(adhocTaskFarmdetailsDraft.getFarmSelectedItem()))
                let getEstData = temp.filter((i: any) => i.TradeEngName === tempArray[0].EnglishName)
                establishmentDraft.setFarmCenter(tempArray[0]?.AMSFarmCenter ? tempArray[0]?.AMSFarmCenter : '')
                establishmentDraft.setFarmNo(tempArray[0]?.FarmNumber ? tempArray[0]?.FarmNumber : '')
                establishmentDraft.setAgriNo(tempArray[0]?.AgrCard ? tempArray[0]?.AgrCard : '')
                establishmentDraft.setMarketNo(tempArray[0]?.MarketCard ? tempArray[0]?.MarketCard : '')
                establishmentDraft.setFarmContact(tempArray[0]?.CUTPhoneNumber ? tempArray[0]?.CUTPhoneNumber : '')
                establishmentDraft.setArea(tempArray[0]?.Area ? tempArray[0]?.Area : '')
                establishmentDraft.setAddress(tempArray[0]?.FarmRegion ? tempArray[0]?.FarmRegion : '')
                establishmentDraft.setFarmSize(tempArray[0]?.FarmSaltNum ? tempArray[0]?.FarmSaltNum : '')
                establishmentDraft.setOwnerEn(tempArray[0]?.ADFCAAIRSENUFullName ? tempArray[0]?.ADFCAAIRSENUFullName : '')
                establishmentDraft.setFarmCenter(tempArray[0]?.AMSFarmCenter ? tempArray[0]?.AMSFarmCenter : '')
                setFarmArray(tempArray)
                adhocTaskFarmdetailsDraft.setFarmEstId(tempArray[0].ADFCATradeExpDate)


            }

        }
        else {

        }

    }, [adhocTaskFarmdetailsDraft.farmResponse])
    useEffect(() => {
        let tempArray: any = []
        setRanchArray([]);

        debugger;
        let temp = adhocTaskRanchdetailsDraft.ranchResponse != '' ? JSON.parse(adhocTaskRanchdetailsDraft.ranchResponse) : [];
        if (temp.length) {
            adhocTaskRanchdetailsDraft.setState('done')
            if (adhocTaskRanchdetailsDraft.getRanchSelectedItem() &&
                adhocTaskRanchdetailsDraft.getRanchSelectedItem() != "") {

                tempArray.push(JSON.parse(adhocTaskRanchdetailsDraft.getRanchSelectedItem()))
                let getEstData = temp.filter((i: any) => i.TradeEngName === tempArray[0].EnglishName)
                establishmentDraft.setFarmCenter(tempArray[0]?.AMSFarmCenter ? tempArray[0]?.AMSFarmCenter : '')
                establishmentDraft.setFarmNo(tempArray[0]?.FarmNumber ? tempArray[0]?.FarmNumber : '')
                establishmentDraft.setAgriNo(tempArray[0]?.AgrCard ? tempArray[0]?.AgrCard : '')
                establishmentDraft.setMarketNo(tempArray[0]?.MarketCard ? tempArray[0]?.MarketCard : '')
                establishmentDraft.setFarmContact(tempArray[0]?.CUTPhoneNumber ? tempArray[0]?.CUTPhoneNumber : '')
                establishmentDraft.setArea(tempArray[0]?.Area ? tempArray[0]?.Area : '')
                establishmentDraft.setAddress(tempArray[0]?.FarmRegion ? tempArray[0]?.FarmRegion : '')
                setRanchArray(tempArray)
                adhocTaskRanchdetailsDraft.setRanchEstId(tempArray[0].ADFCATradeExpDate)


            }

        }
        else {

        }

    }, [adhocTaskRanchdetailsDraft.ranchResponse])
    const FetchBa = () => {
        if ((adhocTaskEstablishmentDraft.getSelectedItem() &&
            adhocTaskEstablishmentDraft.getSelectedItem() != "")) {
            let tempArray: any = [];

            tempArray.push(JSON.parse(adhocTaskEstablishmentDraft.getSelectedItem()))

            // adhocTaskEstablishmentDetailsDraft.setarabicEstablishmentName(tempArray[0].ArabicName || '')
            // adhocTaskEstablishmentDetailsDraft.setEmailId(tempArray[0].Email || '')
            // adhocTaskEstablishmentDetailsDraft.setContactDetails(tempArray[0].Mobile || '')
            // adhocTaskEstablishmentDetailsDraft.setEstablishmentName(tempArray[0].TradeEngName || '')
            // adhocTaskEstablishmentDetailsDraft.setLicenseNumber(tempArray[0].TradeLicense || '')
            bussinessactivivyData()
            myTasksDraft.setState('pending');
            myTasksDraft.setLoadingState('Fetching BA');
            myTasksDraft.callToGetBAApi(JSON.parse(adhocTaskEstablishmentDraft.clikedItem), false);
            setSpinner(true)
        }
    }

    useEffect(() => {
        sendPositionLatLang();
        debugger;
        try {
            let tempArray: any = [];
            if (adhocTaskEstablishmentDetailsDraft.taskType == 'Complaints') {
                adhocTaskEstablishmentDetailsDraft.setTaskType('Complaints')
            }
            else if (unitArr[0].value) {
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
            // myTasksDraft.setState('done')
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
            if (adhocTaskEstablishmentDetailsDraft.getState() == "adhocSuccess"/* ||(adhocTaskEstablishmentDetailsDraft.taskType == 'Complaints') */) {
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
                    adhocTaskEstablishmentDetailsDraft.setState('pending')
                }
                // setSpinner(false)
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
                myTasksDraft.setThermometerCBValue(false)
                myTasksDraft.setDataLoggerCBValue(false)
                myTasksDraft.setLuxmeterCBValue(false)
                myTasksDraft.setUVlightCBValue(false)
                myTasksDraft.setIsAlertApplicableToCurrentEst(false)
                myTasksDraft.setLatitude('')
                myTasksDraft.setLongitude('')
                myTasksDraft.setPercentage('')
                myTasksDraft.setTotalScore('')
                myTasksDraft.setMaxScore('')
                myTasksDraft.setGrade('')
                documantationDraft.setFileBuffer('')
                //establishmentDraft.setEstablishmentName(isCampaign ? clickedItemArray.EnglishName : clickedItemArray.EnglishName)
                myTasksDraft.setTaskId(adhocTaskEstablishmentDetailsDraft.taskId)

                let loginData = RealmController.getLoginData(realm, LoginSchema.name);
                loginData = loginData['0'] ? loginData['0'] : {};
                let loginInfo: any = (loginData && loginData.loginResponse && (loginData.loginResponse != '')) ? JSON.parse(loginData.loginResponse) : {}

                let tempObj = {
                    TaskId: adhocTaskEstablishmentDetailsDraft.taskId,
                    BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    Description: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    EstablishmentName: clickedItemArray.EnglishName,
                    EstablishmentId: clickedItemArray.Id,
                    TaskType: adhocTaskEstablishmentDetailsDraft.getTaskType(),
                    CreatedDate: moment().format('L'),
                    CompletionDate: moment().format('L'),
                    TaskStatus: 'Scheduled',
                    isAcknowledge: false,
                    LoginName: loginData.username,
                    LicenseCode: adhocTaskEstablishmentDetailsDraft.licenseNumber,
                    LicenseNumber: clickedItemArray.LicenseNumber,
                    ListOfAdfcaAccountThinBc: clickedItemArray.ListOfAdfcaAccountThinBc,
                    condemnationFlag: false,
                    detentionFlag: false,
                    samplingFlag: false,
                    RiskCategory: riskCategory,
                    mappingData: [{
                        addressIDs: [
                            {
                                AddressLine1: "",
                                AddressLine2: "",
                                City: "",
                                Country: "",
                                lat: "",
                                long: "",
                                PostalCode: null
                            }
                        ],
                        Area: "",
                        completionDate: '',
                        completionDateWithDayRemaining: '',//pending
                        condemnationReport: [],
                        samplingReport: [],
                        detentionReport: [],
                        ContactName: (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'bazar inspection' /* ||
                            adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct lm.biosecurity' */
                        ) ? adhocTaskEstablishmentDetailsDraft.bazarName : "",//signature page 
                        ContactNumber: "",
                        CustomerName: clickedItemArray.EnglishName,//Establishment
                        CustomerNameEnglish: clickedItemArray.EnglishName,
                        EFSTFlag: false,//false compalsanglishry
                        EHSRiskClassification: "",//Establishment resp
                        EmiratesId: "",
                        EstablishmentClass: "",//Establishment resp
                        EstablishmentDetailsList: undefined,
                        EstablishmentId: clickedItemArray.Id,
                        EstablishmentType: "",
                        finalResult: "",//lowest score
                        Grade: null,
                        grade: null,
                        grade_percentage: "",
                        inspectionForm: [],
                        InspectortobeEvaluatedId: null,
                        InspFullName: " ",
                        isCompltedOffline: false,
                        isuploadedToserver: false,
                        isViolated: "false",//score 0 asal tar
                        LicenseCode: clickedItemArray.LicenseCode,
                        LicenseNumber: clickedItemArray.LicenseNumber,
                        ListOfAdfcaAccountThinBc: clickedItemArray.ListOfAdfcaAccountThinBc,
                        LicenseSource: "",
                        ManagerID: null,//contact page
                        ManagerMobile: null,
                        ManagerName: null,
                        MobileNumber: "",//Establishment resp
                        next_visit_date: "",//calculate
                        NumOfEST: '',
                        onlineReq: '',
                        onlineRes: [],
                        overallComments: "",
                        foodSuspected: "",
                        mainIngredients: "",
                        reasonSuspected: "",
                        methodOfPreparation: "",
                        PendingRequests: [],
                        PlanAbuDhabi: null,
                        PlanAlAin: null,
                        PlanAlGharbia: null,
                        PlanEndDate: null,
                        PlanId: null,
                        PlanName: null,
                        PlanNumber: null,
                        PlanStartDate: null,
                        PlanStatus: null,
                        printingelementect: {
                            ActualInspectionDate: "",
                            Address: "",
                            BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                            CertificateExpDate: "",//Establishment resp
                            CertificateNo: '',
                            ClientName: '',//ContactName
                            CustomerSignature: "",
                            Duration: "",
                            EquipmentsUsed: "",
                            EstablishNameInArabic: "",
                            IdentificationNumber: "",
                            InspectionNearestGracePeriod: '',//finala grace peroid
                            InspectionNo: adhocTaskEstablishmentDetailsDraft.taskId,//taskId
                            InspectionOverallInspectionComment: "",
                            InspectionResult: "",//final result
                            InspectionUserID: loginInfo.UserId,
                            InspectorName: loginData.username,
                            isSatisfactory: "",//depend on finalResult
                            LicenseExpiryDate: "",
                            MajorNonComplianceInspectionParameter: [],
                            MinorNonComplianceInspectionParameter: [],
                            ModerateNonComplianceInspectionParameter: [],
                            OmittedInspectionParameter: [],
                            PhoneNo: "",
                            ScheduledInspectionDate: "",//completionDate0
                            TypeofInspection: adhocTaskEstablishmentDetailsDraft.getTaskType()
                        },
                        printingReport: [],
                        ResponseSubmitted: null,
                        SampleSize: null,
                        Scope: "",// resp
                        Sector: null,
                        signatureBase64: "",
                        taskId: adhocTaskEstablishmentDetailsDraft.taskId,
                        tempScore: '',//overall min score
                        TimeElapsed: "",//start checklist
                        timerStarted: "",
                        TimeStarted: "",//start checklist
                        total_score: '',
                        TradeExpiryDate: "",//Establishment resp
                        TradeLicenseCreatedDate: "",//Establishment resp
                        TradeLicenseNumber: "",// Establishment resp
                        dataLoggerCBValue: false,
                        luxmeterCBValue: false,
                        flashlightCBValue: false,//equipment page
                        thermometerCBValue: false,
                        UVlightCBValue: false,
                        Visittype: ""
                    }],
                    isCompleted: false
                }

                setInspectionDetails(tempObj)
                myTasksDraft.setSelectedTask(JSON.stringify(tempObj))

                myTasksDraft.setTaskId(adhocTaskEstablishmentDetailsDraft.taskId)
                let allTask = myTasksDraft.getTaskApiResponse != '' ? JSON.parse(myTasksDraft.getTaskApiResponse) : [];
                allTask.push(tempObj)
                let temp = Array()
                if (clickedItemArray.Id) {
                    temp = RealmController.getEstablishmentById(realm, EstablishmentSchema.name, clickedItemArray.Id);
                }
                let temp1 = establishmentDraft.allEstablishmentData != '' ? JSON.parse(establishmentDraft.allEstablishmentData) : '';
                temp1 = temp1.length ? temp1.filter((i: any) => i.LicenseCode == clickedItemArray.LicenseCode) : []

                if (temp && temp[0]) {
                    let addressObj = temp[0].addressObj && typeof (temp[0].addressObj) == 'string' ? JSON.parse(temp[0].addressObj) : []
                    let address = addressObj[0] ? ((addressObj[0].AddressLine1 ? addressObj[0].AddressLine1 : '') + ',' + (addressObj[0].AddressLine2 ? addressObj[0].AddressLine2 : '')) : '';

                    establishmentDraft.setAddress(address)
                    establishmentDraft.setEstablishmentId(temp[0].Id ? temp[0].Id : '')
                    establishmentDraft.setArea(temp[0].Area ? temp[0].Area : '')
                    establishmentDraft.setCity(temp[0].City ? temp[0].City : '')
                    establishmentDraft.setSector(temp[0].Sector ? temp[0].Sector : '')
                    establishmentDraft.setContactDetails(temp[0].Mobile ? temp[0].Mobile : '')
                    establishmentDraft.setEstablishmentName(context.isArabic ? temp[0].ArabicName ? temp[0].ArabicName : '' : temp[0].EnglishName ? temp[0].EnglishName : '')
                    establishmentDraft.setLicenseEndDate(temp[0].LicenseExpiryDate ? temp[0].LicenseExpiryDate : '')
                    establishmentDraft.setLicenseStartDate(temp[0].LicenseRegDate ? temp[0].LicenseRegDate : '')
                    establishmentDraft.setLicenseNumber(temp[0].LicenseNumber ? temp[0].LicenseNumber : '')
                    establishmentDraft.setLicenseSource(temp[0].LicenseSource ? temp[0].LicenseSource : '')
                }
                else if (temp1 && temp1[0]) {
                    let addressObj = temp1[0].addressObj && typeof (temp1[0].addressObj) == 'string' ? JSON.parse(temp1[0].addressObj) : []
                    let address = addressObj[0] ? ((addressObj[0].AddressLine1 ? addressObj[0].AddressLine1 : '') + ',' + (addressObj[0].AddressLine2 ? addressObj[0].AddressLine2 : '')) : '';

                    establishmentDraft.setAddress(address)
                    establishmentDraft.setEstablishmentId(temp1[0].Id ? temp1[0].Id : '')
                    establishmentDraft.setArea(temp1[0].Area ? temp1[0].Area : '')
                    establishmentDraft.setCity(temp1[0].City ? temp1[0].City : '')
                    establishmentDraft.setSector(temp1[0].Sector ? temp1[0].Sector : '')
                    establishmentDraft.setContactDetails(temp1[0].Mobile ? temp1[0].Mobile : '')
                    establishmentDraft.setEstablishmentName(context.isArabic ? temp1[0].ArabicName ? temp1[0].ArabicName : '' : temp1[0].EnglishName ? temp1[0].EnglishName : '')
                    establishmentDraft.setLicenseEndDate(temp1[0].LicenseExpiryDate ? temp1[0].LicenseExpiryDate : '')
                    establishmentDraft.setLicenseStartDate(temp1[0].LicenseRegDate ? temp1[0].LicenseRegDate : '')
                    establishmentDraft.setLicenseNumber(temp1[0].LicenseNumber ? temp1[0].LicenseNumber : '')
                    establishmentDraft.setLicenseSource(temp1[0].LicenseSource ? temp1[0].LicenseSource : '')
                }
                myTasksDraft.setMyTaskResponse(JSON.stringify(allTask));

                RealmController.addTaskDetails(realm, tempObj, TaskSchema.name, () => {

                    myTasksDraft.setIsMyTaskClick('myTask')
                    let newTaskArray = myTasksDraft.dataArray1 != '' ? JSON.parse(myTasksDraft.dataArray1) : [];
                    newTaskArray.push(tempObj);
                    myTasksDraft.setDataArray1(JSON.stringify(newTaskArray));
                    myTasksDraft.setMyTaskCount(newTaskArray.length.toString());
                });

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
                            // myTasksDraft.callToGetAssessment(context.isArabic ? "Arabic (Saudi Arabia)" : "ENU", adhocTaskEstablishmentDetailsDraft.taskId);
                        }
                    }
                    else {

                        if (myTasksDraft.checkliststate == "checklistLength") {
                            let obj: any = {};
                            obj.checkList = myTasksDraft.checkListArray;
                            obj.taskId = adhocTaskEstablishmentDetailsDraft.taskId;
                            obj.timeElapsed = '';
                            obj.timeStarted = '';

                            RealmController.addCheckListInDB(realm, obj, () => {
                                // myTasksDraft.setcheckliststate('');
                                adhocTaskEstablishmentDetailsDraft.callToScheduleTaskDetails()
                            });
                        }
                    }
                }
            }
            else if (adhocTaskEstablishmentDetailsDraft.getState() == "scheduleTaskSuccess") {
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
                        //let TaskId = taskData['0'].Value;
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

    }, [adhocTaskEstablishmentDetailsDraft.state])

    useEffect(() => {
        if (myTasksDraft.createAdhoc) {
            let tempObj;
            if (TaskType == 'Complaints') {
                tempObj = {
                    Description: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    TaskType: 'Complaints'
                }

            } else if (TaskType == 'Direct Food Poisoning' || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Food Poisoning') {
                tempObj = {
                    Description: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    TaskType: 'Direct Food Poisoning'
                }
            } else {
                tempObj = {
                    Description: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    BusinessActivity: adhocTaskEstablishmentDetailsDraft.businessActivity,
                    TaskType: 'Direct Inspection'
                }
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
                    console.log('callToAdhocInspection 0',);
                    adhocTaskEstablishmentDetailsDraft.callToAdhocInspection(loginDraft.getUsername())
                }
            }
            else {
                myTasksDraft.setState('pending')
                myTasksDraft.setLoadingState('Fetching Checklist')
                if (itemOPA == 'N') {

                    if ((itemOPA == 'N') && OPAarrayValue.indexOf(tempObj.Description) !== -1) {
                        myTasksDraft.callToGetChecklistApiNew(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
                    } else {
                        myTasksDraft.callToGetChecklistApiNew(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
                    }
                } else if (itemOPA == 'Y') {
                    myTasksDraft.callToGetChecklistApiNew(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
                } else {
                    myTasksDraft.callToGetChecklistApiNew(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
                }
                // myTasksDraft.callToGetChecklistApi(tempObj, context.isArabic, true, adhocTaskEstablishmentDetailsDraft.businessActivity, "", 'no');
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

            //adhocTaskEstablishmentDetailsDraft.callToAdhocInspection()
            if (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct farm inspection') {
                if (adhocTaskFarmdetailsDraft.getFarmEstId()) {
                    establishmentDraft.setEstRecordId(adhocTaskFarmdetailsDraft.getFarmEstId())
                }
                adhocTaskEstablishmentDetailsDraft.callToAdhocInspectionFarm(adhocTaskFarmdetailsDraft.getFarmEstId(), loginDraft.getUsername())

                //adhocTaskFarmdetailsDraft.callToAdhocInspectionFarm()

            } else if (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct holding inspection') {
                if (adhocTaskRanchdetailsDraft.getRanchEstId()) {
                    establishmentDraft.setEstRecordId(adhocTaskRanchdetailsDraft.getRanchEstId())
                }
                adhocTaskEstablishmentDetailsDraft.callToAdhocInspectionRanch(adhocTaskRanchdetailsDraft.getRanchEstId())

            } else if (TaskType == 'Complaints') {
                let task = myTasksDraft.getSelectedTask()
                adhocTaskEstablishmentDetailsDraft.setTaskId(myTasksDraft.taskId);
                adhocTaskEstablishmentDetailsDraft.setState('adhocSuccess')

            } else {

                adhocTaskEstablishmentDetailsDraft.callToAdhocInspection(loginDraft.getUsername())
            }

            // NavigationService.navigate('StartInspection');callToAdhocInspectionFarm
        }

    }, [myTasksDraft.checkliststate]);


    const sendPositionLatLang = async () => {
        debugger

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
                                    (position) => {
                                        adhocTaskEstablishmentDetailsDraft.setAdhocLat(position.coords.latitude.toString())
                                        adhocTaskEstablishmentDetailsDraft.setAdhocLong(position.coords.longitude.toString())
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
                        // setNeverAskLocationPermissionAlert(true);
                    }
                    else if (result['android.permission.ACCESS_COARSE_LOCATION'] === 'never_ask_again'
                        || result['android.permission.ACCESS_FINE_LOCATION']
                        === 'never_ask_again') {
                        debugger;
                        // setNeverAskLocationPermissionAlert(true);
                    }
                });
            } catch (err) {
                console.warn(err);
            }
        }
    };
    // myTasksDraft.callToGetChecklistApi
    const bussinessactivivyData = () => {

    }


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
                    if (item.code == 'productRegFarm') {
                        productRegistrationDraft.setProductRegFlagDashboard('false');
                        adhocTaskEstablishmentDetailsDraft.setClearData()
                        console.log('farmFarm',);
                        NavigationService.navigate('InspectionProductEnquiryADAFSA', { flagI: 'AdhocFarm', licenseProduct: adhocTaskEstablishmentDetailsDraft.getLicenseNumber(), establishmentName: clickedItemArray.EnglishName })
                    }
                    if (item.code == 'productReg') {
                        productRegistrationDraft.setProductRegFlagDashboard('false');

                        NavigationService.navigate('InspectionProductEnquiryADAFSA', { flagI: 'Adhoc', licenseProduct: adhocTaskEstablishmentDetailsDraft.getLicenseNumber(), establishmentName: clickedItemArray.EnglishName })
                    }
                    if (item.code == 'vehicleDetail') {
                        NavigationService.navigate('VehicleDetails')
                    }
                    if (item.code == 'Inspection') {
                        NavigationService.navigate('InspectionList')
                    }
                    if (item.code == 'CookedFood') {
                        let payload = {
                            "TradeLicense": adhocTaskEstablishmentDetailsDraft.getLicenseNumber(),
                            "RequestType": "Account"
                        }
                        myTasksDraft.callToEstCookedFoodDetails(payload)
                        //  NavigationService.navigate('EstCookedFood')
                    }
                    if (item.code == 'CookedFoodFarm') {
                        let payload = {
                            "FarmPlotId": adhocTaskFarmdetailsDraft.getPlotNo() != '' ? JSON.parse(adhocTaskFarmdetailsDraft.getPlotNo()) : '',
                            "RequestType": "Farm"
                        }

                        myTasksDraft.callToEstCookedFoodDetails(payload)
                        //  NavigationService.navigate('EstCookedFood')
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

                    <Text style={{ color: '#5C666F', textAlign: 'center', fontSize: 13, fontWeight: 'bold' }}>{isFarm ? farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-' : isCampaign ? clickedItemArray.EnglishName : clickedItemArray.EnglishName}</Text>

                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 0.4, backgroundColor: '#abcfbe', flexDirection: 'row', width: '80%', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>

                    <Text style={{ color: '#5C666F', textAlign: 'center', fontSize: 13, fontWeight: 'bold' }}>{isFarm ? Strings[context.isArabic ? 'ar' : 'en'].adhocTask.farmdetails : Strings[context.isArabic ? 'ar' : 'en'].adhocTask.establishmentDetails}</Text>

                </View>

                <View style={{ flex: 0.2 }} />


                <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 4.6 : 5, width: '80%', alignSelf: 'center' }}>

                    <ScrollView style={{ flex: 1 }}>

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{isFarm ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmCenter) : (isCampaign ? Strings[context.isArabic ? 'ar' : 'en'].temporaryPermits.custName : Strings[context.isArabic ? 'ar' : 'en'].adhocTask.establishmentName)} </Text>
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
                                    value={isFarm ? farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-' : isRanch ? ranchArray[0]?.AMSFarmCenter ? ranchArray[0]?.AMSFarmCenter : '-' : isCampaign ? clickedItemArray.EnglishName : clickedItemArray.EnglishName}
                                    onChange={(val: string) => {
                                        adhocTaskEstablishmentDetailsDraft.setEstablishmentName(val)
                                    }}
                                />

                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{isFarm ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.farmNo) : isRanch ? (Strings[context.isArabic ? 'ar' : 'en'].establishmentDetails.ranchNo) : (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.licenseNumber)} </Text>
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
                                    value={isFarm ? farmArray[0]?.FarmNumber ? farmArray[0]?.FarmNumber : '-' : isRanch ? ranchArray[0]?.FarmNumber ? ranchArray[0]?.FarmNumber : '-' : isCampaign ? clickedItemArray.LicenseCode : clickedItemArray.LicenseCode}
                                    onChange={(val: string) => {
                                        adhocTaskEstablishmentDetailsDraft.setLicenseNumber(val)
                                    }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2, }} />
                        {isFarm == false &&
                            <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.licenseStartDate)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={{ flex: 0.6, flexDirection: 'row', justifyContent: "center", alignSelf: 'center', }}>
                                    <View style={{ flex: 0.25, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseRegDate)[1]}
                                            onChange={(val: string) => {

                                            }}
                                        />
                                    </View>
                                    <View style={{ flex: 0.05 }} />
                                    <View style={{ flex: 0.25, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseRegDate)[0]}
                                            onChange={(val: string) => { }}
                                        />
                                    </View>
                                    <View style={{ flex: 0.05 }} />
                                    <View style={{ flex: 0.4, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseRegDate)[2]}
                                            onChange={(val: string) => { }}
                                        />
                                    </View>
                                </View>

                            </View>
                        }
                        <View style={{ flex: 0.2, }} />

                        {isFarm == false &&

                            <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.licenseEndDate)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={{ flex: 0.6, flexDirection: 'row', justifyContent: "center", alignSelf: 'center', }}>
                                    <View style={{ flex: 0.25, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseExpiryDate)[1]}
                                            onChange={(val: string) => { }}
                                        />
                                    </View>
                                    <View style={{ flex: 0.05 }} />
                                    <View style={{ flex: 0.25, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseExpiryDate)[0]}
                                            onChange={(val: string) => { }}
                                        />
                                    </View>
                                    <View style={{ flex: 0.05 }} />
                                    <View style={{ flex: 0.4, height: "100%" }}>
                                        <TextInputComponent
                                            placeholder={''}
                                            editable={false}
                                            style={{
                                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                                                fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                            }}
                                            value={isCampaign ? "" : splitDate(clickedItemArray.LicenseExpiryDate)[2]}
                                            onChange={(val: string) => { }}
                                        />

                                    </View>
                                </View>

                            </View>
                        }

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
                                                    adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct farm inspection' ?
                                                        adhocTaskEstablishmentDetailsDraft.setBusinessActivity('Agriculture plant production farm - Individual')
                                                        :
                                                        adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct holding inspection' ?
                                                            adhocTaskEstablishmentDetailsDraft.setBusinessActivity('Agricultural Production Ranch')

                                                            :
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

                                            data={(adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct farm inspection' || isFarm == true) ?
                                                [{ "lable": "Agriculture plant production farm - Individual", "value": "Agriculture plant production farm - Individual", "RiskCategory": "Medium" }]
                                                :
                                                (adhocTaskEstablishmentDetailsDraft.getTaskType().toLowerCase() == 'direct holding inspection' || isRanch == true) ?
                                                    [{ "lable": "Agricultural Production Ranch", "value": "Agricultural Production Ranch", "RiskCategory": "Medium" }]
                                                    :
                                                    myTasksDraft.businessActivityArray != '' ? JSON.parse(myTasksDraft.businessActivityArray) : []}

                                        //  data={[{ "lable": "Agriculture plant production farm - Individual", "value": "Agriculture plant production farm - Individual", "RiskCategory": "Medium" }]}
                                        //data={[{"lable":"Corn Cultivation","value":"Corn Cultivation","RiskCategory":"High"}]}
                                        />
                                    </View>
                                    {
                                        isFarm ? <View></View> :

                                            <View style={{ width: '15%', justifyContent: 'center', alignItems: 'center' }}>
                                                <Image
                                                    source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                                    style={{ height: 16, width: 16, transform: [{ rotate: '90deg' }] }}
                                                    resizeMode={"contain"} />
                                            </View>
                                    }
                                </TouchableOpacity>
                            </View>

                        </View>
                            : null}

                        <View style={{ flex: 0.2, }} />

                        {/* {!isCampaign ? <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.selectVehicle)} </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    onPress={() => {
                                        dropdownRef3 && dropdownRef3.current.focus();
                                    }}
                                    style={{
                                        height: '70%', width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                    }} >
                                    <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Dropdown
                                            ref={dropdownRef3}
                                            value={adhocTaskEstablishmentDetailsDraft.selectVehicle}
                                            onChangeText={(val: string) => {
                                                adhocTaskEstablishmentDetailsDraft.setSelectVehicle(val)
                                            }}
                                            itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                            data={reasonsArr}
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


                        <View style={{ flex: 0.2, }} /> */}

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
                                            value={isFarm ? adhocTaskEstablishmentDetailsDraft.setTaskType('Direct Farm Inspection') : isRanch ? adhocTaskEstablishmentDetailsDraft.setTaskType('Direct Holding Inspection') : adhocTaskEstablishmentDetailsDraft.taskType}
                                            onChangeText={(val: string) => {
                                                adhocTaskEstablishmentDetailsDraft.setTaskType(val)
                                            }}
                                            itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                            containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                            data={isFarm ? DFI : isRanch ? DHI : unitArr}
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

                        {!isCampaign && (adhocTaskEstablishmentDetailsDraft.taskType == 'Bazar Inspection') ?
                            <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                                <View style={styles.textContainer}>
                                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.selectBazar)} </Text>
                                </View>

                                <View style={styles.space} />

                                <View style={styles.TextInputContainer}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            dropdownRef1 && dropdownRef1.current.focus();
                                        }}
                                        style={{
                                            height: '70%', width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', alignSelf: 'center', borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                                        }} >
                                        <View style={{ width: '85%', justifyContent: 'center', alignItems: 'center' }}>
                                            <Dropdown
                                                ref={dropdownRef1}
                                                value={adhocTaskEstablishmentDetailsDraft.bazarName}
                                                onChangeText={(val: string) => {
                                                    adhocTaskEstablishmentDetailsDraft.setBazarName(val)
                                                }}
                                                itemTextStyle={{ width: '100%', height: '100%', textAlign: context.isArabic ? 'center' : 'center', fontSize: 10, padding: 0, color: fontColor.TextBoxTitleColor }}
                                                containerStyle={{ width: '100%', height: '100%', alignSelf: 'flex-start' }}
                                                data={bazarNameArray}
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
                            : null
                        }

                        {!isCampaign ? <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{isFarm ? (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.arabicFarmName) : (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.arabicEstablishmentName)} </Text>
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
                                    value={isFarm ? farmArray[0]?.AMSFarmCenter ? farmArray[0]?.AMSFarmCenter : '-' : clickedItemArray.ArabicName}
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
                                    value={isFarm ? farmArray[0]?.CUTPhoneNumber ? farmArray[0]?.CUTPhoneNumber : '-' : isRanch ? ranchArray[0]?.CUTPhoneNumber ? ranchArray[0]?.CUTPhoneNumber : '-' : isCampaign ? clickedItemArray.Mobile : clickedItemArray.Mobile}
                                    onChange={(val: string) => {
                                        //adhocTaskEstablishmentDetailsDraft.setContactDetails(val)
                                    }}
                                />
                            </View>

                        </View>

                        {isFarm &&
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
                        }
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
                                    value={isFarm ? farmArray[0]?.Area ? farmArray[0]?.Area : '-' : isRanch ? ranchArray[0]?.Area ? ranchArray[0]?.Area : '-' : address}
                                    onChange={(val: string) => {
                                        // adhocTaskEstablishmentDetailsDraft.setAddress(val)
                                    }}
                                />
                            </TouchableOpacity>

                        </View>


                        <View style={{ flex: 0.2, }} />
                        {isFarm == false ?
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
                                        value={isCampaign ? clickedItemArray.Email : clickedItemArray.Email}
                                        onChange={(val: string) => {
                                            // adhocTaskEstablishmentDetailsDraft.setEmailId(val)
                                        }}
                                    />
                                </View>

                            </View>
                            : null}
                        <View style={{ flex: 0.2, }} />

                        <View style={{ flex: 1, height: HEIGHT * 0.06, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                            <View style={styles.textContainer}>
                                <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.onHold)}</Text>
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
                                    value={clickedItemArray.OnHold}
                                    onChange={(val: string) => {
                                        //adhocTaskEstablishmentDetailsDraft.setOnHold(val)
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
                {adhocTaskEstablishmentDetailsDraft.taskType !== 'Complaints' &&

                    <View style={{ flex: 1, alignSelf: 'center', width: "80%", justifyContent: 'center', borderRadius: 8, borderWidth: .5, borderColor: '#abcfbf', padding: 5 }}>

                        <FlatList
                            // nestedScrollEnabled={false}
                            data={(InspectorType == 'Agriculture Inspector' && adhocTaskFarmdetailsDraft.farmResponse != '') ? establishmentHistoryArrayFarms
                                : (/* (InspectorType == 'Agriculture Inspector' && adhocTaskFarmdetailsDraft.farmResponse == '') ||  */InspectorType == 'Animal Inspector') ? estArrayWithoutProductScanAndCookedfood
                                    : establishmentHistoryArray}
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
                }
                {/* : null} */}
                {/* {myTasksDraft.isMyTaskClick == 'History' ? <View style={{ flex: 0.1 }} /> : null} */}
                {(true) ? //myTasksDraft.isMyTaskClick == 'History' ?
                    <View style={{ flex: 0.6, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '70%', alignSelf: 'center' }}>
                        <View style={{ flex: 0.5 }} />
                        {!isCampaign && (adhocTaskEstablishmentDetailsDraft.taskType !== 'Complaints') ? <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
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

                                    if ((adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Bazar Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Food Poisoning'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Sampling'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Condemnation'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Detention'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Farm Inspection'
                                        || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Holding Inspection'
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
                                        // adhocTaskEstablishmentDetailsDraft.callToAdhocInspection()
                                        setIsButtonClick(true)
                                        if (clickedItemArray.EnglishName && clickedItemArray.EnglishName.toLowerCase() == 'adfca test' && adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == 'Hotel') {

                                        }
                                        else {
                                            setSpinner(true)
                                        }

                                    }

                                    // NavigationService.navigate('AdhocCreateNewEstablishment')
                                }}
                                textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                buttonText={(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.createNewTask)}
                            />
                        </View> : null}

                        <View style={{ flex: 0.2 }} />
                        {adhocTaskEstablishmentDetailsDraft.taskType !== 'Complaints' &&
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
                        }
                        {/* complaint changes */}

                        {adhocTaskEstablishmentDetailsDraft.taskType == 'Complaints' &&
                            <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                                <ButtonComponent
                                    delayPressOut={3000}
                                    style={{
                                        height: '70%', width: '100%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center'
                                    }}
                                    isArabic={context.isArabic}
                                    buttonClick={async () => {

                                        let obj: any = {};
                                        obj.LicenseCode = adhocTaskEstablishmentDetailsDraft.getLicenseNumber()
                                        obj.Description = adhocTaskEstablishmentDetailsDraft.getBusinessActivity()

                                        setIsButtonClick(true)

                                        if ((adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Inspection'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Bazar Inspection'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Food Poisoning'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Sampling'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Condemnation'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Detention'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Complaints'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Farm Inspection'
                                            || adhocTaskEstablishmentDetailsDraft.taskType == 'Direct Holding Inspection'
                                        ) && (adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == null || adhocTaskEstablishmentDetailsDraft.getBusinessActivity() == "")) {
                                            Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.bussinessActivitynotfound));

                                        }
                                        // else if (adhocTaskEstablishmentDetailsDraft.taskType == null || adhocTaskEstablishmentDetailsDraft.taskType == "") {
                                        //     Alert.alert("", (Strings[context.isArabic ? 'ar' : 'en'].adhocTask.selectTaskType));
                                        // }
                                        else {
                                            let task = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask) ? JSON.parse(myTasksDraft.selectedTask) : '' : ''
                                            let EstID = adhocTaskEstablishmentDraft.clikedItem != '' ? JSON.parse(adhocTaskEstablishmentDraft.clikedItem) ? JSON.parse(adhocTaskEstablishmentDraft.clikedItem) : '' : ''
                                            let payload = {
                                                "TLId": EstID.Id != '' ? EstID.Id : '',
                                                "CompInspectId": task.TaskId != '' ? task.TaskId : '',
                                                "BAId": adhocTaskEstablishmentDetailsDraft.businessActivity
                                            }
                                            await myTasksDraft.callToCaseInspectionUpdte(payload)
                                            console.log('test',);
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
                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.proceed)}
                                />
                            </View>
                        }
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

export default observer(AdhocEstablishmentDetails);

