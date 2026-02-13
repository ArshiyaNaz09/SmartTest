import React, { Component, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
    Modal,
    ScrollView
} from 'react-native';

// get hight and width
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;

// imports
import * as Animatable from 'react-native-animatable';
import TextInputWithLabelComponent from '../TextInputWithLabelComponent';
import TextComponent from '../TextComponent';

const AlertComponentForInformation = (props: any) => {

    const cancelAlert = () => {
        props.closeAlert();
    }

    return (
        <Modal
            visible={true}
            transparent={true}
        >
            <View style={styles.fieldContainer}>

                <View /* onPress={cancelAlert} */ style={{ height: HEIGHT * 1, width: WIDTH * 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', borderRadius: 20, zIndex: 8, alignItems: 'center' }}>
                    <Animatable.View /* duration={200} animation='zoomIn' */ style={[styles.textModal, { height: 'auto', borderRadius: 20, zIndex: 999 }]}>
                        <View style={{ height: 'auto', justifyContent: 'center', borderTopLeftRadius: 20, borderTopRightRadius: 20, borderRadius: 20 }}>
                            <View style={{ height: HEIGHT * 0.06, backgroundColor: "#abcfbf", flexDirection: 'row', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                                <View style={{ flex: 9, justifyContent: 'center', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                                    <TextComponent
                                        textStyle={[styles.alerttext, { color: '#5c666f', fontStyle: 'italic', textAlign: 'left', fontSize: 13, fontWeight: 'normal' }]}
                                        label={props.title}
                                    />
                                </View>
                                <TouchableOpacity
                                    onPress={cancelAlert}
                                    style={{ flex: 1, justifyContent: 'center' }}>
                                    <Image
                                        resizeMode="contain"
                                        source={require("./../../assets/images/alert_images/close.png")}
                                        style={{ height: '80%', width: '80%' }} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.field}>
                                <ScrollView /* contentContainerStyle={styles.field} */>

                                    <View style={{ height: 'auto', justifyContent: 'center' }}>
                                        {/* <ScrollView contentContainerStyle={styles.field}> */}
                                        <TextComponent
                                            numberOfLines={305}
                                            textStyle={[styles.confirmMsg, { color: '#5c666f', textAlign: 'left', fontSize: 13, fontWeight: 'normal' }]}
                                            label={props.message}
                                        />
                                        {/* </ScrollView> */}
                                    </View>
                                </ScrollView>
                            </View>


                        </View>

                    </Animatable.View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    fieldContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        // borderColor:'red',
        // borderWidth:1
    },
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
    field: {
        /*  marginTop: 'auto',
         justifyContent: 'flex-end',
         alignItems: 'flex-end',
         flexDirection: 'column', */
        maxHeight: 400,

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
    buttonOkText: {
        justifyContent: 'center',
        alignItems: 'flex-end',
        fontSize: 17
    }
});

export default AlertComponentForInformation;