import React, { useState, useContext, useEffect } from 'react'
import {
    FlatList,
    View,
    Image,
    TouchableOpacity,
    Text,
    Dimensions,
    ScrollView,
    SectionList,
    StyleSheet
} from 'react-native';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import TextInputComponent from '../../components/TextInputComponent';
import { useMemo } from 'react';
import {
    Menu,
    MenuProvider,
    MenuOptions,
    MenuTrigger,
    renderers,
} from 'react-native-popup-menu';
import { RootStoreModel } from '../../store/rootStore';
import useInject from "../../hooks/useInject";
import { RealmController } from '../../database/RealmController';
import LoginSchema from '../../database/LoginSchema';


// get hight and width
const { Popover } = renderers
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
let realm = RealmController.getRealmInstance();

// imports
import Accordion from 'react-native-collapsible/Accordion';
import TextComponent from '../TextComponent';
import CheckListComponent from '../CheckListComponent';
import { fontFamily, fontColor } from '../../config/config';
import ButtonComponent from '../ButtonComponent';
import AlertComponentForPesticides from '../AlertComponentForPesticides'
interface Props {
    onDashClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onNAClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onNIClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onScoreImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onGraceImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onCommentImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onAttachmentImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onRegulationClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onInfoImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    onDescImageClick: (item: any, index: number, activeSections: number, indx: number) => void,
    scrolltoQuetionNumber?: (index: number, indx: number) => void,
    showPesticide: () => void,
    showBanned: () => void,
    heightOfView?: (index: number, indx: number) => void,
    isArabic: boolean,
    data: any
}
const AccordionComponent = (props: Props) => {
    let loginData = RealmController.getLoginData(realm, LoginSchema.name);
    loginData = loginData['0'] ? loginData['0'] : {};
    const [activeSections, setSection] = useState([0]);
    const [listData, setListData] = useState([props.data]);
    const [InspectorType, setInspectorType] = useState(loginData.InspectionArea);

    const [activeSubSections, setSubSection] = useState([0]);
    const context = useContext(Context);


    const mapStore = (rootStore: RootStoreModel) => ({
        myTasksDraft: rootStore.myTasksModel
    })


    const { myTasksDraft } = useInject(mapStore)

    useEffect(() => {
        //setListData(props.data)
        sectionCount()
    }, [props.data]);
    const renderAccordionHeader = (content: any, index: any, isActive: any) => {
        return (
            <View style={{ minHeight: HEIGHT * 0.04, height: 'auto', backgroundColor: '#abcfbf', width: '95%', padding: 5, alignSelf: 'center', marginBottom: 5, borderRadius: 22 }}>


                <View style={{ minHeight: HEIGHT * 0.04, height: 'auto', backgroundColor: '#abcfbf', flexDirection: props.isArabic ? 'row-reverse' : 'row', width: '90%', padding: 5, alignSelf: 'center', marginBottom: 5, borderRadius: 22 }}>
                    <View style={{ flex: 8.4, justifyContent: 'center', alignItems: 'flex-start' }}>
                        <TextComponent
                            textStyle={{ color: '#5c666f', textAlign: 'left', fontSize: 12, fontFamily: fontFamily.tittleFontFamily, fontWeight: 'bold' }}
                            label={content?.title}
                        />
                    </View>

                    <View style={{ flex: 0.1 }} />
                    <View style={{ flex: 1.5, justifyContent: 'center', alignItems: 'center', height: 40, }}>
                        {
                            isActive ?
                                <Image
                                    source={require("./../../assets/images/startInspection/Grey/Arrow.png")}
                                    style={{ height: 22, width: 22, alignItems: 'flex-end', transform: props.isArabic ? [{ rotate: '90deg' }] : [{ rotate: '90deg' }] }}
                                    resizeMode={'contain'}
                                />
                                :
                                <Image
                                    source={require("./../../assets/images/startInspection/Grey/Arrow.png")}
                                    style={{ height: 22, width: 22, alignItems: 'flex-end', transform: props.isArabic ? [{ rotate: '-180deg' }] : [{ rotate: '0deg' }] }}
                                    resizeMode={'contain'}
                                />
                        }
                    </View>

                </View>
                {/* Added instant violation */}
                <View style={{ flexDirection: context.isArabic ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: '8%' }}>


                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', /* alignItems: 'center', justifyContent: 'center' */ }}>

                        <View style={styles.textContainer}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', /* fontWeight: 'bold', */ fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoparameters)}</Text>
                        </View>

                        <View style={{ justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>: </Text>
                        </View>

                        {/* <View style={styles.space} /> */}

                        <View /* style={styles.textInputContainer} */>
                            <TextInputComponent
                                placeholder={''}
                                style={{
                                   /*  height: '70%', */ textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '70%', color: fontColor.TextBoxTitleColor,
                                    fontSize: 10, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: 'transparent'
                                }}
                                editable={false}
                                value={`${content?.length ? content?.length : '-'}`}
                                onChange={(val) => { }}
                            />
                        </View>
                    </View>

                    <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row', /* alignItems: 'center', justifyContent: 'center' */ }}>

                        {/* <View style={styles.textContainer}>
                            <Text numberOfLines={1} style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left',fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoaparameters)}</Text>
                        </View> */}
                        <View style={styles.textContainer}>
                            <Menu renderer={Popover} rendererProps={{ preferredPlacement: 'bottom' }}>
                                <MenuTrigger style={styles.menuTrigger}>
                                    <Text numberOfLines={1} style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', /* fontWeight: 'bold', */ fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoaparameters)}</Text>

                                </MenuTrigger>
                                <MenuOptions style={styles.menuOptions}>
                                    {/* <MenuOption onSelect={() => { }} > */}
                                    <Text numberOfLines={1} style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', /* fontWeight: 'bold', */ fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoaparameters)}</Text>

                                </MenuOptions>
                            </Menu>
                        </View>

                        <View style={{ justifyContent: 'center' }}>
                            <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>: </Text>
                        </View>
                        {/* <View style={styles.space} /> */}

                        <View >
                            <TextInputComponent
                                placeholder={''}
                                style={{
                                   /*  height: '70%',  */textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '70%', color: fontColor.TextBoxTitleColor,
                                    fontSize: 10, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: 'transparent'
                                }}
                                editable={false}
                                value={`${content?.natest ? content?.natest : '-'}`}
                                onChange={(val) => { }}
                            />

                        </View>
                    </View>

                </View>
                {/* Added instant violation */}

            </View>
        );
    };
    const updateSectionsSub = (activeSections: any) => {
        setSubSection(activeSections.includes(undefined) ? [] : activeSections);
    };

    const sectionCount = () => {
        const objj = props.data?.map((ele: { data: { NAValue: boolean; }[]; title: any; }, index: any) => {

            let length = ele?.data?.length;
            let e = { length: length }
            //  props.data[index].push(e)
            let na = length
            if (ele.title) {
                ele?.data.map((ele2: { NAValue: boolean; }, index: any) => {
                    if (ele2.NAValue === true) {
                        na = na - 1
                    }
                })
                return {
                    ...ele,
                    length: length,
                    natest: na
                }
            }
            setListData(objj)
        })
    }

    const YesNoNA = useMemo(() => {
        let Yes = 0; /* let No = 0;  */
        let NA = 0;
        let ChecklistLength = 0;
        const objj = props.data?.map((ele: { data: { NAValue: boolean; }[]; title: any; }, index: any) => {

            let length = ele?.data?.length;
            let e = { length: length }
            //  props.data[index].push(e)
            let na = length
            if (ele.title) {
                ele?.data.map((ele2: { NAValue: boolean; }, index: any) => {
                    if (ele2.NAValue === true) {
                        na = na - 1
                    }
                })
                return {
                    ...ele,
                    length: length,
                    natest: na
                }
            }
        })
        setListData(objj)

        if (props?.data?.length == 0) {
            return ({ Yes, NA })
        }
        for (let i = 0; i < props?.data?.length; i++) {
            let item = props.data[i];
            for (let y = 0; y < item?.data?.length; y++) {
                ChecklistLength += 1
            }
            // AParam = Yes;
        }
        let AParam = ChecklistLength;
        let evaluatedParam = 0;
        let notEvaluatedParam = 0;
        for (let i = 0; i < props?.data?.length; i++) {
            let item = props.data[i];
            for (let y = 0; y < item?.data?.length; y++) {
                const obj = item.data[y];

                if (obj.Answers == 4 || obj.Answers == 0 || obj.Answers == 2 || obj.Answers == 3 || obj.Answers == 1) {
                    Yes += 1;
                }
                if (obj.NAValue === true) {
                    AParam = AParam - 1;
                }
            }
            if (i == props?.data?.length - 1) {
                return ({ ChecklistLength, NA, AParam })
            }
        }

    }, [props.data])



    const renderAccordionContent = (content: any, index: number, isActive: boolean) => {
        if (isActive) {
            return (
                <View key={content?.title + index} style={{ height: 'auto', width: '100%', padding: '2%' }}>

                    {
                        // content.title == 'COVID-19' ?
                        //     <View style={{ width: '95%', alignSelf: 'center' }}>
                        //         <Accordion
                        //             key={content.title+index}
                        //             activeSections={activeSubSections}
                        //             sections={content.data}
                        //             touchableComponent={TouchableOpacity}
                        //             expandMultiple={false}
                        //             renderHeader={renderAccordionHeader}
                        //             renderContent={renderAccordionContentSub}
                        //             duration={0}
                        //             onChange={updateSectionsSub}
                        //         />

                        //     </View>
                        //     :

                        /* actual accordion code */
                        /*  content?.data.map((item: any, indx: number) => {
 
                             return (
                                 <CheckListComponent
                                     key={content?.title + indx}
                                     onDashClick={(item, index) => props.onDashClick(item, indx, activeSections)}
                                     onNAClick={(item, index) => props.onNAClick(item, indx, activeSections)}
                                     onNIClick={(item, index) => props.onNIClick(item, indx, activeSections)}
                                     onScoreImageClick={(item, index) => { props.onScoreImageClick(item, indx, activeSections) }}
                                     onGraceImageClick={(item, index) => props.onGraceImageClick(item, indx, activeSections)}
                                     onCommentImageClick={(item, index) => props.onCommentImageClick(item, indx, activeSections)}
                                     onInfoImageClick={(item, index) => props.onInfoImageClick(item, indx, activeSections)}
                                     onAttachmentImageClick={(item, index) => props.onAttachmentImageClick(item, indx, activeSections)}
                                     onRegulationClick={(item, index) => props.onRegulationClick(item, indx, activeSections)}
                                     item={item}
                                     isArabic={props.isArabic}
                                     index={indx}
                                 />
                             );
                         })  */

                        /* actual accordion code */


                        <FlatList
                            style={{ width: '100%', flexGrow: 0 }}
                            contentContainerStyle={{ padding: '2%' }}
                            data={content.data/* .slice(0,20) */}
                            initialNumToRender={100}
                            // maxToRenderPerBatch={10}
                            refreshing={false}
                            renderItem={({ item, index }) =>
                                <CheckListComponent
                                    key={content?.title + index}
                                    onDashClick={(item, index) => props.onDashClick(item, index, activeSections)}
                                    onNAClick={(item, index) => props.onNAClick(item, index, activeSections)}
                                    onNIClick={(item, index) => props.onNIClick(item, index, activeSections)}
                                    onScoreImageClick={(item, index) => { props.onScoreImageClick(item, index, activeSections) }}
                                    onGraceImageClick={(item, index) => props.onGraceImageClick(item, index, activeSections)}
                                    onCommentImageClick={(item, index) => props.onCommentImageClick(item, index, activeSections)}
                                    onInfoImageClick={(item, index) => props.onInfoImageClick(item, index, activeSections)}
                                    onAttachmentImageClick={(item, index) => props.onAttachmentImageClick(item, index, activeSections)}
                                    onRegulationClick={(item, index) => props.onRegulationClick(item, index, activeSections)}
                                    item={item}
                                    isArabic={props.isArabic}
                                    index={index}
                                />
                            }
                        />
                    }
                </View>
            );
        }
    }

    const renderAccordionContentSub = (content: any, index: number, isActive: boolean) => {
        if (isActive) {
            return (
                <View key={content?.title + index} style={{ height: 'auto', width: '100%', padding: '2%' }}>
                    {
                        content.data ?
                            content?.data.map((item: any, index: number) => {
                                return (
                                    <CheckListComponent
                                        key={content?.title + index}
                                        onDashClick={(item, index) => props.onDashClick(item, index, 0, activeSubSections)}
                                        onNAClick={(item, index) => props.onNAClick(item, index, 0, activeSubSections)}
                                        onNIClick={(item, index) => props.onNIClick(item, index, 0, activeSubSections)}
                                        onScoreImageClick={(item, index) => props.onScoreImageClick(item, index, 0, activeSubSections)}
                                        onGraceImageClick={(item, index) => props.onGraceImageClick(item, index, 0, activeSubSections)}
                                        onCommentImageClick={(item, index) => props.onCommentImageClick(item, index, 0, activeSubSections)}
                                        onInfoImageClick={(item, index) => props.onInfoImageClick(item, index, 0, activeSubSections)}
                                        onAttachmentImageClick={(item, index) => props.onAttachmentImageClick(item, index, 0, activeSubSections)}
                                        onRegulationClick={(item, index) => props.onRegulationClick(item, index, 0, activeSubSections)}
                                        // heightOfView={(height) => { props.heightOfView(height) }}
                                        onDescImageClick={(item, index) => props.onDescImageClick(item, index, 0, activeSubSections)}
                                        // scrolltoQuetionNumber={props.scrolltoQuetionNumber}
                                        item={item}
                                        isArabic={props.isArabic}
                                        index={index} />
                                );
                            })
                            :
                            null
                    }
                    {/* <FlatList
                        style={{ width: '100%' }}
                        contentContainerStyle={{ padding: '2%' }}
                        data={content.data}
                        // initialNumToRender={4}
                        // renderItem={({ index, item }) =>

                        // }
                        renderItem={renderCheckListForEachHeadeSection}
                    /> */}
                </View>
            );
        }
    }

    const updateSections = (activeSections: any) => {
        setSection(activeSections.includes(undefined) ? [] : activeSections);
    };

    return (
        <View style={{ width: '100%' }}>


            {/* Added instant violation */}
            <View style={{ flex: 0.9, width: '90%', alignSelf: 'center', paddingBottom: 20 }}>
                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                    <View style={styles.textContainer}>
                        <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoparameters)}</Text>
                    </View>

                    <View style={{ justifyContent: 'center' }}>
                        <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>: </Text>
                    </View>

                    <View style={styles.space} />

                    <View style={styles.textInputContainer}>
                        <TextInputComponent
                            placeholder={''}
                            style={{
                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '70%', color: fontColor.TextBoxTitleColor,
                                fontSize: 10, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                            }}
                            editable={false}
                            value={`${YesNoNA?.ChecklistLength}`}
                            onChange={(val) => { }}
                        />

                    </View>
                </View>

                <View style={{ flex: 0.2 }} />

                <View style={{ flex: 1, flexDirection: context.isArabic ? 'row-reverse' : 'row' }}>

                    <View style={styles.textContainer}>
                        <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[context.isArabic ? 'ar' : 'en'].startInspection.tnoaparameters)}</Text>
                    </View>

                    <View style={{ justifyContent: 'center' }}>
                        <Text style={{ color: fontColor.TitleColor, fontSize: 11, textAlign: context.isArabic ? 'right' : 'left', fontWeight: 'bold', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>: </Text>
                    </View>

                    <View style={styles.space} />

                    <View style={styles.textInputContainer}>
                        <TextInputComponent
                            placeholder={''}
                            style={{
                                height: '70%', textAlign: context.isArabic ? 'center' : 'center', alignSelf: 'center', width: '70%', color: fontColor.TextBoxTitleColor,
                                fontSize: 10, fontFamily: fontFamily.textFontFamily, padding: 4, borderRadius: 6, backgroundColor: fontColor.TextInputBoxColor
                            }}
                            editable={false}
                            value={`${YesNoNA?.AParam}`}
                            onChange={(val) => { }}
                        />

                    </View>
                </View>
                {(InspectorType == 'Agriculture Inspector') &&
                    <>
                        <Text style={{ textAlign: 'center', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 16, fontWeight: 'bold', color: 'red', textDecorationLine: 'underline' }}>
                            {(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.pesticideinfo)}
                        </Text>
                        <View style={{ marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>

                            <View style={{ flexDirection: 'row', marginHorizontal: 10 }}>
                                <ButtonComponent
                                    style={{
                                        height: '50%', width: '45%', backgroundColor: fontColor.ButtonBoxColor,
                                        borderRadius: 8, margin: 10, padding: 5, alignSelf: 'center', justifyContent: 'center', alignItems: 'center',
                                        textAlign: 'center',
                                    }}
                                    isArabic={context.isArabic}
                                    buttonClick={async () => {

                                        // callToGetBA();
                                        myTasksDraft.setIsAlertApplicableToCurrentEst(false)
                                        myTasksDraft.setTaskSubmited(false);


                                        await myTasksDraft.callToGetPesticides();
                                        props.showBanned();

                                    }}
                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.banned)}
                                />
                                <ButtonComponent
                                    style={{
                                        height: '50%', width: '45%', backgroundColor: fontColor.ButtonBoxColor,
                                        borderRadius: 8, alignSelf: 'center', padding: 5, justifyContent: 'center', alignItems: 'center',
                                        textAlign: 'center',
                                    }}
                                    isArabic={context.isArabic}
                                    buttonClick={async () => {

                                        // callToGetBA();
                                        myTasksDraft.setIsAlertApplicableToCurrentEst(false)
                                        myTasksDraft.setTaskSubmited(false);


                                        await myTasksDraft.callToGetPesticides();
                                        props.showPesticide();

                                    }}
                                    textstyle={{ textAlign: 'center', fontFamily: context.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily, fontSize: 12, fontWeight: 'bold', color: fontColor.white }}
                                    buttonText={(Strings[context.isArabic ? 'ar' : 'en'].inspectionDetails.restricted)}
                                />
                            </View>
                        </View>
                    </>
                }
                <View style={{ flex: 0.2 }} />

                {/* <View style={{ flex: 0.4 }} /> */}



            </View>

            {/* Added instant violation */}


            <Accordion
                activeSections={activeSections}
                sections={listData}
                touchableComponent={TouchableOpacity}
                expandMultiple={false}
                renderHeader={renderAccordionHeader}
                renderContent={renderAccordionContent}
                duration={0}
                onChange={updateSections}
            />
        </View>
    );

}

export default AccordionComponent

const styles = StyleSheet.create({
    textModal: {
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignSelf: 'center',
        flexDirection: 'column',
        position: 'absolute',
        // height: HEIGHT * 0.50,
        width: WIDTH * 0.85,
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
        // transform: [{ rotate: '45deg' }]
    },
    menuOptions: {
        padding: 10,
    },
    menuTrigger: {
        padding: 5,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    space: {
        flex: 0.0,
    },
    textInputContainer: {
        flex: 0.5,
        justifyContent: "center"
    },
});