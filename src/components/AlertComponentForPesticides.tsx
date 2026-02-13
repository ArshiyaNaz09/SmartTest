import React, { Component, useState, useContext, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
    FlatList,
    ScrollView,
    Alert,
    Modal,
    PermissionsAndroid
} from 'react-native';

// get hight and width
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;

// imports
import { fontFamily, fontColor, checkListData } from '../config/config';
import * as Animatable from 'react-native-animatable';
import Accordion from 'react-native-collapsible/Accordion';
import { Context } from '../utils/Context';
import TextComponent from './TextComponent';
import SearchComponent from './SearchComponent';
import ButtonComponent from './ButtonComponent';
import ButtonComponentAlert from './ButtonComponentAlert';
import TextInputComponent from './TextInputComponent';
import Strings from '../config/strings';
import useInject from "../hooks/useInject";
import { RootStoreModel } from '../store/rootStore';
import { writeFile, readFile, readFileAssets, DownloadDirectoryPath } from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';

const AlertComponentForPesticides = (props: any) => {

    const context = useContext(Context);

    const [activeSections, setSection] = useState([0]);
    const [btnClick, setBtnClick] = useState({ yesClick: false, noClick: false });
    const [Sections, setSections] = useState(Array())
    const [pesticides, setpesticides] = useState(Array())
    const [pesticides2, setpesticides2] = useState(Array())
    const [pesticidesFinal, setpesticidesFinal] = useState(Array())

    const [Item, setItem] = useState(Object())
    const [visible, setVisible] = useState(false)
    const [attachmentVisible, setAttachmentVisible] = useState(false)
    const [searchText, setSearchText] = useState('');

    const updateSections = (activeSections: any) => {
        setSection(activeSections.includes(undefined) ? [] : activeSections);
    };

    // const Sections = [{ alertNumber: 'Alert Number 1-67645545645' }, { alertNumber: 'Alert Number 1-67645545645' }, { alertNumber: 'Alert Number 1-67645545645' }]

    const mapStore = (rootStore: RootStoreModel) => ({ myTasksDraft: rootStore.myTasksModel, foodalertDraft: rootStore.foodAlertsModel })
    const { myTasksDraft, foodalertDraft } = useInject(mapStore);

    useEffect(() => {

        if (myTasksDraft.getMyPesticidesResponse()) {
            setpesticidesFinal(JSON.parse(myTasksDraft.getMyPesticidesResponse()));
            setpesticides(JSON.parse(myTasksDraft.getMyPesticidesResponse()));
        }
    }, [myTasksDraft.getMyPesticidesResponse()])

    const cancelAlert = () => {
        console.log('test_cancel',);
        props.closePestModal();
    }

    const onChangeSearch = (str: string) => {
        if (str && (str != '')) {
            let temp = [];
            // alert(str)  FarmAgriCard
            str = str != "" ? str.toLowerCase() : "";
            let currentPesticides = [...pesticidesFinal];

            temp = currentPesticides.filter((item) => {

                item.B = item.B ? item.B : '';
                item.C = item.C ? item.C : '';
                item.D = item.D ? item.D : '';


                if ((item.B.toString().toLowerCase().indexOf(str) > -1)
                    || (item.C.toString().toLowerCase().indexOf(str) > -1)
                    || (item.D.toString().toLowerCase().indexOf(str) > -1)

                ) {
                    return item;
                }
            });

            setpesticides(temp);
        }
        else {
            let temp = pesticides;
            if (temp.length) {
                setpesticides(pesticides);
            }
        }
    }
    const renderAttachmentData = (item: any, index: number) => {

        return (
            <View
                style={{ flex: 0.7, minHeight: HEIGHT * 0.07, width: '95%', alignSelf: 'center' }}>
                <View style={[{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }]}>
                    <Text style={{ flex: 1, flexWrap: 'wrap', color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{item.B}</Text>
                    <Text style={{ flex: 1, flexWrap: 'wrap', color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{item.C}</Text>
                    <Text style={{ flex: 1, flexWrap: 'wrap', color: fontColor.TitleColor, fontSize: 12, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: fontFamily.textFontFamily }}>{item.D}</Text>
                </View>
            </View >
        );
    }

    return (

        <View style={{ height: HEIGHT * 1, width: WIDTH * 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', zIndex: 8, alignItems: 'center', position: 'absolute', ...StyleSheet.absoluteFillObject }}>

            <Modal
                visible={visible}
                transparent={true}
            >
                <TouchableOpacity onPress={() => setVisible(false)} style={{ height: HEIGHT * 1, width: WIDTH * 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', zIndex: 8, borderRadius: 20, alignItems: 'center', }}>

                    <Animatable.View duration={200} animation='zoomIn' style={[styles.textModal, { height: props.showCommentInput ? HEIGHT * 0.23 : HEIGHT * 0.50 }]}>

                        <View style={{ height: HEIGHT * 0.05, width: '100%', justifyContent: 'center', backgroundColor: '#abcfbf', borderTopStartRadius: 6, borderTopRightRadius: 6 }}>

                            <View style={{ flex: 1, justifyContent: 'center' }}>
                                <TextComponent
                                    textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                                    label={Strings[context.isArabic ? 'ar' : 'en'].foodAlerts.pesticidesAlerts}
                                />
                            </View>

                        </View>

                        <View style={{ height: HEIGHT * 0.02 }} />

                        {/* <FlatList
                            data={(Item.ProductList && Item.ProductList.ProductAlert) ? Item.ProductList.ProductAlert : []}
                            ItemSeparatorComponent={() => {
                                return (<View style={{ height: 1, backgroundColor: '#5c666f' }} />);
                            }}
                            renderItem={({ item, index }) => {
                                return (
                                    renderScoreData(item, index)
                                )
                            }}
                            ListEmptyComponent={() => <TextComponent
                                textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                                label={"No Data"}
                            />}
                        /> */}
                    </Animatable.View>

                </TouchableOpacity>

            </Modal>


            <Modal
                visible={attachmentVisible}
                transparent={true}
            >
                <TouchableOpacity onPress={() => {

                    setAttachmentVisible(false)
                }}
                    style={{ height: HEIGHT * 1, width: WIDTH * 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', zIndex: 8, borderRadius: 20, alignItems: 'center', }}>

                    <Animatable.View duration={200} animation='zoomIn' style={[styles.textModal, { height: props.showCommentInput ? HEIGHT * 0.23 : HEIGHT * 0.50 }]}>

                        <View style={{ height: HEIGHT * 0.05, width: '100%', justifyContent: 'center', backgroundColor: '#abcfbf', borderTopStartRadius: 6, borderTopRightRadius: 6 }}>

                            <View style={{ flex: 1, justifyContent: 'center' }}>
                                <TextComponent
                                    textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                                    label={Strings[context.isArabic ? 'ar' : 'en'].foodAlerts.pesticidesAlerts}
                                />
                            </View>

                        </View>

                        <View style={{ height: HEIGHT * 0.02 }} />


                    </Animatable.View>

                </TouchableOpacity>

            </Modal>


            <Animatable.View animation='zoomIn' style={[styles.textModal, { height: HEIGHT * 0.9 }]}>

                <View style={{ height: HEIGHT * 0.05, width: '100%', justifyContent: 'center', backgroundColor: '#abcfbf', borderTopStartRadius: 6, borderTopRightRadius: 6 }}>

                    <View style={{ flex: 9, justifyContent: 'center' }}>
                        <TextComponent
                            textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                            label={Strings[context.isArabic ? 'ar' : 'en'].foodAlerts.pesticidesAlerts}
                        />
                    </View>

                </View>

                <View style={{ height: HEIGHT * 0.02 }} />

                <ScrollView>
                    <View style={{ flex: 1, marginBottom: 20, width: '85%', alignSelf: 'center' }}>
                        <SearchComponent isArabic={context.isArabic}
                            onChangeSearch={(val: string) => {
                                // if (sortType == 'Inspection') {
                                //     onChangeInspectionSearch(val)
                                // } else {
                                //     onChangeSearch(val)
                                // }
                                onChangeSearch(val)
                                setSearchText(val)
                            }} />
                    </View>
                    <FlatList
                        data={pesticides ? pesticides : []}
                        ItemSeparatorComponent={() => {
                            return (<View style={{ height: 1, backgroundColor: '#5c666f' }} />);
                        }}
                        renderItem={({ item, index }) => {
                            return (
                                renderAttachmentData(item, index)
                            )
                        }}
                        ListEmptyComponent={() => <TextComponent
                            textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 14, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'normal' }}
                            label={"No Data"}
                        />}
                    />

                </ScrollView>

                <View style={{ height: HEIGHT * 0.05, width: '100%', justifyContent: 'center', borderTopStartRadius: 6, borderTopRightRadius: 6 }}>

                    <View style={[styles.textInputContainer, { flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }]}>

                        {<ButtonComponent
                            style={{
                                height: '100%', width: '35%', backgroundColor: '#8dc43e',
                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                textAlign: 'center'
                            }}
                            isArabic={context.isArabic}
                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].productDetailsBC.close)}
                            buttonClick={() => {
                                cancelAlert()

                            }}
                        />}

                        <View style={{ flex: 0.05 }} />

                        {/* <ButtonComponent
                            style={{
                                height: '100%', width: '35%', backgroundColor: '#f6565a',
                                borderRadius: 8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                textAlign: 'center'
                            }}
                            buttonClick={() => {
                                // if (!btnClick.yesClick && !btnClick.noClick) {
                                //     Alert.alert('Please Answer All Food Alerts')
                                // }
                                // else {
                                myTasksDraft.callToFoodAlert('', Sections)

                                myTasksDraft.setIsAlertApplicableNoToCurrentEst(true)
                                myTasksDraft.setIsAlertApplicableToCurrentEst(false)
                                props.showAlertComponentForFoodAlertSCD(false)
                                // }
                            }}
                            isArabic={context.isArabic}
                            textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                            buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.startInpection)}
                        /> */}

                    </View>

                </View>

                <View style={{ height: HEIGHT * 0.02 }} />

            </Animatable.View>

        </View>
    );
}

const styles = StyleSheet.create({

    textContainer: {
        flex: 0.4,
        justifyContent: 'center'
    },
    space: {
        flex: 0.0,
    },
    textInputContainer: {
        flex: 0.6,
        justifyContent: "center"
    },
    textModal: {
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        position: 'absolute',
        // height: HEIGHT * 0.50,
        width: WIDTH * 0.9,
        // borderRadius: 15,
        //marginTop: 200,
        // backgroundColor: '#003a5d',
        backgroundColor: 'white',
        borderRadius: 5,
        zIndex: 8
    },
    alerttext: {
        fontSize: 18,
        paddingTop: '5%',
        paddingRight: '5%',
        paddingLeft: '5%',
        paddingBottom: '5%',
        // textAlign: 'justify',
        // marginBottom: '5%',
        fontWeight: 'bold',
        color: 'white'
    },
    confirmMsg: {
        paddingTop: '5%',
        paddingRight: '5%',
        paddingLeft: '5%',
        paddingBottom: '5%',
        fontSize: 15,
        color: 'black',
    },
    text: {
        fontSize: 12,
        textAlign: 'center',
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        //fontFamily: fontFamily.textFontFamily
    },
    buttonOkText: {
        justifyContent: 'center',
        alignItems: 'flex-end',
        fontSize: 17
    }
});

export default AlertComponentForPesticides;