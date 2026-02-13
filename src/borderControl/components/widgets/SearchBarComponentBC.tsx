// Import native modules
import { observer } from 'mobx-react';
import React, { useContext, useEffect, useState } from 'react';
import Strings from '../../../config/strings';
import { Context } from '../../../utils/Context';
import TextInputComponentBC from './TextInputComponentBC';
import { Image, TouchableOpacity } from 'react-native';

// Import styles
import { styles } from '../../styles/commonStyles';

interface Props {
    searchText?: string;
    onSearchChange?: any;
    placeholder?: any;
    onBarCodePressed?: any;
    isBarCodeShown?: boolean;
};

const SearchBarComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [searchTextValue, setSearchTextValue] = useState(props?.searchText);

    useEffect(() => {
        if (props?.searchText) {
            setSearchTextValue(props?.searchText || '');
            props?.onSearchChange && props?.onSearchChange(props?.searchText);
        }
    }, [props?.searchText]);


    const onChangeSearch = (text: string) => {
        setSearchTextValue(text);
        props?.onSearchChange && props?.onSearchChange(text);
    }

    const renderBarCodeView = () => {
        return (
            <TouchableOpacity
                onPress={props?.onBarCodePressed}
                style={context?.isArabic ? styles.searchBarCodeAr : styles.searchBarCode}>
                <Image
                    resizeMode="contain"
                    source={require("../../../assets/images/scan.png")}
                    style={{ height: 20, width: 20, transform: [{ rotateY: context.isArabic ? '180deg' : '0deg' }] }} />
            </TouchableOpacity>
        )
    }

    return (
        <>
            <TextInputComponentBC
                value={searchTextValue}
                onTextChange={onChangeSearch}
                placeholder={props.placeholder || Strings[chosenLanguage].productDetailsBC.search}
                startAccessory={require('../../../assets/images/login/search.png')}
                style={props?.isBarCodeShown ? context?.isArabic ? { paddingStart: 40 } : { paddingEnd: 40 } : {}}
                editable
            />
            {props?.isBarCodeShown ? renderBarCodeView() : null}
        </>
    )
}
export default observer(SearchBarComponentBC);