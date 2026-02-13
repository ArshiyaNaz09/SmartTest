

import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    Image,
    StyleSheet,
    Alert, Text, ToastAndroid
} from 'react-native';

//import { SearchBar } from 'react-native-elements';
import NavigationService from '../services/NavigationService';
import useInject from "../hooks/useInject"
import { RootStoreModel } from "../store/rootStore"
//import strings from './../config/strings';
let realm = RealmController.getRealmInstance();
import { RealmController } from '../database/RealmController';
import Strings from '../config/strings';
import { Context } from '../utils/Context';
import { fontFamily, routeNames } from '../config/config';
import { useDebouncedCallback } from 'use-debounce';

const SearchComponent = (props: any) => {

    const context = useContext(Context);

    const mapStore3 = (rootStore: RootStoreModel) => ({ loginDraft: rootStore.loginModel })
    const { loginDraft } = useInject(mapStore3)
    const [searchText, setSearchText] = useState('');

    const setData = (text: string) => {     
        setSearchText(text)
        debounced(text)
    }

    const debounced = useDebouncedCallback(
        (value) => {
            props?.onChangeSearch(value);
        },
        1500
    );

    useEffect(() => {
        if (props?.isReloadTask) {
            setSearchText("");
        }
    }, [props?.reloadTasks])


    useEffect(() => {
        if (props.searchText != '') {
            setSearchText(props.searchText)
        }
    }, [loginDraft.searchText]);


    {/* BORDER CONTROL CHANGES */ }
    // To show Barcode Scanner in the text component

    const onProductEnquiryPress = () => {
        NavigationService.navigate(routeNames?.InspectionProductEnquiryBC);
    }

    const renderProductEnquiry = () => {
        if (props?.isDashBoardSearch) {
            return (
                <TouchableOpacity onPress={onProductEnquiryPress}
                    style={styles.productEnquiryButton}>
                    <Image
                        resizeMode="contain"
                        source={require("../assets/images/scan.png")}
                        style={[styles.productEnquiryIcon, { transform: [{ rotateY: context.isArabic ? '180deg' : '0deg' }] }]} />
                </TouchableOpacity>
            )
        }
        return null;
    }
    {/* BORDER CONTROL CHANGES */ }

    return (

        //'rgba(255,255,255,0.9)'
        <View style={{ flex: 0.7, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', width: '92%', flexDirection: context.isArabic ? 'row-reverse' : 'row', borderRadius: 4, borderWidth: 0.8, borderColor: '#ee3e43' }}>

            <TouchableOpacity
                onPress={() => {
                    props.onChangeSearch(searchText);
                }}
                style={{ flex: 0.8, height: '70%', borderRadius: 15, justifyContent: 'center', alignItems: 'center' }}>
                <Image
                    resizeMode="contain"
                    source={require("./../assets/images/login/search.png")}
                    style={{ height: 20, width: 20, transform: [{ rotateY: context.isArabic ? '180deg' : '0deg' }] }} />
            </TouchableOpacity>

            <TextInput
                style={{ flex: 5, height: '80%', padding: '1%', textAlign: context.isArabic ? 'right' : 'left', fontStyle: 'normal', fontSize: 14, color: 'black', fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}
                onChangeText={(text: any) => { setData(text) }}
                placeholder={(Strings[props.isArabic ? 'ar' : 'en'].dashboard.search)}
                placeholderTextColor={'#a6ccb8'}
                value={searchText}
            />

            {/* BORDER CONTROL CHANGES */}

            {renderProductEnquiry()}

            {/* BORDER CONTROL CHANGES */}

            {/* <TouchableOpacity
                onPress={() => {
                    if (searchText != '' && props.onChangeSearch) {
                        props.onChangeSearch(searchText);
                        // setSearchText('');
                    }
                    else {
                        ToastAndroid.show(Strings[props.isArabic ? 'ar' : 'en'].dashboard.pleaseEnterText, 1000);
                    }
                }}
                style={{ flex: 1.5, backgroundColor: '#ee3e43', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12, fontFamily: props.isArabic ? fontFamily.arabicTextFontFamily : fontFamily.textFontFamily }}>{(Strings[props.isArabic ? 'ar' : 'en'].action.submit)}</Text>
            </TouchableOpacity> */}

        </View>
    );
}

var styles = StyleSheet.create({
    linearGradient: {
        flex: 1,
        paddingLeft: 15,
        paddingRight: 15,
        borderRadius: 5,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonText: {
        fontSize: 18,
        fontFamily: 'Gill Sans',
        textAlign: 'center',
        margin: 10,
        color: '#ffffff',
        backgroundColor: 'transparent',
    },
    productEnquiryButton: {
        flex: 0.8,
        height: '70%',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center'
    },
    productEnquiryIcon: {
        height: 20,
        width: 20,
    }
});

export default SearchComponent;