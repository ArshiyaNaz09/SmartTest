import React, { useContext, useRef, useState, useEffect } from 'react';
import { View, SafeAreaView, TouchableOpacity, Text, Dimensions, Alert, StyleSheet, FlatList, ToastAndroid } from "react-native";
import { RealmController } from '../database/RealmController';
import { fontFamily, fontColor } from '../config/config';
import TextInputComponent from './TextInputComponent';
let realm = RealmController.getRealmInstance();
import { Context } from '../utils/Context';
import { observer } from 'mobx-react';
import { Image } from 'react-native-animatable';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
import Dropdown from './dropdown';
import ButtonComponent from './ButtonComponent';
import Strings from '../config/strings';
import { RootStoreModel } from '../store/rootStore';
import useInject from "../hooks/useInject";
import NavigationService from '../services/NavigationService';
import { useIsFocused } from '@react-navigation/native'

import Spinner from 'react-native-loading-spinner-overlay'

import LOVSchema from '../database/LOVSchema';

const AdhocRanchComponent = (props: any) => {

    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel,
        AdhocTaskVehicleDraft: rootStore.adhocTaskVehicleModel,
        adhocTaskEstablishmentDraft: rootStore.adhocTaskEstablishmentModel,
        adhocTaskFarmdetailsDraft: rootStore.adhocTaskFarmdetailsModel,
        adhocTaskRanchdetailsDraft: rootStore.adhocTaskRanchdetailsModel
    })
    const isFocused = useIsFocused();

    const { myTasksDraft, AdhocTaskVehicleDraft, adhocTaskEstablishmentDraft, adhocTaskFarmdetailsDraft, adhocTaskRanchdetailsDraft } = useInject(mapStore)
    let dropdownRef4 = useRef();

    const [placeOfIssue, setPlaceOfIssue] = useState(Array())

    const unitArr = [
        { type: 'English', value: 'English' },
        { type: 'Arabic', value: 'Arabic' }
    ]

    let taskType = myTasksDraft.selectedTask != '' ? JSON.parse(myTasksDraft.selectedTask).TaskType ? JSON.parse(myTasksDraft.selectedTask).TaskType : '' : ''

    useEffect(() => {



        if (adhocTaskRanchdetailsDraft.ranchResponse == '') {
            adhocTaskRanchdetailsDraft.setAdhocFarmDataBlank()
            adhocTaskRanchdetailsDraft.setFarmSelectedItem("")
        }
        adhocTaskRanchdetailsDraft.setState('done');

        // myTasksDraft.setState('done');

    }, [isFocused])

    useEffect(() => {

        if (adhocTaskRanchdetailsDraft.getState() == "success") {

            NavigationService.navigate('AdhocRanch')

        }

    }, [adhocTaskRanchdetailsDraft.state])

    return (
        <View style={{ minHeight: 230, height: 'auto', alignItems: 'center', width: '90%', alignSelf: 'center' }}>

            <Spinner
                visible={adhocTaskRanchdetailsDraft.state == 'pending' ? true : false}
                textContent={adhocTaskRanchdetailsDraft.loadingState != '' ? adhocTaskRanchdetailsDraft.loadingState : 'Loading ...'}
                //customIndicator={<Image resizeMode="contain" source={require('./../assets/images/loader.gif')}/>}
                overlayColor={'rgba(0,0,0,0.3)'}
                color={'#b6a176'}
                textStyle={{ fontSize: 20, color: '#000000', backgroundColor: 'white', borderRadius: 8, padding: 10, fontWeight: 'bold' }}
            />

            <View style={{ flex: 0.05 }} />
            <View style={{ flex: 1, flexDirection: props.isArabic ? 'row-reverse' : 'row' }}>

                <View style={styles.textContainer}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: props.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.ranchNumber)} </Text>
                </View>

                <View style={styles.space} />

                <View style={{ flex: 0.6, justifyContent: "center" }}>
                    <TextInputComponent
                        style={{
                            height: '70%', textAlign: props.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                        }}
                        isArabic={props.isArabic}
                        value={props.value}
                        maxLength={props.maxLength}
                        multiline={props.isMultiline}
                        numberOfLines={props.numberOfLines}
                        placeholder={''}
                        keyboardType={props.keyboardType}
                        onChangeText={props.onChange}
                        onChange={(val: string) => {
                            adhocTaskRanchdetailsDraft.setRanchNo(val);
                        }}
                    />
                </View>
            </View>
            {/* <View style={{ flex: 0.05 }} />
            <View style={{ flex: 1, flexDirection: props.isArabic ? 'row-reverse' : 'row' }}>

                <View style={styles.textContainer}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: props.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.farmNumber)} </Text>
                </View>

                <View style={styles.space} />

                <View style={{ flex: 0.6, justifyContent: "center" }}>
                    <TextInputComponent
                        style={{
                            height: '70%', textAlign: props.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                        }}
                        isArabic={props.isArabic}
                        value={props.value}
                        maxLength={props.maxLength}
                        multiline={props.isMultiline}
                        numberOfLines={props.numberOfLines}
                        placeholder={''}
                        keyboardType={props.keyboardType}
                        onChangeText={props.onChange}
                        onChange={(val: string) => {
                            adhocTaskRanchdetailsDraft.setFarmNo(val);
                        }}
                    />
                </View>
            </View>
            <View style={{ flex: 0.05 }} />

            <View style={{ flex: 1, flexDirection: props.isArabic ? 'row-reverse' : 'row' }}>

                <View style={styles.textContainer}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: props.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.marketCardNumber)} </Text>
                </View>

                <View style={styles.space} />

                <View style={{ flex: 0.6, justifyContent: "center" }}>
                    <TextInputComponent
                        style={{
                            height: '70%', textAlign: props.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                        }}
                        isArabic={props.isArabic}
                        value={props.value}
                        maxLength={props.maxLength}
                        multiline={props.isMultiline}
                        numberOfLines={props.numberOfLines}
                        placeholder={''}
                        keyboardType={props.keyboardType}
                        onChangeText={props.onChange}
                        onChange={(val: string) => {
                            adhocTaskRanchdetailsDraft.setMarketNo(val);
                        }}
                    />
                </View>
            </View>
            <View style={{ flex: 0.05 }} />
            <View style={{ flex: 1, flexDirection: props.isArabic ? 'row-reverse' : 'row' }}>

                <View style={styles.textContainer}>
                    <Text style={{ color: fontColor.TitleColor, fontSize: 12, textAlign: props.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.agricultureCardNumber)} </Text>
                </View>

                <View style={styles.space} />

                <View style={{ flex: 0.6, justifyContent: "center" }}>
                    <TextInputComponent
                        style={{
                            height: '70%', textAlign: props.isArabic ? 'center' : 'center', alignSelf: 'center', width: '100%', color: fontColor.TextBoxTitleColor,
                            fontSize: 12, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                        }}
                        isArabic={props.isArabic}
                        value={props.value}
                        maxLength={props.maxLength}
                        multiline={props.isMultiline}
                        numberOfLines={props.numberOfLines}
                        placeholder={''}
                        keyboardType={props.keyboardType}
                        onChangeText={props.onChange}
                        onChange={(val: string) => {
                            adhocTaskRanchdetailsDraft.setAgriCardNo(val);
                        }}
                    />
                </View>
            </View> */}
            <View style={{ flex: 0.05 }} />

            <View style={{ flex: 0.2 }} />
            <View style={{ height: "25%", flexDirection: props.isArabic ? 'row-reverse' : 'row', justifyContent: 'center', width: '80%', alignSelf: 'center' }}>
                <View style={{ flex: 0.5 }} />
                <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                    <ButtonComponent
                        style={{
                            height: '70%', width: '100%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center'
                        }}
                        isArabic={props.isArabic}
                        buttonClick={() => {
                            // NavigationService.navigate('AdhocEstablishment')
                            // AdhocTaskVehicleDraft.callToSearchByVehicleService()
                            if ((adhocTaskRanchdetailsDraft.getFarmNo() != "" || adhocTaskRanchdetailsDraft.getMarketNo() != ""
                                || adhocTaskRanchdetailsDraft.getAgriCardNo() != "" || adhocTaskRanchdetailsDraft.getRanchNo() != "")) {
                                adhocTaskRanchdetailsDraft.callToSearchByRanchdetailsService()
                            } else {
                                //    if (adhocTaskEstablishmentDraft.tradeLicenseHistoryResponse == '') {
                                //        Alert.alert("", "Atleast fill one value to search")
                                //    }
                                Alert.alert("", "Atleast fill one value to search")

                            }
                        }}
                        textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                        buttonText={(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.search)}
                    />
                </View>
                {/*       <View style={{ flex: 0.2 }} />
                <View style={{ flex: 2, flexDirection: 'row', height: '80%' }}>
                    <ButtonComponent
                        style={{
                            height: '70%', width: '100%', backgroundColor: fontColor.ButtonBoxColor, borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', textAlign: 'center'
                        }}
                        isArabic={props.isArabic}
                        buttonClick={() => { props.buttonClick }}
                        textstyle={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                        buttonText={(Strings[props.isArabic ? 'ar' : 'en'].adhocTask.cancel)}
                    />
                </View> */}
                <View style={{ flex: 0.5 }} />
            </View>


        </View>
    )
}

const styles = StyleSheet.create({
    containter: {
        flex: 1

    },
    fixed: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    TextInputContainer: {
        flex: 0.6,
        justifyContent: "center",
        alignSelf: 'center',

    },
    space: {
        flex: 0.1,

    },

    textContainer: {
        flex: 0.4,
        justifyContent: 'center'
    },
    commentTextContainer: {
        flex: 0.2,
        justifyContent: 'center'
    },
    text: {
        fontSize: 12,
        textAlign: 'center',
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        //fontFamily: fontFamily.textFontFamily
    },
});


export default observer(AdhocRanchComponent);
