import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    loaderStyle: {
        fontSize: 12,
        color: fontColor.TitleColor,
        backgroundColor: 'white',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingTop: 15,
        fontFamily: fontFamily.tittleFontFamily,
        fontWeight: '400'
    },
});