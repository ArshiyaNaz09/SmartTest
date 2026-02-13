import React, { useContext, useEffect, useState } from "react";
import { View, ImageBackground, SafeAreaView, Text, BackHandler, ScrollView, Alert, ToastAndroid } from "react-native";

// Import depdendencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { getBillType, getCustomsStatusColor, getDeclarationActionString, getFormattedDate, isResponseSuccess } from "../utils";
import { fontColor } from "../../config/config";
import { constants } from "../../config/constants";

// Import Components
import SpinnerComponentBC from "../components/SpinnerComponentBC";
import Header from "../../components/Header";
import TitleWithIdAndTimerBC from "../components/TitleWithIdAndTimerBC";
import ScreenTitleBC from "../components/ScreenTitleBC";
import BottomComponent from "../../components/BottomComponent";
import ButtonComponentBC from "../components/widgets/ButtonComponentBC";
import TextInputComponentBC from "../components/widgets/TextInputComponentBC";

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/inspectionProductStyle';

interface Props {
    route: any;
};

const InspectionCustomDeclarationBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";
    const showWarning = props.route?.params?.showWarning;
    const LicenseNumber = props.route?.params?.LicenseNumber;

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        inspectionDownloadPDF: rootStore.inspectionDownloadPDFModelBC,
        violationChecklistDraft: rootStore.violationChecklistBC,
        loginDraft : rootStore.loginModel
    });

    const { inspectionDetailsDraft, inspectionDownloadPDF, violationChecklistDraft, loginDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(Object);
    const [isSuspendOn, setSuspendOn] = useState(false);
    const [declarationNumber, setDeclarationNumber] = useState('');
    const [reasonSummary, setReasonSummary] = useState('');
    const [fieldError, setFieldError] = useState('');

    useEffect(() => {
        fetchCustomDeclarationData();
        showPendingApprovalMessage();
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const showPendingApprovalMessage = () => {
        // show if declaration is not done and user clicks on finalize inspection
        if (showWarning === true) {
            ToastAndroid.show(Strings[chosenLanguage].customsDeclarationBC.completeProcess, ToastAndroid.LONG);
        }
    }

    const fetchCustomDeclarationData = (isLinking: boolean = false) => {
        // if related sr is not available, no need to call the api
        if (!inspectionDetailsDraft?.getSrData()?.getRelatedSrNumber()) {
            // Show error only if linking was successful but data not updated in Siebel
            if (isLinking) {
                ToastAndroid.show(Strings[chosenLanguage].RELATED_SR_NOT_AVAILABLE, ToastAndroid.LONG);
            }
            return;
        }
        setLoading(true);
        inspectionDetailsDraft.callSrDeclarationApi(context?.isArabic).then((response: any) => {
            setData(inspectionDetailsDraft.srDeclarationList![0]);
            setLoading(false);
            // set suspended flag depending on the current status of CD
            setSuspendOn(inspectionDetailsDraft.getSrData()?.isStatusSuspendOn() || false);
        });
    }

    const onDownloadPress = () => {
        setLoading(true);
        // Trigger the same CD api with IncludeAttachment as yes, to retrieve the PDF file
        inspectionDetailsDraft.callSrDeclarationApi(context?.isArabic, "Y").then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Success)) {
                inspectionDownloadPDF.openBase64WithPDF(constants.ATTACHMENTS.BILL_OF_ENTRY,
                    inspectionDetailsDraft.srDeclarationList![0]?.id || "",
                    response?.ListOfAdafsaFiemsServiceRequest![0]?.SRAttachment![0]?.ActivityFileBuffer,
                    context?.isArabic
                );
            }
        });
    }

    const onActionPress = (action: string, status: string) => {
        // If Acknowledge, directly call the API
        if (status === constants.CUSTOMS_STATUS.ACKNOWLEDGED) {
            onActionConfirm(status);
        }
        else {
            // If linking, then call the Link Confirm method else Update API
            let isLinking = status === constants.CUSTOMS_STATUS.LINK_DECLARATION;

            // if value not provided for text field, then set the error and return the method
            if (!reasonSummary && (status === constants.CUSTOMS_STATUS.REJECTED || status === constants.CUSTOMS_STATUS.SUSPENDED)) {
                setFieldError(context?.isArabic ? Strings.ar.REQUIRED_FIELD_ERROR : Strings.en.REQUIRED_FIELD_ERROR);
                return;
            }

            Alert.alert(Strings[chosenLanguage].inspectionTransferBC.confirmAction,
                isLinking ? Strings[chosenLanguage].customsDeclarationBC.linkDeclaration : getDeclarationActionString(status, context?.isArabic), [
                {
                    text: Strings[chosenLanguage].foodAlertBC.cancel,
                    onPress: () => null,
                    style: 'cancel',
                },
                {
                    text: Strings[chosenLanguage].foodAlertBC.confirm,
                    onPress: isLinking ? () => onLinkConfirm() : () => onActionConfirm(status),
                }
            ]);
        }
    }

    const onLinkConfirm = () => {
        setLoading(true);
        // call linking api, upon success, refresh inspection details and customs details
        inspectionDetailsDraft.linkDeclarationApi(context?.isArabic, declarationNumber).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                setLoading(true);
                inspectionDetailsDraft.callInspectionDetailsApi({ InspectionReference: inspectionDetailsDraft.inspectionNumber }, context?.isArabic)?.then((response2) => {
                    // Await Siebel to link the declaration with Inspection Details
                    setTimeout(() => {
                        console.log('linkConfirm',);
                        //violationChecklistDraft.getViolationChecklist() && submitViolationPress();

                        setLoading(false);
                        fetchCustomDeclarationData(true);
                    }, 0);
                });
            }
        });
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
            "LicenseNo": LicenseNumber ? `CN-${LicenseNumber}` : '',
            "AcknowledgeFlag": 'Y',
            "InspectionNo": inspectionDetailsDraft.inspectionNumber ? inspectionDetailsDraft.inspectionNumber : '',
            "Violations": {
                "Opportunity": {
                    "OpportunityViolation": vquestionaire
                }
            }
        }
        vquestionaire && violationChecklistDraft.violationSubmission(payload).then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {

            }
        });

    }

    const onActionConfirm = (status: string) => {
        // update the status then refresh the inspection details & customs details
        setLoading(true);
        setReasonSummary('');
        // if status is rejected, set the value for reason
        // else set the value for summary
        let reason = status === constants.CUSTOMS_STATUS.REJECTED ? reasonSummary : '';
        let summary = status === constants.CUSTOMS_STATUS.REJECTED ? '' : reasonSummary;
        inspectionDetailsDraft.updateCustomsStatusApi(context?.isArabic, status, reason, summary, loginDraft.getUsername(), loginDraft.getInspectorId())?.then((response) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status)) {
                setLoading(true);
                inspectionDetailsDraft.callInspectionDetailsApi({ InspectionReference: inspectionDetailsDraft.inspectionNumber }, context?.isArabic)?.then((response2) => {
                    setLoading(false);
                    console.log('actionConfirm',);
                    violationChecklistDraft.getViolationChecklist() && submitViolationPress();

                    fetchCustomDeclarationData();
                });
            }
        });
    }

    const onSuspendActionPress = () => {
        if (isSuspendOn) {
            onActionPress(Strings[chosenLanguage].customsDeclarationBC.suspendOff, constants.CUSTOMS_STATUS.IN_PROGRESS);
        }
        else {
            onActionPress(Strings[chosenLanguage].customsDeclarationBC.suspendOn, constants.CUSTOMS_STATUS.SUSPENDED);
        }
    }

    const onChangeReason = (text: string) => {
        // Reset the error on textchange
        if (fieldError) setFieldError('');
        setReasonSummary(text);
    }

    const renderLinkField = () => {
        return (
            renderTextInput(
                Strings[chosenLanguage].taskDetailsBC.customsDeclarationNumber,
                Strings[chosenLanguage].customsDeclarationBC.declarationNumber,
                declarationNumber,
                setDeclarationNumber
            )
        );
    }

    const renderReasonField = () => {
        if (inspectionDetailsDraft.getSrData()?.isSrApprovalCompleted() || inspectionDetailsDraft.getSrData()?.isWaitingBorderRelease()) return null;
        return (
            renderTextInput(
                Strings[chosenLanguage].customsDeclarationBC.summaryReason,
                Strings[chosenLanguage].customsDeclarationBC.summaryReason,
                reasonSummary,
                (text: string) => onChangeReason(text),
                true,
                true,
                undefined,
                undefined,
                fieldError
            )
        );
    }

    const renderHeaderComponent = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC hideTimer />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].taskDetailsBC.customsDeclarationInfo} />
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading || inspectionDownloadPDF.isLoading} />
        )
    }

    const renderHeader = () => {
        return (
            <View style={commonStyles.header}>
                <Header isArabic={context?.isArabic} />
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

    const renderTextInput = (label: any, placeholder: any = "", value: string | any = "", onChange: any = undefined, isMultiline: boolean = false, editable: boolean = true, keyboardType: string = 'default', maxLength: number = 30, error: boolean | string = "", onSubmit: any = undefined) => {
        return (
            <View style={[commonStyles.fieldSeparator, commonStyles.fieldSeparatorTop]}>
                <TextInputComponentBC
                    value={value}
                    onTextChange={(text: string) => onChange && onChange(text)}
                    label={label}
                    placeholder={placeholder}
                    editable={editable}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    error={error}
                    isMultiline={isMultiline}
                    onSubmitEditing={onSubmit ? (text: any) => onSubmit(text) : undefined}
                />
            </View>
        )
    }

    const renderRow = (name: string, value: any, valueStyle: any = {}) => {
        return (
            <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                </View>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                    <Text style={[styles.productDetailsValue, { ...valueStyle }, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                </View>
            </View>
        );
    }

    const renderDates = () => {
        // Show dates only if waiting border release or approval completed
        if (!inspectionDetailsDraft.getSrData()?.isWaitingBorderRelease() && !inspectionDetailsDraft.getSrData()?.isSrApprovalCompleted()) {
            return (
                <>
                    {renderRow(Strings[chosenLanguage].customsDeclarationBC.acknowledgedTime, data?.acknowledgeTime && getFormattedDate(data?.acknowledgeTime, constants.DATE_TIME_FORMAT))}
                    {renderRow(Strings[chosenLanguage].customsDeclarationBC.estimatedCloseTime, data?.estimatedClosingTime && getFormattedDate(data?.estimatedClosingTime, constants.DATE_TIME_FORMAT))}

                </>
            )
        }
    }

    const renderReasonSummary = () => {
        if (data?.rejectReason && (inspectionDetailsDraft.getSrData()?.isStatusRejected())) {
            return (
                renderRow(Strings[chosenLanguage].customsDeclarationBC.summaryReason, data?.rejectReason)
            )
        }
        else if (data?.summary && (inspectionDetailsDraft.getSrData()?.isStatusApproved() || inspectionDetailsDraft.getSrData()?.isStatusSuspendOn() || inspectionDetailsDraft.getSrData()?.isStatusInProgress())) {
            return (
                renderRow(Strings[chosenLanguage].customsDeclarationBC.summaryReason, data?.summary)
            )
        }
    }

    const renderSubContainer = () => {
        return (
            <ScrollView style={commonStyles.subContainer} showsVerticalScrollIndicator={false} contentContainerStyle={[commonStyles.scrollViewContentContainer, { flexGrow: 0 }]}>
                {
                    // If related Sr is not availble, show textfield for linking else show history
                    inspectionDetailsDraft.getSrData()?.getRelatedSrStatus() ?
                        <>
                            {/* {renderRow(Strings[chosenLanguage].customsDeclarationBC.center, '')} */}
                            {/* {renderRow(Strings[chosenLanguage].customsDeclarationBC.declaration, data?.srNumber)} */}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.billType, getBillType(data?.billType))}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.loadPort, data?.entryBorder)}
                            {/* {renderRow(Strings[chosenLanguage].customsDeclarationBC.importerName, data?.importerName)} */}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.origin, data?.shipmentOrigin)}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.quantity, data?.quantity)}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.weight, data?.weight)}
                            {renderRow(Strings[chosenLanguage].customsDeclarationBC.jobNumber, data?.jobNumber)}
                            {renderRow(Strings[chosenLanguage].taskListBC.status, inspectionDetailsDraft.getSrData()?.relatedSrStatus,
                                { color: getCustomsStatusColor(inspectionDetailsDraft.getSrData()?.relatedSrStatus || "") })}
                            {renderDates()}
                            {renderReasonSummary()}
                            {/* {renderDownloadAction()} */}
                            {renderReasonField()}
                        </>
                        :
                        renderLinkField()
                }
            </ScrollView>
        )
    }

    const renderButtonItem = (text: string, onPress: any, enabled: boolean = true, isSecondary: boolean = false, style: any = {}, icon: any = undefined) => {
        return (
            <ButtonComponentBC buttonStyle={{ ...style, flex: 1 }} buttonText={text} onPress={onPress} disabled={!enabled} isSecondary={isSecondary} icon={icon} />
        )
    }

    const renderButtonRow = (buttonText1: string, onPress1: any, enabled1: boolean = true, isSecondary1: boolean = false, style1: any = {}, icon1: any = undefined, buttonText2: string, onPress2: any, enabled2: boolean = true, isSecondary2: boolean = false, style2: any = {}, icon2: any = undefined) => {
        return (
            <View style={[styles.buttonRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginBottom: 0 }]}>
                {renderButtonItem(buttonText1, onPress1, enabled1, isSecondary1, style1, icon1)}
                <View style={commonStyles.separator} />
                {renderButtonItem(buttonText2, onPress2, enabled2, isSecondary2, style2, icon2)}
            </View>
        )
    }

    const renderConfirmButton = () => {
        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].customsDeclarationBC.linkDeclaration}
                disabled={!declarationNumber}
                onPress={() => onActionPress(Strings[chosenLanguage].customsDeclarationBC.linkDeclaration, constants.CUSTOMS_STATUS.LINK_DECLARATION)} />
        )
    }

    const renderActionButtons = () => {
        // No action buttons to be shown if already status in final stage
        if (inspectionDetailsDraft.getSrData()?.isSrApprovalCompleted()) {
            return null;
        }
        // Show confirm only if there is no related SR number
        else if (!inspectionDetailsDraft.getSrData()?.getRelatedSrStatus()) {
            return (renderConfirmButton());
        }
        // Show acknowledge only if status is waiting border release
        else if (inspectionDetailsDraft.getSrData()?.isWaitingBorderRelease()) {
            return (renderAcknowledgeButton());
        }
        // Show Suspend, Approve, Reject buttons for In Progress statuses
        else {
            // if status in progress or suspended off disable the button
            let isSuspendDisabled = inspectionDetailsDraft.getSrData()?.isStatusInProgress();
            // if status is suspended on or suspended off disable the button
            let isRejectDisabled = isSuspendOn;
            return (
                <>
                    {renderButtonRow(Strings[chosenLanguage].customsDeclarationBC.billOfEntry, onDownloadPress, true, false, {}, require('../../assets/images/utils/icon-download.png'),
                        isSuspendOn ? Strings[chosenLanguage].customsDeclarationBC.suspendOff : Strings[chosenLanguage].customsDeclarationBC.suspendOn,
                        onSuspendActionPress, !isSuspendDisabled, true, isSuspendDisabled ? styles.suspendButtonDisabled : styles.suspendButton)}
                    <View style={{ margin: 5 }} />
                    {renderButtonRow(Strings[chosenLanguage].customsDeclarationBC.approve, () => onActionPress(Strings[chosenLanguage].customsDeclarationBC.approve, constants.CUSTOMS_STATUS.APPROVED), !isSuspendOn, true, isSuspendOn ? {} : { borderColor: fontColor.greenBorderColor }, undefined,
                        Strings[chosenLanguage].customsDeclarationBC.reject, () => onActionPress(Strings[chosenLanguage].customsDeclarationBC.reject, constants.CUSTOMS_STATUS.REJECTED), !isRejectDisabled, true, isRejectDisabled ? {} : { borderColor: fontColor.redBorderColor })}
                </>

            )
        }
    }

    const renderAcknowledgeButton = () => {
        return (
            <ButtonComponentBC
                buttonText={Strings[chosenLanguage].taskListBC.acknowledge}
                onPress={() => onActionPress(Strings[chosenLanguage].taskListBC.acknowledge, constants.CUSTOMS_STATUS.ACKNOWLEDGED)} />
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[commonStyles.bottomButtonsContainer, { flex: 0 }]}>
                {renderActionButtons()}
            </View>
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderComponent()}
                    {renderSubContainer()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionCustomDeclarationBC);