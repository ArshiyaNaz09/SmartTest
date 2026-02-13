import React, { useContext, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Image, View, ScrollView, StyleSheet, TouchableOpacity, Modal, Text, FlatList, Dimensions, ToastAndroid, PermissionsAndroid, Platform, Alert } from "react-native";
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor } from '../config/config';
import Strings from '../config/strings';
import TaskSchema from '../database/TaskSchema';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import AccordionComponentForFollowUp from './AccordionComponentForFollowUp';
import { RealmController } from '../database/RealmController';
let realm = RealmController.getRealmInstance();
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import moment from 'moment';
import CheckListSchema from '../database/CheckListSchema';
import Inspectionbase64Schema from '../database/Inspectionbase64Schema';
import AlertComponentForError from './AlertComponentForError';
import AlertComponentForComment from './AlertComponentForComment';
import AlertComponentForGrace from './AlertComponentForGrace';
import AlertComponentForViolation from './AlertComponentForViolation';
import AlertComponentForInformation from './AlertComponentForError';
import FollowUpAlertComponentForScore from './FollowUpAlertComponentForScore';
import AlertComponentForRegulation from './AlertComponentForRegulation';
import AlertComponentForAttachment from './AlertComponentForAttachment';
import ImagePicker from 'react-native-image-picker';
import Spinner from 'react-native-loading-spinner-overlay';
import { useIsFocused } from '@react-navigation/native';
import TableComponent from './TableComponent';
import ButtonComponent from './ButtonComponent';
import * as Animatable from 'react-native-animatable';
import AlertComponentForViolatorNo from './AlertComponentForViolatorNo';
import LoginSchema from '../database/LoginSchema';
import {
  fetchGetCampaignChecklistApi, getAccountSyncService, LoginService, fetchSibleReport, getOPAResultApi, fetchNocChecklist, followUpMergeApi, callToVoilationAttachment, updateEstLocation, fetchGetQuestionarieAttachmentApi,
  fetchGetTaskApi, fetchGetChecklistApi, fetchGetBusinessActivity, fetchFoodDisposal, updateFoodAlert, CreateViolationSubmitService, InspectionSubmitService, fetchAcknowldgeApi, fetchGetQuestionarieApi, fetchSupervisoryEstDetails, fetchGetAssessmentAPI
} from './../services/WebServices';

// import inspectionDetails from '../../src/routes/inspectionDetails';

