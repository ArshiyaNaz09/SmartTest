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

const AdhocFarmdetails = (props: any) => {

    const context = useContext(Context);
    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel, adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel,
        adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, establishmentDraft: rootStore.establishmentModel,
        adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel
    })
    const { myTasksDraft, adhocTaskEstablishmentDraft, adhocTaskEstablishmentDetailsDraft, establishmentDraft,adhocTaskFarmdetailsDraft } = useInject(mapStore)
    const [estHistoryArray, setEstHistoryArray] = useState(Array());
    const [farmResponseArray, setFarmResponseArray] = useState(Array());
    const [loading, setLoading] = useState(false);
    const isFocused = useIsFocused();

    let taskType = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''

    useEffect(() => {
        debugger;
        if (adhocTaskEstablishmentDraft.getTradeLicenseHistory() &&
            adhocTaskEstablishmentDraft.getTradeLicenseHistory() != "") {

            if (adhocTaskFarmdetailsDraft.getFarmdetails() != '') {

                if (JSON.parse(adhocTaskEstablishmentDraft.getTradeLicenseHistory()).length) {
                    setLoading(false);

                    let ESTArray = Array();
                    ESTArray = JSON.parse(adhocTaskEstablishmentDraft.getTradeLicenseHistory());
                    let result: any = Array.from(new Set(ESTArray.map((item: any) => item.LicenseCode)))
                        .map(LicenseCode => {
                            return { LicenseCode: LicenseCode };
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
                    setEstHistoryArray(dataArray);
                }
                else {
                    adhocTaskEstablishmentDraft.setState('pending');
                    setLoading(true)
                    adhocTaskEstablishmentDraft.callToSearchByEstablishmentServiceFromAPI()
                }
            }
        }
    }, [/* adhocTaskEstablishmentDraft.getTradeLicenseHistory() */])

    useEffect(() => {
        myTasksDraft.setBusinessActivityResponse('');
        myTasksDraft.setCreateAdhoc(false);
        myTasksDraft.setcheckliststate('');

    }, [])


    useEffect(() => {
        if (myTasksDraft.getState() == "getBASuccess") {
            myTasksDraft.setLoadingState('');
            // myTasksDraft.setState('done')
            // NavigationService.navigate('AdhocEstablishmentDetails');
        }
    }, [myTasksDraft.getState()])

    useEffect(() => {
        if (adhocTaskEstablishmentDraft.state == "error") {
            setLoading(false)
        }
    }, [adhocTaskEstablishmentDraft.state])
  

    const renderRecentNews = (item: any, index: number) => {

        let address = item.ListOfCutAddress;
        if (address && address.EstablishmentAddress && address.EstablishmentAddress != "" && address.EstablishmentAddress[0]) {
            address = (item.ListOfCutAddress.EstablishmentAddress[0].AddressLine1 ? item.ListOfCutAddress.EstablishmentAddress[0].AddressLine1 : "") + " " + (item.ListOfCutAddress.EstablishmentAddress[0].AddressLine2 ? item.ListOfCutAddress.EstablishmentAddress[0].AddressLine2 : '') + " " + (item.ListOfCutAddress.EstablishmentAddress[0].city ? item.ListOfCutAddress.EstablishmentAddress[0].city : "")
        } else {
            let addressObj = item.addressObj && typeof (item.addressObj) == 'string' ? JSON.parse(item.addressObj) : []
            address = addressObj['0'] ? ((addressObj['0'].AddressLine1 ? addressObj['0'].AddressLine1 : '') + ',' + (addressObj['0'].AddressLine2 ? addressObj['0'].AddressLine2 : '')) : '';
        }
        return (

            <TouchableOpacity
                onPress={() => {
                    adhocTaskEstablishmentDraft.setSelectedItem(JSON.stringify(item))
                    item.Description = '';
                    adhocTaskEstablishmentDetailsDraft.setBusinessActivity('')
                    adhocTaskEstablishmentDetailsDraft.setSelectVehicle('')
                    adhocTaskEstablishmentDetailsDraft.setTaskType('')
                    if (myTasksDraft.isMyTaskClick != 'History' && (taskType.toLowerCase() == 'supervisory inspections' || taskType.toLowerCase() == 'monitor inspector performance')) {
                   
                        let payload = {
                            "Attribute1": item.Id
                        }

                        try {
                            let objct = RealmController.getTaskDetails(realm, TaskSchema.name, myTasksDraft.taskId);
                            let inspectionDetails = objct['0'] ? objct['0'] : myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask) : {};
                            let mappingData = inspectionDetails.mappingData ? typeof (inspectionDetails.mappingData) == 'string' ? JSON.parse(inspectionDetails.mappingData) : inspectionDetails.mappingData : [{}];
                            mappingData[0].superVisorySelectedEst = item.Id;
    
                            inspectionDetails.mappingData = mappingData;
                            myTasksDraft.setSelectedTask(JSON.stringify(inspectionDetails));
                            RealmController.addTaskDetails(realm, inspectionDetails, TaskSchema.name, () => {
                            });    
                        } catch (error) {
                            
                        }
                        
                        myTasksDraft.setVisitType(item.Id)
                        myTasksDraft.callToSupervisoryInspectionEstDetails(payload);
                     
                    }
                    else {
console.log('adhoc_3', );

                        NavigationService.navigate('AdhocEstablishmentDetails', { checkFarm: false })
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
                    data={[{ keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.establishmentName, value: item.EnglishName },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.tradeLicense, value: item.LicenseCode },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.licenseSource, value: item.LicenseSource },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.address, value: address },
                    ]}
                />
            </TouchableOpacity>
        )
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <Spinner
                visible={(adhocTaskEstablishmentDraft.state == 'pending') || loading ? true : false}
                textContent={adhocTaskEstablishmentDraft.loadingState != '' ? adhocTaskEstablishmentDraft.loadingState : 'Loading ...'}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                overlayColor={'rgba(0,0,0,0.3)'}
                color={'#b6a176'}
                textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
            />
            <Spinner
                visible={(establishmentDraft.state == 'pending') ? true : false}
                textContent={adhocTaskEstablishmentDraft.loadingState != '' ? establishmentDraft.loadingState : 'Loading ...'}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                overlayColor={'rgba(0,0,0,0.3)'}
                color={'#b6a176'}
                textStyle={{ fontSize: 16, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: '400' }}
            />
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
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.establishment)} </Text>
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


export default observer(AdhocFarmdetails);