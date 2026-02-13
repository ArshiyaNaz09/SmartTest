import React, { useContext, useEffect, useState } from "react";
import { FlatList, View, ImageBackground, SafeAreaView, Text, Image, TouchableOpacity, ScrollView, Modal, TextInput, TouchableWithoutFeedback, Alert } from "react-native";
import { useIsFocused } from '@react-navigation/native'

// Import styles
import { styles as taskStyles } from '../styles/taskStyles';
import { styles as textStyles } from '../styles/textStyles';
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/taskDetailsStyles';

// Import dependency
import { Context } from "../../utils/Context";
import NavigationService from "../../services/NavigationService";
import { observer } from "mobx-react";
import Strings from "../../config/strings";
import { getFormattedDate, isResponseSuccess, isTaskDelayed } from "../utils";
import { constants } from "../../config/constants";
import { RealmController } from "../../database/RealmController";
import LoginSchema from '../../database/LoginSchema';

// Import Components
import ListSwitchBC from '../components/ListSwitchBC';
import SpinnerComponentBC from "../components/SpinnerComponentBC";
import Header from "../../components/Header";
import ScreenTitleBC from "../components/ScreenTitleBC";
import BottomComponent from "../../components/BottomComponent";
import ButtonComponentBC from "../components/widgets/ButtonComponentBC";
import { EmptyComponentBC, VerticalBarSeparatorComponentBC } from "../components/ListHelperComponentsBC";

// import config
import { fontColor, fontFamily, routeNames } from "../../config/config";
import { RootStoreModel } from "../../store/rootStore";
import useInject from "../../hooks/useInject";


let realm = RealmController.getRealmInstance();

