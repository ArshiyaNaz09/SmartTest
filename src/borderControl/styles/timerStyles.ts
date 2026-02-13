import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    subContainer: {
        borderWidth: 1,
        borderColor: fontColor.borderColorCode,
        borderRadius: 20,
        paddingVertical: 8,
        alignSelf: 'stretch',
        justifyContent: 'space-between',
    },
    titleStyle: {
        color: fontColor.TextBoxTitleColor,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: fontFamily.tittleFontFamily,
        marginTop: 20,
        textAlign: 'center',
    },
    requestIdContainer: {
        flex: 1,
        minHeight: 16,
        alignItems: 'center',
        paddingHorizontal: 4
    },
    textStyle: {
        color: fontColor.TextBoxTitleColor,
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: fontFamily.tittleFontFamily,
        textAlign: 'center',
        flex: 1,
        paddingHorizontal: 5
    },
    separatorContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    horizontalSeparator: {
        marginVertical: 8,
        flex: 1,
        borderColor: fontColor.borderColorCode,
        borderWidth: 1,
    }
});