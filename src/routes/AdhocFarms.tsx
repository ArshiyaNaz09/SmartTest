import React, { useState, useEffect, useContext, useRef } from 'react';
import { Image, View, ScrollView, FlatList, TextInput, StyleSheet, SafeAreaView, Alert, TouchableOpacity, Text, ImageBackground, Dimensions, ToastAndroid } from "react-native";
import BottomComponent from '../components/BottomComponent';
import Header from '../components/Header';
import TableComponent from '../components/TableComponent';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import { fontFamily, fontColor } from '../config/config';
import Strings from '../config/strings';
import { observer } from 'mobx-react';
import { Context } from '../utils/Context';
import NavigationService from '../services/NavigationService';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject"
import Spinner from 'react-native-loading-spinner-overlay';
import { useIsFocused } from '@react-navigation/core';
import TaskSchema from '../database/TaskSchema';
import { RealmController } from '../database/RealmController';
let realm = RealmController.getRealmInstance();

const AdhocFarm = (props: any) => {

    const context = useContext(Context);
    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel, adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel, adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel,
        adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, establishmentDraft: rootStore.establishmentModel
    })
    const { myTasksDraft, adhocTaskEstablishmentDraft, adhocTaskEstablishmentDetailsDraft, establishmentDraft, adhocTaskFarmdetailsDraft } = useInject(mapStore)
    const [estHistoryArray, setEstHistoryArray] = useState(Array());
    const [loading, setLoading] = useState(false);
    const isFocused = useIsFocused();

    let taskType = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''

    useEffect(() => {
        debugger;
        if (adhocTaskFarmdetailsDraft.getFarmdetails() &&
            adhocTaskFarmdetailsDraft.getFarmdetails() != "") {

            if (adhocTaskFarmdetailsDraft.getFarmdetails() != '') {

                if (JSON.parse(adhocTaskFarmdetailsDraft.getFarmdetails()).length) {
                    setLoading(false);
                    let ESTArray = Array();
                    ESTArray = JSON.parse(adhocTaskFarmdetailsDraft.getFarmdetails());
                    let result: any = Array.from(new Set(ESTArray.map((item: any) => item.FarmNumber)))
                        .map(FarmNumber => {
                            return { FarmNumber: FarmNumber };
                        });
                    let dataArray = [];
                    a: for (let i = 0; i < result.length; i++) {
                        b: for (let j = 0; j < ESTArray.length; j++) {
                            let element: any = ESTArray[j];
                            debugger
                            if (element.LicenseCode == result[i].LicenseCode) {
                                let obj: any = element;
                                dataArray.push(obj);
                                break b;
                            }
                        }
                    }
                    setEstHistoryArray(ESTArray);
                }
                else {
                    adhocTaskFarmdetailsDraft.setState('pending');
                    setLoading(true)
                    adhocTaskFarmdetailsDraft.callToSearchByFarmdetailsService()
                }
            }
        }
    }, [adhocTaskFarmdetailsDraft.getFarmdetails()])




    useEffect(() => {
        if (adhocTaskFarmdetailsDraft.state == "error") {
            setLoading(false)
        }
    }, [adhocTaskFarmdetailsDraft.state])


    const renderRecentNews = (item: any, index: number) => {


        return (

            <TouchableOpacity
                onPress={() => {
                    adhocTaskFarmdetailsDraft.setFarmSelectedItem(JSON.stringify(item))
                    item.Description = '';
                    adhocTaskEstablishmentDetailsDraft.setBusinessActivity('')
                    adhocTaskEstablishmentDetailsDraft.setSelectVehicle('')
                    adhocTaskEstablishmentDetailsDraft.setTaskType('')
                    if (myTasksDraft.isMyTaskClick != 'History' && (taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance')) {
                        myTasksDraft.setVisitType(item?.ADFCATradeExpDate)
                        myTasksDraft.callToSupervisoryInspectionFarmDetails(item?.ADFCATradeExpDate);
                        //navigation_supervisory
                    }
                    else {
                        console.log('adhoc_4',);
                        item?.ADFCATradeExpDate && adhocTaskFarmdetailsDraft.setFarmEstId(item.ADFCATradeExpDate)
                        item?.PlotId && adhocTaskFarmdetailsDraft.setPlotNo(item.PlotId)
                        NavigationService.navigate('AdhocEstablishmentDetails', { checkFarm: true })
                    }
                }}
                key={item.LicenseCode}
                style={{
                    height: HEIGHT * 0.22, width: '100%', alignSelf: 'center', justifyContent: 'space-evenly', borderRadius: 10, borderWidth: 1,
                    shadowRadius: 1, backgroundColor: fontColor.white, borderColor: '#abcfbf', shadowOpacity: 15, shadowColor: fontColor.grey, elevation: 0
                }}>
                <TableComponent
                    isHeader={false}
                    isArabic={context.isArabic}
                    data={[{ keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.farmNumber, value: item.FarmNumber },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.marketCardNumber, value: item.MarketCard },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.agricultureCardNumber, value: item.AgrCard },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.area, value: item.Area },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.address, value: item.AMSFarmCenter },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.plotNumber, value: item.PlotId },
                    ]}
                />
            </TouchableOpacity>
        )
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <Spinner
                visible={(adhocTaskFarmdetailsDraft.state == 'pending') || loading ? true : false}
                textContent={adhocTaskFarmdetailsDraft.loadingState != '' ? adhocTaskFarmdetailsDraft.loadingState : 'Loading ...'}
                overlayColor={'rgba(0,0,0,0.3)'}
                color={'#b6a176'}
                textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
            />
            {/* <Spinner
                visible={(establishmentDraft.state == 'pending') ? true : false}
                textContent={adhocTaskFarmdetailsDraft.loadingState != '' ? establishmentDraft.loadingState : 'Loading ...'}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                overlayColor={'rgba(0,0,0,0.3)'}
                color={'#b6a176'}
                textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
            /> */}
            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>
                <View style={{ flex: 1.5 }}>
                    <Header adhocPage={true} isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.6 }}>
                    <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 1.2 : 0.9 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 0.8 : 1.2, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 16, fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily }}>{(myTasksDraft.isMyTaskClick == 'History' ? Strings[context.isArabic ? 'ar' : 'en'].history.history : Strings[context.isArabic ? 'ar' : 'en'].adhocTask.adhocTask)}</Text>
                        </View>
                        <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 1.2 : 0.9 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>
                    </View>
                </View>
                {/* {myTasksDraft.isMyTaskClick == 'History' ?
                    <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignSelf: 'center', alignItems: 'center', borderWidth: 1, borderRadius: 18, borderColor: '#abcfbf' }}>
                        <Text style={{ color: '#5C666F', fontSize: 13, fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{'Fujitsu India Old'}</Text>
                    </View>
                    :
                    null

                } */}
                <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 0.2 : 0 }} />

                <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderRadius: 18, backgroundColor: '#c4ddd2' }}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.farmhistory)} </Text>
                </View>
                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 5.2, width: '80%', alignSelf: 'center' }}>
                    <View style={{ height: 1 }} />
                    <FlatList
                        nestedScrollEnabled={true}
                        data={estHistoryArray}
                        renderItem={({ item, index }) => {
                            return (
                                renderRecentNews(item, index)
                            )
                        }}
                        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                    />
                </View>
                <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 0.5 : 0.2 }} />
                <View style={{ flex: 1 }}>
                    <BottomComponent isArabic={context.isArabic} />
                </View>
            </ImageBackground>

        </SafeAreaView>
    )
}


export default observer(AdhocFarm);