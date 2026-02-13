import React, { useContext, useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import { Image, View, ScrollView, StyleSheet, Text, TouchableOpacity, SafeAreaView, FlatList, Modal, Dimensions, ToastAndroid, PermissionsAndroid, Platform, Alert, TimePickerAndroid } from "react-native";
import Header from './Header';
import BottomComponent from './BottomComponent';
import ButtonComponent from './ButtonComponent';
import TextInputComponent from './TextInputComponent';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor } from '../config/config';
import Strings from '../config/strings';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import KeyValueComponent from './KeyValueComponent';
import NavigationService from '../services/NavigationService';
import AccordionComponent from './AccordionComponent';
import { RealmController } from '../database/RealmController';
let realm = RealmController.getRealmInstance();
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import moment from 'moment';
import CheckListSchema from '../database/CheckListSchema';
import Inspectionbase64Schema from '../database/Inspectionbase64Schema';
import AlertComponentForError from './AlertComponentForError';
import { scoreCalculations } from '../utils/payloads/ChecklistSubmitPayload';
import AlertComponentForComment from './AlertComponentForComment';
import AlertComponentForGrace from './AlertComponentForGrace';
import AlertComponentForInformation from './AlertComponentForError';
import AlertComponentForScore from './AlertComponentForScore';
import AlertComponentForViolation from './AlertComponentForViolation';
import AlertComponentForRegulation from './AlertComponentForRegulation';
import AlertComponentForAttachment from './AlertComponentForAttachment';
import AlertComponentForViolatorNo from './AlertComponentForViolatorNo';
import AlertComponentForTableName from './AlertComponentForTableName/AlertComponentForTableName';

import LoginSchema from '../database/LoginSchema';

import ImagePicker from 'react-native-image-picker';
import ChecklisConponentFrNOC from './ChecklisConponentFrNOC';
import ChecklistComponentForSupervisory from './ChecklistComponentForSupervisory';
import ChecklistComponentForBazar from './ChecklistComponentForBazar';
import TextComponent from './TextComponent';
import * as Animatable from 'react-native-animatable';
import TableComponent from './TableComponent';

