import React, { useContext, useRef, useState, useEffect } from 'react';
import { ToastAndroid, TextInput, FlatList, Image, View, StyleSheet, SafeAreaView, TouchableOpacity, Text, ImageBackground, Dimensions, Alert } from "react-native";
import Header from '../components/Header';
import ButtonComponent from '../components/ButtonComponent';
import TextInputComponent from '../components/TextInputComponent';
import DateComponent from '../components/DateComponent';
import BottomComponent from '../components/BottomComponent';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import { fontFamily, fontColor } from '../config/config';
import Strings from '../config/strings';
import Dropdown from '../components/dropdown';
import { RealmController } from '../database/RealmController';
import NavigationService from '../services/NavigationService';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import validator from '../config/validator';
import moment from 'moment';
import TextComponent from '../components/TextComponent';
import Spinner from 'react-native-loading-spinner-overlay';
import LOVSchema from '../database/LOVSchema';
import {
    Menu,
    MenuProvider,
    MenuOptions,
    MenuTrigger,
    renderers,
} from 'react-native-popup-menu';
import Swipeout from 'react-native-swipeout';
import KeyValueComponent from '../components/KeyValueComponent';
let realm = RealmController.getRealmInstance();

const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
const { Popover } = renderers;

const InspectionHistory = (props: any) => {

    const context = useContext(Context);
    let dropdownRef4 = useRef(null);
    const [actionList, setActionList] = useState(Array());
    const [taskList, setTaskList] = useState(Array());
    const [loading, setLoading] = useState(false);

    const [inspectionDetails, setInspectionDetails] = useState(Array());
    const [textInputDate, setTextInputDate] = useState([]);
    const mapStore = (rootStore: RootStoreModel) => ({ inspectionhistoryDraft: rootStore.inspectionhistoryModel, myTasksDraft: rootStore.myTasksModel, establishmentDraft: rootStore.establishmentModel, actionDraft: rootStore.actionModel })
    const { myTasksDraft, actionDraft, establishmentDraft, inspectionhistoryDraft } = useInject(mapStore)
    const [text, setText] = useState('')
    const [taskId, setTaskId] = useState('');
    const [onReason, setOnReason] = useState(Array());
    const unitArr = [
        { type: 'Organization', value: 'Organization' },
        { type: 'Person', value: 'Person' },
        { type: 'Person', value: 'Person' },

    ]
    const [isVisible, setIsVisible] = useState(false);
    const [errormsg, setError] = useState({
        commentErr: '',
        dateErr: ''
    });

    let maxDate = moment().add(6, 'months').calendar();

    useEffect(() => {
        setLoading(true)
        inspectionhistoryDraft.callToSearchByInspectionHistoryService(establishmentDraft.licenseNumber);
        //let inspectionhistory=[];
        let inspectionhistory: any = inspectionhistoryDraft.inspectionHistory != '' ? JSON.parse(inspectionhistoryDraft.inspectionHistory) : '';

      
        let dataobj = Array();
        inspectionhistory&&inspectionhistory?.map((item: { Status: string; InspectionType: string; }, index: any) => {
            if ((item.Status == 'Unsatisfactory' || item.Status == 'Satisfactory')&&item.InspectionType!=='Business Activity') {
                dataobj.push(item)
            }
        })
        setInspectionDetails(dataobj);


    }, [inspectionhistoryDraft.inspectionHistory]);
    const renderMyTask = (item: any, index: number) => {
        let TaskType = item.InspectionType ? item.InspectionType : ''
        return (

            /*   (item.Status == 'Unsatisfactory' || item.Status == 'Satisfactory') && */
            <TouchableOpacity
                onPress={() => {
                    /*  setItem(item); */
                    /*  callToEstablishmentDetails(item, index, true); */
                }}
                key={item.inspectionId}
                style={[context.isArabic ? { borderTopLeftRadius: 10, borderBottomLeftRadius: 10, borderRightColor: item.Status == 'Satisfactory' ? 'green' : 'red', borderRightWidth: 5, borderLeftColor: '#5C666F' } : { borderTopRightRadius: 10, borderBottomRightRadius: 10, borderLeftColor: item.Status == 'Satisfactory' ? 'green' : 'red', borderLeftWidth: 5, borderRightColor: '#5C666F' }, {
                    height: 100, width: '100%', alignSelf: 'center', justifyContent: 'center', borderWidth: 1, shadowRadius: 1, backgroundColor: 'white', borderTopColor: '#5C666F', borderBottomColor: '#5C666F', shadowOpacity: 15, shadowColor: 'grey', elevation: 0
                }]}>

                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item?.InspectionNumber} />
                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item?.InspectionType} />
                </View>

                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>
                    {item.CompletionDate && item.CompletionDate != '' ?
                        <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item.CompletionDate/*  ? moment(item.CompletionDate).format('L') : null */} />
                        : null}
                    <KeyValueComponent numberOfLines={2} isArabic={context.isArabic} keyName={''} value={context.isArabic ? item?.Description ? item?.Description : (item?.Description ? item?.Description : null) : item?.Description ? item?.Description : null} />
                </View>

                <View style={{ flex: 0.5, flexDirection: context.isArabic ? 'row-reverse' : 'row', justifyContent: 'flex-start' }}>
                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item?.Status} taskStatus={true} />
                    <KeyValueComponent isArabic={context.isArabic} keyName={''} value={item?.Action} taskStatus={true} />
                </View>
            </TouchableOpacity>


        )
    }


    return (
        <SafeAreaView style={{ flex: 1 }}>
            <Spinner
                visible={actionDraft.state == 'pending' ? true : false}
                textContent={actionDraft.loadingState != '' ? actionDraft.loadingState : 'Loading ...'}
                overlayColor={'rgba(0,0,0,0.3)'}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                color={'#b6a176'}
                textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
            />
            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>
                <View style={{ flex: 1.5 }}>
                    <Header isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: myTasksDraft.isMyTaskClick ? 5.1 : 6, width: '80%', alignSelf: 'center' }}>

                    <View style={{ height: myTasksDraft.isMyTaskClick ? 10 : 18 }} />
                    <FlatList
                        nestedScrollEnabled={true}
                        keyExtractor={(item, index) => item.InspectionNumber}
                        data={inspectionDetails}
                        renderItem={({ item, index }) => {

                            return (
                                renderMyTask(item, index)
                            )
                        }}

                        ItemSeparatorComponent={() => <View style={{ height: 18 }} />}
                        ListEmptyComponent={() => <TextComponent
                            textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                            label={"No Task Available"}
                        />}
                    />

                </View>


                <View style={{ flex: 0.2 }} />
                <View style={{ flex: 1 }}>
                    <BottomComponent isArabic={context.isArabic} />
                </View>

            </ImageBackground>
        </SafeAreaView >

    )
}
const styles = StyleSheet.create({
    textContainer: {
        flex: 0.4,
        justifyContent: 'center',
    },
    space: {
        flex: 0,
    },
    textInputContainer: {
        flex: 0.6,
        justifyContent: "center",
    },
    menuOptions: {
        padding: 10,
    },
    menuTrigger: {
        padding: 5,
    }
});
export default observer(InspectionHistory);


