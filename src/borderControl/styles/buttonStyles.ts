import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    buttonStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        backgroundColor: fontColor.greenShade,
        borderColor: fontColor.greenShade,
        borderWidth: 1.5,
        borderRadius: 10,
    },
    secondaryButtonStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        borderColor: fontColor.greenShade,
        backgroundColor: 'white',
        borderWidth: 1.5,
        borderRadius: 10,
    },
    disabledButtonStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        backgroundColor: fontColor.mildGrey,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: fontColor.mildGrey,
    },
    buttonTextStyle: {
        fontSize: 12,
        color: fontColor.TitleColor,
        fontFamily: fontFamily.tittleFontFamily,
        fontWeight: 'bold'
    },
    iconStyle: {
        height: 16,
        width: 16,
        alignSelf: 'center',
        resizeMode: 'contain',
        tintColor: fontColor.TitleColor
    },
});