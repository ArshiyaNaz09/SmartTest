import { Dimensions, StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;

export const styles = StyleSheet.create({
    root: {
        marginVertical: HEIGHT * 0.15,
        marginHorizontal: 20,
        borderRadius: 10,
        backgroundColor: 'white'
    },
    containter: {
        flex: 1,
        padding: 20
    },
    contentContainer: {
        flexGrow: 1,
    },
    modalHeader: {
        backgroundColor: fontColor.greenShade,
        padding: 10,
        alignItems: 'center',
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10,
    },
    modalTitle: {
        fontFamily: fontFamily.tittleFontFamily,
        fontWeight: 'bold',
        color: fontColor.TitleColor,
        fontSize: 12
    },
    closeButton: {
        position: 'absolute',
        top: 8,
        height: 18,
        width: 18,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: fontColor.TitleColor,
        justifyContent: 'center',
        alignItems: 'center'
    },
    closeButtonEn: {
        right: 10,
    },
    closeButtonAr: {
        left: 10
    },
    closeIcon: {
        resizeMode: 'contain',
        tintColor: fontColor.TitleColor,
        height: 10,
        width: 10
    },
    buttonContainer: {
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20
    },
    listView: {
        flexGrow: 3
    },
    listItem: {
        borderWidth: 1,
        borderColor: fontColor.TitleColor,
        borderRadius: 5,
        padding: 10,
        marginHorizontal: 20,
        marginVertical: 10,
    },
    listItemName: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
        color: fontColor.TitleColor,
    }
});