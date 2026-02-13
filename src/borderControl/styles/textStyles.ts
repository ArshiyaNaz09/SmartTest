import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    rowDirectionEn: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    rowDirectionAr: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
    },
    textAlignAr: {
        textAlign: 'right'
    },
    textAlignEn: {
        textAlign: 'left'
    },
    textHeading: {
        fontWeight: "bold",
        fontFamily: fontFamily.tittleFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
    },
    textHeadingAR: {
        fontWeight: "bold",
        fontFamily: fontFamily.tittleFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
        textAlign: 'auto'
    },
    textValue: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
        textAlign: 'auto'
    },
    textValueAR: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
        textAlign: 'auto'
    },
    hyperlinkWrapper: { 
        flex: 1,
        marginStart: -10
    },
    hyperlinkText: {
        textDecorationLine: 'underline',
        color: fontColor.hyperlinkColor,
        fontStyle: 'italic'
    },
    hyperlinkNoViewWrapper: { 
        flex: 1,
        marginTop: 10,
        alignItems: 'center',
        justifyContent: 'flex-start'
    },
    warningText: {
        fontSize: 12,
        fontFamily: fontFamily.tittleFontFamily,
        color: fontColor.redBorderColor,
        textAlign: 'center'
    }
});