const ChecklistComponentStepOne = forwardRef((props: any, ref) => {

    const context = useContext(Context);
    const [modifiedCheckListData, setModifiedCheckListData] = useState(Array());
    let startTime: any = '';
    let timeStarted: any = '';
    let timeElapsed: any = '';
    let loginData = RealmController.getLoginData(realm, LoginSchema.name);

    const mapStore = (rootStore: RootStoreModel) => ({ myTasksDraft: rootStore.myTasksModel, bottomBarDraft: rootStore.bottomBarModel })
    const { myTasksDraft, bottomBarDraft } = useInject(mapStore)
    let loginDatatest = loginData['0'] ? loginData['0'] : {};

    // individual section and index for checklist
    const [currentSection, setCurrentSection] = useState(0);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentSubIndex, setCurrentSubIndex] = useState(0);
    const [scoreArray, setScoreArray] = useState(Array());
    const [violationArray, setViolationArray] = useState(Array());
    const [fineArray, setFineArray] = useState(Array());
    const [base64Array, setBase64Array] = useState(Array());
    const [loginDta, setLoginDta] = useState(loginData[0].InspectionArea)
    // alert alert components variables
    const [previewCheckList, setpreviewCheckList] = useState(Array());
    const [showCommentAlert, setShowCommentAlert] = useState(false);
    const [showScoreAlert, setShowScoreAlert] = useState(false);
    const [showGraceAlert, setShowGraceAlert] = useState(false);

    const [showViolatorNOAlert, setShowViolatorNOAlert] = useState(false);
    const [showInformationAlert, setShowInformationAlert] = useState(false);
    const [showRegulationAlert, setShowRegulationAlert] = useState(false);
    const [showAttachmentAlert, setShowAttachmentAlert] = useState(false);
    const [showDescAlert, setShowDescAlert] = useState(false);
    const [showViolationAlert, setShowViolationAlert] = useState(false);
    const [showTableNameAlert, setShowTableNameAlert] = useState(false);
    // const [inspectionDetails, setInspectionDetails] = useState( JSON.parse(myTasksDraft.selectedTask));

    // regulation array of checklist
    const [regulationString, setRegulationString] = useState('');

    const [base64One, setBase64One] = useState('');
    const [base64Two, setBase64two] = useState('');
    const [priview, setPriview] = useState(false);
    const [EOpriview, setEOPriview] = useState(false);

    const [commentErrorIndex, setCommentErrorIndex] = useState(0);
    const [errorGraceAlert, setErrorGraceAlert] = useState(false);
    const [errorCommentAlert, setErrorCommentAlert] = useState(false);
    const [graceErrorIndex, setGraceErrorIndex] = useState(0);
    const [graceErrorSectionTitle, setGraceErrorSectionTtile] = useState('');
    const [commentErrorSectionTitle, setCommentErrorSectionTtile] = useState('');
    const [finalTime, setFinalTime] = useState('00:00:00');

    const refrance = useRef(null);
    let IType = 'Animal Inspector';
    let taskType = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''
    let taskStatus = myTasksDraft.selectedTask ? JSON.parse(myTasksDraft.selectedTask).TaskStatus ? JSON.parse(myTasksDraft.selectedTask).TaskStatus : '' : ''
    let violationSummaryCount = 0
    useEffect(() => {
        try {


            let tempModifiedCheckListData = Array();
            let temp: any = props.modifiedCheckListData ? props.modifiedCheckListData : [];

            debugger;

            if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {
                setModifiedCheckListData(temp);
            }
            else if (taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') {
                setModifiedCheckListData(temp);
            }
            else if (taskType.toLowerCase() == 'routine lm. biosecurity' ||
                taskType.toLowerCase() == 'routine controller observation' ||
                taskType.toLowerCase() == 'routine s. biosecurity' ||
                taskType.toLowerCase() == 'flw inspection' ||
                taskType.toLowerCase() == 'final fsms audit inspection' ||
                taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' ||
                taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
                setModifiedCheckListData(temp);
            }
            else {

                if (temp && temp.length > 0) {
                    let covidModifiedCheckListData: any = [];
                    let zadnaModifiedCheckListData: any = [];
                    let result: any = Array.from(new Set(temp.map((item: any) => item.parameter_type)))
                        .map(parameter_type => {
                            return { parameter_type: parameter_type };
                        });

                    for (let i = 0; i < result.length; i++) {
                        let dataArray = [];
                        for (let j = 0; j < temp.length; j++) {
                            let element: any = temp[j];
                            debugger
                            if (element.parameter_type == result[i].parameter_type) {
                                let obj: any = element;
                                if (element.parameter_type === 'EHS') {
                                    obj.naNiDisableForEHS = true;
                                    obj.informationDisableForEHS = true;
                                }
                                dataArray.push(obj);
                            }
                        }
                        //وضع ملصق خارجي يوضح درجة تقييم المنشأة 
                        if (result[i] && result[i].parameter_type && (result[i].parameter_type.includes('EHS'))) {
                            // TODO
                            tempModifiedCheckListData.push({
                                'title': result[i].parameter_type,
                                'data': dataArray
                            })
                        }
                        else if (result[i] && result[i].parameter_type && ((result[i].parameter_type.includes('EHS')) || result[i].parameter_type.includes(`مخالفات عدم ارتداء الكمامات أو عدم مراعاة مسافات التباعد`) || (result[i].parameter_type.includes(`مخالفة عدم التقيد بإغلاق المنشآت وإيقاف الرحلات البحرية السياحية`)) || (result[i].parameter_type.includes(`مخالفة منع أو تقييد التجمعات أو الاجتماعات أو اقامة الاحتفالات`)) || (result[i].parameter_type.includes('Non-compliance with the closure of facilities and the suspension of cruise cruises')) || (result[i].parameter_type.includes('Violation of the prohibition or restriction of gatherings, meetings or celebrations')) || (result[i].parameter_type.includes(`مخالفة الإمتناع عن إتخاذ الإجراءات الصحية المناسبة للوقاية من فيروس كورونا`)))) {
                            // TODO
                            covidModifiedCheckListData.push(
                                // {
                                // 'title': result[i].parameter_type,
                                dataArray
                                // }
                            )
                        }
                        else if (result[i] && result[i].parameter_type && result[i].parameter_type.includes(`وضع ملصق خارجي يوضح درجة تقييم المنشأة`)) {
                            // TODO
                            zadnaModifiedCheckListData.push(
                                // {
                                // 'title': result[i].parameter_type,
                                dataArray
                                // }
                            )
                        }
                        else {
                            tempModifiedCheckListData.push({
                                'title': result[i].parameter_type,
                                'data': dataArray
                            })
                        }
                    }
                    debugger;
                    if (covidModifiedCheckListData.length) {
                        let tempAA = Array();
                        for (let index = 0; index < covidModifiedCheckListData.length; index++) {
                            const element = covidModifiedCheckListData[index];
                            tempAA = [...tempAA, ...element]
                        }
                        tempModifiedCheckListData.unshift({
                            'title': `جدول المخالفات والجزاءات الإدارية الخاص بكوفيد 19 `,
                            // 'title': 'COVID-19',
                            'data': tempAA
                        })
                    }

                    if (zadnaModifiedCheckListData.length) {
                        let tempAA = Array();
                        for (let index = 0; index < zadnaModifiedCheckListData.length; index++) {
                            const element = zadnaModifiedCheckListData[index];
                            tempAA = [...tempAA, ...element]
                        }
                        tempModifiedCheckListData.unshift({
                            'title': `Zadna Rating`,
                            // 'title': 'COVID-19',
                            'data': tempAA
                        })
                    }

                    setModifiedCheckListData(tempModifiedCheckListData);
                }

            }
        }
        catch (e) {
        }
    }, [props.modifiedCheckListData]);

    let minScore = 99, minVal = 99;
    const getAction = (minScore: any) => {
        let scoreText = 'Satisfactory';
        switch (minScore) {
            case 0:
                scoreText = "Violation";
                break;
            /*   case 1:
                  scoreText = "Final Warning";
                  break; */
            case 1:
                scoreText = "Warning";
                break;
            case 2:
                scoreText = "Notice";
                break;
            case 3:
                scoreText = "Satisfactory";
                break;
        }
        return scoreText;
    }

    const displayCounter = () => {
        let timerCounter = setInterval(() => {
            let diff = Math.abs(new Date().valueOf() - startTime);
            setFinalTime(finalTime => msToTime(diff))
        }, 1000);
    }

    const getGrade = (scorePercentage: any) => {
        //let grade = 'E';
        let grade = 'F';
        if (scorePercentage >= 90 && scorePercentage <= 100) {
            grade = 'A';
            /*   } else if (scorePercentage >= 75 && scorePercentage < 90) {
                  grade = 'B';
              } else if (scorePercentage >= 60 && scorePercentage < 75) {
                  grade = 'C';
              } else if (scorePercentage >= 45 && scorePercentage < 60) {
                  grade = 'D';
              } else if (scorePercentage < 45) {
                  grade = 'E';
              } */
            /* Added instant violation */
        } else if (scorePercentage >= 80 && scorePercentage < 90) {
            grade = 'B';
        } else if (scorePercentage >= 70 && scorePercentage < 79) {
            grade = 'C';
        } else if (scorePercentage < 70) {
            grade = 'F';
        }
        return grade;
    }
    const showPesticide = () => {
        props.showPesticide()
    }
    const showBanned = () => {
        props.showBanned()
    }
    useImperativeHandle(
        ref,
        () => ({

            callToChecklistValidation(checklist: any, inspectionDetails: any) {
                debugger;
                let sectionNo = 0;
                let flagComment = false;
                let questionNo = 0;
                let flagScore = false;
                let flagGrace = false;
                let totalscore = 0;
                let maxScore = 0;
                let scorePercentage = 0;
                let grade = '';
                try {

                    let tempArray = Array()
                    tempArray = [...modifiedCheckListData];
                    let temp = Array();
                    for (let index = 0; index < tempArray.length; index++) {
                        const element = tempArray[index];
                        // if (element.title == 'COVID-19') {
                        //     for (let indexCovidArr = 0; indexCovidArr < element.data.length; indexCovidArr++) {
                        //         const elementcovid = element.data[indexCovidArr];
                        //         // temp = [...temp, element.data]
                        //         temp.push(elementcovid)
                        //     }
                        // }
                        // else {
                        temp.push(element)
                        // }
                    }

                    let modifiedCheckListDataTemp = [...temp];

                    if (taskType.toLowerCase() == 'complaints' || taskType.toLowerCase() == 'direct lm. biosecurity') {
                        let abort = false;
                        // if (taskType == 'Complaints') {
                        a: for (let index = 0; index < modifiedCheckListDataTemp.length && !abort; index++) {

                            const elementChekclist = modifiedCheckListDataTemp[index].data;

                            b: for (let elementIndex = 0; elementIndex < elementChekclist.length && !abort; elementIndex++) {

                                const element = elementChekclist[elementIndex];
                                let flg = false
                                if (element.Score === '' && (element.covidQuestion)) {

                                    Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                    flagScore = false;
                                    // sectionNo = index + 1;
                                    // questionNo = elementIndex + 1;
                                    abort = true;
                                    return;
                                }
                                else if (element.covidQuestion) {
                                    if (((parseInt(element.Score) == 1) || (parseInt(element.Score) == 0)) && element.comment.length == 0) {
                                        Alert.alert('', 'Please Enter comment for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        return;
                                    }
                                }
                                else if (element.Score.toString() != '') {
                                    flg = true;
                                    flagScore = true;
                                    break b;
                                }

                                if (flg) {
                                    break a;
                                }
                            }
                        }

                        for (let index = 0; index < modifiedCheckListDataTemp.length; index++) {

                            const elementChekclist = modifiedCheckListDataTemp[index].data;

                            for (let elementIndex = 0; elementIndex < elementChekclist.length; elementIndex++) {

                                const element: any = elementChekclist[elementIndex];

                                if ((element.parameter_type.includes('EHS'))) {
                                    // TODO
                                } else {
                                    // calculate min score
                                    if (minScore > parseInt(element.Answers)) {
                                        minScore = parseInt(element.Answers);
                                    }
                                }
                            }
                        }

                        if (flagScore) {
                            let count = parseInt(myTasksDraft.count);
                            let action = getAction(minScore);

                            let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, (myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId));
                            // if (checkListData && checkListData['0']) {
                            //     let checkList = checkListData['0'].checkList ? JSON.parse(checkListData['0'].checkList) : Array();
                            //     setpreviewCheckList(checkList);
                            // }
                            count = count + 1;
                            if (count <= 3 && count >= 1) {
                                if (myTasksDraft.isMyTaskClick != 'CompletedTask') {
                                    let flag = false;
                                    let checkList = checkListData['0'].checkList ? JSON.parse(checkListData['0'].checkList) : Array();
                                    setpreviewCheckList(checkList);
                                    for (let indexPreview = 0; indexPreview < checkList.length; indexPreview++) {
                                        const element = checkList[indexPreview];

                                        // if (element.Answers !== '' && parseInt(element.Answers) < 4) {
                                        if (element.Answers !== '' && parseInt(element.Answers) < 3 && !(element?.parameter_reference.toLowerCase().includes('ehs') && element.Answers.toString() === '1')) {
                                            flag = true;
                                            break;
                                        }
                                        else if (element.NI == true || element.NI == "Y") {
                                            flag = true;
                                            break;
                                        }
                                        else if (element.NA == true || element.NA == "Y") {
                                            flag = true;
                                            break;
                                        }
                                    }

                                    if (flag) {
                                        if (taskStatus != 'Completed') {
                                            setPriview(true)
                                        }
                                        else {
                                            myTasksDraft.setCount(count.toString())
                                        }
                                    }
                                    else {
                                        myTasksDraft.setCount(count.toString())
                                    }
                                }
                                myTasksDraft.setResult(action)
                                // setPriview(true)
                                // myTasksDraft.setCount(count.toString())
                            }
                            // }
                            // return true
                        }
                        if (!flagScore) {
                            Alert.alert('', 'Enter Score For Atlest One Question');
                        }
                    }
                    else {
                        for (let index = 0; index < modifiedCheckListDataTemp.length; index++) {
                            const elementChekclist = modifiedCheckListDataTemp[index].data;

                            for (let elementIndex = 0; elementIndex < elementChekclist.length; elementIndex++) {
                                const element: any = elementChekclist[elementIndex];

                                if (taskType.toLowerCase() == 'direct inspection' || taskType.toLowerCase() == 'farm re opening inspection' || taskType.toLowerCase() == 'direct food poisoning' || taskType.toLowerCase() == 'zadna rating inspection' || taskType.toLowerCase() == 'routine inspection' || taskType.toLowerCase() == 'routine holding inspection' || taskType.toLowerCase() == 'direct holding inspection' || taskType.toLowerCase() == 'routine farm inspection' || taskType.toLowerCase() == 'direct farm inspection' || taskType.toLowerCase() == 'temporary routine inspection') {
                                    if ((element.parameter_type.includes('EHS')) || element.parameter_type.includes(`مخالفات عدم ارتداء الكمامات أو عدم مراعاة مسافات التباعد`) || (element.parameter_type.includes(`مخالفة عدم التقيد بإغلاق المنشآت وإيقاف الرحلات البحرية السياحية`)) || (element.parameter_type.includes(`مخالفة منع أو تقييد التجمعات أو الاجتماعات أو اقامة الاحتفالات`)) || (element.parameter_type.includes('Non-compliance with the closure of facilities and the suspension of cruise cruises')) || (element.parameter_type.includes('Violation of the prohibition or restriction of gatherings, meetings or celebrations')) || (element.parameter_type.includes(`مخالفة الإمتناع عن إتخاذ الإجراءات الصحية المناسبة للوقاية من فيروس كورونا`))) {
                                        // TODO
                                        console.log('TODO',);
                                        let scor = element.score != '' ? parseInt(element.score) : 0;

                                        if ((element.ParameterNumber == '3(1/3)') || (element.ParameterNumber == '3(2/3)') || (element.ParameterNumber == '4(4)') || (element.ParameterNumber == '6(1/6)')
                                            || (element.ParameterNumber == '6(2/6)') || (element.ParameterNumber == '6(4/6)') || (element.ParameterNumber == '6(5/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(6/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(7/6)')
                                            || (element.ParameterNumber == '6(8/6)') || (element.ParameterNumber == '11(3/11)')) {
                                            if (((parseInt(element.score) == 1) || (parseInt(element.score) == 0)) && element.comment.length == 0) {
                                                Alert.alert('', 'Please Enter comment for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                                return;
                                            }
                                        }
                                    }
                                    else {
                                        console.log('TODO_else',);
                                        let scor = element.score != '' ? parseInt(element.score) : 0;
                                        totalscore = totalscore + scor;


                                        let parameter_weight = element.parameter_weight_mobility != '' ? element.parameter_weight_mobility : 1
                                        /* Added instant violation */
                                        /* score 4 to 3 */
                                        maxScore = maxScore + (3 * parseInt(parameter_weight));

                                        if (totalscore) {
                                            totalscore = totalscore
                                        }
                                        else {
                                            totalscore = 0
                                        }

                                        scorePercentage = ((totalscore / maxScore) * 100);
                                        scorePercentage = (scorePercentage);
                                        // calculate grade 
                                        grade = 'Grade' + ' ' + getGrade(scorePercentage);
                                    }
                                    /* add zadna attachment */
                                    console.log('something',);
                                    if (element?.parameter_reference?.includes('Z-1')) {
                                        myTasksDraft.setIsZadna(true)
                                    }

                                    /* add zadna attachment */
                                    /* Added instant violation */

                                    if ((/* element.Score != 4 */element.Score != 3 && element.Score !== '') && (element.comment === '') && !element.covidQuestion) {
                                        Alert.alert('', 'Please Enter comment for question ' + (elementIndex + 1) + "-" + (' from the section =' + (index + 1))); //element.parameter_type);
                                        sectionNo = index + 1;
                                        questionNo = elementIndex + 1;
                                        flagComment = true;
                                        return;
                                    }
                                    // zadna attachment
                                    // else if (element?.parameter_reference == 'Z-1' && element.zadnaAttachment == false) {
                                    //     Alert.alert('', 'Please select attachment for zadna rating from question ' + (elementIndex + 1) + "-" + (' from the section =' + (index + 1)));
                                    //     return;
                                    // }
                                    /* Added violation code validation */
                                    else if (((element.Score == 0 || element.score == "0") && (element.parameter_instant_violation == "true" || element.parameter_instant_violation == true) && element.Answers !== '' && element.violation !== '' && element.Score !== '')
                                        && (!element?.parameter_reference?.includes('Z-1'))
                                        && (!element?.parameter_reference?.includes('INF-1'))
                                        && (!element?.parameter_reference?.includes('X-1'))
                                        && (!element?.parameter_reference?.includes('X-2'))
                                        && (!element?.parameter_reference?.includes('X-3'))
                                        && (!element?.parameter_reference?.includes('X-4'))
                                        && (!element?.parameter_reference?.includes('X-5'))
                                        && (!element?.parameter_reference?.includes('X-6'))
                                        && (!element?.parameter_reference.toLowerCase().includes('ehs')) && !element.covidQuestion) {
                                        const CheckViolationExist = element.violation.filter((e: { check: boolean; violatn: any; }) => (e.violatn != '' && e.violatn != 'NA'))

                                        if (Object.keys(CheckViolationExist[0]).length) {
                                            const filteredData = element.violation.filter((e: { check: boolean; violatn: any; }) => (e.check == true && e.violatn != '' && e.violatn != 'NA'))
                                            if (filteredData.length) {
                                            } else {
                                                Alert.alert('', 'Please Select Atleast One Violation Code for question ' + (elementIndex + 1) + "-" + (' from the section =' + (index + 1))); //element.parameter_type);
                                                sectionNo = index + 1;
                                                questionNo = elementIndex + 1;
                                                flagComment = true;
                                                return;
                                            }
                                        }

                                    }
                                    else if (element.NA == 'Y' || element.NI == 'Y') {
                                        if (element.comment == "") {
                                            Alert.alert('', 'Please Enter comment for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                            questionNo = elementIndex + 1;
                                            sectionNo = index + 1;
                                            flagComment = true;
                                            return;
                                        }
                                        /*      if (element.NI == 'Y' && element.grace == '') {
                                                 Alert.alert('', 'Please Enter grace for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                                 flagGrace = true;
                                                 questionNo = elementIndex + 1;
                                                 sectionNo = index + 1;
                                                 return;
                                             } */
                                    }
                                    else if (element.parameter_EHS == true || element.parameter_EHS == 'true') {
                                        if (element.Score === '' && (element.Answers.length == 0)) {
                                            Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                            flagScore = true;
                                            questionNo = elementIndex + 1;
                                            sectionNo = index + 1;
                                            return;
                                        }
                                        // else
                                        //     continue;
                                    }
                                    else if (element.parameter_reference?.includes('Z-1') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('G-1') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('INF-1') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-1') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-2') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-3') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('INF-1') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-4') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-5') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else if (element.parameter_reference?.includes('X-6') && element.Answers.length == 0) {
                                        Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                        flagScore = true;
                                        questionNo = elementIndex + 1;
                                        sectionNo = index + 1;
                                        return;
                                    }
                                    else {

                                        if (element.Score === '' && (element.Answers.length == 0)) {

                                            Alert.alert('', 'Please Enter Score for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                            flagScore = true;
                                            sectionNo = index + 1;
                                            questionNo = elementIndex + 1;
                                            return;
                                        }
                                        else if (element.Score == 0 && element.comment === "") {
                                            Alert.alert('', 'Please Enter Comment for question ' + (elementIndex + 1) + "-" + (' from the section ' + (index + 1)));
                                            flagScore = true;
                                            sectionNo = index + 1;
                                            questionNo = elementIndex + 1;
                                            return;
                                        }
                                        if (element.parameter_weight_mobility == null || element.parameter_weight_mobility.length < 1)
                                            element.parameter_weight_mobility = 1;
                                    }

                                }

                                if (elementIndex == elementChekclist.length - 1 && index == (modifiedCheckListDataTemp.length - 1) /* || index == (modifiedCheckListDataTemp.length - 2) */ || index == (modifiedCheckListDataTemp.length) /* || index */) {
                                    console.log('testtesttesttest',);

                                    let count = parseInt(myTasksDraft.count);
                                    console.log('testtest',);
                                    for (let index = 0; index < modifiedCheckListDataTemp.length; index++) {

                                        const elementChekclist = modifiedCheckListDataTemp[index].data;

                                        for (let elementIndex = 0; elementIndex < elementChekclist.length; elementIndex++) {

                                            const element: any = elementChekclist[elementIndex];
                                            if ((element.parameter_type.includes('EHS')
                                                || element.parameter_reference == 'Z-1'
                                                || element.parameter_reference == 'INF-1'
                                                || element.parameter_reference == 'X-1'
                                                || element.parameter_reference == 'INF-1'
                                                || element.parameter_reference == 'X-2'
                                                || element.parameter_reference == 'X-3'
                                                || element.parameter_reference == 'X-4'
                                                || element.parameter_reference == 'X-5'
                                                || element.parameter_reference == 'X-6'

                                            )) {
                                                // TODO
                                            } else {
                                                // calculate min score

                                                if (minScore > parseInt(element.Answers)) {
                                                    minScore = parseInt(element.Answers);
                                                }
                                                if (minVal > parseInt(element.Answers)) {
                                                    minVal = parseInt(element.Answers);
                                                }
                                            }
                                        }
                                    }
                                    let action = getAction(minVal);

                                    count = count + 1;
                                    if (count <= 3 && count >= 1) {
                                        // let finalresult: any = {}
                                        // async function calculateScore() {
                                        //     return await scoreCalculations(checklist, inspectionDetails)
                                        // }
                                        // finalresult = calculateScore();

                                        if (taskType.toLowerCase() == 'direct inspection' || taskType.toLowerCase() == 'direct holding inspection' || taskType.toLowerCase() == 'direct food poisoning' || taskType.toLowerCase() == 'zadna rating inspection' || taskType.toLowerCase() == 'routine inspection' || taskType.toLowerCase() == 'farm re opening inspection' || taskType.toLowerCase() == 'routine holding inspection' || taskType.toLowerCase() == 'routine farm inspection' || taskType.toLowerCase() == 'direct farm inspection' || taskType.toLowerCase() == 'temporary routine inspection') {
                                            //  setEOPriview(true);
                                            if (myTasksDraft.isMyTaskClick != 'CompletedTask') {
                                                let temp = Array();
                                                try {

                                                    let tempArray: any = [...modifiedCheckListDataTemp];
                                                    for (var k = 0; k < tempArray.length; k++) {

                                                        for (var i = 0; i < tempArray[k].data.length; i++) {
                                                            let element = tempArray[k].data[i];

                                                            if (!element.covidQuestion
                                                                && element.parameter_reference !== 'Z-1'
                                                                && element.parameter_reference !== 'INF-1'
                                                                && element.parameter_reference !== 'X-1'
                                                                && element.parameter_reference !== 'INF-1'
                                                                && element.parameter_reference !== 'X-2'
                                                                && element.parameter_reference !== 'X-3'
                                                                && element.parameter_reference !== 'X-4'
                                                                && element.parameter_reference !== 'X-5'
                                                                && element.parameter_reference !== 'X-6'
                                                                && element.parameter_type !== 'EHS' && !element.NIValue && !element.NAValue && !element?.parameter_reference.toLowerCase().includes('ehs')) {

                                                                /* current logic */
                                                                let percentage = 100;
                                                                if (inspectionDetails.RiskCategory == 'High') {

                                                                } else {

                                                                }
                                                                /* current logic */


                                                                /* previous logic */

                                                                let count = 0;
                                                                element.violation.map((item: { check: boolean; violatn: any; fine: any; parameter_iv: any; NoOfViolators: any; }, index: any) => {
                                                                    if (item.check == true) {
                                                                        count = count + 1;
                                                                        let obj = {
                                                                            "@id": element.parameter_reference /* + 'V' + index */,
                                                                            "attribute": [
                                                                                {
                                                                                    "@id": "score_reference_score",
                                                                                    "@type": "number",
                                                                                    "number-val": (parseInt(element.Answers) === 5) ? 0 : parseInt(element.Answers)
                                                                                },
                                                                                {
                                                                                    "@id": "score_reference",
                                                                                    "@type": "text",
                                                                                    "text-val": element.parameter_reference
                                                                                }
                                                                            ]
                                                                        }
                                                                        temp.push(obj)
                                                                    }
                                                                })

                                                                if (!count) {
                                                                    let obj = {
                                                                        "@id": element.parameter_reference,
                                                                        "attribute": [
                                                                            {
                                                                                "@id": "score_reference_score",
                                                                                "@type": "number",
                                                                                "number-val": (parseInt(element.Answers) === 5) ? 0 : parseInt(element.Answers)
                                                                            },
                                                                            {
                                                                                "@id": "score_reference",
                                                                                "@type": "text",
                                                                                "text-val": element.parameter_reference
                                                                            }
                                                                        ]
                                                                    }
                                                                    temp.push(obj)
                                                                }

                                                                /* previous logic */

                                                                // let obj = {
                                                                //     "@id": element.parameter_reference,
                                                                //     "attribute": [
                                                                //         {
                                                                //             "@id": "score_reference_score",
                                                                //             "@type": "number",
                                                                //             "number-val": (parseInt(element.Answers) === 5) ? 0 : parseInt(element.Answers)
                                                                //         },
                                                                //         {
                                                                //             "@id": "score_reference",
                                                                //             "@type": "text",
                                                                //             "text-val": element.parameter_reference
                                                                //         }
                                                                //     ]
                                                                // }

                                                                // temp.push(obj)
                                                            }

                                                        }
                                                    }
                                                    let payload = {
                                                        "config": {
                                                            "outcome": {

                                                                "entity": [
                                                                    {
                                                                        "@id": "global",
                                                                        "attribute-outcome": [
                                                                            { "@id": "grade" },
                                                                            { "@id": "grade_percentage" },
                                                                            { "@id": "maximum_score" },
                                                                            { "@id": "next_date_fri_sat" },
                                                                            { "@id": "next_visit_date" },
                                                                            { "@id": "number_of_visits" },
                                                                            { "@id": "total_score" }
                                                                        ]
                                                                    },
                                                                    {
                                                                        "@id": "score",
                                                                        "attribute-outcome": { "@id": "score_reference_weight" }
                                                                    }
                                                                ]
                                                            }
                                                        },
                                                        "global-instance": {
                                                            "attribute": [
                                                                {
                                                                    "@id": "risk_category_level_main_BA",
                                                                    "@type": "text",
                                                                    "text-val": inspectionDetails.RiskCategory ? inspectionDetails.RiskCategory : 'High'
                                                                },
                                                                {
                                                                    "@id": "main_business_activity",
                                                                    "@type": "text",
                                                                    "text-val": inspectionDetails.Description/* BusinessActivity */
                                                                }
                                                            ],
                                                            "entity": {
                                                                "@id": "score",
                                                                "instance": temp
                                                            }
                                                        }
                                                    }
                                                    myTasksDraft.callToOPAResult(payload, tempArray, inspectionDetails)
                                                } catch (error) {
                                                }
                                            }


                                        }
                                        myTasksDraft.setResult(action ? action : '')

                                        let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, (myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId));


                                        let flag = false;
                                        let checkList = checkListData['0']?.checkList ? JSON.parse(checkListData['0']?.checkList) : Array();
                                        setpreviewCheckList(checkList);

                                        for (let indexPreview = 0; indexPreview < checkList.length; indexPreview++) {
                                            const element = checkList[indexPreview];
                                            /* Added instant violation */
                                            //if (element.Answers !== '' && parseInt(element.Answers) < 3/* parseInt(element.Answers) < 4 */) {
                                            if (element.Answers !== '' && parseInt(element.Answers) < 3 && !(element?.parameter_reference.toLowerCase().includes('ehs') && element.Answers.toString() === '1') /* parseInt(element.Answers) < 4 */) {

                                                flag = true;
                                                break;
                                            }
                                            else if (element.NI == true || element.NI == "Y") {
                                                flag = true;
                                                break;
                                            }
                                            else if (element.NA == true || element.NA == "Y") {
                                                flag = true;
                                                break;
                                            }
                                        }
                                        for (let indexPreview = 0; indexPreview < checkList.length; indexPreview++) {
                                            const element = checkList[indexPreview];

                                            if (element?.Answers/* .toString() */ == 0) {
                                                violationSummaryCount += 1

                                            }

                                        }

                                        if (flag) {
                                            if (taskStatus != 'Completed') {
                                               /*  violationSummaryCount &&  */setPriview(true)
                                            }
                                            else {
                                                myTasksDraft.setCount(count.toString())
                                            }
                                        }
                                        else {
                                            myTasksDraft.setCount(count.toString())
                                        }

                                    }
                                    // }
                                    return true
                                }
                            }
                        }
                    }
                } catch (error) {
                }
            }

        })

    )

    const msToTime = (duration: any) => {

        let milliseconds = (parseFloat(duration) % 1000) / 100;
        let seconds = (parseFloat(duration) / 1000) % 60;
        let minutes = (parseFloat(duration) / (1000 * 60)) % 60;
        let hours = (parseFloat(duration) / (1000 * 60 * 60)) % 24;

        hours = (hours < 10) ? "0" + hours : hours;
        minutes = (minutes < 10) ? "0" + minutes : minutes;
        seconds = (seconds < 10) ? "0" + seconds : seconds;

        return hours + ":" + minutes + ":" + seconds;
    }

    const onRegulationClick = (item: any, index: any) => {
        let tempArray: any = [...modifiedCheckListData];

        try {
            let header = item.parameter_type;
            let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

            // set current item and index 
            setCurrentSection(sectionIndex);
            setCurrentIndex(index);

            let regulationArray = tempArray[sectionIndex].data[index].regulation;
            let tempRegulationString = '';
            if (regulationArray && regulationArray.length > 0) {
                for (let index = 0; index < regulationArray.length; index++) {
                    if (index === 0) {
                        tempRegulationString = regulationArray[index];
                    }
                    if (index === 1) {
                        tempRegulationString = tempRegulationString + ", " + regulationArray[index];
                    }
                }
                setRegulationString(tempRegulationString)
            }

        } catch (error) {
            setRegulationString('')
        }

        setShowRegulationAlert(true);
        setShowScoreAlert(false);
        setShowCommentAlert(false);
        setShowInformationAlert(false);
        setShowGraceAlert(false);
        setShowAttachmentAlert(false);
    }

    useEffect(() => {
        let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, myTasksDraft.taskId);
        let base64ListArr = RealmController.getbase64ListForTaskId(realm, myTasksDraft.taskId);
        if (base64ListArr && base64ListArr['0']) {
            setBase64Array(base64ListArr['0'].base64List ? JSON.parse(base64ListArr['0'].base64List) : [])
        }
        debugger;
        if (checkListData && checkListData['0'] && checkListData['0'].timeElapsed) {
            timeStarted = checkListData['0'].timeStarted;
            timeElapsed = checkListData['0'].timeElapsed;
            let temp, time;
            if (timeStarted) {
                temp = new Date(timeStarted).getTime();
                time = new Date(timeElapsed).getTime() - temp;
            } else {
                temp = new Date().getTime();
                time = temp - new Date(timeElapsed).getTime();
            }
            startTime = moment().subtract(parseInt(time / 1000), 'seconds').toDate();
        } else {
            startTime = new Date();
        }
        displayCounter();
    }, []);

    const onClickScoreListItem = (item: any, index?: any) => {
        let violationFlag = JSON.parse(loginDatatest.loginResponse)
        let tempArray: any = [...modifiedCheckListData];

        // tempArray[currentSection].data[currentIndex].parameter_reference.toLowerCase().includes('Z-1') ? tempArray[currentSection].data[currentIndex].graceDisable = true : false;

        if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity'
            || taskType.toLowerCase() == 'routine lm. biosecurity' ||
            taskType.toLowerCase() == 'final fsms audit inspection' ||
            taskType.toLowerCase() == 'flw inspection' ||
            taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' ||
            taskType.toLowerCase() == 'direct controller observation') {

        } else {

            if (
                tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('Z-1')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('INF-1')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-1')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-2')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-3')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-4')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-5')
                || tempArray[currentSection].data[currentIndex]?.parameter_reference.includes('X-6')
            ) {
                tempArray[currentSection].data[currentIndex].graceDisable = true;
                setModifiedCheckListData(tempArray);
            }
            else {
                tempArray[currentSection].data[currentIndex].graceDisable = false;
                setModifiedCheckListData(tempArray);
            };

        }
        let tempScoreArray: any = [];


        setShowScoreAlert(false);




        if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity'
            || taskType.toLowerCase() == 'routine lm. biosecurity' ||
            taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' ||
            taskType.toLowerCase() == 'direct controller observation') {
            if (item.score == 1) {
                tempArray[currentIndex].Value = 'Satisfactory';
                tempArray[currentIndex].Score = (taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'routine controller observation') ? '' : 1;
                props.onClickScoreListItem(tempArray[currentIndex]);
            } else if (item.score == 0) {
                tempArray[currentIndex].Value = 'Unsatisfactory';
                tempArray[currentIndex].Score = (taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'routine controller observation') ? '' : 0;
                props.onClickScoreListItem(tempArray[currentIndex]);
            } else {
                tempArray[currentIndex].Value = '';
                tempArray[currentIndex].Score = '';
                props.onClickScoreListItem(tempArray[currentIndex]);
            }
            setModifiedCheckListData(tempArray);

        } else if (taskType.toLowerCase() == 'flw inspection') {

            if (item.score == 3) {
                tempArray[currentIndex].Value = item.Value;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            else if (item.score == 2) {
                tempArray[currentIndex].Value = item.Value;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            else if (item.score == 1) {
                tempArray[currentIndex].Value = item.Value;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            else if (item.score == 0) {
                tempArray[currentIndex].Value = item.Value;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            } else {
                tempArray[currentIndex].Value = '';
                tempArray[currentIndex].Score = '';
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            setModifiedCheckListData(tempArray);
        } else if (taskType.toLowerCase() == 'final fsms audit inspection') {


            if (item.score == 2) {
                tempArray[currentIndex].Value = item.description;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            else if (item.score == 1) {
                tempArray[currentIndex].Value = item.description;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            else if (item.score == 0) {
                tempArray[currentIndex].Value = item.description;
                tempArray[currentIndex].Score = item.score;
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            } else {
                tempArray[currentIndex].Value = '';
                tempArray[currentIndex].Score = '';
                props.onClickScoreListItem(tempArray[currentIndex]/* .scoredata[index] */);
            }
            setModifiedCheckListData(tempArray);
        } else {
            if (tempArray[currentSection].data[currentIndex].parameter_EHS == 'true' || tempArray[currentSection].data[currentIndex].parameter_reference.toLowerCase().includes('ehs')) {
                if (item.score == 0) {
                    tempArray[currentSection].data[currentIndex].grace = '';
                } else if (item.score == 1) {
                    /* graceperiod 7 to 0 */
                    tempArray[currentSection].data[currentIndex].grace = '';
                }
            }
            else if (myTasksDraft.isMyTaskClick == 'campaign') {
                if (item.score == 0) {

                    tempArray[currentSection].data[currentIndex].grace = 7;
                } else if (item.score == 1) {

                    tempArray[currentSection].data[currentIndex].grace = 15;
                } else if (item.score == 2) {
                    tempArray[currentSection].data[currentIndex].grace = 7;
                } else if (item.score == 3) {
                    /* graceperiod 7 to 0 */
                    tempArray[currentSection].data[currentIndex].grace = '';
                } else if (item.score == 4) {
                    tempArray[currentSection].data[currentIndex].grace = '';
                }
            }

            else {
                //"VioElgFlg": "Y", "VioEndDt": "5/31/2025", "VioStartDt": "2/1/2025"}
                if (item.score == 0) {
                    if ((violationFlag.VioElgFlg == "N" || violationFlag.VioElgFlg == "Y") && !(moment().isSameOrAfter(violationFlag.VioStartDt) && (moment().isSameOrBefore(violationFlag.VioEndDt)))) {
                        Alert.alert('', 'You are not authorized to issue violation')
                    } else {
                        /* Added instant violation */
                        if (tempArray[currentSection].data[currentIndex].covidQuestion/*  !== 'undefined' */) {
                            //if(item.hasOwnProperty("covidQuestion")){
                            tempArray[currentSection].data[currentIndex].grace = 1;
                        } else {

                            for (let index = 0; index < violationArray.length; index++) {
                                const element = violationArray[index];
                                if (element.violation !== "" && (element.violation.fine != '' && element.violation.fine !== "0") && !tempArray[currentSection].data[currentIndex].parameter_reference.toLowerCase().includes('ehs')) {
                                    setShowViolationAlert(true);
                                }
                            }
                            //  setShowViolationAlert(true);
                            tempArray[currentSection].data[currentIndex].grace =
                                tempArray[currentSection].data[currentIndex].parameter_reference.includes('Z-1')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-1')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-2')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-3')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-4')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-5')
                                    || tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-6')
                                    ? '' : 1;


                        }
                    }

                } else if (item.score == 1) {
                    /* saeed requested from 7 to 14 */
                    tempArray[currentSection].data[currentIndex].grace =
                        tempArray[currentSection].data[currentIndex].parameter_reference.includes('Z-1') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('INF-1') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-2') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-3') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-4') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-5') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-6') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-1') ? '' : (tempArray[currentSection].data[currentIndex].parameter_reference == "H-3" || tempArray[currentSection].data[currentIndex].parameter_reference == "H-2") ? 30 : 14;
                } else if (item.score == 2) {
                    // tempArray[currentSection].data[currentIndex].grace = 15;
                    tempArray[currentSection].data[currentIndex].grace =
                        tempArray[currentSection].data[currentIndex].parameter_reference.includes('Z-1') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('INF-1') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-2') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('INF-1') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-3') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-4') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-5') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-6') ||
                            tempArray[currentSection].data[currentIndex].parameter_reference.includes('X-1') ? '' : (tempArray[currentSection].data[currentIndex].parameter_reference == "H-3" || tempArray[currentSection].data[currentIndex].parameter_reference == "H-2") ? 30 : 14;
                } else if (item.score == 3) {
                    tempArray[currentSection].data[currentIndex].grace = '';
                } else if (item.score == 4) {
                    tempArray[currentSection].data[currentIndex].grace = '';
                }
            }
            // }

            if (tempArray[currentSection].data[currentIndex].parameter_EHS == 'true') {
                tempArray[currentSection].data[currentIndex].comment = item.description.replace(/[$~"?<>{}]/g, ' ');
            }
            else {
                if ((tempArray[currentSection].data[currentIndex].ParameterNumber == '3(1/3)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '3(2/3)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '4(4)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(1/6)')
                    || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(2/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(4/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(5/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(6/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(7/6)')
                    || (tempArray[currentSection].data[currentIndex].ParameterNumber == '6(8/6)') || (tempArray[currentSection].data[currentIndex].ParameterNumber == '11(3/11)')) {
                    if (item.score != 1 && item.score != 0) {
                        tempArray[currentSection].data[currentIndex].comment = item.nonCompliance.replace(/[$~"?<>{}]/g, ' ');
                    }
                    else {
                        tempArray[currentSection].data[currentIndex].comment = '';
                    }
                }
                else {
                    tempArray[currentSection].data[currentIndex].comment = item.nonCompliance.replace(/[$~"?<>{}]/g, ' ');
                }
            }
            if (item.score == 0 && (violationFlag.VioElgFlg == "N" || violationFlag.VioElgFlg == "Y") && !(moment().isSameOrAfter(violationFlag.VioStartDt) && (moment().isSameOrBefore(violationFlag.VioEndDt)))) {
            } else {
                let parameter_weight = tempArray[currentSection].data[currentIndex].parameter_weight_mobility != '' ? tempArray[currentSection].data[currentIndex].parameter_weight_mobility : 1
                tempArray[currentSection].data[currentIndex].score = Math.round(item.score) * parseInt(parameter_weight);
                tempArray[currentSection].data[currentIndex].Score = Math.round(item.score) * parseInt(parameter_weight);
                tempArray[currentSection].data[currentIndex].TotalScoreForQuestion = Math.round(parseInt(item.score)) * parseInt(parameter_weight);
                tempArray[currentSection].data[currentIndex].Answers = Math.round(item.score); // selected score will go in Answers and socre * weighted will go into score
            }
            debugger;
            // }
            if ((taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning')) {
                props.onClickScoreListItem(tempArray[currentSection].data[currentIndex], currentIndex);

            }
            else {
                props.onClickScoreListItem(tempArray[currentSection].data[currentIndex]);
            }
            setModifiedCheckListData(tempArray);


        }
        // setComment(tempArray[currentSection].data[currentIndex].comment);

    }

    const onClickScoreListViolationItem = (item: any, index: any, activeSections: number,) => {
        let tempArray: any = [...modifiedCheckListData];

        let checkFlag
        tempArray[currentSection].data[currentIndex].violation[index].check = !tempArray[currentSection].data[currentIndex].violation[index].check;
        setModifiedCheckListData(tempArray);

        setCurrentSubIndex(index)
        if (tempArray[currentSection].data[currentIndex].parameter_violator_flag == 'True' && tempArray[currentSection].data[currentIndex].parameter_violator_flag != "" || tempArray[currentSection].data[currentIndex].violation[index].check == 'true') {
            setShowViolatorNOAlert(true)
        }
        setModifiedCheckListData(tempArray);
    }
    const onScoreImageClick = (item: any, index: number, activeSections: number, indx: number) => {
        // console.log('onScoreImageClick', item);

        let tempScoreArray: any = [];
        let tempViolationArray: any = [];
        let tempArray: any = [...modifiedCheckListData];
        console.log('itemScore', item);
        if (taskType == 'Food Poisoning') {
            tempArray[index].Score = item.Score;
            setModifiedCheckListData(tempArray);
            props.onComplianceClick(tempArray[index]);
        }
        else {
            let header: any;
            let sectionIndex: any;
            let parameter_score_desc;
            let parameter_score;
            let parameter_non_comp_desc;
            let violation;
            let fine;


            header = item.parameter_type;
            sectionIndex = activeSections;
            setCurrentIndex(index);
            parameter_score_desc = (taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection') ? '' : (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ? ["Satisfactory", "Unsatisfactory"] : tempArray[sectionIndex].data[index].parameter_score_desc
            parameter_score = (taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection') ? '' : (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ? [1, 0] : tempArray[sectionIndex].data[index].parameter_score
            parameter_non_comp_desc = (taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection') ? '' : (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ? ["Satisfactory", "Unsatisfactory"] : tempArray[sectionIndex].data[index].parameter_non_comp_desc;
            violation = tempArray[sectionIndex]?.data[index]?.violation;
            fine = tempArray[sectionIndex]?.data[index]?.fine;

            debugger;

            // set current item and index 

            let violationLength = item?.violation && item?.violation.length;
            let length = parameter_score_desc.length;
            if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {

                for (let i = 0; i < length; i++) {
                }
            }
            else if (taskType.toLowerCase() == 'routine inspection' && tempArray[sectionIndex].data[index].parameter_type.includes(`وضع ملصق خارجي يوضح درجة تقييم المنشأة`)) {
                for (let i = 0; i < item.scoredata.length; i++) {
                }
            }
            else {
                setCurrentSection(sectionIndex);
                console.log('testTocheckComment',);
                for (let i = 0; i < length; i++) {
                    // alert(tempArray[sectionIndex].data[index].parameter_EHS)
                    if (tempArray[sectionIndex].data[index] && tempArray[sectionIndex].data[index].parameter_EHS && (tempArray[sectionIndex].data[index].parameter_EHS == true || tempArray[sectionIndex].data[index].parameter_EHS == 'true') || tempArray[sectionIndex].data[index].parameter_reference.toLowerCase().includes('ehs')) {
                        let obj: any = {}
                        obj.score = (parameter_score[i] || (parameter_score[i] == 0.0) || (parameter_score[i] == 0 / 0)) ? Math.round(parameter_score[i]) : (parameter_score[i] == '') ? '' : '';
                        obj.description = parameter_score_desc[i] ? parameter_score_desc[i] === 'uncertain' ? '-' : parameter_score_desc[i] : '';
                        obj.nonCompliance = parameter_non_comp_desc[i] ? parameter_non_comp_desc[i] === 'uncertain' ? '-' : parameter_non_comp_desc[i] : '';
                        // console.log('obj.nonCompliance', obj.nonCompliance);
                        if ((obj.score == 0 || obj.score == 8) && ((obj.description == '-' || (obj.description == 'NA') || (obj.description == '')))) {
                        }
                        else {
                            tempScoreArray.push(obj);
                        }
                    } else {
                        console.log('elseScore',);
                        if (parameter_non_comp_desc[i] && (parameter_non_comp_desc[i] == "N/A" /* || parameter_non_comp_desc[i] == "NA"  */
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'Z-1' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'INF-1' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-1' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-3' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-4' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-5' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-6' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-2' && parameter_score_desc[i] == 'uncertain')
                            || (tempArray[sectionIndex].data[index].parameter_reference == 'X-1' && parameter_score_desc[i] == 'NA')
                            || parameter_non_comp_desc[i] == "Not Applicable" || parameter_non_comp_desc[i] == "N/ A" || parameter_non_comp_desc[i] == "N /A" || parameter_non_comp_desc[i] == "N / A" || parameter_non_comp_desc[i] == "")) {
                        } else {
                            let obj: any = {}

                            if (parameter_score[i] && parameter_score[i] == '') {
                            } else {
                                obj.score = (parameter_score[i] || parameter_score[i] == 0 || parameter_score[i] == 0.0) ? Math.round(parameter_score[i]) : (parameter_score[i] == '') ? '-' : '--';
                                obj.description = parameter_score_desc[i] ? parameter_score_desc[i] === 'uncertain' ? '-' : parameter_score_desc[i] : '';
                                obj.nonCompliance = parameter_non_comp_desc[i] ? (parameter_non_comp_desc[i] === 'uncertain') ? '-' : parameter_non_comp_desc[i] : '';

                                if (/* obj.score || */  (obj.score == 0 || obj.score !== '--')) {

                                    tempScoreArray.push(obj);

                                }
                            }

                        }
                    }
                }

                for (let j = 0; j < violationLength - 1; j++) {

                    let obj: any = {}
                    obj.score = tempArray[sectionIndex].data[index].parameter_score[j];
                    obj.violation = violation[j].fine ? violation[j] === 'NA' ? '' : violation[j] : '';
                    obj.fine = fine[j] ? /* fine[j] === '' ? '-' :  */fine[j] : '';
                    if (/* obj.score == 0   *//* && obj.fine !== '' */obj.violation !== ''/* ||obj.score != '' */) {
                        tempViolationArray.push(obj);
                    }
                }
            }
            if (taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'direct controller observation') {
                tempScoreArray.push({ "score": 1, "description": "Satisfactory"/* , "nonCompliance": "-"  */ });
                tempScoreArray.push({ "score": 0, "description": "Unsatisfactory"/* , "nonCompliance": "-"  */ });
            }
            else if (taskType.toLowerCase() == 'flw inspection') {
                for (let i = 0; i < item.scoredata.length; i++) {
                    let obj: any = {}
                    obj.score = item.scoredata[i].Score ? item.scoredata[i].Score : '-';
                    obj.description = item.scoredata[i].Description ? item.scoredata[i].Description : '-';
                    obj.nonCompliance = item.scoredata[i].Description ? item.scoredata[i].Description : '-';
                    obj.Order = item.scoredata[i].Order ? item.scoredata[i].Order : '-';
                    obj.Value = item.scoredata[i].Value ? item.scoredata[i].Value : '-';
                    // obj.MaximumScore = item.scoredata[item.scoredata.length - 1].Value ? item.scoredata[item.scoredata.length - 1].Value : '-';
                    if (/* obj.score || */ obj.score == 0 || obj.score !== '--') {

                        tempScoreArray.push(obj);

                    }
                }
            }
            else if (taskType.toLowerCase() == 'final fsms audit inspection') {
                for (let i = 0; i < item.scoredata.length; i++) {
                    let obj: any = {}
                    obj.score = item.scoredata[i].Score ? item.scoredata[i].Score : '-';
                    obj.description = item.scoredata[i].Value ? item.scoredata[i].Value : '-';
                    obj.nonCompliance = item.scoredata[i].Value ? item.scoredata[i].Value : '-';
                    obj.Order = item.scoredata[i].Order ? item.scoredata[i].Order : '-';
                    if (/* obj.score || */ obj.score == 0 || obj.score !== '--') {

                        tempScoreArray.push(obj);

                    }
                }
            }
            else if (taskType.toLowerCase() == 'routine inspection' && tempArray[sectionIndex].data[index].parameter_type.includes(`وضع ملصق خارجي يوضح درجة تقييم المنشأة`)) {
                tempScoreArray.push({ "score": 1, "description": "Yes", "nonCompliance": "Yes" });
                tempScoreArray.push({ "score": 0, "description": "No", "nonCompliance": "No" });
            }
            else {

                if (tempScoreArray.length <= 1 && item.parameter_EHS && item.parameter_EHS == true) {
                    tempScoreArray.push({ "score": 1, "description": "Satisfactory", "nonCompliance": "-" });
                    tempScoreArray.push({ "score": 0, "description": "Unsatisfactory", "nonCompliance": "-" });
                }
            }


            setScoreArray(tempScoreArray);
            setViolationArray(tempViolationArray)
            setShowScoreAlert(true);
            setShowGraceAlert(false);
            setShowCommentAlert(false);
            setShowInformationAlert(false);
            setShowRegulationAlert(false);
            setShowAttachmentAlert(false);
        }
    }
    const updateViolatorNOValue = (val: any) => {
        let tempArray: any = [...modifiedCheckListData];
        tempArray[currentSection].data[currentIndex].violation[currentSubIndex].NoOfViolators = val;
        // props.updateViolatorNOValue(tempArray[currentSection].data[currentIndex].violation[currentSubIndex].NoOfViolators);
        setModifiedCheckListData(tempArray);
        setShowViolatorNOAlert(false);
    }

    const updateGraceValue = (val: any) => {
        let tempArray: any = [...modifiedCheckListData];



        tempArray[currentSection].data[currentIndex].grace = val;

        props.updateGraceValue(tempArray[currentSection].data[currentIndex]);
        setModifiedCheckListData(tempArray);
        setShowAttachmentAlert(false);
    }

    const onGraceImageClick = (item: any, index: number, activeSections: number, indx: number) => {
        let tempArray = [...modifiedCheckListData];


        let sectionIndex = activeSections;
        // set current item and index 
        setCurrentSection(sectionIndex);

        setCurrentIndex(index);


        setShowGraceAlert(true);
        setShowCommentAlert(false);
        setShowScoreAlert(false);
        setShowInformationAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(false);
    }

    const updateCommentValue = (val: any) => {
        let tempArray: any = [...modifiedCheckListData];

        if ((taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning')) {
            tempArray[currentSection].comment = val;
            props.updateCommentValue(tempArray[currentSection], currentSection);
        }
        else if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
            tempArray[currentSection].Comment = val;
            props.updateCommentValue(tempArray[currentSection]);
        }
        else if ((taskType == 'Supervisory Inspections' || taskType == 'Monitor Inspector Performance')) {
            tempArray[currentSection].Comment2 = val;
            props.updateCommentValue(tempArray[currentSection]);
        }
        else if ((taskType == 'Direct S. Biosecurity' || taskType == 'Direct LM. Biosecurity')) {
            tempArray[currentSection].Comment = val;
            props.updateCommentValue(tempArray[currentSection]);
        }
        else {
            tempArray[currentSection].data[currentIndex].comment = val;
            props.updateCommentValue(tempArray[currentSection].data[currentIndex]);
        }
        setModifiedCheckListData(tempArray);
    }

    const onCommentImageClick = (item: any, index: number, activeSections: number, indx: number) => {

        let tempArray = [...modifiedCheckListData];
        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {
            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            setCurrentSection(index);
            setCurrentIndex(index);
        }
        else if (taskType.toLowerCase().includes('supervisory') || taskType.toLowerCase().includes('monitor')) {
            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            setCurrentSection(index);
            setCurrentIndex(index);
        }
        else if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            setCurrentSection(index);
            setCurrentIndex(index);
        }
        else {
            // let header = item.parameter_type;
            // let sectionIndex = tempArray.findIndex((item: any) => item.title == header);
            let sectionIndex = activeSections;
            // set current item and index 
            setCurrentSection(sectionIndex);
            // if ((sectionIndex == 0) && showCovidChecklistFlag) {
            //     setCurrentIndex(indx);
            //     setCurrentSubIndex(index)
            // }
            // else {
            setCurrentIndex(index);
            // }

            // set current item and index 
            setCurrentSection(sectionIndex);
        }
        setShowCommentAlert(true);
        setShowGraceAlert(false);
        setShowScoreAlert(false);
        setShowInformationAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(false);
    }

    const onComplianceClick = (item: any, index: number, value: string) => {
        debugger;
        let tempArray = [...modifiedCheckListData];
        tempArray[index].Score = value;
        setCurrentSection(index);
        setModifiedCheckListData(tempArray);
        setShowInformationAlert(false);
        setShowGraceAlert(false);
        setShowCommentAlert(false);
        setShowScoreAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(false);
        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {

            props.onComplianceClick(tempArray[index], index);
        }
        else
            props.onComplianceClick(tempArray[index], index);
    }

    const onInfoImageClick = (item: any, index: number, activeSections: number, indx: number) => {
        debugger;
        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {

            setCurrentSection(index);
            setCurrentIndex(index);

            setShowInformationAlert(true);
            setShowGraceAlert(false);
            setShowCommentAlert(false);
            setShowScoreAlert(false);
            setShowRegulationAlert(false);
            setShowAttachmentAlert(false);
        } else if (taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection') {
            console.log('stepOneFSMSInfoclick',);
            setCurrentSection(index);
            setCurrentIndex(index);

            setShowInformationAlert(true);
            setShowGraceAlert(false);
            setShowCommentAlert(false);
            setShowScoreAlert(false);
            setShowRegulationAlert(false);
            setShowAttachmentAlert(false);
        }
        else {

            let sectionIndex = activeSections;

            setCurrentIndex(index);

            setCurrentSection(sectionIndex);

            setShowInformationAlert(true);
            setShowGraceAlert(false);
            setShowCommentAlert(false);
            setShowScoreAlert(false);
            setShowRegulationAlert(false);
            setShowAttachmentAlert(false);
        }

    }

    const onDescImageClick = (item: any, index: number, activeSections: number, indx: number) => {
        let tempArray = [...modifiedCheckListData];
        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {
            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            setCurrentIndex(index);
        }
        else {

            let sectionIndex = activeSections;

            setCurrentIndex(index);
            setCurrentSection(sectionIndex);

        }

        setShowDescAlert(true);
        setShowInformationAlert(false);
        setShowGraceAlert(false);
        setShowCommentAlert(false);
        setShowScoreAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(false);

    }

    const onNAClick = (item: any, index: number, activeSections: number, indx: number) => {
        let tempArray: any = [...modifiedCheckListData];
        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {
            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            tempArray[index].NAValue = item.NAValue;
            setModifiedCheckListData(tempArray);
            setCurrentIndex(index);
            props.onNAClick(tempArray[index], index);
        }
        else if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
            tempArray[index].Value = 'N/A';
            tempArray[index].Score = '';
            setModifiedCheckListData(tempArray);
            props.onNAClick(tempArray[index]);
        }
        else {

            let header = item.parameter_type;
            let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

            // set current item and index 
            setCurrentSection(sectionIndex);
            setCurrentIndex(index);

            // if (tempArray[sectionIndex].data[index].NA === 'Y') {
            //     tempArray[sectionIndex].data[index].scoreDisable = false;
            //     tempArray[sectionIndex].data[index].NA = "N";
            //     tempArray[sectionIndex].data[index].NAValue = false;
            // } else {
            if (taskType.toLowerCase().includes('direct') || taskType.toLowerCase().includes('routine')) {
                tempArray[sectionIndex].data[index].graceDisable = true;
            }
            tempArray[sectionIndex].data[index].scoreDisable = true;
            tempArray[sectionIndex].data[index].NA = "Y";
            tempArray[sectionIndex].data[index].NAValue = true;
            // }

            tempArray[sectionIndex].data[index].NI = "N";
            tempArray[sectionIndex].data[index].NIValue = false;
            tempArray[sectionIndex].data[index].score = '';
            tempArray[sectionIndex].data[index].grace = '';
            tempArray[sectionIndex].data[index].Answers = '';
            tempArray[sectionIndex].data[index].comment = '';
            tempArray[sectionIndex].data[index].Score = '';
            tempArray[sectionIndex].data[index].TotalScoreForQuestion = '';

            setModifiedCheckListData(tempArray);
            props.onNAClick(tempArray[sectionIndex].data[index]);
        }
    }

    const onDashClick = (item: any, index: number, activeSections: number, indx: number) => {
        let tempArray: any = [...modifiedCheckListData];

        let header = item.parameter_type;
        let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

        // set current item and index 
        setCurrentSection(sectionIndex);
        setCurrentIndex(index);
        /*    if (taskType.toLowerCase() == 'routine controller observation'||taskType.toLowerCase() == 'routine s. biosecurity' ||taskType.toLowerCase() == 'direct lm. biosecurity'||taskType.toLowerCase() == 'routine lm. biosecurity' ||
           taskType.toLowerCase() == 'direct s. biosecurity' ||taskType.toLowerCase() == 'direct controller observation' ) {
               tempArray[index].Value = '';
               tempArray[index].Score = '';
               setModifiedCheckListData(tempArray);
               props.onNAClick(tempArray[index]);
           }else{ */
        tempArray[sectionIndex].data[index].NA = "N";
        tempArray[sectionIndex].data[index].NAValue = false;

        if (taskType.toLowerCase().includes('direct') || taskType.toLowerCase().includes('routine')) {
            tempArray[sectionIndex].data[index].graceDisable = false;
        }
        tempArray[sectionIndex].data[index].scoreDisable = false;
        tempArray[sectionIndex].data[index].NI = "N";
        tempArray[sectionIndex].data[index].NIValue = false;

        tempArray[sectionIndex].data[index].Answers = '';
        tempArray[sectionIndex].data[index].comment = '';
        tempArray[sectionIndex].data[index].Score = '';
        tempArray[sectionIndex].data[index].score = '';
        tempArray[sectionIndex].data[index].TotalScoreForQuestion = '';

        setModifiedCheckListData(tempArray);
        props.onNAClick(tempArray[sectionIndex].data[index]);
    }
    /* } */

    const onNIClick = (item: any, index: number, activeSections: number, indx: number) => {
        let tempArray: any = [...modifiedCheckListData];

        if (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') {

            let tempArray = [...modifiedCheckListData];
            // set current item and index 
            tempArray[index].NAValue = item.NAValue;
            setModifiedCheckListData(tempArray);
            setCurrentIndex(index);
            props.onNIClick(tempArray[index], index);
        }
        else if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
            tempArray[index].Value = 'NI';
            tempArray[index].Score = '';
            setModifiedCheckListData(tempArray);
            props.onNIClick(tempArray[index]);
        }
        else {

            let header = item.parameter_type;
            let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

            // set current item and index 
            setCurrentSection(sectionIndex);
            setCurrentIndex(index);

            if (taskType.toLowerCase().includes('direct') || taskType.toLowerCase().includes('routine')) {
                tempArray[sectionIndex].data[index].graceDisable = false;
            }


            tempArray[sectionIndex].data[index].scoreDisable = true;
            tempArray[sectionIndex].data[index].NI = "Y";
            tempArray[sectionIndex].data[index].NIValue = true;
            tempArray[sectionIndex].data[index].NA = "N";
            tempArray[sectionIndex].data[index].NAValue = false;
            tempArray[sectionIndex].data[index].Answers = '';
            tempArray[sectionIndex].data[index].comment = '';
            tempArray[sectionIndex].data[index].Score = '';
            tempArray[sectionIndex].data[index].score = '';
            tempArray[sectionIndex].data[index].TotalScoreForQuestion = '';

            setModifiedCheckListData(tempArray);
            props.onNIClick(tempArray[sectionIndex].data[index]);

        }
    }

    const onAttachmentImageClick = (item: any, index: number, activeSections: number, indx: number) => {

        // if (item.parameter_reference === "Z-1" && item.zadnaAttachment == false) {
        //     console.log('catch_it',);

        //     for (let index = 0; index < tempArray.length; index++) {

        //         const elementChekclist = tempArray[index].data;

        //         for (let elementIndex = 0; elementIndex < elementChekclist.length; elementIndex++) {

        //             const element: any = elementChekclist[elementIndex];

        //             if (element?.parameter_reference === "Z-1" && element.zadnaAttachment == false) {
        //                 //element.zadnaAttachment=true;
        //                 tempArray[index].data[elementIndex].zadnaAttachment = true
        //             }
        //         }
        //     }
        //     setModifiedCheckListData(tempArray);

        // }
        if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance' || taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') {
            let tempArray = [...modifiedCheckListData];
            setCurrentSection(index);
            setCurrentIndex(index);
        }
        else {

            let sectionIndex = activeSections;

            setCurrentIndex(index);
            setCurrentSection(sectionIndex);
        }

        setShowGraceAlert(false);
        setShowCommentAlert(false);
        setShowScoreAlert(false);
        setShowInformationAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(true);
    }

    const onTableNameAlertClick = (item: any, index: any) => {


        let tempArray = [...modifiedCheckListData];

        let header = item.Order;
        let sectionIndex = tempArray.findIndex((item: any) => item.Order == header);
        // set current item and index 
        setCurrentSection(sectionIndex);
        setCurrentIndex(index);


        setShowGraceAlert(false);
        setShowCommentAlert(false);
        setShowScoreAlert(false);
        setShowInformationAlert(false);
        setShowRegulationAlert(false);
        setShowAttachmentAlert(false);
        setShowTableNameAlert(true);
    }

    const attachedImageToAlertImageView = async (item: any) => {
        try {
            if (Platform.OS === 'ios') {
                selectImage(item);
            } else if (Platform.OS === 'android') {
                console.log('result_attachedImageToAlertImageView',);

                PermissionsAndroid.requestMultiple(
                    [
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                        PermissionsAndroid.PERMISSIONS.CAMERA
                    ]
                ).then((result) => {
                    // console.log('result_attachedImageToAlertImageView', result);
                    debugger;
                    if (result['android.permission.READ_EXTERNAL_STORAGE'] && result['android.permission.CAMERA'] && result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'granted') {
                        // selectImage(item);
                    } else if (result['android.permission.READ_EXTERNAL_STORAGE'] || result['android.permission.CAMERA'] || result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'never_ask_again') {
                        ToastAndroid.show('Please Go into Settings -> Applications -> APP_NAME -> Permissions and Allow permissions to continue', ToastAndroid.LONG);
                    }

                })

                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA, {
                    title: 'Smart control App',
                    message: 'You want to use the camera',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                })
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    if (item == 'three') {
                        console.log('testToCheckAttachemnettestToCheckAttachemnet',);

                        selectImageThree(item);
                    } else {
                        selectImage(item);
                    }
                } else {
                }
            }
        } catch (err) {
            console.warn(err);
        }
    }
    const selectImageThree = (item: any) => {
        let options = {
            title: 'Select Image',
            noData: false,
            quality: 0.5, maxWidth: 500, maxHeight: 500,
            // videoQuality:'low',
            customButtons: [
                // { name: 'Cancel', title: 'Cancel' },
            ],
            storageOptions: {
                skipBackup: true,
                path: 'images'
            }
        };
        try {
            //launchImageLibrary
            ImagePicker.launchImageLibrary(options, (response) => {
                if (response.didCancel) {
                } else if (response.error) {
                } else if (response.customButton) {
                } else {
                    debugger;
                    if (response.fileSize) {
                        if (item == 'three') {

                            let tempArray: any = [...modifiedCheckListData];
                            if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity') ||
                                taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' ||
                                taskType.toLowerCase() == 'monitor inspector performance') {
                                tempArray[currentIndex].image1 = response.fileName;
                                // tempArray[currentIndex].image1Base64 = response.data;
                                tempArray[currentIndex].image1Uri = response.uri;
                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == ("Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1") || element.uniqueQuestionId == ("Evidence_" + tempArray[currentIndex].Order + "_1")) {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                            taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                            taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity')) {
                                            base64Array.push({
                                                uniqueQuestionId: "Evidence_" + tempArray[currentIndex].Order + "_1",
                                                buffer: response.data
                                            })
                                        } else {
                                            base64Array.push({
                                                uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1",
                                                buffer: response.data
                                            })
                                        }
                                    }
                                }
                                else {
                                    if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                        taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                        taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity')) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentIndex].Order + "_1",
                                            buffer: response.data
                                        })
                                    } else {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1",
                                            buffer: response.data
                                        })
                                    }
                                }
                                props.onAttachmentImageClick(tempArray[currentIndex]);
                            }
                            else {

                                tempArray[currentSection].data[currentIndex].image1 = response.fileName;
                                tempArray[currentSection].data[currentIndex].image1Uri = response.uri;
                                tempArray[currentSection].data[currentIndex].buffer = response.data;

                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1") {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1",
                                            buffer: response.data
                                        })
                                    }
                                }
                                else {
                                    base64Array.push({
                                        uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1",
                                        buffer: response.data
                                    })
                                }
                                props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);

                            }

                            setBase64One(response.data);
                            setModifiedCheckListData(tempArray);
                        }


                        let objBase64 = {
                            base64List: JSON.stringify(base64Array),
                            taskId: myTasksDraft.taskId
                        }
                        RealmController.addbase64ListInDB(realm, objBase64, () => {

                        })
                    } else {
                        ToastAndroid.show("File grater than 2MB", ToastAndroid.LONG);
                    }
                }
            });


        } catch (error) {
            debugger

        }
    }
    const selectImage = (item: any) => {
        // console.log('selectImage', item);
        let options = {
            title: 'Select Image',
            noData: false,
            quality: 0.5, maxWidth: 500, maxHeight: 500,
            // videoQuality:'low',
            customButtons: [
                // { name: 'Cancel', title: 'Cancel' },
            ],
            storageOptions: {
                skipBackup: true,
                path: 'images'
            }
        };
        try {
            //launchImageLibrary
            ImagePicker.launchCamera(options, (response) => {
                // console.log('response_Image', response);
                if (response.didCancel) {
                } else if (response.error) {
                } else if (response.customButton) {
                } else {
                    debugger;
                    if (response.fileSize) {
                        if (item == 'one') {

                            let tempArray: any = [...modifiedCheckListData];
                            if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity') ||
                                taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' ||
                                taskType.toLowerCase() == 'monitor inspector performance') {
                                tempArray[currentIndex].image1 = response.fileName;
                                // tempArray[currentIndex].image1Base64 = response.data;
                                tempArray[currentIndex].image1Uri = response.uri;
                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == ("Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1") || element.uniqueQuestionId == ("Evidence_" + tempArray[currentIndex].Order + "_1")) {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                            taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                            taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity')) {
                                            base64Array.push({
                                                uniqueQuestionId: "Evidence_" + tempArray[currentIndex].Order + "_1",
                                                buffer: response.data
                                            })
                                        } else {
                                            base64Array.push({
                                                uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1",
                                                buffer: response.data
                                            })
                                        }
                                    }
                                }
                                else {
                                    if (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                        taskType.toLowerCase() == 'direct controller observation' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                        taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase().includes('direct lm. biosecurity')) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentIndex].Order + "_1",
                                            buffer: response.data
                                        })
                                    } else {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_1",
                                            buffer: response.data
                                        })
                                    }
                                }
                                props.onAttachmentImageClick(tempArray[currentIndex]);
                            }
                            else {

                                tempArray[currentSection].data[currentIndex].image1 = response.fileName;
                                tempArray[currentSection].data[currentIndex].image1Uri = response.uri;
                                tempArray[currentSection].data[currentIndex].buffer = response.data;

                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1") {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1",
                                            buffer: response.data
                                        })
                                    }
                                }
                                else {
                                    base64Array.push({
                                        uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_1",
                                        buffer: response.data
                                    })
                                }
                                props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);

                            }

                            setBase64One(response.data);
                            setModifiedCheckListData(tempArray);
                        }
                        else {

                            let tempArray: any = [...modifiedCheckListData];
                            if (taskType.toLowerCase() == 'routine controller observation' ||
                                taskType.toLowerCase() == 'routine s. biosecurity' ||
                                taskType.toLowerCase() == 'final fsms audit inspection' ||
                                taskType.toLowerCase() == 'flw inspection' ||
                                taskType.toLowerCase() == 'routine lm. biosecurity' ||
                                taskType.toLowerCase().includes('direct lm. biosecurity') ||
                                taskType.toLowerCase().includes('direct s. biosecurity') ||
                                taskType.toLowerCase().includes('direct controller observation') ||
                                taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' ||
                                taskType.toLowerCase() == 'supervisory inspections' ||
                                taskType.toLowerCase() == 'monitor inspector performance') {
                                tempArray[currentIndex].image2 = response.fileName;
                                tempArray[currentIndex].image2Uri = response.uri;
                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_2"/* ||element.uniqueQuestionId == ("Evidence_" + tempArray[currentIndex].Order + "_2") */) {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_2",
                                            buffer: response.data
                                        })
                                    }
                                }
                                else {
                                    base64Array.push({
                                        uniqueQuestionId: "Evidence_" + tempArray[currentIndex].NOC_parameter_sl_no + "_2",
                                        buffer: response.data
                                    })
                                }
                                props.onAttachmentImageClick(tempArray[currentIndex]);
                            }
                            else {

                                tempArray[currentSection].data[currentIndex].image2 = response.fileName;
                                tempArray[currentSection].data[currentIndex].image2Uri = response.uri;
                                tempArray[currentSection].data[currentIndex].buffer = response.data;

                                if (base64Array.length) {
                                    let flag = true;
                                    for (let index = 0; index < base64Array.length; index++) {
                                        const element = base64Array[index];
                                        if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_2") {
                                            element.buffer = response.data;
                                            flag = false;
                                            break;
                                        }
                                    }
                                    if (flag) {
                                        base64Array.push({
                                            uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_2",
                                            buffer: response.data
                                        })
                                    }
                                }
                                else {
                                    base64Array.push({
                                        uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].parameterno + "_2",
                                        buffer: response.data
                                    })
                                }
                                // }
                                props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);

                            }

                            setBase64two(response.data);
                            setModifiedCheckListData(tempArray);
                        }

                        let objBase64 = {
                            base64List: JSON.stringify(base64Array),
                            taskId: myTasksDraft.taskId
                        }
                        RealmController.addbase64ListInDB(realm, objBase64, () => {

                        })
                    } else {
                        ToastAndroid.show("File grater than 2MB", ToastAndroid.LONG);
                    }
                }
            });


        } catch (error) {
            debugger

        }
    }

    const renderScoreData = ({ item, index }: any) => {
        let vcode = Array();
        /* let code =  */item.violation && item.violation.filter((e: { check: boolean; parameter_iv: any; }) => {
            if (e.check == true) {
                // console.log('e.check', e.check);
                vcode.push(e.parameter_iv)
            }
        })
        return (
            (item.Answers.toString() === '3' || (item?.parameter_reference.toLowerCase().includes('ehs') && item.Answers.toString() === '1' /* && *//* || item.Answers.toString() === '2' */))
                ?
                null
                :

                <TouchableOpacity
                    onPress={() => {
                        setPriview(false)
                    }}
                    style={{
                        height: HEIGHT * 0.2, width: '100%', alignSelf: 'center', justifyContent: 'space-evenly', borderRadius: 10, borderWidth: 1,
                        shadowRadius: 1, backgroundColor: fontColor.white, borderColor: '#abcfbf', shadowOpacity: 15, shadowColor: fontColor.grey, elevation: 0
                    }}>
                    <TableComponent
                        numberOfLines={3}
                        isHeader={false}
                        isArabic={context.isArabic}
                        data={[{ keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.parano, value: parseInt(item.parameterno) + 1 },
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.question, value: item.parameter_reference + ":" + item.parameter_type + ":" + item.parameter },
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.score, value: item.Answers },
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.grace, value: item.grace },
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.comments, value: item.comment },
                        /* Added instant violation */
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.attachment, value: item.image1 ? 'Yes' : 'No' },
                        { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.violationcode, value: vcode.join(',') },
                        ]}
                    />
                </TouchableOpacity>


        );
    }


    return (

        <View style={{ flex: 1, width: '100%', alignSelf: 'center' }}>

            <ScrollView ref={refrance} style={{ minHeight: HEIGHT * 0.2, height: 'auto' }}>
                {/* {violationSummaryCount&& */}
                <Modal
                    visible={priview}
                    onRequestClose={() => setPriview(false)}
                    transparent={true}
                >
                    <View style={{ height: HEIGHT * 0.98, width: WIDTH * 0.98, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', zIndex: 8, alignSelf: 'center', alignItems: 'center', }}>
                        <Animatable.View duration={200} animation='zoomIn' style={[styles.textModal, { height: HEIGHT * 1, width: WIDTH * 1, zIndex: 999 }]}>

                            <ScrollView>
                                <View style={{ flex: 1, height: 'auto', justifyContent: 'center', borderRadius: 20 }}>

                                    <View style={{ height: 'auto', justifyContent: 'center', padding: 5 }}>
                                        <View style={{ height: 10 }} />
                                        <View style={{ flex: 1 }}>
                                            <FlatList
                                                data={previewCheckList}
                                                ItemSeparatorComponent={() => {
                                                    return (<View style={{ height: 1, }} />);
                                                }}
                                                renderItem={renderScoreData}
                                            />
                                        </View>
                                        {/* </View> */}
                                    </View>
                                </View>
                            </ScrollView>

                            <View style={{ height: HEIGHT * 0.06, width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row', paddingBottom: 25 }}>
                                <View style={{ flex: 1, height: '80%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'space-between', width: '100%', alignSelf: 'center' }}>

                                    <View style={{ flex: 2, alignSelf: 'center' }}>
                                        <ButtonComponent
                                            style={{
                                                backgroundColor: 'red',
                                                borderRadius: 8, alignSelf: 'center', padding: 10, width: '30%', textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                setPriview(false)
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].condemnationForm.edit)}
                                        />
                                    </View>

                                    {/* <View style={{ flex: 0.1 }} /> */}

                                    <View style={{ flex: 2, alignSelf: 'center' }}>
                                        <ButtonComponent
                                            style={{
                                                backgroundColor: fontColor.ButtonBoxColor,
                                                borderRadius: 8, alignSelf: 'center', padding: 10, width: '30%', textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                let count = parseInt(myTasksDraft.count);
                                                count = count + 1;
                                                if (count <= 3 && count >= 1) {
                                                    myTasksDraft.setCount(count.toString())
                                                    // myTasksDraft.setViolationCount(true)
                                                }
                                                setPriview(false)
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].condemnationForm.ok)}
                                        />
                                    </View>

                                    {/* <View style={{ flex: 0.1 }} /> */}
                                </View>

                            </View>
                        </Animatable.View>
                    </View>

                </Modal>
                {/* } */}

                {/*  <Modal
                    visible={EOpriview}
                    onRequestClose={() => setEOPriview(false)}
                    transparent={true}
                >
                    <View style={{ height: HEIGHT * 0.98, width: WIDTH * 0.98, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', zIndex: 8, alignSelf: 'center', alignItems: 'center', }}>
                        <Animatable.View duration={200} animation='zoomIn' style={[styles.textModal, { height: HEIGHT * 1, width: WIDTH * 1, zIndex: 999 }]}>

                            <View style={{ height: HEIGHT * 0.06, width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                                <View style={{ flex: 1, height: '80%', flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'space-between', width: '100%', alignSelf: 'center' }}>


                                    <Text>Are you sure </Text>
                                    <View style={{ flex: 2, alignSelf: 'center' }}>
                                        <ButtonComponent
                                            style={{
                                                backgroundColor: 'red',
                                                borderRadius: 8, alignSelf: 'center', padding: 10, width: '30%', textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                setEOPriview(false)
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].condemnationForm.edit)}
                                        />
                                    </View>


                                    <View style={{ flex: 2, alignSelf: 'center' }}>
                                        <ButtonComponent
                                            style={{
                                                backgroundColor: fontColor.ButtonBoxColor,
                                                borderRadius: 8, alignSelf: 'center', padding: 10, width: '30%', textAlign: 'center'
                                            }}
                                            isArabic={context.isArabic}
                                            buttonClick={() => {
                                                let count = parseInt(myTasksDraft.count);
                                                count = count + 1;
                                                if (count <= 3 && count >= 1) {
                                                    myTasksDraft.setCount(count.toString())
                                                }
                                                setEOPriview(false)
                                            }}
                                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].condemnationForm.ok)}
                                        />
                                    </View>

                                </View>

                            </View>
                        </Animatable.View>
                    </View>

                </Modal> */}


                {
                    errorGraceAlert
                        ?
                        <AlertComponentForError
                            showMessage={true}
                            title={'Warning'}
                            message={`Select grace for question number ${graceErrorIndex + 1} from section ${graceErrorSectionTitle}`}
                            closeAlert={() => {
                                setErrorGraceAlert(false);
                            }}
                        />
                        :
                        null
                }

                {
                    errorCommentAlert
                        ?
                        <AlertComponentForError
                            showMessage={true}
                            title={'Warning'}
                            message={`Select comment for question number ${commentErrorIndex + 1} from section ${commentErrorSectionTitle}`}
                            closeAlert={() => {
                                setErrorCommentAlert(false);
                            }}
                        />
                        :
                        null
                }

                {
                    showCommentAlert ?
                        <AlertComponentForComment
                            okmsg={'Ok'}
                            cancelmsg={'Cancel'}
                            title={'Comment'}
                            comment={

                                (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning') ?
                                    modifiedCheckListData[currentSection].comment
                                    :
                                    (taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                                        modifiedCheckListData[currentSection].Comment2 :
                                        (taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' ||
                                            taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ?
                                            modifiedCheckListData[currentSection].Comment :
                                            modifiedCheckListData && modifiedCheckListData.length > 0
                                                ?
                                                currentSection === '' && currentIndex === ''
                                                    ?
                                                    ''
                                                    :
                                                    // (currentSection == 0) && showCovidChecklistFlag ?
                                                    //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].comment
                                                    //     :
                                                    modifiedCheckListData[currentSection].data[currentIndex].comment
                                                :
                                                ''

                            }
                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                            message={
                                (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' ||
                                    taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ?
                                    'Enter comment' :
                                    // (currentSection == 0) && showCovidChecklistFlag ?
                                    //     "Enter Comment"
                                    //     :
                                    modifiedCheckListData[currentSection].data[currentIndex].parameter_type == 'EHS' ? '-' : 'Enter comment'}
                            updateCommentValue={updateCommentValue}
                            closeAlert={() => {
                                setShowCommentAlert(false);
                            }}
                            okAlert={() => {
                                setShowCommentAlert(false);
                            }}
                        />
                        :
                        null
                }
                {
                    showViolatorNOAlert ?
                        <AlertComponentForViolatorNo
                            okmsg={'Ok'}
                            cancelmsg={'Cancel'}
                            title={'No. of Violators'}
                            updateViolatorNOValue={updateViolatorNOValue}
                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}

                            helperText={'Enter No. of Violators'}
                            violator={
                                modifiedCheckListData && modifiedCheckListData.length > 0
                                    ?
                                    currentSection === '' && currentIndex === ''
                                        ?
                                        ''
                                        :
                                        // (currentSection == 0) && showCovidChecklistFlag ?
                                        //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].grace
                                        //:
                                        modifiedCheckListData[currentSection].data[currentIndex].violation[currentSubIndex].NoOfViolators
                                    :
                                    ''
                            }
                            message={'No. of Violators'}
                            closeAlert={() => {
                                setShowViolatorNOAlert(false);
                            }}
                            okAlert={() => {
                                setShowViolatorNOAlert(false);
                            }}
                        />
                        :
                        null
                }

                {
                    showGraceAlert ?
                        <AlertComponentForGrace
                            okmsg={'Ok'}
                            cancelmsg={'Cancel'}
                            title={'Enter Grace'}
                            updateGraceValue={updateGraceValue}
                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                            minGrace={
                                modifiedCheckListData && modifiedCheckListData.length > 0
                                    ?
                                    currentSection === '' && currentIndex === ''
                                        ?
                                        ''
                                        :
                                        // (currentSection == 0) && showCovidChecklistFlag ?
                                        //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].parameter_grace_minimum
                                        //     :
                                        modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_minimum ?
                                            modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_minimum : 0
                                    :
                                    0
                            }
                            maxGrace={
                                modifiedCheckListData && modifiedCheckListData.length > 0
                                    ?
                                    currentSection === '' && currentIndex === ''
                                        ?
                                        ''
                                        :
                                        // (currentSection == 0) && showCovidChecklistFlag ?
                                        //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].parameter_grace_maximum
                                        //     :
                                        (loginDta == 'Animal Inspector' || loginDta == 'Agriculture Inspector') ?
                                            modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum ?
                                                modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum : 30
                                            :

                                            modifiedCheckListData[currentSection].data[currentIndex].Answers == 0 ? 3 :
                                                modifiedCheckListData[currentSection].data[currentIndex].Answers == 1 ? (modifiedCheckListData[currentSection].data[currentIndex].parameter_reference == "H-3" || modifiedCheckListData[currentSection].data[currentIndex].parameter_reference == "H-2") ? 30 : 14
                                                    : modifiedCheckListData[currentSection].data[currentIndex].Answers == 2 ? (modifiedCheckListData[currentSection].data[currentIndex].parameter_reference == "H-3" || modifiedCheckListData[currentSection].data[currentIndex].parameter_reference == "H-2") ? 30 : 14 : 30
                                    /* modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum ?
                                        modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum : 30 */
                                    :
                                    ''
                            }
                            helperText={'Enter grace in between'}
                            grace={
                                modifiedCheckListData && modifiedCheckListData.length > 0
                                    ?
                                    currentSection === '' && currentIndex === ''
                                        ?
                                        ''
                                        :
                                        // (currentSection == 0) && showCovidChecklistFlag ?
                                        //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].grace
                                        //     :
                                        modifiedCheckListData[currentSection].data[currentIndex].grace
                                    :
                                    ''
                            }
                            message={'Enter Grace'}
                            closeAlert={() => {
                                setShowGraceAlert(false);
                            }}
                            okAlert={() => {
                                setShowGraceAlert(false);
                            }}
                        />

                        :
                        null
                }

                {
                    showInformationAlert
                        ?
                        <AlertComponentForInformation
                            showMessage={true}
                            title={(taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ? 'Information' : 'Guidance Rules'}
                            message={
                                modifiedCheckListData && modifiedCheckListData.length > 0
                                    ?
                                    (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                                        modifiedCheckListData[currentSection].NOC_parameter_inspection_criteria
                                        :
                                        (taskType.toLowerCase().includes('final fsms audit inspection') || taskType.toLowerCase().includes('flw inspection')) ?
                                            modifiedCheckListData[currentSection]?.Description
                                            :
                                            // (currentSection == 0) && showCovidChecklistFlag ?
                                            //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].parameter_guidance_rules
                                            //     :
                                            modifiedCheckListData[currentSection].data[currentIndex].parameter_guidance_rules
                                    :
                                    ''
                            }
                            closeAlert={() => {
                                setShowInformationAlert(false);
                            }}
                        />
                        :
                        null
                }

                {
                    showScoreAlert
                        ?
                        <AlertComponentForScore
                            title={'Select score'}
                            showScore={true}
                            onClickScoreListItem={onClickScoreListItem}
                            scoreArray={scoreArray}
                            closeAlert={() => {
                                setShowScoreAlert(false);
                            }}
                        />
                        :
                        null
                }
                {
                    showViolationAlert ?
                        <AlertComponentForViolation
                            okmsg={'Ok'}
                            cancelmsg={'Cancel'}
                            title={'Select violations'}
                            showScore={true}
                            onClickScoreListViolationItem={onClickScoreListViolationItem}
                            violationArray={violationArray}
                            closeAlert={() => {
                                setShowViolationAlert(false);
                            }}
                            okAlert={() => {
                                setShowGraceAlert(false);
                            }}
                        />
                        :
                        null
                }
                {
                    showRegulationAlert
                        ?
                        <AlertComponentForRegulation
                            title={'Regulation'}
                            message={regulationString}
                            closeAlert={() => {
                                setShowRegulationAlert(false);
                            }}
                        />
                        :
                        null
                }

                {
                    showDescAlert
                        ?
                        <AlertComponentForRegulation
                            title={'Regulation'}
                            message={
                                taskType.toLowerCase().includes('noc') ?
                                    modifiedCheckListData[currentSection].NOC_parameter_regulation_article_no
                                    :
                                    regulationString
                            }
                            closeAlert={() => {
                                setShowDescAlert(false);
                            }}
                        />
                        :
                        null
                }
                {
                    showAttachmentAlert
                        ?
                        <AlertComponentForAttachment
                            title={'Attachment'}
                            attachmentOne={async () => {
                                console.log('one',);
                                await attachedImageToAlertImageView('one');
                            }}
                            attachmentTwo={async () => {
                                console.log('two',);

                                await attachedImageToAlertImageView('two');
                            }}
                            attachmentThree={async () => {
                                await attachedImageToAlertImageView('three');
                            }}
                            image1Uri={(taskType.toLowerCase() == 'routine controller observation' ||
                                taskType.toLowerCase() == 'routine s. biosecurity' ||
                                taskType.toLowerCase() == 'final fsms audit inspection' ||
                                taskType.toLowerCase() == 'flw inspection' ||
                                taskType.toLowerCase().includes('noc') ||
                                taskType == 'Food Poisoning' ||
                                taskType.toLowerCase() == 'supervisory inspections' ||
                                taskType.toLowerCase() == 'monitor inspector performance' ||
                                taskType.toLowerCase() == 'routine lm. biosecurity' ||
                                taskType.toLowerCase() == 'bazar inspection' ||
                                taskType.toLowerCase() == 'direct lm. biosecurity'
                                || taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ?
                                modifiedCheckListData[currentIndex].image1Uri
                                :
                                // (currentSection == 0) && showCovidChecklistFlag ?
                                //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].image1Uri
                                //     :
                                modifiedCheckListData[currentSection].data[currentIndex].image1Uri
                            }
                            image2Uri={(taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance' ||
                                taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'routine controller observation' ||
                                taskType.toLowerCase() == 'routine s. biosecurity' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'bazar inspection' ||
                                taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'direct s. biosecurity' ||
                                taskType.toLowerCase() == 'direct controller observation') ?
                                modifiedCheckListData[currentIndex].image2Uri
                                :
                                // (currentSection == 0) && showCovidChecklistFlag ?
                                //     modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].image2Uri
                                //     :
                                modifiedCheckListData[currentSection].data[currentIndex].image2Uri
                            }
                            // base64One={
                            //     (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                            //         (modifiedCheckListData && modifiedCheckListData.length > 0
                            //             ?
                            //             currentIndex === ''
                            //                 ?
                            //                 ''
                            //                 :
                            //                 modifiedCheckListData[currentSection].attachment1
                            //             :
                            //             '')
                            //         :
                            //         (modifiedCheckListData && modifiedCheckListData.length > 0
                            //             ?
                            //             currentSection === '' && currentIndex === ''
                            //                 ?
                            //                 ''
                            //                 :
                            //                 modifiedCheckListData[currentSection].data[currentIndex].image1Base64
                            //             :
                            //             '')
                            // }
                            // base64Two={
                            //     (taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning' || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                            //         modifiedCheckListData && modifiedCheckListData.length > 0
                            //             ?
                            //             currentSection === '' && currentIndex === ''
                            //                 ?
                            //                 ''
                            //                 :
                            //                 modifiedCheckListData[currentSection].attachment2
                            //             :
                            //             ''
                            //         :
                            //         modifiedCheckListData && modifiedCheckListData.length > 0
                            //             ?
                            //             currentSection === '' && currentIndex === ''
                            //                 ?
                            //                 ''
                            //                 :
                            //                 modifiedCheckListData[currentSection].data[currentIndex].image2Base64
                            //             :
                            //             ''
                            // }
                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                            closeAlert={() => {
                                setShowAttachmentAlert(false);
                            }}
                        />
                        :
                        null
                }
                {
                    showTableNameAlert
                        ?
                        <AlertComponentForTableName
                            title={'Table Name'}
                            disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
                            closeAlert={() => {
                                setShowTableNameAlert(false);
                            }}
                            comment={
                                (taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                    taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ?
                                    modifiedCheckListData[currentSection].Comment :
                                    ''
                            }
                            updateCommentValue={updateCommentValue}
                        />
                        :
                        null
                }


                <View style={{ minHeight: HEIGHT * 0.25, height: 'auto' }}>
                    {
                        taskType.toLowerCase().includes('noc') || taskType == 'Food Poisoning'/* taskType == 'Food Poisoning' */ ?

                            <ChecklisConponentFrNOC
                                onNAClick={onNAClick}
                                onNIClick={onNIClick}
                                onScoreImageClick={onScoreImageClick}
                                onGraceImageClick={onGraceImageClick}
                                onCommentImageClick={onCommentImageClick}
                                onInfoImageClick={onInfoImageClick}
                                onDescImageClick={onDescImageClick}
                                onAttachmentImageClick={onAttachmentImageClick}
                                onRegulationClick={onRegulationClick}
                                onComplianceClick={onComplianceClick}
                                isArabic={context.isArabic}
                                data={modifiedCheckListData}
                            />
                            :
                            (taskType.toLowerCase() == 'bazar inspection' || taskType.toLowerCase() == 'flw inspection' || taskType.toLowerCase() == 'direct lm. biosecurity' || taskType.toLowerCase() == 'routine lm. biosecurity' || taskType.toLowerCase() == 'final fsms audit inspection' || taskType.toLowerCase() == 'routine controller observation' || taskType.toLowerCase() == 'routine s. biosecurity' ||
                                taskType.toLowerCase() == 'direct s. biosecurity' || taskType.toLowerCase() == 'direct controller observation') ?

                                <ChecklistComponentForBazar
                                    onNAClick={onNAClick}
                                    onNIClick={onNIClick}
                                    onScoreImageClick={onScoreImageClick}
                                    onGraceImageClick={onGraceImageClick}
                                    onCommentImageClick={onCommentImageClick}
                                    onInfoImageClick={onInfoImageClick}
                                    onDescImageClick={onDescImageClick}
                                    onAttachmentImageClick={onAttachmentImageClick}
                                    onRegulationClick={onRegulationClick}
                                    onComplianceClick={onComplianceClick}
                                    onTableNameAlertClick={onTableNameAlertClick}
                                    isArabic={context.isArabic}
                                    data={modifiedCheckListData}
                                />
                                :
                                taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance' ?

                                    <ChecklistComponentForSupervisory
                                        onNAClick={onNAClick}
                                        onNIClick={onNIClick}
                                        onScoreImageClick={onScoreImageClick}
                                        onGraceImageClick={onGraceImageClick}
                                        onCommentImageClick={onCommentImageClick}
                                        onInfoImageClick={onInfoImageClick}
                                        onDescImageClick={onDescImageClick}
                                        onAttachmentImageClick={onAttachmentImageClick}
                                        onRegulationClick={onRegulationClick}
                                        onComplianceClick={onComplianceClick}
                                        isArabic={context.isArabic}
                                        data={modifiedCheckListData}
                                    />
                                    :
                                    modifiedCheckListData && modifiedCheckListData.length > 0
                                        ?

                                        <AccordionComponent
                                            showPesticide={showPesticide}
                                            showBanned={showBanned}
                                            onDashClick={onDashClick}
                                            onNAClick={onNAClick}
                                            onNIClick={onNIClick}
                                            onScoreImageClick={onScoreImageClick}
                                            onGraceImageClick={onGraceImageClick}
                                            onCommentImageClick={onCommentImageClick}
                                            onInfoImageClick={onInfoImageClick}
                                            onDescImageClick={onDescImageClick}
                                            onAttachmentImageClick={onAttachmentImageClick}
                                            onRegulationClick={onRegulationClick}
                                            // scrolltoQuetionNumber={(que) => { scrollToQue(que) }}
                                            // heightOfView={(height) => { heightOfView(height) }}
                                            isArabic={context.isArabic}
                                            data={modifiedCheckListData} />
                                        :
                                        null
                    }
                </View>

                <View style={{ height: 15 }} />
            </ScrollView>
        </View>
    )
})

const styles = StyleSheet.create({
    textModal: {
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        position: 'absolute',
        // height: HEIGHT * 0.50,
        width: WIDTH * 0.90,
        // borderRadius: 15,
        //marginTop: 200,
        // backgroundColor: '#003a5d',
        backgroundColor: 'white',
        borderRadius: 5,
        zIndex: 8
    },
    diamondView: {
        width: 45,
        height: 45,
        transform: [{ rotate: '45deg' }]
    }
});

export default observer(ChecklistComponentStepOne);
