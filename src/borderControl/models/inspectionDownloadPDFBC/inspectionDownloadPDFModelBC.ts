import {
    types,
    flow,
    Instance,
} from 'mobx-state-tree';
import { DownloadDirectoryPath, writeFile } from 'react-native-fs';
import { modelNames } from '../../../config/config';
import { prepareReviewReportPayload } from '../../services/InspectionApiHelperBC';
import { downloadReviewReport} from '../../services/WebServicesBC';
import FileViewer from 'react-native-file-viewer';
import { Alert, PermissionsAndroid, ToastAndroid } from 'react-native';
import AndroidOpenSettings from 'react-native-android-open-settings';
import Strings from '../../../config/strings';
import { constants } from '../../../config/constants';

export type InspectionDownloadPDFModelBC = Instance<typeof InspectionDownloadPDFModelBC>

const InspectionDownloadPDFModelBC = types.model(modelNames.InspectionDownloadPDFModelBC, {

    isLoading: types.boolean,

}).actions(self => ({

    callDownloadReviewReportAPI: flow(function* (srId: string = '', type: string = '', isArabic: any, productId: string = '', inspectionNumber: string = '') {
        try {
            let payload = prepareReviewReportPayload(srId, type, productId, inspectionNumber);
            let response: any = yield downloadReviewReport(payload, isArabic);
            try {
                const granted = yield PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    if (response?.ListOfReports) {
                        var path = DownloadDirectoryPath + '/' + (productId || srId) + "-" + type?.toLowerCase() + ".pdf";
                        writeFile(path, response?.ListOfReports?.ReportOutputBc?.ReportOutputFileBuffer, 'base64')
                            .then((success) => {
                                FileViewer.open(path)
                                    .then(() => { })
                                    .catch(error => {
                                        console.log(error);
                                        ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                                    });
                            })
                            .catch((err) => {
                                ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                            });
                    }
                    else ToastAndroid.show(response?.ErrorMessage, 1000);
                }
                else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                    Alert.alert(isArabic ? Strings.ar.STORAGE_PERMISSION : Strings.en.STORAGE_PERMISSION, isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, [
                        {
                            text: isArabic ? Strings.ar.CANCEL : Strings.en.CANCEL,
                            onPress: () => { },
                            style: 'cancel',
                        },
                        { text: isArabic ? Strings.ar.SETTINGS : Strings.en.SETTINGS, onPress: () => AndroidOpenSettings.appDetailsSettings() },
                    ]);
                }
                else {
                    ToastAndroid.show(isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, 1000);
                }
            }
            catch (err) {
                console.log(err);
            }
            return response;
        }
        catch (error) {
        }
    }),

    openBase64WithPDF: flow(function* (name: string = constants.ATTACHMENTS.BILL_OF_ENTRY, id: string, base64: any, isArabic: boolean) {
        if (!base64) {
            ToastAndroid.show(isArabic ? Strings.ar.ATTACHMENT_NOT_AVAILABLE : Strings.en.ATTACHMENT_NOT_AVAILABLE, ToastAndroid.LONG);
            return;
        }
        try {
            self.isLoading = true;
            const granted = yield PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                var path = DownloadDirectoryPath + '/' + name + id + "-" + ".pdf";
                writeFile(path, base64, 'base64')
                    .then((success) => {
                        FileViewer.open(path)
                            .then(() => { })
                            .catch(error => {
                                console.log(error);
                                ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                            });
                    })
                    .catch((err) => {
                        console.log(err);
                        ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                    });
            }
            else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                Alert.alert(isArabic ? Strings.ar.STORAGE_PERMISSION : Strings.en.STORAGE_PERMISSION, isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, [
                    {
                        text: isArabic ? Strings.ar.CANCEL : Strings.en.CANCEL,
                        onPress: () => { },
                        style: 'cancel',
                    },
                    { text: isArabic ? Strings.ar.SETTINGS : Strings.en.SETTINGS, onPress: () => AndroidOpenSettings.appDetailsSettings() },
                ]);
            }
            else {
                ToastAndroid.show(isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, 1000);
            }
            self.isLoading = false;
        }
        catch (err) {
            self.isLoading = false;
            console.log(err);
        }
    }),

    openBase64forGenericFile: flow(function* (name: string, srNumber: any, base64: any, fileExt: string, isArabic: boolean) {
        if (!base64) {
            ToastAndroid.show(isArabic ? Strings.ar.ATTACHMENT_NOT_AVAILABLE : Strings.en.ATTACHMENT_NOT_AVAILABLE, ToastAndroid.LONG);
            return;
        }
        try {
            self.isLoading = true
            const granted = yield PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                var path = DownloadDirectoryPath + '/' + name + "-" + srNumber + "-" + `.${fileExt}`;
                writeFile(path, base64, 'base64')
                    .then((success) => {
                        FileViewer.open(path)
                            .then(() => { })
                            .catch(error => {
                                console.log(error);
                                ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                            });
                    })
                    .catch((err) => {
                        console.log(err);
                        ToastAndroid.show(isArabic ? Strings.ar.PDF_FAILURE : Strings.en.PDF_FAILURE, 1000);
                    });
            }
            else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                Alert.alert(isArabic ? Strings.ar.STORAGE_PERMISSION : Strings.en.STORAGE_PERMISSION, isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, [
                    {
                        text: isArabic ? Strings.ar.CANCEL : Strings.en.CANCEL,
                        onPress: () => { },
                        style: 'cancel',
                    },
                    { text: isArabic ? Strings.ar.SETTINGS : Strings.en.SETTINGS, onPress: () => AndroidOpenSettings.appDetailsSettings() },
                ]);
            }
            else {
                ToastAndroid.show(isArabic ? Strings.ar.STORAGE_PERMISSION_ALLOW : Strings.en.STORAGE_PERMISSION_ALLOW, 1000);
            }
            self.isLoading = false;
        }
        catch (err) {
            self.isLoading = false;
            console.log(err);
        }
    }),


})).views(self => ({

}));

export default InspectionDownloadPDFModelBC;