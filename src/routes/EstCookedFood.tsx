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
import LoginSchema from '../database/LoginSchema';
import { styles } from '../borderControl/styles/inspectionProductStyle';
import { styles as textStyles } from '../borderControl/styles/textStyles';
import { styles as commonStyles } from '../borderControl/styles/commonStyles';
import AlertComponentForBarcode from './../components/AlertComponentForBarcode';

import { RealmController } from '../database/RealmController';
let realm = RealmController.getRealmInstance();

const EstCookedFood = (props: any) => {
    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    const context = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel, adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel, adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel,
        adhocTaskEstablishmentDetailsDraft: rootStore.adhocTaskEstablishmentDetailsModel, establishmentDraft: rootStore.establishmentModel
    })
    const { myTasksDraft, adhocTaskEstablishmentDraft, adhocTaskEstablishmentDetailsDraft, establishmentDraft, adhocTaskFarmdetailsDraft } = useInject(mapStore)
    const [estHistoryArray, setEstHistoryArray] = useState(Array());
    const [loading, setLoading] = useState(false);
    const isFocused = useIsFocused();
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);
    const [showCommentAlert, setShowCommentAlert] = useState(false);
    const [barcode, setShowBarcode] = useState('');

    let taskType = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''

    useEffect(() => {
        debugger;
        if (myTasksDraft.getCookedFoodResponse() &&
            myTasksDraft.getCookedFoodResponse() != "") {

            if (myTasksDraft.getCookedFoodResponse() != '') {

                if (JSON.parse(myTasksDraft.getCookedFoodResponse()).length) {
                    setLoading(false);
                    let ESTArray = Array();
                    ESTArray = JSON.parse(myTasksDraft.getCookedFoodResponse());
                    let dataArray = [];
                    for (let j = 0; j < ESTArray.length; j++) {
                        let element: any = ESTArray[j];
                        dataArray.push(element);
                    }
                    setEstHistoryArray(dataArray);
                }
                else {
                    myTasksDraft.setState('pending');
                    setLoading(true)
                    let payload = { "TradeLicense": adhocTaskEstablishmentDetailsDraft.getLicenseNumber() }
                    myTasksDraft.callToEstCookedFoodDetails(payload)
                }
            }
        }
    }, [myTasksDraft.getCookedFoodResponse()])

    const onLongPres = (barcode) => {
        setShowBarcode(barcode)
        setShowCommentAlert(true)
    }

    const renderBarcodeRow = (name: string, value: any, isCompliant: any = undefined) => {
        return (
            < TouchableOpacity activeOpacity={0.5}
                onLongPress={() => { onLongPres(value) }}
                style={{
                    borderWidth: 1,
                    borderTopColor: '#d1c5c5',
                    borderBottomColor: '#d1c5c5',
                    paddingHorizontal: 10,
                    paddingVertical: 7.5,
                    flex: 1
                }}
            >
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                    </View>
                    <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>

                        <Text
                            // onPress={() => { Linking.openURL(`tel:${value}`); }}
                            selectable={true} style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                    </View>

                </View>
            </TouchableOpacity>
        );
    }
    const renderRow = (name: string, value: any, isCompliant: any = undefined) => {
        return (
            <View style={{
                borderWidth: 1,
                borderTopColor: '#d1c5c5',
                borderBottomColor: '#d1c5c5',
                paddingHorizontal: 10,
                paddingVertical: 7.5,
                flex: 1
            }}>
                <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { marginVertical: 2.5, alignItems: 'flex-start' }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.productDetailsName, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{name + ': '}</Text>
                    </View>
                    <View style={[styles.inspectionProductRow, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>

                        <Text
                            // onPress={() => { Linking.openURL(`tel:${value}`); }}
                            selectable={true} style={[styles.productDetailsValue, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{value || Strings[chosenLanguage].taskListBC.notAvailable}</Text>
                    </View>

                </View>
            </View>
        );
    }

    const renderRecentNews = (item: any, index: number) => {
        return (

            <TouchableOpacity
                onPress={() => {
                }}
                key={item.LicenseCode}
                style={{
                    height: HEIGHT * 0.17, width: '100%', alignSelf: 'center', justifyContent: 'space-evenly', borderRadius: 10, borderWidth: 1,
                    shadowRadius: 1, backgroundColor: fontColor.white, borderColor: '#abcfbf', shadowOpacity: 15, shadowColor: fontColor.grey, elevation: 0, marginBottom: 10
                }}>
                {/* <TableComponent
                    isHeader={false}
                    isArabic={context.isArabic}
                    data={[{ keyName: InspectorType == 'Agriculture Inspector' ? Strings[context.isArabic ? 'ar' : 'en'].adhocTask.productname : Strings[context.isArabic ? 'ar' : 'en'].adhocTask.establishment, value: item.AssetDescription },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].adhocTask.status, value: item.Status },
                    { keyName: Strings[context.isArabic ? 'ar' : 'en'].productDetailsBC.barcode, value: item.DataSource },
                    ]}
                /> */}
                {renderRow(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.productname, item.AssetDescription)}
                {renderRow(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.status, item.Status)}
                {renderBarcodeRow(Strings[context.isArabic ? 'ar' : 'en'].productDetailsBC.barcode, item.DataSource)}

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
            {
                showCommentAlert ?
                    <AlertComponentForBarcode
                        okmsg={'Ok'}
                        cancelmsg={'Cancel'}
                        title={'Barcode'}
                        comment={

                            barcode ? barcode : ''

                        }
                        disabled={false}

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
            <ImageBackground style={{ height: HEIGHT, width: WIDTH }} source={context.isArabic ? require('./../assets/images/backgroundimgReverse.jpg') : require('./../assets/images/backgroundimg.jpg')}>
                <View style={{ flex: 1.5 }}>
                    <Header adhocPage={true} isArabic={context.isArabic} />
                </View>

                <View style={{ flex: 0.6 }}>
                    <View style={{ flex: 1, flexDirection: 'row', width: '80%', alignSelf: 'center' }}>

                        <View style={{ flex: 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>

                        <View style={{ flex: 1.2, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 16, fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.tittleFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.history)}</Text>
                        </View>
                        <View style={{ flex: 0.5 }}>
                            <View style={{ flex: 0.5, borderBottomColor: fontColor.TitleColor, borderBottomWidth: 1.5 }}></View>
                            <View style={{ flex: 0.5 }}></View>
                        </View>
                    </View>
                </View>
                <View style={{ flex: myTasksDraft.isMyTaskClick == 'History' ? 0.2 : 0 }} />

                <View style={{ flex: 0.4, flexDirection: 'row', width: '80%', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', borderRadius: 18, backgroundColor: '#c4ddd2' }}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].adhocTask.history)} </Text>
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


export default observer(EstCookedFood);