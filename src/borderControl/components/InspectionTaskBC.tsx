// Import native modules
import React, { useContext } from "react";
import { View, TouchableOpacity, Text } from "react-native";

// Import dependencies
import { routeNames } from '../../config/config';
import NavigationService from "../../services/NavigationService";
import { getFormattedDate, getTaskStatusColor, isTaskDelayed, matchSubString } from "../utils";
import { Context } from "../../utils/Context";
import Strings from "../../config/strings";
import { observer } from "mobx-react";
import { constants } from "../../config/constants";
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';

// Import styles
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/taskStyles';
import { cloneDeep } from "lodash";
let getViolationChecklist: any =
    [
        {
            "QuestionNameArabic": `عدم وجود فصل تام بين مناطق تداول الأغذية غير الحلال والأغذية الحلال`,
            "QuestionNameEnglish": " There is no complete separation between non-halal food and halal food trading areas.",
            "violation_code": '32',
            "fine": '500',
            "check": false
        },
        {
            "QuestionNameArabic": `تخزين أو نقل الغذاء في ظروف ودرجات حرارة غير ملائمة لطبيعة المادة الغذائية مما يؤثر على سلامتها`,
            "QuestionNameEnglish": "Storing or transporting food under conditions and temperatures that are inappropriate for the nature of the food item which affects its safety ",
            "violation_code": '26',
            "fine": '500',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول مادة غذائية انتهت مدة صلاحيتها وفقًا لما هو مدون في البطاقة الغذائية`,
            "QuestionNameEnglish": "Handling a food item that has expired according to what is written on the food label",
            "violation_code": '19',
            "fine": '500',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول مادة غذائية فاسدة`,
            "QuestionNameEnglish": "Handling spoiled food ",
            "violation_code": '18',
            "fine": '2000',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول مادة غذائية ضارة بالصحة أو تحتوي على متبقيات وملوثات أعلى من الحد المسموح به `,
            "QuestionNameEnglish": "Handling a food item that is harmful to health or contains residues and pollutants higher than the permissible limit.",
            "violation_code": '17',
            "fine": '5000',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول منتجات زراعية أو غذائية مغشوشة أو تحتوي على بيانات مضللة أو غير دقيقة `,
            "QuestionNameEnglish": "Trading agricultural or food products that are adulterated or contain misleading or inaccurate data",
            "violation_code": '13',
            "fine": '500',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول أو التصرف بإرسالية أو منتج في الأسواق المحلية محجوز أو صدر في حقها قرار إعادة للمصدر أو إتلافها`,
            "QuestionNameEnglish": "Trading or used of a consignment or product in the local markets that has been seized or against which a decision has been issued to return it to the country of origin or destroy it",
            "violation_code": '146',
            "fine": '50000',
            "check": false

        },
        {
            "QuestionNameArabic": `تداول الأغذية المستوردة للاستخدام الشخصي لأغراض تجارية دون موافقة الهيئة`,
            "QuestionNameEnglish": "Trading imported food for personal use for commercial purposes without the Authority’s approval",
            "violation_code": '147',
            "fine": '2000',
            "check": false

        },
        {
            "QuestionNameArabic": `عدم الإفصاح عن منتج غذائي في الوثائق والمستندات الخاصة بالشحنة الغذائية المستوردة`,
            "QuestionNameEnglish": "Failure to disclose a food product in documents related to the imported food shipment",
            "violation_code": '148',
            "fine": '10000',
            "check": false
        }
    ]
interface Props {
    task: any;
    parentScreen: string;
    updatedList: (taskId: any) => void;
};

// Task Item component to be used in MyTasks FlatList for Border Control tasks
const InspectionTasksBC: React.FC<Props> = (props: Props) => {


    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        violationChecklistDraft: rootStore.violationChecklistBC,
    });


    const { violationChecklistDraft } = useInject(mapStore);

    let task = props.task;
    let parentScreen = props.parentScreen;
    let isDelayed = isTaskDelayed(task?.completionDateWithDayRemaining);

    const replacer = (key: any, value: any) => {
        return value === null ? 'N/A' : value;
    }

    const getParsedJsonStringWithReplacer = () => {
        return JSON.parse(JSON.stringify(JSON.parse(props?.task?.addressObj), replacer, 2));
    }

    const isInspectionInProgress = () => {
        return matchSubString(task?.InProgressFlag || "", "y") && parentScreen !== constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS;
    }

    const onTaskPress = () => {
        violationChecklistDraft.setViolationChecklist(getViolationChecklist);

        if (getTaskStatus() === constants.SCHEDULED_STATUS_VALUE) {
            NavigationService.navigate(routeNames.InspectionTaskInformationBC, { task, parentScreen, updatedList: props?.updatedList });
        } else {
            NavigationService.navigate(routeNames.InspectionTaskDetailsBC, { task, parentScreen });
        }
    }

    const renderRow = (name: string, value: any, valueStyle: any = {}) => {
        return (
            <View style={[styles.taskItemRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                <Text style={[styles.rowItemName, textStyles.textHeading, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                <Text style={[styles.rowItemValue, textStyles.textValue, { ...valueStyle }, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
            </View>
        );
    }

    // const onTaskPress = () => {
    //    violationChecklistDraft.setViolationChecklist(getViolationChecklist);
    //    NavigationService.navigate(routeNames.InspectionTaskDetailsBC, { task, parentScreen });
    // }

    const renderTaskStatusRow = () => {
        return (
            <View style={[styles.taskItemRow, styles.taskItemRowExtended, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {
                    task?.completionDateWithDayRemaining ?
                        <Text style={[styles.rowItemStatus, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn, isDelayed ? styles.statusDelayed : styles.statusScheduled]}>
                            {task?.completionDateWithDayRemaining}
                        </Text>
                        : <View style={{ flex: 1 }} />
                }
            </View>
        )
    }

    const getTaskStatus = () => {
        return isInspectionInProgress() ? constants.IN_PROGRESS_STATUS_VALUE : task?.TaskStatus;
    }

    return (
        <TouchableOpacity activeOpacity={0.5}
            onPress={() => onTaskPress()}
            style={[styles.taskItem, context?.isArabic ?
                [styles.taskItemAR, isDelayed ? styles.taskItemDelayedAR : styles.taskItemScheduledAR]
                : [styles.taskItemEN, isDelayed ? styles.taskItemDelayedEN : styles.taskItemScheduledEN]]}>
            {renderRow(Strings[chosenLanguage].taskDetailsBC.inspectionId, task?.TaskId)}
            {renderRow(Strings[chosenLanguage].taskListBC.status, getTaskStatus(), { color: getTaskStatusColor(getTaskStatus()) })}
            {renderRow(Strings[chosenLanguage].taskListBC.account, context?.isArabic ? task?.EstablishmentNameAR : task?.EstablishmentName)}
            {/* {
                parentScreen === constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS ?
                    renderRow(Strings[chosenLanguage].taskListBC.completionDate, getFormattedDate(getParsedJsonStringWithReplacer()[0]?.Updated))
                    :
                    renderRow(Strings[chosenLanguage].taskListBC.requestDate, getFormattedDate(task?.CreatedDate))
            } */}
            {renderRow(Strings[chosenLanguage].taskListBC.requestDate, getFormattedDate(task?.CreatedDate))}
            {renderRow(Strings[chosenLanguage].taskDetailsBC.inspectionType, task?.TaskType)}
            {parentScreen === constants.DASHBOARD_TASK_TYPES.COMPLETED_TASKS ? null : renderTaskStatusRow()}
        </TouchableOpacity>
    );
}

export default observer(InspectionTasksBC);