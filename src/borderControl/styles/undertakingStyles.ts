import { StyleSheet } from "react-native";
import { fontColor } from "../../config/config";

export const styles = StyleSheet.create({
    subContainer: {
        borderWidth: 1,
        padding: 10,
        borderTopColor: fontColor.borderColorCode,
        borderBottomColor: fontColor.borderColorCode,
        flex: 1
    },
    inspectionDetailsViewAR: {
        borderTopLeftRadius: 5,
        borderBottomLeftRadius: 5,
        borderRightWidth: 3,
        borderLeftColor: fontColor.borderColorCode,
    },
    inspectionDetailsViewEN: {
        borderTopRightRadius: 5,
        borderBottomRightRadius: 5,
        borderLeftWidth: 3,
        borderRightColor: fontColor.borderColorCode,
    },
    buttonContainer: {
        justifyContent: 'flex-end',
        marginVertical: 20,
    },
    buttonRow: {
        flexDirection: 'row',
        marginBottom: 10
    },
    buttonSeparator: {
        marginBottom: 10
    },
    checkBoxContainer: {
        marginBottom: 10,
    },
    checkBoxSubContainer: {
        marginLeft: 20,
        marginTop: 10
    },
    checkBoxSubContainerAr: {
        marginRight: 20,
        marginTop: 10
    },
    fieldSeparator: {
        marginTop: -5
    }
});