const InspectionTaskInformationBC = (props: any) => {

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionTasksDraft: rootStore.myTasksModel,
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
        loginDraft: rootStore.loginModel,
        myTasksDraft: rootStore.myTasksModel,
        inspectionDownloadPDF: rootStore.inspectionDownloadPDFModelBC,
        tasksListDraft: rootStore.inspectionTasksListModelBC,
        establishmentDraft: rootStore.establishmentModel
    });

    const { inspectionDetailsDraft, establishmentDraft, inspectionDownloadPDF, myTasksDraft, tasksListDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    const [isInspectionDetails, setIsInspectionDetails] = useState(true);
    const [showBusinessActivities, setShowBusinessActivities] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [attachmentModalVisible, setAttachmentModalVisible] = useState(false);
    const [attachmentList, setAttachmentList] = useState<any>();
    const [textReason, setTextReason] = React.useState('');
    const [errorMessage, setErrorMessage] = useState('')
    const srInformation = inspectionDetailsDraft.getSrData()

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    let task = props?.route?.params?.task || {};
    let parentScreen = props?.route?.params?.parentScreen || "";
    let isDelayed = isTaskDelayed(task?.completionDateWithDayRemaining);

    const isFocused = useIsFocused();


    useEffect(() => {
        fetchInspectionDetails()
    }, [isFocused])

    const fetchInspectionDetails = (isInProgressAction: boolean = false) => {
        setLoading(true);
        let payload = { InspectionReference: task?.TaskId };
        inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic)?.then((response) => {
            setLoading(false);
        });
    }

    const onDownloadPress = (fileBuffer: any, fileExt: any) => {
        inspectionDownloadPDF.openBase64forGenericFile(
            constants.ATTACHMENTS.SR_INFORMATION,
            srInformation?.srNum,
            fileBuffer,
            fileExt,
            context?.isArabic
        );
    }

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const toggleListSwitch = () => {
        setIsInspectionDetails(!isInspectionDetails);
    }

    const toggleModal = () => {
        setModalVisible(!modalVisible)
    }
    const toggleAttachmentModal = () => {
        setAttachmentModalVisible(!attachmentModalVisible)
    }

    const toggleAttachmentModel = () => {
        setLoading(true);
        inspectionDetailsDraft.downloadReviewReportSrInformation(srInformation?.srNum, context?.isArabic).then((response: any) => {
            setLoading(false);
            setAttachmentList(response?.SRAttachment?.ServiceRequest?.ListOfServiceRequestAttachment?.ServiceRequestAttachment)
            setAttachmentModalVisible(true)
        });

    }

    const rejectSR = (type: string) => {
        setLoading(true)
        inspectionDetailsDraft.updateReturnForReasonApi(srInformation?.srId || "", type, textReason, context?.isArabic)?.then((response) => {
            // TODO:PUT STRING
            if (response?.Status === 'Success' && type === "RFI") {
                setLoading(false);
                setModalVisible(!modalVisible)
                setTextReason("");
                setErrorMessage("");
                reloadMyTasks();
            }else if (response?.Status === 'Success') {
                reloadMyTasks();
            }
        });
    }

    
    const reloadMyTasks = () => {
        RealmController.deleteTaskById(realm, task?.TaskId, () => {
            let loginData = RealmController.getLoginData(realm, LoginSchema.name);
            loginData = loginData['0'] ? loginData['0'] : {};
            myTasksDraft.callToGetTaskApi(loginData, true, context.isArabic, true).then(() => {
                RealmController.deleteTasksInformationBC(realm, task?.TaskId, () => {});
                setLoading(false);
                props?.route?.params?.updatedList && props?.route?.params?.updatedList(task?.TaskId);
                tasksListDraft.getTasksList(context?.isArabic, constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS, constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS, loginData?.inspectorId, constants.DASHBOARD_TASK_TYPES.ALL_TASKS, tasksListDraft.lastPageCompletedTask == null || tasksListDraft.lastPageCompletedTask == 'true' ? 0 : tasksListDraft.completedIndex! * constants.TRANSFER_PAGE_SIZE, constants.TRANSFER_PAGE_SIZE);
                setTimeout(() => {
                    NavigationService.goBack();
                }, 500);
            });
        });
    }

    const returnForMoreInformation = () => {
        if (textReason === "") {
            setErrorMessage(Strings[chosenLanguage].REASON_EMPTY);
            return
        }
        rejectSR("RFI")
    }

    const goToTaskDetail = () => {
        NavigationService.navigate(routeNames.InspectionTaskDetailsBC, { task, parentScreen, isComingFromSrInformation: true });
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


    const rejectSrPress = () => {
        Alert.alert(Strings[chosenLanguage].inspectionConfirmationBC.confirm, Strings[chosenLanguage].inspectionConfirmationBC.rejectMessage, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => null,
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => rejectSR("Reject"),
            }
        ]);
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

    const renderHeader = () => {
        return (
            <View style={commonStyles.header}>
                <Header isArabic={context?.isArabic} onBackNavigation={handleBackPress} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].taskDetailsBC.taskDetails} />
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    const renderListSwitch = () => {
        return (
            <View style={styles.switchWrapper}>
                <ListSwitchBC
                    primaryButtonTitle={Strings[chosenLanguage].taskDetailsBC.srInformation}
                    secondaryButtonTitle={Strings[chosenLanguage].taskDetailsBC.accountDetails}
                    isPrimarySelected={isInspectionDetails}
                    primaryButtonPress={toggleListSwitch}
                    secondaryButtonPress={toggleListSwitch} />
            </View>
        )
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


    const renderSrInformation = () => {
        return (
            <>
                {renderRow(Strings[chosenLanguage].taskDetailsBC.srInfo, srInformation?.srId)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.eServices, srInformation?.eServiceNumber)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.srStatus, srInformation?.srStatus)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.bLAirwayBillInvoices, srInformation?.BLInvoice)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.bLAirwayBillInvoicesDate, srInformation?.BLInvoiceDate)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.portOfEntry, srInformation?.poe)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.voyageTRruckFlight, srInformation?.TruckNum)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.arrivalDate, srInformation?.arrivalDate)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.importerCode, srInformation?.ImporterCode)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.customsDeclaration, srInformation?.customsDeclaration)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.nonCommercialShipment, srInformation?.NCSFlag)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.transferShipmentDate, srInformation?.transferRequestFlag)}
                {renderRow(Strings[chosenLanguage].taskDetailsBC.containerizedCargo, srInformation?.CCFlag)}

                <>
                    <TouchableOpacity style={styles.attachment} onPress={() => toggleAttachmentModel()}>
                        <Text style={styles.attachmentText}>{Strings[chosenLanguage].condemnationForm.attachments}</Text>
                        <Image source={require('../../assets/images/alert_images/attachment-pin-icon_.png')} style={styles.attachmentImage} />
                    </TouchableOpacity>
                </>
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

    const renderDetails = () => {
        return (
            <ScrollView style={[styles.inspectionDetailsView, context?.isArabic ?
                [styles.inspectionDetailsViewAR, isDelayed ? taskStyles.taskItemDelayedAR : taskStyles.taskItemScheduledAR] :
                [styles.inspectionDetailsViewEN, isDelayed ? taskStyles.taskItemDelayedEN : taskStyles.taskItemScheduledEN]]}
                nestedScrollEnabled={true}
                contentContainerStyle={commonStyles.scrollViewContentContainer}
                showsVerticalScrollIndicator={false}
                fadingEdgeLength={50}>
                {isInspectionDetails ? renderSrInformation() : renderAccountDetails()}
            </ScrollView>
        )
    }

    const renderButton = () => {

        const isRequestedForMoreInfo: boolean = srInformation?.srStatus?.toLowerCase() == constants.SR_STATUS.REQUEST_FOR_INFORMATION
        const isRequestRejected: boolean = srInformation?.srStatus?.toLowerCase() === "request rejected"

        return (
            <View>
                {<View style={commonStyles.separator} />}
                <ButtonComponentBC buttonText={Strings[chosenLanguage].taskDetailsBC.proceedToInspection} onPress={() => goToTaskDetail()} disabled={isRequestRejected} isSecondary={false} />
                <View style={commonStyles.separator} />
                <ButtonComponentBC buttonText={Strings[chosenLanguage].customsDeclarationBC.reject} onPress={() => rejectSrPress()} disabled={isRequestRejected} isSecondary={true} buttonStyle={{ borderColor: !isRequestRejected ? fontColor.redBorderColor : fontColor.lightGrey }}  />
                <View style={commonStyles.separator} />
                <ButtonComponentBC buttonText={Strings[chosenLanguage].taskDetailsBC.returnForMoreInformation} onPress={() => toggleModal()} disabled={isRequestedForMoreInfo} isSecondary={true} buttonStyle={{ borderColor: !isRequestedForMoreInfo ? fontColor.yellowBorderColor : fontColor.lightGrey }} />
                {<View style={commonStyles.separator} />}
                {<View style={commonStyles.separator} />}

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

    const RenderAttachment = ({ title, fileExt, fileBuffer, activityId }: any) => (
        <>
            <TouchableOpacity style={{borderWidth: 0.5, padding: 10, margin: 10, borderRadius: 5,}} onPress={() => onDownloadPress(fileBuffer, fileExt)}>
                <Text style={[textStyles.textHeading, { fontSize: 17, textAlign: 'center' }]}> - {activityId} / {title}</Text>
            </TouchableOpacity>
        </>

    );


    const renderModal = () => {
        return (
            <Modal
                animationType='none'
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    setModalVisible(!modalVisible);
                }}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={textStyles.textHeading}> {Strings[chosenLanguage].taskDetailsBC.returnReason} </Text>
                        <View style={commonStyles.separator} />
                        <TextInput
                            editable
                            multiline
                            numberOfLines={4}
                            maxLength={100}
                            onChangeText={(textReason) => setTextReason(textReason)}
                            value={textReason}
                            style={styles.input}
                        />
                        {errorMessage !== "" && textReason === "" && <>
                            <View style={commonStyles.separator} />
                            <Text style={styles.inputColor}>{errorMessage}</Text>
                        </>
                        }
                        <View style={commonStyles.separator} />
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <ButtonComponentBC buttonStyle={{ width: 100 }} buttonText={Strings[chosenLanguage].taskDetailsBC.ok} onPress={() => returnForMoreInformation()} disabled={false} isSecondary={false} />
                            <View style={commonStyles.separator} />
                            <ButtonComponentBC buttonStyle={{ width: 100}} buttonText={Strings[chosenLanguage].taskDetailsBC.cancel} onPress={() => toggleModal()} disabled={false} isSecondary={false} />
                        </View>
                    </View>
                </View>
            </Modal>
        )
    }


    const renderAttachmentModal = () => {
        return (
            // <TouchableWithoutFeedback onPress={() => setAttachmentModalVisible(!attachmentModalVisible)}>
            <Modal
                animationType='none'
                transparent={true}
                visible={attachmentModalVisible}
                onRequestClose={() => {
                    setAttachmentModalVisible(!attachmentModalVisible);
                }}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        {attachmentList?.length > 0 ?
                            <FlatList
                                data={attachmentList}
                                scrollEnabled={false}
                                ListHeaderComponent={<Text style={[textStyles.textHeading, { fontSize: 17, textAlign: 'center', marginBottom: 10 }]}>{Strings[chosenLanguage].taskDetailsBC.attachmentsList}</Text>}
                                renderItem={({ item }) => <RenderAttachment title={item.Comments} fileExt={item.FileExt} fileBuffer={item.FileBuffer} activityId={item.ActivityId} />}
                                keyExtractor={item => item.ActivityId as string}
                                ListFooterComponent={<ButtonComponentBC buttonStyle={{ flex: 1, marginHorizontal: 50, marginTop: 10 }} buttonText={Strings[chosenLanguage].productDetailsBC.close} onPress={() => toggleAttachmentModal()} disabled={false} isSecondary={false} />}
                            /> : <EmptyComponentBC />
                        }
                        
                    </View>
                </View>
            </Modal>
            // </TouchableWithoutFeedback>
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
                    {renderButton()}
                    {renderSpinner()}
                    {renderModal()}
                    {renderAttachmentModal()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    )
}

export default observer(InspectionTaskInformationBC)
