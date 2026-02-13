// Import native modules
import React, { useContext, useEffect, useState } from 'react';
import { Alert, BackHandler, FlatList, Image, ImageBackground, SafeAreaView, ScrollView, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';

// Import UI components/widgets
import { routeNames } from '../../config/config';
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import ScreenTitleBC from '../components/ScreenTitleBC';
import ListSwitchBC from '../components/ListSwitchBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';
import { EmptyComponentBC } from '../components/ListHelperComponentsBC';
import CompliantStatusIllustrationBC from '../components/CompliantStatusIllustrationBC';
import AlertComponentForViolationBC from '../../components/AlertComponentForViolationBC'
// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import NavigationService from '../../services/NavigationService';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { getFlagString, getFormattedDate, getTaskStatusColor, isResponseSuccess, isTaskDelayed, matchSubString } from '../utils';
import { RealmController, SCHEMA_TYPE_BC } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { constants } from '../../config/constants';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles as taskStyles } from '../styles/taskStyles';
import { styles } from '../styles/taskDetailsStyles';
import { NavigationContext, StackActions, useFocusEffect, useNavigation } from '@react-navigation/native';

let realm = RealmController.getRealmInstance();



const InspectionTaskDetailsBC = (props: any) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionTasksDraft: rootStore.myTasksModel,
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        loginDraft: rootStore.loginModel,
        myTasksDraft: rootStore.myTasksModel,
        inspectionDownloadPDF: rootStore.inspectionDownloadPDFModelBC,
        tasksListDraft: rootStore.inspectionTasksListModelBC,
        violationChecklistDraft: rootStore.violationChecklistBC,
        establishmentDraft: rootStore.establishmentModel
    });

    const { inspectionTasksDraft, inspectionDetailsDraft, violationChecklistDraft, loginDraft, myTasksDraft, inspectionDownloadPDF, tasksListDraft, establishmentDraft } = useInject(mapStore);

