import { StyleSheet } from "react-native";
import { fontColor } from "../../config/config";

export const styles = StyleSheet.create({
    rootAR: {
        flexDirection: 'row-reverse',
    },
    rootEN: {
        flexDirection: 'row',
    },
    checkBoxContainer: {
        height: 14,
        width: 14,
        top: 2,
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        elevation: 1,
    },
    checkBoxContainerBorder: {
        borderColor: fontColor.borderColorCode,
        borderWidth: 1,
    },
    checkBoxContainerFilled: {
        backgroundColor: fontColor.greenShade,
    },
    checkIcon: {
        height: 10,
        width: 10,
        resizeMode: 'contain',
    },
    labelAR: {
        marginRight: 10,
        flex: 1,
        textAlign: 'justify'
    },
    labelEN: {
        marginLeft: 10,
        flex: 1,
        textAlign: 'justify'
    },
    disabledView: {
        height: 10,
        width: 10,
        backgroundColor: fontColor.lightGrey
    }
});