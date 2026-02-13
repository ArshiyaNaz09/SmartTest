import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    alertBody: {
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderColor: fontColor.borderColorCode,
        marginVertical: 5,
    },
    alertLabelText: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        fontWeight: 'bold',
        fontSize: 12,
    },
    alertLabelValue: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
    },
    informationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10
    },
    informationValueView: {
        backgroundColor: fontColor.mildGrey,
        justifyContent: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
        flex: 3
    },
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10
    },
    separator: {
        height: 2,
        marginVertical: 15,
        backgroundColor: fontColor.borderColorCode
    },
    toggleButtonsRow: {
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1
    },
    infoIcon: {
        resizeMode: 'contain',
        height: 20,
        width: 20
    },
    toggleButton: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1
    },
    separatorThin: {
        height: 1,
        marginVertical: 10,
        backgroundColor: fontColor.mildGrey
    },
    toggleDetailsView: {
        justifyContent: 'center',
        alignItems: 'center'
    },
});