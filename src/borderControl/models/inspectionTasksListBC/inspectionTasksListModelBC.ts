import {
    types,
    Instance,
    flow,
} from 'mobx-state-tree';
import cloneDeep from 'lodash/cloneDeep';

// import dependencies 
import * as webServices from '../../services/WebServicesBC';
import * as apiHelpers from '../../services/InspectionApiHelperBC';
import { modelNames } from '../../../config/config';
import { constants } from '../../../config/constants';

// import models
import InspectionTaskModelBC from '../inspectionTaskBC/inspectionTaskModelBC';
import { getTaskRemainingTimeValue } from '../../utils';
import { RealmController, SCHEMA_TYPE_BC } from '../../../database/RealmController';
import EstablishmentSchema from '../../../database/EstablishmentSchema';

let realm = RealmController.getRealmInstance();

export type InspectionTasksListStoreModelBC = Instance<typeof InspectionTasksListModelBC>

const InspectionTasksListModelBC = types.model(modelNames.InspectionTasksListModelBC, {

    transferTasksList: types.maybeNull(types.array(InspectionTaskModelBC)),
    completedTasksList: types.maybeNull(types.array(InspectionTaskModelBC)),
    myTeamsTasksList: types.maybeNull(types.array(InspectionTaskModelBC)),

    lastPageCompletedTask: types.maybeNull(types.string),
    completedIndex: types.maybeNull(types.number),

    lastPageMyTeamsTask: types.maybeNull(types.string),
    myTeamsTaskIndex: types.maybeNull(types.number),

    lastPageTransferTask: types.maybeNull(types.string),
    transferTaskIndex: types.maybeNull(types.number),


}).actions(self => ({

    resetLastPage() {
        self.lastPageMyTeamsTask = null;
        self.lastPageCompletedTask = null;
        self.lastPageTransferTask = null;
    },

    updateTaskStatus(taskId: string, taskType: string, status: string = constants.ACKNOWLEDGED_STATUS_VALUE) {
        if (taskType === constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS) {
            self.transferTasksList?.map((task: any) => {
                if (task?.TaskId === taskId) {
                    task.TaskStatus = status;
                }
                return task;
            });
        }
    },

    getTasksList: flow(function* (isArabic: any, tasksAction: string, taskStatus: string, inspectorId: string, taskType: string, startRowNumber: number, pageSize: number = constants.TASK_PAGE_SIZE) {
        try {
            let payload: any = apiHelpers.prepareTaskListPayload(taskStatus, inspectorId, taskType, pageSize, startRowNumber);
            let response: any = yield webServices.getTasksList(payload, isArabic, tasksAction === constants.DASHBOARD_TASK_TYPES.TEAMS_TASKS);
            let tasksList: Array<any> = response?.GetTask?.Inspection;
            let tempTasksList: any = [];

        
            for (let index = 0; index < tasksList?.length; index++) {
                let element = tasksList[index];
                let establishment = [];
                try {
                    establishment = RealmController.getEstablishmentById(realm, EstablishmentSchema.name, element?.EstablishmentId);
                }
                catch (error) {
                    console.log(error);
                }
                let tempTask: any = InspectionTaskModelBC.create({
                    TaskId: element?.TaskId,
                    BAId: element?.BAId,
                    EstablishmentId: element?.EstablishmentId,
                    Description: element?.Description,
                    CreatedDate: element?.CreatedDate,
                    CompletionDate: element?.CompletionDate,
                    ActivitySRId: element?.ActivitySRId,
                    TaskPriority: element?.TaskPriority,
                    BusinessActivity: element?.BusinessActivity,
                    StartDate: element?.StartDate,
                    TaskStatus: element?.TaskStatus,
                    TaskType: element?.TaskType,
                    ADFCAAccountArabic: element?.ADFCAAccountArabic,
                    LicenseNumber: element?.LicenseNumber,
                    LicenseCode: element?.LicenseCode,
                    InProgressFlag: element?.InProgressFlag,
                    completionDateWithDayRemaining: getTaskRemainingTimeValue(element?.CompletionDate),
                    EstablishmentName: establishment[0]?.EnglishName,
                    EstablishmentNameAR: establishment[0]?.ArabicName,
                    LicenseExpireDate: establishment[0]?.LicenseExpiryDate,
                    LicenseSourceName: establishment[0]?.LicenseSource,
                    LicenseRegDate: establishment[0]?.LicenseRegDate,
                    Area: establishment[0]?.Area,
                    addressObj: establishment[0]?.addressObj,
                    City: establishment[0]?.City,
                    Mobile: establishment[0]?.Mobile,
                    Sector: element?.Sector || establishment[0]?.Sector,
                    PortalRefNumber: element?.PortalRefNumber,
                    PortOfEntry: element?.PortOfEntry,
                    SRNumber: element?.SRNumber,
                    DeclarationNo: element?.DeclarationNo,
                    SRStatus: element?.SRStatus,
                });
                tempTasksList![index] = cloneDeep(tempTask);
            };
            if (tasksAction === constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS) {
                self.lastPageCompletedTask = response?.LastPage || 'false';
                if (startRowNumber == 0) {
                    self.completedIndex = 1
                } else {
                    self.completedIndex = self.completedIndex! + 1
                }
                
                self.completedTasksList = cloneDeep(tempTasksList);
                RealmController.addTasksDataBC(realm, self.completedTasksList, SCHEMA_TYPE_BC.COMPLETED_TASKS_BC, () => {});
            }
            else if (tasksAction === constants.DASHBOARD_TASK_TYPES.TRANSFER_TASKS) {   
                self.lastPageTransferTask = response?.LastPage || 'false';
                if (startRowNumber == 0) {
                    self.transferTaskIndex = 1
                } else {
                    self.transferTaskIndex = self.transferTaskIndex! + 1
                }
                self.transferTasksList = cloneDeep(tempTasksList);
                RealmController.addTasksDataBC(realm, self.transferTasksList, SCHEMA_TYPE_BC.TRANSFER_TASKS_BC, () => {});
            }
            else {
                self.lastPageMyTeamsTask = response?.LastPage || 'false';
                if (startRowNumber == 0) { 
                    self.myTeamsTaskIndex = 1
                } else {
                    self.myTeamsTaskIndex = self.myTeamsTaskIndex! + 1
                }
                self.myTeamsTasksList = cloneDeep(tempTasksList);
                RealmController.addTasksDataBC(realm, self.myTeamsTasksList, SCHEMA_TYPE_BC.MY_TEAMS_TASKS_BC, () => {});
            }

            return response;
        }
        catch (error) {
            // Catch already handled in API integration method
            console.log(error)
        }
    }),

})).views(self => ({

    getCompletedTasks() {
        return self.completedTasksList;
    },

    getTransferTasks() {
        return self.transferTasksList;
    },

    getMyTeamsTasks() {
        return self.myTeamsTasksList;
    },

}));

export default InspectionTasksListModelBC;