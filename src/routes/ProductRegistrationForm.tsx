import React, { useState, useEffect, useContext, useRef } from "react";
import {
    Image,
    View,
    ScrollView,
    FlatList,
    TextInput,
    StyleSheet,
    SafeAreaView,
    Alert,
    TouchableOpacity,
    Text,
    ImageBackground,
    Dimensions,
    ToastAndroid,
    PermissionsAndroid,
} from "react-native";
import BottomComponent from "../components/BottomComponent";
import Header from "../components/Header";
import ButtonComponent from "../components/ButtonComponent";
import TextInputComponent from "../components/TextInputComponent";
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor } from "../config/config";
import Strings from "../config/strings";
import { observer } from "mobx-react";
import { Context } from "../utils/Context";
import NavigationService from "../services/NavigationService";
import Dropdown from "../components/dropdown";
import ImagePicker from "react-native-image-picker";
// import DocumentPicker from 'react-native-document-picker';
import { RootStoreModel } from "../store/rootStore";
import DateComponent from "../components/DateComponent";
import useInject from "../hooks/useInject";
import { RealmController } from "../database/RealmController";
let realm = RealmController.getRealmInstance();
import LOVSchema from "../database/LOVSchema";
import AlertComponentForAttachment from "../components/AlertComponentForAttachment";
import { useIsFocused } from "@react-navigation/native";
import Spinner from "react-native-loading-spinner-overlay";
import LoginSchema from "../database/LoginSchema";

import {
    Menu,
    MenuProvider,
    MenuOptions,
    MenuTrigger,
    renderers,
} from "react-native-popup-menu";
import TaskSchema from "../database/TaskSchema";
import productRegistration from "../models/productRegistration/productRegistration";
const { Popover } = renderers;

