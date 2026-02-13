import {
    types,
    Instance,
    destroy,
    getParent,
    cast,
    SnapshotIn,
    flow
} from 'mobx-state-tree';


export type documentStoreModel = Instance<typeof DocumentationAndReportStore>
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';
import { Alert, ToastAndroid } from 'react-native';
let realm = RealmController.getRealmInstance();
import { fetchGetSignature } from '../../services/WebServices';


const DocumentationAndReportStore = types.model('DocumentationAndReportModel', {

    taskId: types.string,
    fileExtention: types.string,
    fileName: types.string,
    fileBuffer: types.string,
    saveImageFlag: types.string,
    state: types.enumeration("State", ["pending", "done", "error", "navigate",])
}).actions(self => ({

    setDocumentationAndReportDataBlank() {
        self.taskId = '',
            self.fileExtention = '',
            self.fileName = '',
            self.fileBuffer = '',
            self.saveImageFlag = '',
            self.estFlag='',
            self.state = 'done'
    },
    setTaskId(taskId: string) {
        self.taskId = taskId
    },
    setFileExtention(fileExtention: string) {
        self.fileExtention = fileExtention
    },
    setFileName(fileName: string) {
        self.fileName = fileName
    }, 

    setFileBuffer(fileBuffer: string) {
        self.fileBuffer = fileBuffer
    },
    setSaveImageFlag(saveImageFlag: string) {
        self.saveImageFlag = saveImageFlag
    },
    postToSignature: flow(function* () {
        // <- note the star, this a generator function

        self.state = "pending"
        try {
            let loginInfo = RealmController.getLoginData(realm, LoginSchema.name);


            let obj = {
                taskId: self.taskId,
                fileBuffer: self.fileBuffer,
                fileExtention: self.fileExtention,
                fileName: self.fileName,
            }

            let documentResponse = yield fetchGetSignature(obj);
        
            if (documentResponse.Status == 'Success') {
               
            }
            else {
               
            }


        } catch (error) {

            self.state = "error"
        }

    }),

})).views(self => ({


    getTaskId() {
        return self.taskId
    },

    getFileName() {
        return self.fileName
    },
    getFileExtention() {
        return self.fileExtention
    },
    getFileBuffer() {
        return self.fileBuffer
    },


}));


export default DocumentationAndReportStore;