const [isInspectionDetails, setIsInspectionDetails] = useState(true);
    const [loading, setLoading] = useState(true);
    const [isScheduled, setIsScheduled] = useState(false);
    const [acknowledgedTasks, setAcknowledgedTasks] = useState([]);
    const [violationFileteredData, setViolationFileteredData] = useState([]);
    const [showBusinessActivities, setShowBusinessActivities] = useState(false);
    const [isUndertakingDisabled, setIsUndertakingDisabled] = useState(false);
    const [showViolationAlert, setShowViolationAlert] = useState(false);

    let task = props?.route?.params?.task || {};
    let parentScreen = props?.route?.params?.parentScreen || "";
    let isDelayed = isTaskDelayed(task?.completionDateWithDayRemaining);
    let isRecallTask = inspectionDetailsDraft.getSrData()?.isRecallTask();
    let navigate = useNavigation()
    const popAction = StackActions.pop(2);

    useEffect(() => {
        // clear previous product & timer data from state
        inspectionDetailsDraft.resetProductsData();
        inspectionDetailsDraft.resetInspectionTimer();
        setShowViolationAlert(false)
        // Set selected task status
        setIsScheduled(inspectionTasksDraft.isTaskScheduled(task?.TaskStatus, task?.isAcknowledge));

        // fetch Inspection details
        fetchInspectionDetails();

        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    // If completeInspection prop received, then complete the inspection and remove from the task list
    useEffect(() => {
        if (props?.route?.params?.completeInspection) completeConfirmPress();
    }, [props?.route?.params?.completeInspection]);

    useEffect(() => {
        // If called from Undertaking Screen upon success, disable the button
        if (props?.route?.params?.undertakingSubmitted) {
            setIsUndertakingDisabled(true);
        }
    }, [props?.route?.params?.undertakingSubmitted]);

    const fetchBusinessActivites = () => {
        // setLoading(true);
        inspectionDetailsDraft.callBusinessActivityApi(task?.LicenseNumber, context?.isArabic)?.then((res: any) => {
            // setLoading(false);
        });
    }

    const isTransferOrMyTask = () => {
        return parentScreen === constants.DASHBOARD_TASK_TYPES.MY_TASKS || parentScreen === constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS;
    }

    const fetchInspectionDetails = (isInProgressAction: boolean = false) => {
        setLoading(true);
        let payload = { InspectionReference: task?.TaskId };
        inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic, isTransferOrMyTask())?.then((response) => {
            setLoading(false);
            fetchBusinessActivites();
            // If called from Undertaking Screen upon success, disable the button else check whether already submitted
            setIsUndertakingDisabled(props?.route?.params?.undertakingSubmitted || inspectionDetailsDraft.isUndertakingDisabled());
            // Not required as of now, user should be able to acknowledge multiple tasks
            // showAcknowledgedWarning();
            // If recall tasks, then only one product will be there
            // Hence, assign the product as current to handle food alerts
            if (inspectionDetailsDraft.getSrData()?.isRecallTask() && inspectionDetailsDraft.getProductsList() && inspectionDetailsDraft.getProductsList()!.length > 0) {
                inspectionDetailsDraft.setSelectedProduct(inspectionDetailsDraft.getProductsList()![0])
            }
            if (isInProgressAction) {
                onStartInspection();
                reloadMyTasks(false);
            }
        });
    }

    const handleBackPress = () => {
        // NavigationService.goBack(); 
        // NavigationService.navigate(routeNames.MyTasks)
        // if come from sr information go to my task screen  
        props.route.params.isComingFromSrInformation ? navigate.dispatch(popAction) : NavigationService.goBack();
        return true;
    }

    const toggleListSwitch = () => {
        setIsInspectionDetails(!isInspectionDetails);
    }

    const showAcknowledgedWarning = () => {
        let acknowledgedTasksTemp = inspectionTasksDraft.getAcknowledgedTasks();
        setAcknowledgedTasks(acknowledgedTasksTemp);
        // If any task is acknowledged and its not the current task; stop user from proceeding
        if (acknowledgedTasksTemp?.length > 0 && inspectionTasksDraft.isTaskScheduled(task?.TaskStatus, task?.isAcknowledge))
            ToastAndroid.show(Strings[chosenLanguage].ACKNOWLEDGE_TASK_ERROR, ToastAndroid.LONG);
    }

    const onTeamsTaskAcknowledgeSuccess = () => {
        NavigationService.navigate(routeNames.InspectionMyTeamsTaskBC, { reloadTasks: true });
    }

    const onTransferTaskCompleteSuccess = () => {
        NavigationService.navigate(routeNames.InspectionTransferInitiatedBC, { reloadTasks: true });
    }

    const onAcknowledgePress = () => {
        setLoading(true);
        inspectionDetailsDraft.callInspectionUpdateApi(loginDraft.getInspectorId(), loginDraft.getUsername(), inspectionDetailsDraft.getProductsList(), false, context?.isArabic, true).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                if (parentScreen === constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS) {
                    tasksListDraft.updateTaskStatus(task?.TaskId, parentScreen);
                    RealmController.deleteTasksInformationBC(realm, task?.TaskId, () => { });
                } else if (parentScreen === constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS) {
                    RealmController.deleteTasksInformationBC(realm, task?.TaskId, () => { });
                    reloadMyTasks()
                }
                else if (parentScreen === constants.DASHBOARD_TASK_TYPES.MY_TASKS) {
                    reloadMyTasks(false);
                }
                // Set task acknowledged
                setIsScheduled(false);
                fetchInspectionDetails();
            }
        });
    }

    const isInspectionInProgress = () => {
        return matchSubString(inspectionDetailsDraft.inProgress || "", "y") && parentScreen !== constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS;
    }

    const setInspectionInProgress = () => {
        // If already in progress, then directly start inspection
        if (isInspectionInProgress()) {
            onStartInspection();
        }
        // Call Inspection Details API to make the inspection In Progress
        else {
            setLoading(true);
            inspectionDetailsDraft.callInspectionUpdateApi(loginDraft.getInspectorId(), loginDraft.getUsername(), inspectionDetailsDraft.getProductsList(), false, context?.isArabic, true).then((response: any) => {
                if (isResponseSuccess(response?.Status)) {
                    // Refresh Inspection & My Tasks
                    fetchInspectionDetails(true);
                }
            });
        }
    }

    const onStartInspection = () => {
        NavigationService.navigate(routeNames.InspectionProductsBC, {
            inspectionReference: task?.TaskId,
            tradelicense: task?.LicenseNumber,
        });
    }

    const onTransferPress = () => {
        if (inspectionDetailsDraft.getSrData()?.isFinalizeOrTransferAllowed()) {
            NavigationService.navigate(routeNames.InspectionTransferBC, {
                task
            });
        }
        else {
            onSrPress(true);
        }
    }

    const onReviewPress = () => {
        setLoading(true);
        inspectionDownloadPDF.callDownloadReviewReportAPI(inspectionDetailsDraft?.getSrData()?.srId!, constants.REPORT_TYPES.IMPORT, context?.isArabic).then((response) => {
            setLoading(false);
        });
    }

    const onNocPress = () => {
        NavigationService.navigate(routeNames.InspectionNocUpdateBC, { taskId: task?.TaskId });
    }

    const reloadTransferTasks = (navigateBack: boolean = true) => {
        navigateBack && setLoading(true);
        tasksListDraft.getTasksList(context?.isArabic, constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS, constants.DASHBOARD_TASK_TYPES.PENDING_TASKS, loginDraft.getInspectorId(), constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS, 0)?.then((res) => {
            setLoading(false);
        });
    }

    // Following existing handling of reload tasks
    const reloadMyTasks = (navigateBack: boolean = true) => {
        // Reloading Transfer tasks because same tasks are also available in My Tasks
        reloadTransferTasks(navigateBack);
        navigateBack && setLoading(true);
        let loginData = RealmController.getLoginData(realm, LoginSchema.name);
        loginData = loginData['0'] ? loginData['0'] : {};
        myTasksDraft.callToGetTaskApi(loginData, true, context.isArabic, true).then(() => {
            setLoading(false);
            if (parentScreen === constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS) {
                onTeamsTaskAcknowledgeSuccess();
                return;
            }
            if (navigateBack) {
                if (parentScreen === constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS) {
                    onTransferTaskCompleteSuccess();
                }
                else NavigationService.goBack();
            }
        });
    }

    const completeConfirmPress = () => {
        setLoading(true);
        // Passing Complete Inspection flag as true
        // To finalize the complete inspection
        inspectionDetailsDraft.callInspectionUpdateApi(loginDraft.getInspectorId(), loginDraft.getUsername(), undefined, true, context?.isArabic).then((response: any) => {
            setLoading(false);
            violationChecklistDraft.getViolationChecklist() && submitViolationPress();
            if (isResponseSuccess(response?.Status)) {
                inspectionDetailsDraft.resetInspectionTimer();
                reloadMyTasks();
                RealmController.deleteTasksInformationBC(realm, task?.TaskId, () => { });
            }
        });
    }

    const onSrPress = (showWarning: boolean = false) => {
        NavigationService.navigate(routeNames.InspectionCustomDeclarationBC, { showWarning, LicenseNumber: task?.LicenseNumber });
    }

    const isNocUpdateEnabled = () => {
        let isEnabled = false;
        // If SR type is import and Transfer flag is yes
        if (matchSubString(inspectionDetailsDraft.getSrData()?.srType || "", constants.REPORT_TYPES.IMPORT) && matchSubString(inspectionDetailsDraft?.getSrData()?.transferRequestFlag!, "y")) {
            isEnabled = true;
        }
        return isEnabled;
    }

    const isReportEnabled = () => {
        return matchSubString(inspectionDetailsDraft.getSrData()?.srType || "", constants.REPORT_TYPES.IMPORT) && inspectionDetailsDraft.isAnyProductsInspected();
    }

    const submitViolationPress = () => {
        setLoading(true);
        let checklist: any = violationChecklistDraft.getViolationChecklist()

        let vquestionaire = Array();

        checklist.map((item: { check: boolean; QuestionNameArabic: any; fine: any; QuestionNameEnglish: any; violation_code: any; }, index: any) => {
            if (item.check == true) {
                vquestionaire.push({
                    "ViolationDescription": item.QuestionNameArabic,
                    "ATTRIB3": true,
                    "ATTRIB2": "",
                    "ATTRIB1": "",
                    "OwnerEmiratesId": '',
                    "Owner": '',
                    "ViolationCode": item.violation_code,
                    "ViolationAmount": item.fine,
                    "FinalPaymentAmount": 1000,
                    "NoOfViolators": '',
                    "ViolationDetails": [{
                        "ViolatedParameters": {
                            "Description": item.QuestionNameArabic,
                            "Score": 0,
                            "ParameterRisk": '',
                            "GracePeriod": '',
                            "DescEng": item.QuestionNameEnglish,
                            "ParameterNumber": '',
                            "ParameterSection": '',
                            "QuestionAra": '',
                            "QuestionEnglish": item.QuestionNameEnglish,
                            "DescAra": item.QuestionNameArabic
                        }
                    }],
                    "OpportunityAttachmentDetails": {
                        "OpportunityAttachment": [
                            {
                                "HLSFileName": '',
                                "HLSFileExt": '',
                                "Classification": "string",
                                "DocumentBufferContent": ''
                            }
                        ]
                    }
                })
            }
        })
        const payload = {
            "LicenseNo": task?.LicenseNumber ? `CN-${task?.LicenseNumber}` : '',
            "AcknowledgeFlag": 'Y',
            "InspectionNo": task?.TaskId ? task?.TaskId : '',
            "Violations": {
                "Opportunity": {
                    "OpportunityViolation": vquestionaire
                }
            }
        }
        console.log('payload_violation', payload);
        vquestionaire && violationChecklistDraft.violationSubmission(payload).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                setShowViolationAlert(false);

            }
        });
        setShowViolationAlert(false);

    }

    const onCompleteBefore = () => {
        let checklist: any = violationChecklistDraft.getViolationChecklist()
        let temparray = Array();
        if (checklist.length) {
            checklist.map((item: { check: boolean; QuestionNameArabic: any; fine: any; QuestionNameEnglish: any; violation_code: any; }, index: any) => {
                if (item.check == true) {
                    temparray.push(item)
                }
            })
            setViolationFileteredData(temparray)
            if (temparray?.length) {
                setShowViolationAlert(true)
                // submitViolationPress()
            } else {
                onCompletePress();
            }
        } else {
            onCompletePress();
        }
    }
    const onCompletePress = () => {
        if (inspectionDetailsDraft.getSrData()?.isFinalizeOrTransferAllowed()) {
            showCompleteInspectionAlert();
        }
        else {
            onSrPress(true);
        }
    }

    const showCompleteInspectionAlert = () => {
        Alert.alert(Strings[chosenLanguage].inspectionConfirmationBC.confirm, Strings[chosenLanguage].taskDetailsBC.completeInspectionWarning, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => null,
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => completeConfirmPress(),
            }
        ]);
    }

    const onUndertakingPress = () => {
        NavigationService.navigate(routeNames.InspectionUndertakingBC, { taskId: task?.TaskId });
    }

    const isCompleteButtonDisabled = () => {
        return !isRecallTask && !inspectionDetailsDraft.isAllProductsInspected();
    }

    const isTransferDisabled = () => {
        return isRecallTask;
        // TODO: Update when requested from BA
        // || inspectionDetailsDraft.isTransferOrBulkDisabled();
        // || inspectionDetailsDraft.isAllProductsInspected();
    }

    const getAccountAddress = () => {
        try {
            let parsedAddress = JSON.parse(task?.addressObj);
            let address = "";
            if (parsedAddress[0]) {
                if (parsedAddress[0]?.AddressLine1) address += parsedAddress[0]?.AddressLine1;
                if (parsedAddress[0]?.AddressLine2) address += (parsedAddress[0]?.AddressLine1 ? "\n" : "") + parsedAddress[0]?.AddressLine2;
            }
            return address;
        }
        catch (e) {
            return "";
        }
    }

    const renderButtonItem = (text: string, onPress: any, enabled: boolean = true, isSecondary: boolean = false, icon: any = undefined) => {
        return (
            <ButtonComponentBC buttonStyle={{ flex: 1 }} buttonText={text} onPress={onPress} disabled={loading || !enabled} isSecondary={isSecondary} icon={icon} />
        )
    }

    const renderButtonRow = (buttonText1: string, onPress1: any, enabled1: boolean = true, isSecondary1: boolean = false, icon1: any = undefined, buttonText2: string, onPress2: any, enabled2: boolean = true, isSecondary2: boolean = false, icon2: any = undefined,) => {

        return (
            <View style={[styles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderButtonItem(buttonText1, onPress1, enabled1, isSecondary1, icon1)}
                <View style={commonStyles.separator} />
                {renderButtonItem(buttonText2, onPress2, enabled2, isSecondary2, icon2)}
            </View>
        )
    }

    const renderAcknowledgeButton = () => {
        // TODO:PUT STRING
        let isTaskCompleted = getTaskStatus() === "Completed"
        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].taskListBC.acknowledge}
                disabled={isTaskCompleted}
                onPress={onAcknowledgePress} />
        )
    }

    const renderNocButton = () => {
        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].updateNoc.updateNoc}
                onPress={onNocPress}
                disabled={!isNocUpdateEnabled()}
            />
        )
    }

    const renderInspectionReportButton = () => {
        return (
            <ButtonComponentBC
                icon={require('../../assets/images/utils/icon-download.png')}
                buttonText={Strings[chosenLanguage].taskDetailsBC.reviewInspection}
                disabled={!isReportEnabled()}
                onPress={onReviewPress}
            />
        )
    }

    const renderHistoryButtons = () => {
        return (
            <View style={styles.buttonContainer}>
                {renderInspectionReportButton()}
                {
                    isNocUpdateEnabled() ?
                        <>
                            <View style={{ margin: 5 }} />
                            {renderNocButton()}
                        </> : null
                }
            </View>
        )
    }

    const renderBottomButtons = () => {
        if (!inspectionDetailsDraft.getInspectionNumber()) return (<View style={styles.buttonContainer} />);
        else if (parentScreen === constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS) {
            return (
                <>
                    <View style={styles.buttonContainer}>
                        {isScheduled ? renderAcknowledgeButton() : null}
                    </View>
                </>
            );
        }
        else if (parentScreen === constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS) {
            return (
                <>
                    {renderHistoryButtons()}
                </>
            );
        }
        return (
            <View style={styles.buttonContainer}>
                {
                    isScheduled ? null :
                        renderButtonRow(Strings[chosenLanguage].taskDetailsBC.transferInspection, onTransferPress, !isTransferDisabled(), false, undefined,
                            Strings[chosenLanguage].taskDetailsBC.updateNoc, onNocPress, isNocUpdateEnabled(), true, undefined)
                }
                {
                    isScheduled ? null :
                        renderButtonRow(Strings[chosenLanguage].taskDetailsBC.completeInspection, onCompleteBefore, !isCompleteButtonDisabled(), false, undefined,
                            Strings[chosenLanguage].taskDetailsBC.undertaking, onUndertakingPress, !isUndertakingDisabled, true, undefined)
                }
                {
                    isScheduled ?
                        renderAcknowledgeButton()
                        :
                        renderButtonRow(Strings[chosenLanguage].taskDetailsBC.startInspection, setInspectionInProgress, true, false, undefined,
                            Strings[chosenLanguage].taskDetailsBC.reviewInspection, onReviewPress, isReportEnabled(), true, require('../../assets/images/utils/icon-download.png'))
                }
            </View>
        )
    }

    const renderHeader = () => {
        return (
            <View style={commonStyles.header}>
                {/* if come from sr information pass true to go  my task screen   */}
                <Header isArabic={context?.isArabic} isComingFromSrInformation={props.route.params.isComingFromSrInformation} />
            </View>
        )
    }

    const renderBottomBar = () => {
        return (
            <View style={commonStyles.bottomBar}>
                <BottomComponent isArabic={context?.isArabic} isNavigate={true} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].taskDetailsBC.taskDetails} />
        )
    }

    const renderListSwitch = () => {
        return (
            <View style={styles.switchWrapper}>
                <ListSwitchBC
                    primaryButtonTitle={Strings[chosenLanguage].inspectionDetailsBC.inspectionDetails}
                    secondaryButtonTitle={Strings[chosenLanguage].taskDetailsBC.accountDetails}
                    isPrimarySelected={isInspectionDetails}
                    primaryButtonPress={toggleListSwitch}
                    secondaryButtonPress={toggleListSwitch} />
            </View>
        )
    }

    const renderCompliantImage = (status: string) => {
        if (inspectionDetailsDraft.getSrData()?.isSrApprovalCompleted() || inspectionDetailsDraft.getSrData()?.isStatusSuspendOn()) {
            return (
                <View style={{ marginEnd: 5 }}>
                    <CompliantStatusIllustrationBC compliantStatus={status} />
                </View>
            );
        }
    }

    const renderActionRow = (name: string, value: any, onPress: any) => {
        let valueToShow = value || Strings[chosenLanguage].taskListBC.notAvailable;
        return (
            <View style={[taskStyles.taskItemRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                <Text style={[taskStyles.rowItemName, textStyles.textHeading, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                {
                    value ?
                        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} onPress={onPress} style={[textStyles.hyperlinkWrapper, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                            {renderCompliantImage(inspectionDetailsDraft.getSrData()?.relatedSrStatus || "")}
                            <Text style={[taskStyles.rowItemValue, textStyles.textValue, textStyles.hyperlinkText, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{valueToShow}</Text>
                        </TouchableOpacity>
                        :
                        <Text style={[taskStyles.rowItemValue, textStyles.textValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{valueToShow}</Text>
                }
            </View>
        );
    }

    const renderRow = (name: string, value: any, imgSrc: any = undefined, isNotApplicable: boolean = false, valueStyle: any = {}) => {
        let valueToShow = value || (isNotApplicable ? Strings[chosenLanguage].taskDetailsBC.notApplicable : Strings[chosenLanguage].taskListBC.notAvailable);
        return (
            <View style={[taskStyles.taskItemRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, imgSrc ? { alignItems: 'center' } : {}]}>
                <Text style={[taskStyles.rowItemName, textStyles.textHeading, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                <Text style={[taskStyles.rowItemValue, textStyles.textValue, { ...valueStyle }, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{valueToShow}</Text>
                {imgSrc ? <Image source={imgSrc} style={taskStyles.rowImageStyle} /> : null}
            </View>
        );
    }

    const renderImpExpSrData = () => {
        if (!inspectionDetailsDraft.getInspectionNumber()) return null;
        return (
            <>
                {/* {renderRow(Strings[chosenLanguage].taskDetailsBC.arrivalDate, getFormattedDate(inspectionDetailsDraft?.getSrData()?.arrivalDate!))} */}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.accountName, inspectionDetailsDraft?.getSrData()?.accountName)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.accountActivity, inspectionDetailsDraft?.businessActivity)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.transferFlag,
                    getFlagString(inspectionDetailsDraft?.getSrData()?.transferRequestFlag!, context?.isArabic),
                    matchSubString(inspectionDetailsDraft?.getSrData()?.transferRequestFlag!, 'y') ? require('../../assets/images/utils/icon-transfer.png') : undefined,
                    true)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.serviceRequest, inspectionDetailsDraft?.getSrData()?.srNum)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.eServiceRef, !inspectionDetailsDraft?.getSrData()?.eServiceNumber ? task.PortalRefNumber : inspectionDetailsDraft?.getSrData()?.eServiceNumber)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.customsDeclaration, inspectionDetailsDraft?.getSrData()?.customsDeclaration)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.destinationEmirate, inspectionDetailsDraft?.getSrData()?.destinationEmirate, undefined, true)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.numberOfProducts, inspectionDetailsDraft.getProductsList()?.length)}
                {
                    inspectionDetailsDraft.getSrData()?.isImportInspection() ?
                        renderActionRow(Strings[chosenLanguage].taskDetailsBC.declarationInfo, inspectionDetailsDraft?.getSrData()?.relatedSrNumber || Strings[chosenLanguage].customsDeclarationBC.linkDeclaration, onSrPress)
                        : null
                }
                {/* {renderRow(Strings[chosenLanguage].taskDetailsBC.portalRef, inspectionDetailsDraft?.getSrData()?.eServiceNumber)} */}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.entryPort, inspectionDetailsDraft?.getSrData()?.poe)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.declarationNo, !inspectionDetailsDraft?.getSrData()?.declarationNum ? task.DeclarationNo : inspectionDetailsDraft?.getSrData()?.declarationNum )}
            </>
        )
    }

    const getTaskStatus = () => {
        return loading ? "" : isInspectionInProgress() ? constants.IN_PROGRESS_STATUS_VALUE : inspectionDetailsDraft.status;
    }

    const renderTaskDetails = () => {
        return (
            <>
                {renderRow(Strings[chosenLanguage].taskDetailsBC.inspectionId, task?.TaskId)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.inspectionType, task?.TaskType)}
                {renderRow(Strings[chosenLanguage].taskListBC.status, getTaskStatus(), undefined, undefined, { color: getTaskStatusColor(getTaskStatus() || "") })}
                {
                    parentScreen === constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS ?
                        renderRow(Strings[chosenLanguage].taskListBC.completionDate, getFormattedDate(task?.Updated))
                        :
                        renderRow(Strings[chosenLanguage].taskListBC.requestDate, getFormattedDate(task?.CreatedDate))
                }
                {renderImpExpSrData()}
            </>
        )
    }

    const renderAccountDetails = () => {
        return (
            <>
                {renderRow(Strings[chosenLanguage].taskDetailsBC.accountName, (context?.isArabic ? task?.EstablishmentNameAR : task?.EstablishmentName) || inspectionDetailsDraft?.getSrData()?.accountName)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.licenseSource, task?.LicenseSourceName)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.licenseStart, task?.LicenseRegDate ? getFormattedDate(task?.LicenseRegDate) : "")}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.licenseExpiry, task?.LicenseExpireDate ? getFormattedDate(task?.LicenseExpireDate) : "")}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.tradeLicense, task?.LicenseNumber)}
                {renderBusinessActivities()}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.contact, task?.Mobile)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.address, getAccountAddress())}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.area, task?.Area)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.city, task?.City)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.sector, task?.Sector)}
            </>
        )
    }

    const renderEmptyList = () => {
        return (<EmptyComponentBC />)
    }

    const renderBusinessActivityItem = (item: any) => {
        return (<Text style={[taskStyles.rowItemValue, textStyles.textValue]}>{item}</Text>)
    }

    const renderBusinessActivitiesList = () => {
        return (
            <FlatList
                data={inspectionDetailsDraft.listOfBusinessActivities}
                ListEmptyComponent={() => renderEmptyList()}
                scrollEnabled={false}
                renderItem={({ item, index }) => renderBusinessActivityItem(item)}
            />
        )
    }

    const renderBusinessActivities = () => {
        if (!inspectionDetailsDraft.listOfBusinessActivities?.length) {
            return renderRow(Strings[chosenLanguage].taskDetailsBC.businessActivities, inspectionDetailsDraft?.businessActivity);
        };
        return (
            <TouchableOpacity onPress={() => setShowBusinessActivities(!showBusinessActivities)}>
                {renderRow(Strings[chosenLanguage].taskDetailsBC.businessActivities,
                    showBusinessActivities ? renderBusinessActivitiesList() : inspectionDetailsDraft.listOfBusinessActivities![0] + '...')}
            </TouchableOpacity>
        )
    }

    const renderDetails = () => {
        return (
            <ScrollView style={[styles.inspectionDetailsView, context?.isArabic ?
                [styles.inspectionDetailsViewAR, isDelayed ? taskStyles.taskItemDelayedAR : taskStyles.taskItemScheduledAR] :
                [styles.inspectionDetailsViewEN, isDelayed ? taskStyles.taskItemDelayedEN : taskStyles.taskItemScheduledEN]]}
                nestedScrollEnabled={true}
                contentContainerStyle={commonStyles.scrollViewContentContainer}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}>
                {isInspectionDetails ? renderTaskDetails() : renderAccountDetails()}
            </ScrollView>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderListSwitch()}
                    {renderDetails()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {showViolationAlert &&
                    <AlertComponentForViolationBC
                        okmsg={'Ok'}
                        cancelmsg={'Cancel'}
                        title={'Confirm Selected Violation To Submit'}
                        showScore={true}
                        violationArray={violationFileteredData.length ? violationFileteredData : violationChecklistDraft.getViolationChecklist()}
                        closeAlert={() => {
                            setShowViolationAlert(false);
                            NavigationService.navigate(routeNames.InspectionProductsBC)
                            // onCompletePress()
                        }}
                        okAlert={() => {
                            setShowViolationAlert(false);
                            onCompletePress()
                        }}
                    />
                }
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionTaskDetailsBC);