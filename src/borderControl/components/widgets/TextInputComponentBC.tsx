// Import native modules
import React, { useContext } from 'react';

// Import UI components/widgets
import { View, Text, TextInput, Image } from "react-native";
import { Context } from '../../../utils/Context';

// Import styles
import { fontColor } from '../../../config/config';
import { styles } from '../../styles/inputComponentStyles';
import { styles as textStyles } from '../../styles/textStyles';

interface Props {
    label?: string;
    onTextChange?: any;
    style?: any;
    isMultiline?: boolean;
    value?: string;
    maxLength?: number;
    numberOfLines?: number;
    placeholder?: string;
    keyboardType?: any;
    endAccessory?: any;
    startAccessory?: any;
    editable?: boolean;
    onSubmitEditing?: any;
    error?: boolean | string;
}

const TextInputComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const handleTextChange = (text: any) => {
        props?.onTextChange && props.onTextChange(text);
    }

    const handleOnBlur = (text: any) => {
        props?.onSubmitEditing && props.onSubmitEditing(text);
    }

    const renderStartAccessory = () => {
        return (
            <View style={[styles.startAccessoryView, context?.isArabic ? styles.startAccessoryAr : styles.startAccessoryEn]}>
                <Image source={props.startAccessory} style={styles.startAccessoryImage} />
            </View>
        )
    }

    const renderEndAccessory = () => {
        return (
            <View style={[styles.endAccessoryView, context?.isArabic ? styles.endAccessoryAr : styles.endAccessoryEn]}>
                <Text style={styles.endAccessoryText}>{props?.endAccessory}</Text>
            </View>
        )
    }

    return (
        <>
            <View style={[styles.container, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {props?.label ? <Text style={[styles.titleStyle, context?.isArabic ? { ...textStyles.textAlignAr } : { ...textStyles.textAlignEn }]}>{props?.label}</Text> : null}
                {props?.startAccessory ? renderStartAccessory() : null}
                <TextInput
                    textAlign={context?.isArabic ? 'right' : 'left'}
                    style={[{ height: props?.isMultiline ? undefined : 40, minHeight: 40, maxHeight: 60, borderColor: props.error ? fontColor.redBorderColor : fontColor.mildGrey },
                    props?.style, styles.textInputContainer, props?.label ? context?.isArabic ? { marginEnd: 5 } : { marginStart: 5 } : {},
                    !props.editable ? { backgroundColor: fontColor.mildGrey } : { backgroundColor: fontColor.mildGrey },
                    props.endAccessory ? context?.isArabic ? { paddingLeft: 60 } : { paddingRight: 60 } : {},
                    props.startAccessory ? context?.isArabic ? { paddingRight: 40 } : { paddingLeft: 40 } : {}]}
                    value={props?.value}
                    maxLength={props?.maxLength ?? 50}
                    multiline={props?.isMultiline ?? false}
                    numberOfLines={props?.numberOfLines}
                    placeholder={props?.placeholder}
                    keyboardType={props?.keyboardType}
                    placeholderTextColor={fontColor.borderColorCode}
                    onChangeText={(text) => handleTextChange(text)}
                    editable={props.editable}
                    onBlur={(text) => handleOnBlur(text)}
                />
                {props?.endAccessory ? renderEndAccessory() : null}
            </View>
            {props.error ? <Text style={[styles.errorText, context?.isArabic ? {} : { alignSelf: 'flex-end' }]}>{props.error}</Text> : null}
        </>
    )
}
export default TextInputComponentBC;