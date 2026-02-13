import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        backgroundColor: fontColor.lightGrey,
        borderRadius: 15,
    },
    containerEN: {
        flexDirection: 'row',
    },
    containerAR: {
        flexDirection: 'row-reverse',
    },
    buttonStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        flex: 1,
        borderRadius: 10,
        marginHorizontal: 2.5,
        marginVertical: 5
    },
    buttonTextStyle: {
        fontSize: 12,
        color: fontColor.TitleColor,
        fontFamily: fontFamily.tittleFontFamily,
        fontWeight: 'bold'
    }
});