import { StyleSheet } from "react-native";
import { fontColor } from "../../config/config";

export const styles = StyleSheet.create({
    rootAR: {
        flexDirection: 'row-reverse'
    },
    rootEN: {
        flexDirection: 'row'
    },
    radioButtonContainer: {
        height: 16,
        width: 16,
        borderRadius: 8,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        borderColor: fontColor.borderColorCode,
        borderWidth: 1,
        elevation: 1
    },
    labelAR: {
        marginRight: 5,
    },
    labelEN: {
        marginLeft: 5,
    },
    radioButtonFilledBody: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: fontColor.greenShade
    },
    disabledView: {
        height: 10,
        width: 10,
        backgroundColor: fontColor.lightGrey
    }
});