const FollowUpComponent = forwardRef((props: any, ref) => {

  const context = useContext(Context);
  const [modifiedCheckListData, setModifiedCheckListData] = useState(Array());
  const [checkListdata, setCheckListData] = useState(Array());
  let startTime: any = '';
  let timeStarted: any = '';
  let timeElapsed: any = '';

  const mapStore = (rootStore: RootStoreModel) => ({ myTasksDraft: rootStore.myTasksModel, bottomBarDraft: rootStore.bottomBarModel })
  const { myTasksDraft, bottomBarDraft } = useInject(mapStore);

  // individual section and index for checklist
  const [currentSection, setCurrentSection] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSubIndex, setCurrentSubIndex] = useState(0);
  const [currentScore, setCurrentScore] = useState(Boolean);
  const [currentGrace, setCurrentGrace] = useState(Boolean);
  const [isCalculating, setIsCalculating] = useState(Boolean);
  const [base64Array, setBase64Array] = useState(Array());
  const [previewCheckList, setpreviewCheckList] = useState(Array());
  const [priview, setPriview] = useState(false);
  const [violationArray, setViolationArray] = useState(Array());


  // alert alert components variables
  const [showCommentAlert, setShowCommentAlert] = useState(false);
  const [showScoreAlert, setShowScoreAlert] = useState(false);
  const [showGraceAlert, setShowGraceAlert] = useState(false);
  const [showInformationAlert, setShowInformationAlert] = useState(false);
  const [showRegulationAlert, setShowRegulationAlert] = useState(false);
  const [showAttachmentAlert, setShowAttachmentAlert] = useState(false);

  const [title, setTitle] = useState('');
  const [scoreArray, setScoreArray] = useState([
    { score: "3", description: "Satisfactory" },
    { score: "2", description: "Notice" },
    { score: "1", description: "Warning" },
    { score: "0", description: "Violations" }
  ]
  );
  const [scoreArrayCovid, setScoreArrayCovid] = useState([
    { score: "4", description: "Satisfactory" },
    { score: "1", description: "Final Warning" },
    { score: "0", description: "Violations" }
  ]
  );
  const [scoreArray1, setScoreArray1] = useState(
    [
      { score: "Y", title: 'Yes' },
      { score: "N", title: 'No' },
    ]

  );
  const [scoreArray2, setScoreArray2] = useState(
    [
      { score: "Y", title: 'Yes' }
    ]

  );
  // regulation array of checklist
  const [regulationString, setRegulationString] = useState('');

  const [base64One, setBase64One] = useState('');
  const [base64Two, setBase64two] = useState('');
  const isFocused = useIsFocused();

  const [commentErrorIndex, setCommentErrorIndex] = useState(0);
  const [errorGraceAlert, setErrorGraceAlert] = useState(false);
  const [errorCommentAlert, setErrorCommentAlert] = useState(false);
  const [allowedClick, setAllowedClick] = useState(true);
  const [showViolatorNOAlert, setShowViolatorNOAlert] = useState(false);
  const [showViolationAlert, setShowViolationAlert] = useState(false);


  const [graceErrorIndex, setGraceErrorIndex] = useState(0);
  const [graceErrorSectionTitle, setGraceErrorSectionTtile] = useState('');
  const [commentErrorSectionTitle, setCommentErrorSectionTtile] = useState('');
  const [finalTime, setFinalTime] = useState('00:00:00');
  const [inspectionDetails, setInspectionDetails] = useState(Object());
  let loginData = RealmController.getLoginData(realm, LoginSchema.name);
  let loginDatatest = loginData['0'] ? loginData['0'] : {};

  const [loginDta, setLoginDta] = useState(loginData[0].InspectionArea)
  let CovidChecklistArray = Array()


  let taskType = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''
  let taskStatus = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskStatus ? JSON.parse(myTasksDraft.selectedTask).TaskStatus : '' : ''

  useEffect(() => {
    try {
      let inspTemp: any = props.inspDetails ? props.inspDetails : {};
      let allowedClickTemp: any = props.allowedClick;
      setAllowedClick(allowedClickTemp);

      setInspectionDetails(inspTemp);

      setCurrentGrace(true);
      setCurrentScore(true);

      let tempModifiedCheckListData: any = [];
      // let temp: any = tempArray ? tempArray : props.modifiedCheckListData;
      let temp: any = props.modifiedCheckListData ? props.modifiedCheckListData : [];
      if (temp[0].BA == '') {
        Alert.alert("", "BA is empty.Violation code will not appear")
      }

      if (temp && temp.length > 0) {
        let notcovidque = Array();


        notcovidque = [...temp]

        let result = Array.from(new Set(notcovidque.map((item: any) => item.Answers/* .toString() */)))
          .map(Answers => {
            return { Answers: Answers };
          });
        if (allowedClickTemp == false && notcovidque[0].data) {
          tempModifiedCheckListData.push(temp);
        }
        else {
          for (let i = 0; i < result.length; i++) {
            let dataArray = [];
            for (let j = 0; j < temp.length; j++) {
              let element: any = temp[j];

              if ((element.Answers == result[i].Answers)) {
                let obj: any = element;
                dataArray.push(obj)
              }
            }

            if (result[i].Answers != '') {
              tempModifiedCheckListData.push({
                'title': result[i].Answers,
                'data': dataArray
              })
            }
            else {
              tempModifiedCheckListData.push({
                'title': result[i].Answers,
                'data': dataArray
              })
            }
          }
        }

        if (allowedClickTemp == false && temp[0].data) {
          setModifiedCheckListData(tempModifiedCheckListData[0]);
        } else {
          setModifiedCheckListData(tempModifiedCheckListData);
        }

      }
      setIsCalculating(false);

    }

    catch (e) {

    }

  }, []);

  const displayCounter = () => {
    let timerCounter = setInterval(() => {
      let diff = Math.abs(new Date() - startTime);
      setFinalTime(finalTime => msToTime(diff))
    }, 1000);
  }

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
  const onRegulationClick = (item: any, index: any, activesection: any, indx: any) => {
    let tempArray: any = [...modifiedCheckListData];
    if (item.FinalScore == "") {
      item.FinalScore = item.Answers;
    }

    let header = item.FinalScore;
    let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

    // set current item and index 
    setCurrentSection(sectionIndex);
    // if (sectionIndex === 0) {
    //   setCurrentIndex(indx);
    //   setCurrentSubIndex(index)
    // }
    // else {
    setCurrentIndex(index);
    // }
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

    setShowRegulationAlert(true);
    setShowScoreAlert(false);
    setShowCommentAlert(false);
    setShowInformationAlert(false);
    setShowGraceAlert(false);
    setShowAttachmentAlert(false);
  }

  useEffect(() => {
    let base64ListArr = RealmController.getbase64ListForTaskId(realm, myTasksDraft.taskId);
    if (base64ListArr && base64ListArr['0']) {
      setBase64Array(base64ListArr['0'].base64List ? JSON.parse(base64ListArr['0'].base64List) : [])
    }
    //     let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, props.selectedTaskId);
    //   //  debugger;
    //     if (checkListData && checkListData['0'] && checkListData['0'].timeElapsed) {
    //         timeStarted = checkListData['0'].timeStarted;
    //         timeElapsed = checkListData['0'].timeElapsed;
    //         let temp, time;
    //         if (timeStarted) {
    //             temp = new Date(timeStarted).getTime();
    //             time = new Date(timeElapsed).getTime() - temp;
    //         } else {
    //             temp = new Date().getTime();
    //             time = temp - new Date(timeElapsed).getTime();
    //         }
    //         startTime = moment().subtract(parseInt(time / 1000), 'seconds').toDate();
    //     } else {
    //         startTime = new Date();
    //     }
    //     displayCounter();
  }, []);


  const onClickScoreListItemSatisfactory = (item: any, index: any) => {
    console.log('onClickScoreListItemSatisfactory',);
    setShowScoreAlert(false);
    let tempArray: any = [...modifiedCheckListData];
    let currentObj = Object()

    let tempViolationArray: any = [];

    setCurrentScore(false);
    setCurrentGrace(false);

    currentObj = tempArray[currentSection].data[currentIndex];;
    let violation = currentObj.violation;


    currentObj.isScore = true;
    currentObj.score = item.score;
    currentObj.Answers = item.score;
    currentObj.Score = item.score * (currentObj.Weightage ? currentObj.Weightage : 1);
    currentObj.NI = false;
    currentObj.giveAnsweredQuestion = true;
    currentObj.NA = false;

    if (item.score == 4) {
      /* graceperiod 15 to 0 */

      currentObj.GracePeriod = '';
      currentObj.calculatedGracePeriod = '';

    }
    else if (item.score == 3) {
      /* graceperiod 15 to 0 */

      currentObj.GracePeriod = '';
      currentObj.calculatedGracePeriod = '';
    }
    else if (/* item.score == 3 || */ item.score == 2) {
      // currentObj.Comments = "Satisfactory";
      currentObj.GracePeriod = 15;
      currentObj.calculatedGracePeriod = 15;

    }
    else if (item.score == 1) {
      // currentObj.Comments = "Satisfactory";
      currentObj.GracePeriod = 7;
      currentObj.calculatedGracePeriod = 7;

    }

    else if (item.score == 0) {



      currentObj.GracePeriod = 1;
      currentObj.calculatedGracePeriod = 1;
      currentObj.Comments = "";
    }
    // currentObj.GracePeriod = 7;
    /* graceperiod 15 to 0 */

    if (parseInt(item.score) == 3) {
      currentObj.Comments = "Satisfactory";
      currentObj.GracePeriod = '';
      currentObj.calculatedGracePeriod = '';
    }


    currentObj.isCalculated = false;
    var tempScore;
    tempScore = 99;
    for (var i = 0; i < tempArray[currentSection].data.length; i++) {

      if (!tempArray[currentSection].data[i].NI && !tempArray[currentSection].data[i].NA) {

        if ((tempScore >= tempArray[currentSection].data[i].Answers) && (tempArray[currentSection].data[i].score != '-')) {
          tempScore = tempArray[currentSection].data[i].Answers;
          if (tempArray[currentSection].data[i].score == "N" && tempArray[currentSection].data[i].originalScore > 0) {
            tempScore = tempArray[currentSection].data[i].originalScore - 1;
            tempArray[currentSection].data[i].Answers = tempScore;
            // tempArray[currentSection].data[i].Score = tempScore;

          }
          else if (tempArray[currentSection].data[i].Answers == 0) {
            tempScore = tempArray[currentSection].data[i].Answers;
          }
        }
        else if (tempScore < tempArray[currentSection].data[i].Answers && tempArray[currentSection].data[i].score == "N") {
          tempArray[currentSection].data[i].Answers = tempArray[currentSection].data[i].originalScore - 1;
        }
      }
    }
    // alert(currentObj.Answers)

    //   CheckisViolated();
    if (currentObj.Weightage == 2) {
      currentObj.color = "##fff7b2";
    }

    if (currentObj.Answers == 0) {
      currentObj.color = "#ffc0cb";

      /* NI violation added approval suraj*/

      let violationLength = currentObj.violation && currentObj.violation.length;


      for (let j = 0; j < violationLength - 1; j++) {


        let obj: any = {}
        obj.score = currentObj.Score ? currentObj.Score : '';
        obj.violation = violation[j].fine ? violation[j] === 'NA' ? '' : violation[j] : '';
        obj.fine = '';

        if (/* obj.score == 0   *//* && obj.fine !== '' */obj.violation !== ''/* ||obj.score != '' */) {
          tempViolationArray.push(obj);
        }
      }
      setViolationArray(tempViolationArray)
      if (currentObj.violation !== "" && currentObj.Answers == 0 /* && !currentObj?.ParameterNumber.toLowerCase().includes('ehs') && typeof violation !== 'undefined' */) {
        setShowViolationAlert(true);
      }

      /* NI violation added approval suraj*/


    }
    else if (parseInt(currentObj.Weightage) == 2) {
      currentObj.color = "##fff7b2";
    }
    else {
      currentObj.color = "#ffffff";
    }
    setModifiedCheckListData(tempArray);



    props.onClickScoreListItem(tempArray[currentSection].data[currentIndex])

  }

  const getScoreTextFromScoreValue = (score: any) => {
    score = parseInt(score);
    var scoreText = '';
    if (score > 3)
      return "Satisfactory";

    switch (parseInt(score)) {
      case 0:
        scoreText = "Violation";
        break;
      case 1:
        scoreText = "Warning";
        break;
      case 2:
        scoreText = "Notice";
        break;
      case 3:
        scoreText = "Satisfactory";

        break;

      default:
        scoreText = "Satisfactory";
        break;
    }
    myTasksDraft.setResult(scoreText);
    return scoreText;
  }


  const onClickScoreListViolationItem = (item: any, index: any, activeSections: number,) => {
    let tempArray: any = [...modifiedCheckListData];
    let currentObj = tempArray[currentSection].data[currentIndex];
    // let checkFlag
    tempArray[currentSection].data[currentIndex].violation[index].check = !tempArray[currentSection].data[currentIndex].violation[index].check;
    setCurrentSubIndex(index)
    if (tempArray[currentSection].data[currentIndex].parameter_violator_flag == 'True' && tempArray[currentSection].data[currentIndex].parameter_violator_flag != "" || tempArray[currentSection].data[currentIndex].violation[index].check == 'true') {
      setShowViolatorNOAlert(true)
    }
    setModifiedCheckListData(tempArray);
  }


  const updateViolatorNOValue = (val: any) => {
    let tempArray: any = [...modifiedCheckListData];
    tempArray[currentSection].data[currentIndex].violation[currentSubIndex].NoOfViolators = val;
    // props.updateViolatorNOValue(tempArray[currentSection].data[currentIndex].violation[currentSubIndex].NoOfViolators);
    setModifiedCheckListData(tempArray);
    setShowViolatorNOAlert(false);
  }


  const onClickScoreListItem = (item: any, index: any) => {
    setShowScoreAlert(false);
    let violationFlag = JSON.parse(loginDatatest.loginResponse)
    let tempArray: any = [...modifiedCheckListData];
    let currentObj = tempArray[currentSection].data[currentIndex];
    console.log('itenm', item);
    if ((item.score == "N" /* || currentObj.Answers == '0' */) && (violationFlag.VioElgFlg == "N" || violationFlag.VioElgFlg == "Y") && !(moment().isSameOrAfter(violationFlag.VioStartDt) && (moment().isSameOrBefore(violationFlag.VioEndDt)))) {
      Alert.alert('', 'You are not authorized to issue violation')
    } else {


      currentObj.isScore = true;
      console.log('itemfollowup', item);
      currentObj.score = item.score;
      currentObj.NI = false;
      currentObj.NA = false;
      currentObj.giveAnsweredQuestion = true;

      currentObj.GracePeriod = (currentObj.Answers == 2) ? 14 : (currentObj.Answers == 1) ? 7 : (currentObj.Answers == 0) ? 1 : '';
      currentObj.calculatedGracePeriod = 7;

      let violation = currentObj.violation;
      let tempViolationArray: any = [];

      if (item.score == "Y") {
        currentObj.GracePeriod = (currentObj.Answers == 2) ? 14 : (currentObj.Answers == 1) ? 7 : (currentObj.Answers == 0) ? 1 : '';
        currentObj.calculatedGracePeriod = (currentObj.Answers == 2) ? 14 : (currentObj.Answers == 1) ? 7 : (currentObj.Answers == 0) ? 1 : '';
        currentObj.Answers = '3';
        currentObj.Score = 3 * (currentObj.Weightage ? currentObj.Weightage : 1);
        currentObj.score = item.score;
        currentObj.Comments = "Satisfactory";

      }

      else if (item.score == "N" || currentObj.Answers == '0') {

        let violationLength = currentObj.violation && currentObj.violation.length;
        if ((violationFlag.VioElgFlg == "N" || violationFlag.VioElgFlg == "Y") && !(moment().isSameOrAfter(violationFlag.VioStartDt) && (moment().isSameOrBefore(violationFlag.VioEndDt)))) {
          Alert.alert('', 'You are not authorized to issue violation')

        } else {
          for (let j = 0; j < violationLength - 1; j++) {
            let obj: any = {}
            obj.score = currentObj.Score ? currentObj.Score : '';
            obj.violation = violation[j].fine ? violation[j] === 'NA' ? '' : violation[j] : '';
            obj.fine = '';

            if (/* obj.score == 0   *//* && obj.fine !== '' */obj.violation !== ''/* ||obj.score != '' */) {
              tempViolationArray.push(obj);
            }

          }
          setViolationArray(tempViolationArray)
          currentObj.Answers = (currentObj.Answers == 0) ? 0 : parseInt(currentObj.FinalScore) - 1;

          currentObj.GracePeriod = (currentObj.Answers == 2) ? 14 : (currentObj.Answers == 1) ? 7 : (currentObj.Answers == 0) ? 1 : '';
          currentObj.calculatedGracePeriod = 7;
          if (currentObj.Action == "Violation") {
            currentObj.Answers = '0';
          }
          if (currentObj.Answers == "-" || currentObj.Answers == '3') {
            currentObj.Answers = currentObj.originalScore;
          }
          currentObj.Score = currentObj.Answers * currentObj.Weightage;
          currentObj.score = item.score;

          for (let index = 0; index < currentObj?.violation?.length; index++) {
            const element = currentObj.violation[index];
            if (Object.keys(element).length && element !== "" && element.fine !== "0" && element.fine !== "" && currentObj.Answers == 0 && !currentObj?.ParameterNumber.toLowerCase().includes('ehs') && typeof violation !== 'undefined') {
              setShowViolationAlert(true);
            }
          }
        }
        // if (currentObj.violation !== "" && currentObj.violation.fine !== "0" && currentObj.Answers == 0 && !currentObj?.ParameterNumber.toLowerCase().includes('ehs') && typeof violation !== 'undefined') {
        //   console.log('currentObj.violation', currentObj.violation);
        //   setShowViolationAlert(true);
        // }
      }

      var tempScore;
      tempScore = 99;

      for (var i = 0; i < tempArray[currentSection].data.length; i++) {

        if (!currentObj.NI && !currentObj.NA) {

          if ((tempScore >= currentObj.Answers) && (currentObj.score != '-')) {
            tempScore = currentObj.Answers;
            if (currentObj.score == "N" && currentObj.originalScore > 0) {
              tempScore = parseInt(currentObj.originalScore) - 1;
              currentObj.Answers = tempScore;
              currentObj.Score = currentObj.Answers * currentObj.Weightage;
              // currentObj.Score = tempScore;

            }
            else if (currentObj.originalScore == 0 && currentObj.score == "N") {
              tempScore = currentObj.originalScore;
              currentObj.Answers = tempScore;
              currentObj.Score = currentObj.Answers * currentObj.Weightage;

            }
          }
          else if (tempScore < currentObj.Answers && currentObj.score == "N") {
            currentObj.Answers = parseInt(currentObj.originalScore) - 1;
            currentObj.Score = currentObj.Answers * currentObj.Weightage;
          }
        }
      }

      if (currentObj.Answers == 0) {
        currentObj.color = '#ffc0cb';
      }
      else if (currentObj.Weightage == 2) {
        currentObj.color = "##fff7b2";
      }
      else {
        currentObj.color = "#ffffff";
      }

      setModifiedCheckListData(tempArray);

      props.onClickScoreListItem(tempArray[currentSection].data[currentIndex])
    }
  }






  useImperativeHandle(
    ref,
    () => ({

      calculateScore(inspectionDetai: any) {
        let objct = RealmController.getTaskIsAck(realm, TaskSchema.name, myTasksDraft.taskId);

        let inspectionDetails = objct['0'] ? objct['0'] : JSON.parse(myTasksDraft.selectedTask)
        debugger
        // alert(JSON.stringify(item))
        let mappingData = (inspectionDetails.mappingData && (inspectionDetails.mappingData != '') && (typeof (inspectionDetails.mappingData) == 'string')) ? JSON.parse(inspectionDetails.mappingData) : [{}];
        inspectionDetails.mappingData = mappingData;

        try {


          let scoreObj: any = {};
          let error = false;

          let tempArrayAll: any = [...modifiedCheckListData];
          let tempArray = Array();
          for (let indexAllTemp = 0; indexAllTemp < tempArrayAll.length; indexAllTemp++) {
            const element = tempArrayAll[indexAllTemp];

            tempArray.push(element)
          }

          const gettitle = (title: any) => {
            if (title.toString() === '0') {
              return 'Violation'
            } else if (title.toString() === '1') {
              return 'Warning'
            } else if (title.toString() === '2') {
              return 'Notice'
            } else if (title.toString() === '3') {
              return 'Satisfactory'

            } else if (title.toString() === '5') {
              return 'NI'
            }
            else {
              return title
            }
          }
          let score = 0, totalScore = 0, scorePercentage = 0, minGrace = 1000, minScore = 99, weightage = 1, abort = false, minValue = 99;


          a: for (let k = 0; k < tempArray.length && !abort; k++) {

            b: for (let i = 0; i < tempArray[k].data.length && !abort; i++) {

              let section = '';


              if ((tempArray[k].data[i].NI == true) || (tempArray[k].data[i].NI == 'Y')) {
                if (tempArray[k].data[i].Comments.length == 0) {
                  Alert.alert('', "Please enter the comment for " + gettitle(tempArray[k].title) + "-" + ("- question no: " + (i + 1)));
                  return;
                }
                else if (tempArray[k].data[i].GracePeriod.toString().length > 0 && (minGrace > parseInt(tempArray[k].data[i].GracePeriod)) && parseInt(tempArray[k].data[i].GracePeriod) > 0) {
                  minGrace = parseInt(tempArray[k].data[i].GracePeriod);
                  continue;
                }
                if (tempArray[k].data[i].NI && ((tempArray[k].data[i].GracePeriod === '-') || (tempArray[k].data[i].GracePeriod === ''))) {
                  Alert.alert('', "Please enter the grace for " + gettitle(tempArray[k].title) + "-" + ("- question no: " + (i + 1)));
                  return;
                }

              }
              else {
                if (tempArray[k].data[i].Comments.length == 0) {

                  Alert.alert('', "Please enter the Comment for " + gettitle(tempArray[k].title) + "-" + ("- question no: " + (i + 1)));
                  return;

                }
                if (tempArray[k].data[i].Weightage == "" || tempArray[k].data[i].Weightage == null) {
                  weightage = 1;
                } else {
                  weightage = parseInt(tempArray[k].data[i].Weightage);
                }

              }

              if (tempArray[k].data[i].score == 'Y') {
                tempArray[k].data[i].FinalScore = 3;
                /* graceperiod 15 to 0 */
                tempArray[k].data[i].GracePeriod = '';
                tempArray[k].data[i].calculatedGracePeriod = '';
              }
              if (parseInt(tempArray[k].data[i].score) == 3) {
                // For Score == 4
                //  Score Calculation
                tempArray[k].data[i].FinalScore = 3;
                tempArray[k].data[i].GracePeriod = '';
                tempArray[k].data[i].calculatedGracePeriod = 15;
                score = score + parseInt(tempArray[k].data[i].FinalScore) * tempArray[k].data[i].Weightage;
                totalScore = totalScore + (3 * weightage);

              }
              else {
                // For score other than 4 , 
                // If date is from future, do score and grace calculations

                let date1 = new Date(tempArray[k].data[i].GracePeriodDate);
                let date2 = new Date();
                if (date1 > date2) {
                  //Non Conformant Answered
                  if (tempArray[k].data[i].score != '' && tempArray[k].data[i].score != '-' && !tempArray[k].data[i].NI) {
                    tempArray[k].data[i].FinalScore = tempArray[k].data[i].Answers;
                    score = score + (parseInt(tempArray[k].data[i].FinalScore) * weightage);
                    totalScore = totalScore + (3 * weightage);
                    minValue = parseInt(tempArray[k].data[i].Answers);
                  }
                  else {
                    // Non Conformant not answered
                    try {
                      tempArray[k].data[i].isNotAnswered = true;
                      if (!isNaN(parseInt(tempArray[k].data[i].score))) {
                        tempArray[k].data[i].FinalScore = tempArray[k].data[i].Score
                      }
                      else if (!isNaN(parseInt(tempArray[k].data[i].Answers))) {
                        tempArray[k].data[i].FinalScore = tempArray[k].data[i].Answers
                      }

                    }
                    catch (e) {

                    }
                  }

                }
                else {
                  // If current date,
                  minValue = parseInt(tempArray[k].data[i].Answers);

                  /* Added violation code validation */

                  if (((tempArray[k].data[i].Score == 0 || tempArray[k].data[i].Answers == 0) && (tempArray[k].data[i].parameter_instant_violation == true || tempArray[k].data[i].parameter_instant_violation == "true") &&
                    tempArray[k].data[i].Answers !== '' && tempArray[k].data[i].violation !== '' && tempArray[k].data[i].Score !== '')
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('Z-1'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-1'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-2'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-3'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-4'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-5'))
                    && (!tempArray[k].data[i]?.parameter_reference?.includes('X-6'))
                    && (!tempArray[k].data[i]?.parameter_reference.toLowerCase().includes('ehs')) && !tempArray[k].data[i].covidQuestion) {
                    const CheckViolationExist = tempArray[k].data[i]?.violation.filter((e: { check: boolean; violatn: any; }) => (e.violatn != '' && e.violatn != 'NA'))

                    if (Object.keys(CheckViolationExist[0]).length) {
                      const filteredData = tempArray[k].data[i].violation.filter((e: { check: boolean; violatn: any; }) => (e.check == true && e.violatn != '' && e.violatn != 'NA'))

                      /* validation for violation */
                      if (filteredData.length) {
                      } else {
                        Alert.alert('', 'Please Select Atleast One Violation Code for question ' + gettitle(tempArray[k].title) + "-" + ("- question no: " + (i + 1))); //element.parameter_type);
                        return;
                      }
                      /* validation for violation */

                    }

                  }

                  /* Added violation code validation */
                  else if (((tempArray[k].data[i].score == '') || ((tempArray[k].data[i].score) === '-'))) {
                    if (!(tempArray[k].data[i].NI) && (gettitle(tempArray[k].title) != 'Satisfactory')) {
                      var j = i + 1;
                      Alert.alert('', "Please enter the Answer for " + gettitle(tempArray[k].title) + "-" + ("- question no: " + (i + 1)));
                      // alert(resourceMap.startinspectionsbl_answerforquestionnumber_alert_msg.candidates[langID].valueAsString + j);
                      return;
                    }
                  }
                  else {
                    var temp;
                    if ((!isNaN(parseInt(tempArray[k].data[i].Answers))))
                      temp = parseInt(tempArray[k].data[i].Answers);
                    else
                      temp = parseInt((tempArray[k].data[i].Score / weightage));
                    if ((parseInt(tempArray[k].data[i].Answers) > 0)) {
                      if (!isNaN(parseInt(tempArray[k].data[i].score))) {
                        tempArray[k].data[i].FinalScore = tempArray[k].data[i].score;

                      }
                      else if ((tempArray[k].data[i].score == 'N') && tempArray[k].data[i].originalScore > 0) {
                        tempArray[k].data[i].FinalScore = tempArray[k].data[i].originalScore - 1;
                        tempArray[k].data[i].Answers = tempArray[k].data[i].FinalScore;
                      }
                    }
                    else if ((parseInt(tempArray[k].data[i].Answers) == 0)) {
                      tempArray[k].data[i].FinalScore = tempArray[k].data[i].Answers;
                    }
                    score = score + (parseInt(tempArray[k].data[i].FinalScore) * weightage);
                    totalScore = totalScore + (3 * weightage);

                  }
                }
              }
              if ((tempArray[k].data[i].GracePeriod) < 0) {
                tempArray[k].data[i].GracePeriod = '';
                tempArray[k].data[i].calculatedGracePeriod = 0;
              }

              if (tempArray[k].data[i].GracePeriod > 0 && minGrace > parseInt(tempArray[k].data[i].GracePeriod) && parseInt(tempArray[k].data[i].GracePeriod) > 0 && parseInt(tempArray[k].data[i].FinalScore) < 4)
                minGrace = parseInt(tempArray[k].data[i].GracePeriod);
              if (tempArray[k].data[i])
                tempArray[k].data[i].isCalculated = true;

            }

          }

          a: for (let k = 0; k < tempArray.length && !abort; k++) {

            b: for (let i = 0; i < tempArray[k].data.length && !abort; i++) {

              let date1 = new Date(tempArray[k].data[i].GracePeriodDate);
              let date2 = new Date();

              if (date1 > date2) {
                //Non Conformant Answered
                if (tempArray[k].data[i].score != '' && tempArray[k].data[i].score != '-' && !tempArray[k].data[i].NI) {

                  if (parseInt(tempArray[k].data[i].Answers) < parseInt(minValue)) {
                    minValue = parseInt(tempArray[k].data[i].Answers);
                  }

                }


              } else {
                if (parseInt(tempArray[k].data[i].Answers) < parseInt(minValue)) {
                  minValue = parseInt(tempArray[k].data[i].Answers);
                }
              }

            }

          }
          scoreObj.minGrace = minGrace;
          if (score == 0) {
            scorePercentage = 0;
          }
          else
            scorePercentage = ((score / totalScore) * 100).toFixed(2);
          scoreObj.score = score;
          scoreObj.maxOverallScore = totalScore;
          scoreObj.scorePercent = scorePercentage;

          //if (minScore > 0 && minScore!=4)
          //  minScore--;

          if (minValue === 0) {
            if (inspectionDetails.mappingData && inspectionDetails.mappingData['0'])
              inspectionDetails.mappingData['0'].isViolated = true;
          }


          scoreObj.maxScoreFinal = getScoreTextFromScoreValue(minValue);
          if (!scoreObj.isFromCompletedTask) {
            if (inspectionDetails.mappingData && inspectionDetails.mappingData['0'])
              inspectionDetails.mappingData['0'].minScore = scoreObj.maxScoreFinal;
          }
          if (minGrace == 1000) {
            if (scoreObj.isSatisfactory == true) {
              scoreObj.minGrace = "";
            }
            else {
              scoreObj.minGrace = "7";
            }
          }
          if (!scoreObj.isFromCompletedTask) {
            if (inspectionDetails.mappingData && inspectionDetails.mappingData['0']) {
              inspectionDetails.mappingData['0'].minScore = scoreObj.maxScoreFinal;
              inspectionDetails.mappingData['0'].finalResult = scoreObj.maxScoreFinal;
              inspectionDetails.mappingData['0'].total_score = score;

              /**********************************************************NEw code *******************************/
              inspectionDetails.mappingData['0'].grade_percentage = scorePercentage;
            }
          }

          let scoreArray: any = [];
          scoreArray.push(scoreObj);
          myTasksDraft.setScoreFollow(JSON.stringify(scoreArray));


          let taskDetails = { ...inspectionDetails };
          if (taskDetails.mappingData) {
            inspectionDetails.mappingData['0'].minScore
            let mappingData = taskDetails.mappingData ? taskDetails.mappingData : [{}];
            mappingData['0'].inspectionForm = tempArray;
            taskDetails.mappingData = mappingData;
            RealmController.addTaskDetails(realm, taskDetails, TaskSchema.name, () => {
              // ToastAndroid.show('Task objct successfully ', 1000);
            });
          }

          // setModifiedCheckListData(tempArray);
          // setInspectionDetails(taskDetails);

          if (error) {
            // ToastAndroid.show("Error", ToastAndroid.LONG);


          }
          else {

            let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, (myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId));

            if (!error) {
              let count = parseInt(myTasksDraft.count);
              count = count + 1;
              if (count <= 3 && count >= 1) {
                if (checkListData && checkListData['0']) {
                  let flag = false;
                  let checkList = checkListData['0'].checkList ? JSON.parse(checkListData['0'].checkList) : Array();
                  setpreviewCheckList(checkList);
                  for (let indexPreview = 0; indexPreview < checkList.length; indexPreview++) {
                    const element = checkList[indexPreview];
                    if (element.originalScore != element.Answers) {
                      if ((element.Answers !== '' && parseInt(element.Answers) < 3)) {
                        flag = true;
                        break;
                      }
                      else if (element.NI == true) {
                        flag = true;
                        break;
                      }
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

              }
            }

            // }
          }
        }
        catch (e: any) {

          let checkListData = RealmController.getCheckListForTaskId(realm, CheckListSchema.name, (myTasksDraft.isMyTaskClick == 'campaign' ? myTasksDraft.campaignChecklistTaskId : myTasksDraft.taskId));

          let count = parseInt(myTasksDraft.count);
          count = count + 1;
          if (count <= 3 && count >= 1) {
            if (checkListData && checkListData['0']) {
              let flag = false;
              let checkList = checkListData['0'].checkList ? JSON.parse(checkListData['0'].checkList) : Array();
              setpreviewCheckList(checkList);
              for (let indexPreview = 0; indexPreview < checkList.length; indexPreview++) {
                const element = checkList[indexPreview];
                // if (element.GracePeriod > ) {
                if (element.originalScore != element.Answers) {
                  if ((element.Answers !== '' && parseInt(element.Answers) < 3)) {
                    flag = true;
                    break;
                  }
                  else if (element.NI == true) {
                    flag = true;
                    break;
                  }
                }
                // }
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
          }
        }
      }
    })
  )

  const onScoreImageClick = (item: any, index: any, activeSections: any, indx: any) => {
    console.log('item', item);
    if (allowedClick) {
      let tempScoreArray: any = [];

      let tempArray: any = [...modifiedCheckListData];
      if (item.FinalScore == "") {
        item.FinalScore = item.Answers ? item.Answers/* .toString() */ : "";
      }

      let header = item.FinalScore;
      let sectionIndex = activeSections;
      // let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

      //debugger;
      if ((item.ParameterNumber == '3(1/3)') || (item.ParameterNumber == '3(2/3)') || (item.ParameterNumber == '4(4)') || (item.ParameterNumber == '6(1/6)')
        || (item.ParameterNumber == '6(2/6)') || (item.ParameterNumber == '6(4/6)') || (item.ParameterNumber == '6(5/6)') || (item.ParameterNumber == '6(6/6)') || (item.ParameterNumber == '6(7/6)')
        || (item.ParameterNumber == '6(8/6)') || (item.ParameterNumber == '11(3/11)')) {
        setTitle('6');
      }
      else {
        setTitle(item.FinalScore);
      }
      // set current item and index 
      setCurrentSection(sectionIndex);
      // if (sectionIndex === 0) {
      //   setCurrentIndex(indx);
      //   setCurrentSubIndex(index)
      // }
      // else {
      setCurrentIndex(index);
      // }

      setShowScoreAlert(true);
      setShowGraceAlert(false);
      setShowCommentAlert(false);
      setShowInformationAlert(false);
      setShowRegulationAlert(false);
      setShowAttachmentAlert(false);
    }
  }

  const updateGraceValue = (val: any) => {
    let tempArray: any = [...modifiedCheckListData];

    tempArray[currentSection].data[currentIndex].GracePeriod = val;

    props.updateGraceValue(tempArray[currentSection].data[currentIndex]);
    setModifiedCheckListData(tempArray);
    setShowAttachmentAlert(false);
  }

  const onGraceImageClick = (item: any, index: any, activeSections: any, indx: any) => {
    if (allowedClick) {

      let tempArray = [...modifiedCheckListData];
      if (item.FinalScore == "") {
        item.FinalScore = item.Answers;
      }

      let header = item.FinalScore;
      let sectionIndex = activeSections;
      // let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

      // set current item and index 
      setCurrentSection(sectionIndex);
      // if (sectionIndex === 0) {
      //   setCurrentIndex(indx);
      //   setCurrentSubIndex(index)
      // }
      // else {
      setCurrentIndex(index);
      // }

      setShowGraceAlert(true);
      setShowCommentAlert(false);
      setShowScoreAlert(false);
      setShowInformationAlert(false);
      setShowRegulationAlert(false);
      setShowAttachmentAlert(false);
    }
  }

  const updateCommentValue = (val: any) => {
    let tempArray: any = [...modifiedCheckListData];

    tempArray[currentSection].data[currentIndex].Comments = val;
    setModifiedCheckListData(tempArray);
    props.updateCommentValue(tempArray[currentSection].data[currentIndex]);
  }

  const onCommentImageClick = (item: any, index: any, activeSections: any, indx: any) => {
    if (allowedClick) {
      let tempArray = [...modifiedCheckListData];

      if (item.FinalScore == "") {
        item.FinalScore = item.Answers;
      }
      else if (item.Answers && (item.Answers/* .toString() */ == "5")) {
        item.FinalScore = item.Answers;
      }

      let header = item.FinalScore;
      let sectionIndex = activeSections;

      setCurrentSection(sectionIndex);

      setCurrentIndex(index);
      if (sectionIndex == -1) {
        sectionIndex = tempArray.findIndex((item: any) => item.title == header);
        setShowCommentAlert(true);
      }
      if (sectionIndex > -1) {
        setShowCommentAlert(true);
      }
      setShowGraceAlert(false);
      setShowScoreAlert(false);
      setShowInformationAlert(false);
      setShowRegulationAlert(false);
      setShowAttachmentAlert(false);
    }
  }

  const onInfoImageClick = (item: any, index: any, activeSections: any, indx: any) => {


    let tempArray = [...modifiedCheckListData];
    if (item.FinalScore == "") {
      item.FinalScore = item.Answers;
    }

    // alert(activeSections)
    let header = item.FinalScore;
    let sectionIndex = activeSections;

    setCurrentSection(sectionIndex);

    setCurrentIndex(index);
    setShowInformationAlert(true);
    setShowGraceAlert(false);
    setShowCommentAlert(false);
    setShowScoreAlert(false);
    setShowRegulationAlert(false);
    setShowAttachmentAlert(false);

  }

  const onNAClick = (item: any, index: any) => {
    let tempArray: any = [...modifiedCheckListData];

    let header = item.FinalScore;
    let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

    // set current item and index 
    setCurrentSection(sectionIndex);
    setCurrentIndex(index);


    // setModifiedCheckListData(tempArray);
  }

  const dateDiffInDays = (a: any, b: any) => {

    var _MS_PER_DAY = 1000 * 60 * 60 * 24;

    a = new Date(a);
    var utc1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var utc2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.floor((utc2 - utc1) / _MS_PER_DAY);

  }

  const onDashClick = (item: any, index: any, activeSections: any) => {
    if (allowedClick) {
      let tempArray: any = [...modifiedCheckListData];

      if (item.FinalScore == "") {
        item.FinalScore = item.Answers;
      }
      let header = item.FinalScore;
      // let sectionIndex = tempArray.findIndex((item: any) => item.title == header);
      let sectionIndex = activeSections;

      // set current item and index 
      setCurrentSection(sectionIndex);
      setCurrentIndex(index);
      let currentObj = tempArray[sectionIndex].data[index];

      currentObj.isScore = false;
      currentObj.scoreDisable = false;
      currentObj.NI = false;

      // currentObj.wasNI = false;
      // currentObj.scoreDisable = false;
      // currentObj.Answers = '-'
      // currentObj.NI = false;
      // currentObj.GracePeriod = 0;
      // currentObj.Comments = ''
      if (!currentObj.wasUnAnswered) {
        currentObj.Answers = 3;
        currentObj.Comments = 'Satisfactory';
        currentObj.score = 3 * currentObj.Weightage;
        currentObj.Score = currentObj.Answers * currentObj.Weightage;
        currentObj.wasNI = true;
        currentObj.giveAnsweredQuestion = true;
        /* changed grace from 0 to '' */

        currentObj.GracePeriod = '';
        currentObj.calculatedGracePeriod = '';
        /* changed grace from 0 to '' */

        currentObj.grace = '';
      }
      else {
        currentObj.score = '-';
        currentObj.Comments = '';
        var gracePeriodTemp = (-dateDiffInDays(currentObj.GracePeriodDate, new Date()));
        if (gracePeriodTemp < 0) {
          gracePeriodTemp = 0;
        }
        currentObj.GracePeriod = gracePeriodTemp;
        currentObj.calculatedGracePeriod = gracePeriodTemp;
        currentObj.grace = gracePeriodTemp;

        currentObj.Answers = '-';
        //currentObj.Score = '';
        currentObj.wasNI = true;
        if (currentObj.calculatedGracePeriod < 0) {
          /* changed grace from 0 to '' */
          currentObj.GracePeriod = '';
          currentObj.calculatedGracePeriod = '';
          /* changed grace from 0 to '' */

          currentObj.grace = '';
        }
      }


      let tempScore;
      tempScore = 99;
      for (var i = 0; i < tempArray[sectionIndex].data.length; i++) {
        if (!tempArray[sectionIndex].data[i].NI && !tempArray[sectionIndex].data[i].NA) {
          if ((tempScore >= tempArray[sectionIndex].data[i].Answers) && (tempArray[sectionIndex].data[i].score != '-')) {
            tempScore = tempArray[sectionIndex].data[i].Answers;
            if (tempArray[sectionIndex].data[i].score == "N" && tempArray[sectionIndex].data[i].originalScore > 0) {
              tempScore = tempArray[sectionIndex].data[i].originalScore - 1;
              tempArray[sectionIndex].data[i].Answers = tempScore;

            }
            else if (tempArray[sectionIndex].data[i].Answers == 0) {
              tempScore = tempArray[sectionIndex].data[i].Answers;
            }
          }
          else if (tempScore < tempArray[sectionIndex].data[i].Answers && tempArray[sectionIndex].data[i].score == "N") {
            tempArray[sectionIndex].data[i].Answers = tempArray[sectionIndex].data[i].originalScore - 1;
          }
        }
      }
      if (parseInt(currentObj.Weightage) == 2) {
        currentObj.color = "##fff7b2";
      } else {
      }
      props.onNIClick(tempArray[sectionIndex].data[index])

      setModifiedCheckListData(tempArray);
      // getScoreTextFromScoreValue(tempScore);
    }
  }

  const onNIClick = (item: any, index: any, activeSections: any) => {
    if (allowedClick) {

      let tempArray: any = [...modifiedCheckListData];

      if (item.FinalScore == "") {
        item.FinalScore = item.Answers;
      }

      let header = item.FinalScore;
      let sectionIndex = activeSections;



      // set current item and index 
      setCurrentSection(sectionIndex);
      setCurrentIndex(index);

      let currentObj = tempArray[sectionIndex].data[index];

      currentObj.isScore = true;
      currentObj.scoreDisable = true;
      currentObj.NI = true;

      currentObj.score = '-';
      currentObj.Score = '';
      currentObj.Comments = '';
      currentObj.grace = '-';
      currentObj.GracePeriod = '-';
      currentObj.calculatedGracePeriod = '-';
      currentObj.Answers = 5;
      currentObj.NA = false;

      let tempScore;
      tempScore = 99;
      for (var i = 0; i < tempArray[sectionIndex].data.length; i++) {
        if (!tempArray[sectionIndex].data[i].NI && !tempArray[sectionIndex].data[i].NA) {
          if ((tempScore >= tempArray[sectionIndex].data[i].Answers) && (tempArray[sectionIndex].data[i].score != '-')) {
            tempScore = tempArray[sectionIndex].data[i].Answers;
            if (tempArray[sectionIndex].data[i].score == "N" && tempArray[sectionIndex].data[i].originalScore > 0) {
              tempScore = tempArray[sectionIndex].data[i].originalScore - 1;
              tempArray[sectionIndex].data[i].Answers = tempScore;

            }
            else if (tempArray[sectionIndex].data[i].Answers == 0) {
              tempScore = tempArray[sectionIndex].data[i].Answers;
            }
          }
          else if (tempScore < tempArray[sectionIndex].data[i].Answers && tempArray[sectionIndex].data[i].score == "N") {
            tempArray[sectionIndex].data[i].Answers = tempArray[sectionIndex].data[i].originalScore - 1;
          }
        }
      }
      if (parseInt(currentObj.Weightage) == 2) {
        currentObj.color = "##fff7b2";
      } else {
      }
      props.onNIClick(tempArray[sectionIndex].data[index])

      setModifiedCheckListData(tempArray);
      // getScoreTextFromScoreValue(tempScore);
    }
  }

  const onAttachmentImageClick = (item: any, index: any, activeSections: any, indx: any) => {
    if (allowedClick) {
      let tempArray = [...modifiedCheckListData];
      if (item.FinalScore == "") {
        item.FinalScore = item.Answers;
      }

      let header = item.FinalScore;
      let sectionIndex = activeSections;
      // let sectionIndex = tempArray.findIndex((item: any) => item.title == header);

      // set current item and index 
      setCurrentSection(sectionIndex);
      // if (sectionIndex === 0) {
      //   setCurrentIndex(indx);
      //   setCurrentSubIndex(index)
      // }
      // else {
      setCurrentIndex(index);
      // }
      setShowGraceAlert(false);
      setShowCommentAlert(false);
      setShowScoreAlert(false);
      setShowInformationAlert(false);
      setShowRegulationAlert(false);
      setShowAttachmentAlert(true);
    }
  }

  const attachedImageToAlertImageView = async (item: any) => {
    try {
      if (Platform.OS === 'ios') {
        selectImage(item);
      } else if (Platform.OS === 'android') {

        PermissionsAndroid.requestMultiple(
          [
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.CAMERA
          ]
        ).then(async (result) => {
          //;
          if (result['android.permission.READ_EXTERNAL_STORAGE'] && result['android.permission.CAMERA'] && result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'granted') {
            if (item == 'three') {

              selectImageThree(item);
          } else {
              selectImage(item);
          }
          } else if (result['android.permission.READ_EXTERNAL_STORAGE'] || result['android.permission.CAMERA'] || result['android.permission.WRITE_EXTERNAL_STORAGE'] === 'never_ask_again') {
            ToastAndroid.show('Please Go into Settings -> Applications -> APP_NAME -> Permissions and Allow permissions to continue', ToastAndroid.LONG);
          }

        })

        // const granted = await PermissionsAndroid.request(
        //     PermissionsAndroid.PERMISSIONS.CAMERA, {
        //     title: 'Smart control App',
        //     message: 'You want to use the camera',
        //     buttonNeutral: 'Ask Me Later',
        //     buttonNegative: 'Cancel',
        //     buttonPositive: 'OK',
        // })
        // if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        //     selectImage(item);
        // } else {
        // }
      }
    } catch (err) {
      console.warn(err);
    }
  }
  const selectImageThree = async (item: any) => {
    let options = {
      title: 'Select Image',
      quality: 0.5, maxWidth: 500, maxHeight: 500,
      noData: false,
      customButtons: [
        { name: 'SmartControl', title: 'Cancel' },
      ],
      storageOptions: {
        skipBackup: true,
        path: 'images'
      }
    };
    try {
      ImagePicker.launchImageLibrary(options, (response) => {
        if (response.didCancel) {
        } else if (response.error) {
        } else if (response.customButton) {
        } else {
          // debugger;
          if (response.fileSize) {
            let tempArray: any = [...modifiedCheckListData];
            if (item == 'one') {
              tempArray[currentSection].data[currentIndex].image1 = response.fileName;
              tempArray[currentSection].data[currentIndex].image1Uri = response.uri;
              tempArray[currentSection].data[currentIndex].buffer = response.data;

              if (base64Array.length) {
                let flag = true;
                for (let index = 0; index < base64Array.length; index++) {
                  const element = base64Array[index];
                  if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1") {
                    element.buffer = response.data;
                    flag = false;
                    break;
                  }
                }
                if (flag) {
                  base64Array.push({
                    uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1",
                    buffer: response.data
                  })
                }
              }
              else {
                base64Array.push({
                  uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1",
                  buffer: response.data
                })
              }
              setBase64One(response.data);
              setModifiedCheckListData(tempArray);

              props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);
            }
            else {

              let tempArray: any = [...modifiedCheckListData];
              tempArray[currentSection].data[currentIndex].image2 = response.fileName;
              // tempArray[currentSection].data[currentIndex].image2Base64 = response.data;
              tempArray[currentSection].data[currentIndex].image2Uri = response.uri;
              tempArray[currentSection].data[currentIndex].buffer = response.data;

              if (base64Array.length) {
                let flag = true;
                for (let index = 0; index < base64Array.length; index++) {
                  const element = base64Array[index];
                  if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2") {
                    element.buffer = response.data;
                    flag = false;
                    break;
                  }
                }
                if (flag) {
                  base64Array.push({
                    uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2",
                    buffer: response.data
                  })
                }
              }
              else {
                base64Array.push({
                  uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2",
                  buffer: response.data
                })
              }
              setBase64two(response.data);
              setModifiedCheckListData(tempArray);
              props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);
            }
            let objBase64 = {
              base64List: JSON.stringify(base64Array),
              taskId: myTasksDraft.taskId
            }
            RealmController.addbase64ListInDB(realm, objBase64, () => {

            })
          }
          else {
            ToastAndroid.show("File grater than 2MB", ToastAndroid.LONG);
          }
        }
      });

    }
    catch (error) {

    }
  }
  const selectImage = async (item: any) => {
    let options = {
      title: 'Select Image',
      quality: 0.5, maxWidth: 500, maxHeight: 500,
      noData: false,
      customButtons: [
        { name: 'SmartControl', title: 'Cancel' },
      ],
      storageOptions: {
        skipBackup: true,
        path: 'images'
      }
    };
    try {
      ImagePicker.launchCamera(options, (response) => {
        if (response.didCancel) {
        } else if (response.error) {
        } else if (response.customButton) {
        } else {
          // debugger;
          if (response.fileSize) {
            let tempArray: any = [...modifiedCheckListData];
            if (item == 'one') {
              tempArray[currentSection].data[currentIndex].image1 = response.fileName;
              tempArray[currentSection].data[currentIndex].image1Uri = response.uri;
              tempArray[currentSection].data[currentIndex].buffer = response.data;

              if (base64Array.length) {
                let flag = true;
                for (let index = 0; index < base64Array.length; index++) {
                  const element = base64Array[index];
                  if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1") {
                    element.buffer = response.data;
                    flag = false;
                    break;
                  }
                }
                if (flag) {
                  base64Array.push({
                    uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1",
                    buffer: response.data
                  })
                }
              }
              else {
                base64Array.push({
                  uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_1",
                  buffer: response.data
                })
              }
              setBase64One(response.data);
              setModifiedCheckListData(tempArray);

              props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);
            }
            else {

              let tempArray: any = [...modifiedCheckListData];
              tempArray[currentSection].data[currentIndex].image2 = response.fileName;
              // tempArray[currentSection].data[currentIndex].image2Base64 = response.data;
              tempArray[currentSection].data[currentIndex].image2Uri = response.uri;
              tempArray[currentSection].data[currentIndex].buffer = response.data;

              if (base64Array.length) {
                let flag = true;
                for (let index = 0; index < base64Array.length; index++) {
                  const element = base64Array[index];
                  if (element.uniqueQuestionId == "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2") {
                    element.buffer = response.data;
                    flag = false;
                    break;
                  }
                }
                if (flag) {
                  base64Array.push({
                    uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2",
                    buffer: response.data
                  })
                }
              }
              else {
                base64Array.push({
                  uniqueQuestionId: "Evidence_" + tempArray[currentSection].data[currentIndex].ParameterNumber + "_2",
                  buffer: response.data
                })
              }
              setBase64two(response.data);
              setModifiedCheckListData(tempArray);
              props.onAttachmentImageClick(tempArray[currentSection].data[currentIndex]);
            }
            let objBase64 = {
              base64List: JSON.stringify(base64Array),
              taskId: myTasksDraft.taskId
            }
            RealmController.addbase64ListInDB(realm, objBase64, () => {

            })
          }
          else {
            ToastAndroid.show("File grater than 2MB", ToastAndroid.LONG);
          }
        }
      });

    }
    catch (error) {

    }
  }

  const renderScoreData = ({ item, index }: any) => {
    // if (item.Answers.toString() === '4') {
    //     return;
    // }

    return (
      ((item.Answers/* .toString() */ === '3' && item.Score != "0")) || ((item.score != 'N') && (item.originalScore/* .toString() */ === item.Answers/* .toString() */) || (item.score == 'Y'))
        ?
        null
        :
        <View
          style={{
            height: HEIGHT * 0.2, width: '100%', alignSelf: 'center', justifyContent: 'space-evenly', borderRadius: 10, borderWidth: 1,
            shadowRadius: 1, backgroundColor: fontColor.white, borderColor: '#abcfbf', shadowOpacity: 15, shadowColor: fontColor.grey, elevation: 0
          }}>
          <TableComponent
            numberOfLines={3}
            isHeader={false}
            isArabic={context.isArabic}
            data={[
              // { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.parano, value: parseInt(item.ParameterNumber) + 1 },
              { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.question, value: item.ParameterNumber + ":" + item.QuestionNameEnglish + ":" + item.DescriptionEnglish },
              { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.score, value: item.Answers == '5' ? "" : item.Answers },
              { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.grace, value: item.GracePeriod },
              { keyName: Strings[context.isArabic ? 'ar' : 'en'].startInspection.comments, value: item.Comments }
            ]}
          />
        </View>

      // <View
      //     style={{ flex: 0.7, flexDirection: context.isArabic ? 'row-reverse' : 'row', minHeight: HEIGHT * 0.07, borderBottomWidth: 1, borderBottomColor: '#5c666f' }}>
      //     <View style={{ flex: 0.3, justifyContent: 'center', alignItems: 'center', borderRightWidth: context.isArabic ? 0 : 1, borderRightColor: '#5c666f', borderLeftWidth: context.isArabic ? 1 : 0, borderLeftColor: '#5c666f' }}>
      //         <TextComponent
      //             textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 13, fontWeight: 'normal' }}
      //             label={item.Answers}
      //         />
      //     </View>
      //     <View style={{ flex: 0.7, justifyContent: 'center', alignItems: 'center', borderRightWidth: context.isArabic ? 0 : 1, borderRightColor: '#5c666f', borderLeftWidth: context.isArabic ? 1 : 0, borderLeftColor: '#5c666f' }}>
      //         <TextComponent
      //             textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 13, fontWeight: 'normal' }}
      //             label={item.parameter}
      //         />
      //     </View>
      //     <View style={{ flex: 1.2, justifyContent: 'center', alignItems: 'center' }}>
      //         <TextComponent
      //             textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 13, fontWeight: 'normal' }}
      //             label={item.comment}
      //         />
      //     </View>

      // </View>
    );
  }
  return (

    <View style={{ flex: 1, width: '100%', alignSelf: 'center' }}>

      <View style={{ minHeight: HEIGHT * 0.2, height: '100%' }}>

        <Spinner
          visible={isCalculating}
          textContent={'Fetching Checklist...'}
          overlayColor={'rgba(0,0,0,0.7)'}
          color={'#b6a176'}
          textStyle={{ fontSize: 14, color: 'white' }}
        />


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
                      // ListEmptyComponent={listEmptyView}
                      />
                    </View>
                    {/* </View> */}
                  </View>
                </View>
              </ScrollView>

              <View style={{ height: HEIGHT * 0.06, width: '100%', flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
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
              okmsg={'OK'}
              cancelmsg={'Cancel'}
              title={'Comment'}
              comment={
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  currentSection === '' && currentIndex === ''
                    ?
                    ''
                    :
                    currentSection === 0 ?
                      modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].Comments
                      :
                      modifiedCheckListData[currentSection].data[currentIndex].Comments
                  :
                  ''
              }
              message={'Enter comment'}
              updateCommentValue={updateCommentValue}
              closeAlert={() => {
                setShowCommentAlert(false);
              }}
              disabled={myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
              okAlert={() => {
                setShowCommentAlert(false);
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
              disabled={modifiedCheckListData[currentSection].data[currentIndex].Answers == 3 ? true : myTasksDraft.isMyTaskClick == 'CompletedTask' ? true : false}
              minGrace={
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  currentSection === '' && currentIndex === ''
                    ?
                    ''
                    :
                    // currentSection === 0 ?
                    //   modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].parameter_grace_minimum
                    //   :
                    modifiedCheckListData[currentSection].data[currentIndex].MinGracePeriod
                  :
                  ''
              }
              maxGrace={
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  currentSection === '' && currentIndex === ''
                    ?
                    ''
                    :
                    // currentSection === 0 ?
                    //   modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].parameter_grace_maximum
                    //   :
                    (loginDta == 'Animal Inspector' || loginDta == 'Agriculture Inspector') ?
                      modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum ?
                        modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum : 30
                      :
                      modifiedCheckListData[currentSection].data[currentIndex].Answers == 0 ? 3 :
                        modifiedCheckListData[currentSection].data[currentIndex].Answers == 1 ? 7 :
                          modifiedCheckListData[currentSection].data[currentIndex].Answers == 2 ? 14 : 30
                  :
                  30
              }
              helperText={'Enter grace in between'}
              grace={
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  currentSection === '' && currentIndex === ''
                    ?
                    ''
                    :
                    // currentSection === 0 ?
                    //   modifiedCheckListData[currentSection].data[currentIndex]['data'][currentSubIndex].GracePeriod
                    //   :
                    //modifiedCheckListData[currentSection].data[currentIndex].GracePeriod
                    (loginDta == 'Animal Inspector' || loginDta == 'Agriculture Inspector') ?
                      modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum ?
                        modifiedCheckListData[currentSection].data[currentIndex].parameter_grace_maximum : 30
                      :
                      modifiedCheckListData[currentSection].data[currentIndex].Answers == 0 ? 3 :
                        modifiedCheckListData[currentSection].data[currentIndex].Answers == 1 ? 7 :
                          modifiedCheckListData[currentSection].data[currentIndex].Answers == 2 ? 14 : ''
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
              title={'Information'}
              message={
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  currentSection === '' && currentIndex === ''
                    ?
                    ''
                    :
                    modifiedCheckListData[currentSection].data[currentIndex].covidQuestion ?
                      modifiedCheckListData[currentSection].data[currentIndex].parameter_guidance_rules
                      :
                      modifiedCheckListData[currentSection].data[currentIndex].QuestionNameEnglish
                  // modifiedCheckListData[currentSection].data[currentIndex].DescriptionEnglish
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
            <FollowUpAlertComponentForScore
              title={'Select score'}
              title1={title}
              currentScore={currentScore}
              currentGrace={currentGrace}
              nonCompliance={true}
              item={modifiedCheckListData[currentSection].data[currentIndex]}
              onClickScoreListItem={onClickScoreListItem}
              onClickScoreListItemSatisfactory={onClickScoreListItemSatisfactory}
              // scoreArray={title == '4' || title == '5' ? scoreArray : title == '6' ? scoreArrayCovid : (modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate && modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate != '') ? dateDiffInDays(new Date(), new Date(modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate)) >= 0 ? scoreArray2 : scoreArray1 : scoreArray1}
              scoreArray={title == '4' || title == '5'/* ||title == '3'  */ ? scoreArray :
                (modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate && modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate != '') ? dateDiffInDays(new Date(), new Date(modifiedCheckListData[currentSection].data[currentIndex].GracePeriodDate)) > 1 ? scoreArray2 : scoreArray1 : scoreArray1}
              closeAlert={() => {
                setShowScoreAlert(false);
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
          showAttachmentAlert
            ?
            <AlertComponentForAttachment
              title={'Attachment'}
              attachmentOne={async () => {
                await attachedImageToAlertImageView('one');
              }}
              attachmentTwo={async () => {
                await attachedImageToAlertImageView('two');
              }}
              attachmentThree={async () => {
                await attachedImageToAlertImageView('three');
            }}
              image1Uri={(taskType.toLowerCase().includes('noc') || taskType == ('Food Poisoning')/* .toLowerCase().includes('food') */ || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                modifiedCheckListData[currentIndex].image1Uri
                :
                modifiedCheckListData[currentSection].data[currentIndex].image1Uri
              }
              image2Uri={(taskType.toLowerCase().includes('noc') || taskType == ('Food Poisoning')/* .toLowerCase().includes('food') */ || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
                modifiedCheckListData[currentIndex].image2Uri
                :
                modifiedCheckListData[currentSection].data[currentIndex].image2Uri
              }
              // base64One={
              //     (taskType.toLowerCase().includes('noc') || taskType.toLowerCase().includes('food') || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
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
              //     (taskType.toLowerCase().includes('noc') || taskType.toLowerCase().includes('food') || taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance') ?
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
        <View style={{ height: '95%', justifyContent: 'center', alignItems: 'center' }}>

          <ScrollView style={{ minHeight: HEIGHT * 0.2, height: '100%', width: '100%' }}>
            <View style={{ minHeight: HEIGHT * 0.15, height: 'auto' }}>
              {
                modifiedCheckListData && modifiedCheckListData.length > 0
                  ?
                  <AccordionComponentForFollowUp
                    currentScore={currentScore}
                    currentGrace={currentGrace}
                    onDashClick={onDashClick}
                    onNIClick={onNIClick}
                    onScoreImageClick={onScoreImageClick}
                    onGraceImageClick={onGraceImageClick}
                    onCommentImageClick={onCommentImageClick}
                    onInfoImageClick={onInfoImageClick}
                    onAttachmentImageClick={onAttachmentImageClick}
                    onRegulationClick={onRegulationClick}
                    isArabic={context.isArabic}
                    data={modifiedCheckListData}
                  />
                  :
                  null
              }
            </View>
          </ScrollView>
        </View>

        {/* <View style={{ height: '10%', justifyContent: 'center', alignItems: 'center' }}>

          <ButtonComponent
            style={{
              height: '70%', width: '35%',
              borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
              textAlign: 'center'
            }}
            buttonClick={() => {
              calculateScore();
            }}
            buttonText={Strings[context.isArabic ? 'ar' : 'en'].condemnationForm.submitScore}
          />
        </View> */}


      </View>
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

export default observer(FollowUpComponent);
