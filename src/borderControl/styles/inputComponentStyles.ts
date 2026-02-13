import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'space-between',
        flexDirection: 'row',
    },
    titleStyle: {
        fontSize: 12,
        fontFamily: fontFamily.tittleFontFamily,
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        flex: 1,
    },
    textInputContainer: {
        borderRadius: 10,
        fontFamily: fontFamily.textFontFamily,
        fontSize: 12,
        color: fontColor.TitleColor,
        paddingHorizontal: 10,
        // textAlignVertical: 'top',
        flex: 1,
        borderWidth: 1,
    },
    startAccessoryView: {
        position: 'absolute',
        height: 35,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        maxWidth: 40,
        zIndex: 1
    },
    startAccessoryEn: {
        left: 0,
    },
    startAccessoryAr: {
        left: 0
    },
    startAccessoryImage: {
        height: 18,
        width: 18,
        alignSelf: 'center',
        resizeMode: 'contain'
    },
    endAccessoryView: {
        position: 'absolute',
        height: 35,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        top: -2,
        maxWidth: 50
    },
    endAccessoryEn: {
        right: 0,
    },
    endAccessoryAr: {
        right: 0
    },
    endAccessoryText: {
        fontFamily: fontFamily.textFontFamily,
        fontSize: 12,
        color: fontColor.TitleColor,
    },
    errorText: {
        fontSize: 10,
        fontFamily: fontFamily.tittleFontFamily,
        color: fontColor.redBorderColor,
        width: '50%',
    },
    dateInputView: {
        alignItems: 'center',
        justifyContent: 'space-between',
        flexDirection: 'row',
        flex: 1,
        marginStart: 5
    },
    dateInputField: {
        backgroundColor: fontColor.mildGrey,
        borderRadius: 10,
        fontFamily: fontFamily.textFontFamily,
        fontSize: 12,
        color: fontColor.TitleColor,
        paddingHorizontal: 5,
        textAlign: 'center',
        textAlignVertical: 'center',
        flex: 1,
        height: 35,
        borderWidth: 1,
        borderColor: fontColor.mildGrey
    },
    dateInputFieldDisabled: {
        // backgroundColor: fontColor.borderColorCode,
    },
    dateInputMiddleField: {
        flex: 1,
        marginHorizontal: 5
    },
});