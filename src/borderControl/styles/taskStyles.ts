import { Dimensions, StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

let dimensions = Dimensions.get('window');

export const styles = StyleSheet.create({
    taskItem: {
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 7.5,
        borderTopColor: fontColor.borderColorCode,
        borderBottomColor: fontColor.borderColorCode,
    },
    taskItemAR: {
        borderTopLeftRadius: 5,
        borderBottomLeftRadius: 5,
        borderRightWidth: 3,
        borderLeftColor: fontColor.borderColorCode,
    },
    taskItemEN: {
        borderTopRightRadius: 5,
        borderBottomRightRadius: 5,
        borderLeftWidth: 3,
        borderRightColor: fontColor.borderColorCode,
    },
    taskItemDelayedEN: {
        borderLeftColor: fontColor.redBorderColor,
    },
    taskItemScheduledEN: {
        borderLeftColor: fontColor.greenBorderColor,
    },
    taskItemDelayedAR: {
        borderRightColor: fontColor.redBorderColor,
    },
    taskItemScheduledAR: {
        borderRightColor: fontColor.greenBorderColor,
    },
    taskItemRow: {
        marginVertical: 2.5,
    },
    taskItemRowExtended: {
        marginTop: 5,
        alignItems: 'center'
    },
    rowItemName: {
        flex: 1
    },
    rowItemValue: {
        marginEnd: 10,
        flex: 1
    },
    rowItemStatus: {
        fontSize: 12,
        fontFamily: fontFamily.textFontFamily,
        flex: 1,
        marginVertical: 2.5,
    },
    statusDelayed: {
        color: fontColor.redBorderColor,
    },
    statusScheduled: {
        color: fontColor.greenBorderColor,
    },
    acknowledgeButtonStyle: {
        backgroundColor: fontColor.redBorderColor,
        alignSelf: 'flex-end',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 5,
        borderWidth: 0,
    },
    acknowledgeTextStyle: {
        color: 'white',
        fontWeight: 'normal',
        fontSize: 12
    },
    rowImageStyle: {
        width: 25,
        aspectRatio: 1.25,
        resizeMode: 'contain',
        position: 'absolute',
        start: dimensions.width * 0.45
    }
});