const ProductRegistrationForm = (props: any) => {
    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData["0"] ? loginData["0"] : {};
    const context = useContext(Context);
    const [inspectionDetails, setInspectionDetails] = useState(Object());
    const [serialNumber, setSerialNumber] = useState(0);

    const [country, setCountry] = useState(Array());
    const [reasonArr, setReasonArr] = useState(Array());
    const [unit, setUnit] = useState(Array());
    const [packagetype, setPackage] = useState(Array());
    const [shelfLife, setShelfLife] = useState(Array());
    const [storageTemp, setStorageTemp] = useState(Array());
    const [packageArr, setPackageArr] = useState(Array());
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);

    const [attachmentClick, setAttachmentClick] = useState("one");
    const [showAttachmentAlert, setShowAttachmentAlert] = useState(false);
    const [title, setTitle] = useState("");
    const [viewOnly, setViewOnly] = useState(false);
    const [taskType, setTaskType] = useState("");

    const [view, setView] = useState(false);

    const mapStore = (rootStore: RootStoreModel) => ({
        adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel,
        samplingDraft: rootStore.samplingModel,
        productRegistrationDraft: rootStore.productRegistrationModel,
        myTasksDraft: rootStore.myTasksModel,
        establishmentDraft: rootStore.establishmentModel,
        inspectionProductEnquiry: rootStore.inspectionProductEnquiryModelADAFSA,
    });
    const {
        samplingDraft,
        myTasksDraft,
        establishmentDraft,
        productRegistrationDraft,
        adhocTaskFarmdetailsDraft,
        inspectionProductEnquiry
    } = useInject(mapStore);

    let dropdownRef = useRef(null);
    let dropdownRef1 = useRef(null);
    let dropdownRef2 = useRef(null);
    let dropdownRef3 = useRef(null);
    let dropdownRef4 = useRef(null);
    let dropdownRef5 = useRef(null);

    const isFocused = useIsFocused();

    let product = props?.route?.params?.product || {};
    let flagI = props?.route?.params?.flagI || "";
    let licenseProduct = props?.route?.params?.licenseProduct || "";
    let establishmentName = props?.route?.params?.establishmentName || '';

    useEffect(() => {
        productRegistrationDraft.setCountryOfOrigin('United Arab Emirates');
    }, []);

    useEffect(() => {

        if (productRegistrationDraft.listDownArray.length) {
            let packageData = JSON.parse(productRegistrationDraft.packageTypeArray),
                packArray = [];
            let shelfData = JSON.parse(productRegistrationDraft.shelfLifeArray),
                shelfArray: React.SetStateAction<any[]> = [];
            let countryData = JSON.parse(productRegistrationDraft.countryArray),
                countryArray = [];
            let unitData = JSON.parse(productRegistrationDraft.unitArray),
                unitarray = [];
            let storageTempData = JSON.parse(
                productRegistrationDraft.storageTempArray
            ),
                storageArray = [];
            for (let indexunit = 0; indexunit < unitData.length; indexunit++) {
                const element = unitData[indexunit];
                unitarray.push({ type: element.Value, value: element.Value });
            }
            for (
                let indexPackage = 0;
                indexPackage < packageData.length;
                indexPackage++
            ) {
                const element = packageData[indexPackage];
                packArray.push({ type: element.Value, value: element.Value });
            }
            for (let indexshelf = 0; indexshelf < shelfData.length; indexshelf++) {
                const element = shelfData[indexshelf];
                shelfArray.push({ type: element.Value, value: element.Value });
                if (indexshelf == shelfData.length - 1) {
                    // console.log('indexshelf', indexshelf);
                    // console.log('shelfData', shelfData);
                    shelfArray = shelfArray.sort((a, b) => Number(a.value) < Number(b.value) ? -1 : 1)
                }
            }
            for (
                let indexcountry = 0;
                indexcountry < countryData.length;
                indexcountry++
            ) {
                const element = countryData[indexcountry];
                countryArray.push({ type: element.Value, value: element.Value });
            }
            for (
                let indexstorage = 0;
                indexstorage < storageTempData.length;
                indexstorage++
            ) {
                const element = storageTempData[indexstorage];
                storageArray.push({ type: element.Value, value: element.Value });
            }
            setCountry(countryArray);
            setUnit(unitarray);
            setPackage(packArray);
            setShelfLife(shelfArray);
            setStorageTemp(storageArray);
        }

        const inspectionDetails = props.route
            ? props.route.params
                ? props.route.params.inspectionDetails
                : {}
            : {};
        setSerialNumber(
            props.route
                ? props.route.params
                    ? props.route.params.serialNumber
                    : props.route.params.serialNumber
                : 0
        );

        let objct = RealmController.getTaskDetails(
            realm,
            TaskSchema.name,
            myTasksDraft.taskId
        );
        let taskType = objct["0"]
            ? objct["0"].TaskType
            : myTasksDraft.selectedTask != ""
                ? JSON.parse(myTasksDraft.selectedTask).TaskType
                : "";

        setTaskType(taskType);

        if (props.route.params && props.route.params.serialNumber) {
            let getType = typeof (
                props.route.params && props.route.params.serialNumber
            );
            let viewOnly = props.route.params && props.route.params.viewOnly;
            if (myTasksDraft.isMyTaskClick == "CompletedTask") {
                setView(true);
            } else {
                setView(viewOnly);
            }

            if (getType == "string") {
                samplingDraft.setSerialNumber(props.route.params.serialNumber);
            } else {
                samplingDraft.setSerialNumber(
                    props.route && props.route.params
                        ? "".concat(props.route.params && props.route.params.serialNumber)
                        : "0"
                );
            }
        }

        if (props.route.params && props.route.params.view) {
            if (myTasksDraft.isMyTaskClick == "CompletedTask") {
                setView(true);
            } else {
                setView(props.route.params.view);
            }
        }
        setInspectionDetails(inspectionDetails);

        const title = props.route
            ? props.route.params
                ? props.route.params.title
                : {}
            : {};
        setTitle(title);

        let alertObj = Object();
        if (myTasksDraft.isAlertApplicable) {
            alertObj =
                myTasksDraft.alertObject != ""
                    ? JSON.parse(myTasksDraft.alertObject)
                    : {};
            if (alertObj.ProductList && alertObj.ProductList.ProductAlert) {
                samplingDraft.setSampleName(
                    alertObj.ProductList.ProductAlert[0].ProductName
                );
            }
        }
        return () => {
            if (taskType.toString().toLowerCase() != "sampling") {
                productRegistrationDraft.setClearData();
            }
        };
    }, [isFocused]);

    const selectImage = async (item: any) => {
        let imageData: any = {};
        let options = {
            title: "Select Image",
            noData: false,
            quality: 1,
            customButtons: [{ name: "Cancel", title: "Cancel" }],
            storageOptions: {
                skipBackup: true,
                path: "images",
            },
        };
        try {
            ImagePicker.launchCamera(options, (response) => {
                if (response.didCancel) {
                } else if (response.error) {
                } else if (response.customButton) {
                } else {
                    debugger;
                    if (response.fileSize) {
                        if (item == "one") {
                            imageData.image1 = response.fileName;
                            imageData.image1Base64 = response.data;
                            imageData.image1Uri = response.uri;
                            productRegistrationDraft.setAttachment1(
                                JSON.stringify(imageData)
                            );
                        } else {
                            imageData.image2 = response.fileName;
                            imageData.image2Base64 = response.data;
                            imageData.image2Uri = response.uri;
                            productRegistrationDraft.setAttachment2(
                                JSON.stringify(imageData)
                            );
                        }
                    } else {
                        ToastAndroid.show("File grater than 2MB", ToastAndroid.LONG);
                    }
                }
            });
        } catch (error) {
            // alert(JSON.stringify(error))
        }
    };

    const attachmentAlert = async (item: any) => {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
                title: "Smart Control",
                message: "You want to use the camera",
                buttonNeutral: "Ask Me Later",
                buttonNegative: "Cancel",
                buttonPositive: "OK",
            }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            selectImage(item);
        } else {
        }
    };

    const validateNumber = (val: string) => {
        let regex = new RegExp(/^([0-9]+)$/, "g");
        // alert(regex.test(str))
        if (regex.test(val)) {
            return true;
        }
    };
    const callToAttachment = async (item: string) => {
        try {
            if (item == "one") {
                if (samplingDraft.attachment1 && samplingDraft.attachment1 != "") {
                    setShowAttachmentAlert(true);
                } else {
                    attachmentAlert(item);
                }
            } else {
                if (samplingDraft.attachment2 && samplingDraft.attachment2 != "") {
                    setShowAttachmentAlert(true);
                } else {
                    attachmentAlert(item);
                }
            }
        } catch (e) { }
    };
    useEffect(() => {
        if (productRegistrationDraft.state == "navigate") {
            if (
                InspectorType == "BorderControl Inspector" ||
                productRegistrationDraft.productRegFlagDashboard == "true"
            ) {
                samplingDraft.setState("done");
                NavigationService.navigate("Dashboard");
            } else if (flagI == "Adhoc" || flagI == "AdhocFarm") {
                //samplingDraft.setState("done");
                NavigationService.goBack();
            } else {
                let PorductID = JSON.parse(
                    productRegistrationDraft.productRegistrationResp
                );

                samplingDraft.setProductID(PorductID.SBLProdReferenceId);
                NavigationService.navigate("SamplingForm", {
                    serialNumber: serialNumber + 1,
                    title: "Sampling",
                    productResp: productRegistrationDraft.productRegistrationResp,
                    pageViewOnly: "No",
                });
            }
        }
    }, [productRegistrationDraft.state]);

    const submit = () => {
        debugger;
        console.log(
            "adhocTaskFarmdetailsDraft.getPlotNo()",
            adhocTaskFarmdetailsDraft.getPlotNo()
        );
        console.log(
            "adhocTaskFarmdetailsDraft.getPlotNo()",
            adhocTaskFarmdetailsDraft.farmResponse
        );

        if (
      /* productRegistrationDraft.attachment1 != '' &&  */ productRegistrationDraft.tradeName !=
            "" &&
            productRegistrationDraft.shelfLife != "" &&
            productRegistrationDraft.temperature != "" &&
            productRegistrationDraft.productDescription != "" &&
            productRegistrationDraft.unit != "" &&
            productRegistrationDraft.weight != "" &&
            productRegistrationDraft.package != "" &&
            productRegistrationDraft.brandName != "" &&
      /* productRegistrationDraft.attachment2 != '' && */ productRegistrationDraft.foodManufacturer !=
            "" &&
            productRegistrationDraft.countryOfOrigin != ""
        ) {
            let plotId: any;
            let temp =
                adhocTaskFarmdetailsDraft.farmResponse != ""
                    ? JSON.parse(adhocTaskFarmdetailsDraft.farmResponse)
                    : [];
            if (temp.length) {
                plotId = temp[0]?.PlotId;
            }
            let samplingData = {
                serialNumber: productRegistrationDraft.serialNumber,
                tradeName: productRegistrationDraft.tradeName,
                shelfLife: productRegistrationDraft.shelfLife,
                temperature: productRegistrationDraft.temperature,
                productDescription: productRegistrationDraft.productDescription,
                unit: productRegistrationDraft.unit,
                weight: productRegistrationDraft.weight,
                package: productRegistrationDraft.package,
                brandName: productRegistrationDraft.brandName,
                internationalBarcode: productRegistrationDraft.internationalBarcode != '' ? productRegistrationDraft.internationalBarcode : inspectionProductEnquiry?.getADBarCode(),
                foodManufacturer: productRegistrationDraft.foodManufacturer,
                countryOfOrigin: productRegistrationDraft.countryOfOrigin,
                attachment1: productRegistrationDraft.attachment1,
                attachment2: productRegistrationDraft.attachment2,
            };
            console.log(
                "adhocTaskFarmdetailsDraft.getPlotNo()",
                adhocTaskFarmdetailsDraft.getPlotNo()
            );
            productRegistrationDraft.callToSubmitProductRegistrationService(
                samplingData,
                inspectionDetails,
                flagI,
                licenseProduct,
                plotId,
                InspectorType,
                establishmentName
            );
        } else {
            ToastAndroid.show("All fields are mandatory", 1000);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>
                <Spinner
                    visible={productRegistrationDraft.state == 'pending' ? true : false}
                    textContent={productRegistrationDraft.loadingState != '' ? productRegistrationDraft.loadingState : 'Loading ...'}
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')} />}
                    overlayColor={'rgba(0,0,0,0.3)'}
                    color={'#b6a176'}
                    textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}

                />
                {
                    showAttachmentAlert
                        ?
                        <AlertComponentForAttachment
                            title={'Attachment'}
                            attachmentOne={async () => {
                                await attachmentAlert('one');
                            }}
                            attachmentTwo={async () => {
                                await attachmentAlert('two');
                            }}
                            attachmentThree={async () => {
                                await attachmentAlert('three');
                            }}
                            image1Uri={
                                (attachmentClick == 'one') ?
                                    JSON.parse(productRegistrationDraft.attachment1).image1Uri
                                    : JSON.parse(productRegistrationDraft.attachment2).image2Uri
                            }
                            base64One={
                                (attachmentClick == 'one') ?
                                    JSON.parse(productRegistrationDraft.attachment1).image1Base64
                                    : JSON.parse(productRegistrationDraft.attachment2).image2Base64
                            }
                            closeAlert={() => {
                                setShowAttachmentAlert(false);
                            }}
                            attachmentClick={attachmentClick}
                            fromScreen={'sampling'}
                        />
                        :
                        null
                }
            
                <Spinner
                    visible={productRegistrationDraft.state == "pending" ? true : false}
                    textContent={
                        productRegistrationDraft.loadingState != ""
                            ? productRegistrationDraft.loadingState
                            : "Loading ..."
                    }
                    //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')} />}
                    overlayColor={"rgba(0,0,0,0.3)"}
                    color={"#b6a176"}
                    textStyle={{
                        fontSize: 16,
                        color: "#000000",
                        backgroundColor: "white",
                        borderRadius: 8,
                        padding: 10,
                        fontWeight: "400",
                    }}
                />
                {showAttachmentAlert ? (
                    <AlertComponentForAttachment
                        title={"Attachment"}
                        attachmentOne={async () => {
                            await attachmentAlert("one");
                        }}
                        attachmentTwo={async () => {
                            await attachmentAlert("two");
                        }}
                        image1Uri={
                            attachmentClick == "one"
                                ? JSON.parse(productRegistrationDraft.attachment1).image1Uri
                                : JSON.parse(productRegistrationDraft.attachment2).image2Uri
                        }
                        base64One={
                            attachmentClick == "one"
                                ? JSON.parse(productRegistrationDraft.attachment1).image1Base64
                                : JSON.parse(productRegistrationDraft.attachment2).image2Base64
                        }
                        closeAlert={() => {
                            setShowAttachmentAlert(false);
                        }}
                        attachmentClick={attachmentClick}
                        fromScreen={"sampling"}
                    />
                ) : null}

                <View style={{ flex: 1.5 }}>
                    <Header isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.8 }}>
                    <View
                        style={{
                            flex: 1,
                            flexDirection: "row",
                            width: "80%",
                            alignSelf: "center",
                        }}
                    >
                        <View style={{ flex: 0.5 }}>
                            <View
                                style={{
                                    flex: 0.5,
                                    borderBottomColor: "#5C666F",
                                    borderBottomWidth: 1.5,
                                }}
                            ></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View
                            style={{
                                flex: 1,
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Text
                                style={{ color: "#5C666F", fontSize: 14, fontWeight: "bold" }}
                            >
                                {title}
                            </Text>
                        </View>

                        <View style={{ flex: 0.5 }}>
                            <View
                                style={{
                                    flex: 0.5,
                                    borderBottomColor: "#5C666F",
                                    borderBottomWidth: 1.5,
                                }}
                            ></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>
                    </View>
                </View>

                <View
                    style={{
                        flex: 0.5,
                        flexDirection: context.isArabic ? "row-reverse" : "row",
                        width: "85%",
                        justifyContent: "center",
                        alignSelf: "center",
                        borderWidth: 1,
                        borderRadius: 18,
                        borderColor: "#abcfbf",
                    }}
                >
                    <View
                        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                    >
                        <Text
                            style={{ color: "#5C666F", fontSize: 13, fontWeight: "bold" }}
                        >
                            {myTasksDraft.taskId ? myTasksDraft.taskId : "-"}
                        </Text>
                    </View>

                    <View
                        style={{
                            flex: 0.003,
                            height: "50%",
                            alignSelf: "center",
                            borderWidth: 0.2,
                            borderColor: "#5C666F",
                        }}
                    />

                    <View style={{ flex: 0.1 }} />

                    <View
                        style={{
                            flex: 0.8,
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Menu
                            renderer={Popover}
                            rendererProps={{ preferredPlacement: "bottom" }}
                        >
                            <MenuTrigger style={styles.menuTrigger}>
                                <Text
                                    numberOfLines={1}
                                    style={{
                                        color: "#5C666F",
                                        textDecorationLine: "underline",
                                        fontSize: 13,
                                        fontWeight: "bold",
                                        textAlign: context.isArabic ? "right" : "left",
                                    }}
                                >
                                    {establishmentDraft.establishmentName
                                        ? establishmentDraft.establishmentName
                                        : "-"}
                                </Text>
                            </MenuTrigger>
                            <MenuOptions style={styles.menuOptions}>
                                {/* <MenuOption onSelect={() => { }} > */}
                                <Text
                                    numberOfLines={1}
                                    style={{
                                        color: "#5C666F",
                                        fontSize: 13,
                                        fontWeight: "bold",
                                        textAlign: context.isArabic ? "right" : "left",
                                    }}
                                >
                                    {establishmentDraft.establishmentName
                                        ? establishmentDraft.establishmentName
                                        : "-"}
                                </Text>
                                {/* </MenuOption> */}
                            </MenuOptions>
                        </Menu>
                    </View>

                    <View style={{ flex: 0.3 }} />
                </View>

                <View style={{ flex: 0.2 }} />

                <View
                    style={{
                        flex: 0.5,
                        backgroundColor: "#abcfbe",
                        flexDirection: "row",
                        width: "85%",
                        alignItems: "center",
                        justifyContent: "center",
                        alignSelf: "center",
                        borderWidth: 1,
                        borderRadius: 18,
                        borderColor: "#abcfbf",
                    }}
                >
                    <Text
                        style={{
                            color: "#5C666F",
                            textAlign: "center",
                            fontSize: 13,
                            fontWeight: "bold",
                        }}
                    >
                        {
                            Strings[context.isArabic ? "ar" : "en"].prodcutRegistrationForm
                                .title
                        }
                    </Text>
                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 5.4, width: "80%", alignSelf: "center" }}>
                    <ScrollView style={{ flex: 1 }}>
                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.tradeName
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    value={productRegistrationDraft.tradeName}
                                    onChange={(val: string) => {
                                        productRegistrationDraft.setTradeName(val);
                                    }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.shelfLife
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    disabled={view ? true : false}
                                    onPress={
                                        view
                                            ? undefined
                                            : () => {
                                                dropdownRef && dropdownRef.current.focus();
                                            }
                                    }
                                    style={{
                                        height: "70%",
                                        width: "100%",
                                        flexDirection: context.isArabic ? "row-reverse" : "row",
                                        justifyContent: "center",
                                        alignSelf: "center",
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: "85%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Dropdown
                                            ref={dropdownRef}
                                            value={productRegistrationDraft.shelfLife}
                                            onChangeText={(val: string) => {
                                                productRegistrationDraft.setShelfLife(val);
                                            }}
                                            disabled={view}
                                            itemTextStyle={{
                                                width: "100%",
                                                height: "100%",
                                                textAlign: context.isArabic ? "center" : "center",
                                                fontSize: 10,
                                                padding: 0,
                                                color: fontColor.TextBoxTitleColor,
                                            }}
                                            containerStyle={{
                                                width: "100%",
                                                height: "100%",
                                                alignSelf: "flex-start",
                                            }}
                                            data={shelfLife}
                                        />
                                    </View>
                                    <View
                                        style={{
                                            width: "15%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{
                                                height: 16,
                                                width: 16,
                                                transform: [{ rotate: "90deg" }],
                                            }}
                                            resizeMode={"contain"}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.temperature
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    disabled={view ? true : false}
                                    onPress={
                                        view
                                            ? undefined
                                            : () => {
                                                dropdownRef2 && dropdownRef2.current.focus();
                                            }
                                    }
                                    style={{
                                        height: "70%",
                                        width: "100%",
                                        flexDirection: context.isArabic ? "row-reverse" : "row",
                                        justifyContent: "center",
                                        alignSelf: "center",
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: "85%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Dropdown
                                            ref={dropdownRef2}
                                            value={productRegistrationDraft.temperature}
                                            onChangeText={(val: string) => {
                                                productRegistrationDraft.setTemperature(val);
                                            }}
                                            disabled={view}
                                            itemTextStyle={{
                                                width: "100%",
                                                height: "100%",
                                                textAlign: context.isArabic ? "center" : "center",
                                                fontSize: 10,
                                                padding: 0,
                                                color: fontColor.TextBoxTitleColor,
                                            }}
                                            containerStyle={{
                                                width: "100%",
                                                height: "100%",
                                                alignSelf: "flex-start",
                                            }}
                                            data={storageTemp}
                                        />
                                    </View>
                                    <View
                                        style={{
                                            width: "15%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{
                                                height: 16,
                                                width: 16,
                                                transform: [{ rotate: "90deg" }],
                                            }}
                                            resizeMode={"contain"}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.productDescription
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    onChange={(val: string) => {
                                        productRegistrationDraft.setProductDescription(val);
                                    }}
                                    value={productRegistrationDraft.productDescription}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {Strings[context.isArabic ? "ar" : "en"].samplingForm.unit}{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    disabled={view ? true : false}
                                    onPress={
                                        view
                                            ? undefined
                                            : () => {
                                                dropdownRef3 && dropdownRef3.current.focus();
                                            }
                                    }
                                    style={{
                                        height: "70%",
                                        width: "100%",
                                        flexDirection: context.isArabic ? "row-reverse" : "row",
                                        justifyContent: "center",
                                        alignSelf: "center",
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: "85%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Dropdown
                                            ref={dropdownRef3}
                                            value={productRegistrationDraft.unit}
                                            onChangeText={(val: string) => {
                                                productRegistrationDraft.setUnit(val);
                                            }}
                                            disabled={view}
                                            itemTextStyle={{
                                                width: "100%",
                                                height: "100%",
                                                textAlign: context.isArabic ? "center" : "center",
                                                fontSize: 10,
                                                padding: 0,
                                                color: fontColor.TextBoxTitleColor,
                                            }}
                                            containerStyle={{
                                                width: "100%",
                                                height: "100%",
                                                alignSelf: "flex-start",
                                            }}
                                            data={unit}
                                        />
                                    </View>
                                    <View
                                        style={{
                                            width: "15%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{
                                                height: 16,
                                                width: 16,
                                                transform: [{ rotate: "90deg" }],
                                            }}
                                            resizeMode={"contain"}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"].samplingForm
                                            .netWeight
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    keyboardType="number-pad"
                                    value={productRegistrationDraft.weight}
                                    onChange={(val: string) => {
                                        /*     if (val == '') {
                                                                    productRegistrationDraft.setWeight(val);
                                                                }
                                                                else if (validateNumber(val)) { */
                                        productRegistrationDraft.setWeight(val);
                                        // }
                                    }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {Strings[context.isArabic ? "ar" : "en"].samplingForm.package}{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    disabled={view ? true : false}
                                    onPress={
                                        view
                                            ? undefined
                                            : () => {
                                                dropdownRef4 && dropdownRef4.current.focus();
                                            }
                                    }
                                    style={{
                                        height: "70%",
                                        width: "100%",
                                        flexDirection: context.isArabic ? "row-reverse" : "row",
                                        justifyContent: "center",
                                        alignSelf: "center",
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: "85%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Dropdown
                                            ref={dropdownRef4}
                                            value={productRegistrationDraft.package}
                                            onChangeText={(val: string) => {
                                                productRegistrationDraft.setpackage(val);
                                            }}
                                            disabled={view}
                                            itemTextStyle={{
                                                width: "100%",
                                                height: "100%",
                                                textAlign: context.isArabic ? "center" : "center",
                                                fontSize: 10,
                                                padding: 0,
                                                color: fontColor.TextBoxTitleColor,
                                            }}
                                            containerStyle={{
                                                width: "100%",
                                                height: "100%",
                                                alignSelf: "flex-start",
                                            }}
                                            data={packagetype}
                                        />
                                    </View>
                                    <View
                                        style={{
                                            width: "15%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{
                                                height: 16,
                                                width: 16,
                                                transform: [{ rotate: "90deg" }],
                                            }}
                                            resizeMode={"contain"}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"].samplingForm
                                            .brandName
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    value={productRegistrationDraft.brandName}
                                    onChange={(val: string) => {
                                        productRegistrationDraft.setbrandName(val);
                                    }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.internationalBarcode
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    keyboardType="number-pad"
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    value={productRegistrationDraft.internationalBarcode != '' ? productRegistrationDraft.internationalBarcode : inspectionProductEnquiry?.getBarCode()}
                                    onChange={(val: string) => {
                                        productRegistrationDraft.setInternationalBarcode(val);
                                    }}
                                />
                            </View>
                        </View>
                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"]
                                            .prodcutRegistrationForm.foodManufacturer
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TextInputComponent
                                    placeholder={""}
                                    editable={view ? false : true}
                                    style={{
                                        height: "70%",
                                        textAlign: context.isArabic ? "center" : "center",
                                        alignSelf: "center",
                                        width: "100%",
                                        color: fontColor.TextBoxTitleColor,
                                        fontSize: 12,
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                        padding: 4,
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                    value={productRegistrationDraft.foodManufacturer}
                                    onChange={(val: string) => {
                                        productRegistrationDraft.setFoodManufacturer(val);
                                    }}
                                />
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 1,
                                height: HEIGHT * 0.06,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"].samplingForm
                                            .countryOrigin
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View style={styles.TextInputContainer}>
                                <TouchableOpacity
                                    disabled={view ? true : false}
                                    onPress={
                                        view
                                            ? undefined
                                            : () => {
                                                dropdownRef5 && dropdownRef5.current.focus();
                                            }
                                    }
                                    style={{
                                        height: "70%",
                                        width: "100%",
                                        flexDirection: context.isArabic ? "row-reverse" : "row",
                                        justifyContent: "center",
                                        alignSelf: "center",
                                        borderRadius: 6,
                                        backgroundColor: fontColor.TextInputBoxColor,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: "85%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Dropdown
                                            ref={dropdownRef5}
                                            value={productRegistrationDraft.countryOfOrigin ? productRegistrationDraft.countryOfOrigin : 'United Arab Emirates'}
                                            onChangeText={(val: any) => {
                                                productRegistrationDraft.setCountryOfOrigin(val);
                                            }}
                                            disabled={view}
                                            itemTextStyle={{
                                                width: "100%",
                                                height: "100%",
                                                textAlign: context.isArabic ? "center" : "center",
                                                fontSize: 10,
                                                padding: 0,
                                                color: fontColor.TextBoxTitleColor,
                                            }}
                                            containerStyle={{
                                                width: "100%",
                                                height: "100%",
                                                alignSelf: "flex-start",
                                            }}
                                            data={country}
                                        />
                                    </View>
                                    <View
                                        style={{
                                            width: "15%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Image
                                            source={require("./../assets/images/condemnation/dropdownArrow.png")}
                                            style={{
                                                height: 16,
                                                width: 16,
                                                transform: [{ rotate: "90deg" }],
                                            }}
                                            resizeMode={"contain"}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 0.2 }} />

                        <View
                            style={{
                                flex: 2,
                                height: HEIGHT * 0.08,
                                flexDirection: context.isArabic ? "row-reverse" : "row",
                            }}
                        >
                            <View style={styles.textContainer}>
                                <Text
                                    style={{
                                        color: fontColor.TitleColor,
                                        fontSize: 12,
                                        textAlign: context.isArabic ? "right" : "left",
                                        fontWeight: "bold",
                                        fontFamily: context.isArabic
                                            ? fontFamily.arabicTextFontFamily
                                            : fontFamily.textFontFamily,
                                    }}
                                >
                                    {
                                        Strings[context.isArabic ? "ar" : "en"].samplingForm
                                            .attachments
                                    }{" "}
                                </Text>
                            </View>

                            <View style={styles.space} />

                            <View
                                style={{
                                    flex: 1,
                                    justifyContent: "center",
                                    flexDirection: context.isArabic ? "row-reverse" : "row",
                                }}
                            >
                                <View style={{ flex: 0.7 }} />

                                <TouchableOpacity
                                    onPress={() => {
                                        setAttachmentClick("one");
                                        callToAttachment("one");
                                    }}
                                    disabled={view}
                                    style={{
                                        flex: 1,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        backgroundColor: fontColor.TextInputBoxColor,
                                        padding: 12,
                                        borderRadius: 8,
                                    }}
                                >
                                    <Image
                                        source={
                                            productRegistrationDraft.attachment1 &&
                                                productRegistrationDraft.attachment1 != ""
                                                ? {
                                                    uri: JSON.parse(
                                                        productRegistrationDraft.attachment1
                                                    ).image1Uri,
                                                }
                                                : require("./../assets/images/condemnation/attachmentImg.png")
                                        }
                                        style={{ height: 40, width: 40 }}
                                        resizeMode={"contain"}
                                    />
                                </TouchableOpacity>

                                <View style={styles.space} />

                                <TouchableOpacity
                                    onPress={() => {
                                        setAttachmentClick("two");
                                        callToAttachment("two");
                                    }}
                                    disabled={view}
                                    style={{
                                        flex: 1,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        backgroundColor: fontColor.TextInputBoxColor,
                                        padding: 12,
                                        borderRadius: 8,
                                    }}
                                >
                                    <Image
                                        source={
                                            productRegistrationDraft.attachment2 &&
                                                productRegistrationDraft.attachment2 != ""
                                                ? {
                                                    uri: JSON.parse(
                                                        productRegistrationDraft.attachment2
                                                    ).image2Uri,
                                                }
                                                : require("./../assets/images/condemnation/attachmentImg.png")
                                        }
                                        style={{ height: 40, width: 40 }}
                                        resizeMode={"contain"}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </View>

                <View style={{ flex: 0.22 }} />

                <View
                    style={{
                        flex: 0.9,
                        flexDirection: context.isArabic ? "row-reverse" : "row",
                        justifyContent: "center",
                        width: "80%",
                        alignSelf: "center",
                    }}
                >
                    <View style={{ flex: 0.2 }} />

                    <ButtonComponent
                        style={{
                            height: "55%",
                            width: "40%",
                            backgroundColor: fontColor.ButtonBoxColor,
                            borderRadius: 8,
                            alignSelf: "center",
                            justifyContent: "center",
                            alignItems: "center",
                            textAlign: "center",
                        }}
                        buttonClick={() => {
                            taskType.toString().toLowerCase() == "sampling"
                                ? submit()
                                : view && view == true
                                    ? NavigationService.goBack()
                                    : submit();
                        }}
                        buttonText={
                            taskType.toString().toLowerCase() == "sampling"
                                ? Strings[context.isArabic ? "ar" : "en"].startInspection.next
                                : view && view == true
                                    ? Strings[context.isArabic ? "ar" : "en"].condemnationForm.ok
                                    : Strings[context.isArabic ? "ar" : "en"].condemnationForm
                                        .submit
                        }
                        textstyle={{
                            textAlign: "center",
                            fontFamily: props.isArabic
                                ? fontFamily.arabicTextFontFamily
                                : fontFamily.textFontFamily,
                            fontSize: 12,
                            fontWeight: "bold",
                            color: fontColor.white,
                        }}
                    />

                    <View style={{ flex: 0.5 }} />

                    <ButtonComponent
                        style={{
                            height: "55%",
                            width: "40%",
                            backgroundColor: fontColor.ButtonBoxColor,
                            alignSelf: "center",
                            borderRadius: 8,
                            justifyContent: "center",
                            alignItems: "center",
                            textAlign: "center",
                        }}
                        buttonClick={() => {
                            NavigationService.navigate("InspectionProductEnquiryADAFSA");
                        }}
                        textstyle={{
                            textAlign: "center",
                            fontFamily: props.isArabic
                                ? fontFamily.arabicTextFontFamily
                                : fontFamily.textFontFamily,
                            fontSize: 12,
                            fontWeight: "bold",
                            color: fontColor.white,
                        }}
                        buttonText={
                            Strings[context.isArabic ? "ar" : "en"].condemnationForm.cancel
                        }
                    />

                    <View style={{ flex: 0.2 }} />
                </View>

                <View style={{ flex: 0.1 }} />

                <View style={{ flex: 1 }}>
                    <BottomComponent isArabic={context.isArabic} />
                </View>
            </ImageBackground>
        </SafeAreaView>
    );
};
const styles = StyleSheet.create({
    containter: {
        flex: 1,
    },
    fixed: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    TextInputContainer: {
        flex: 0.6,
        justifyContent: "center",
        alignSelf: "center",
    },
    space: {
        flex: 0.1,
    },

    textContainer: {
        flex: 0.4,
        justifyContent: "center",
    },
    menuOptions: {
        padding: 10,
    },
    menuTrigger: {
        padding: 5,
    },
});

export default observer(ProductRegistrationForm);
