import { Dimensions, StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

const { height, width } = Dimensions.get("window");

export const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    imageBg: {
        height: height,
        width: width,
        resizeMode: 'contain'
    },
    header: {
        flex: 0.225,
    },
    bottomBar: {
        flex: 0.15
    },
    listContainer: {
        width: '80%',
        alignSelf: 'center',
        paddingTop: 10,
        flex: 1
    },
    listStyle: {
        marginTop: 20,
    },
    listHeader: {
        marginTop: 20
    },
    listContentContainer: {
        flexGrow: 1
    },
    scrollViewContentContainer: {
        flexGrow: 1,
        paddingBottom: 20
    },
    separator: {
        margin: 5
    },
    verticalBarSeparator: {
        marginVertical: 10,
        height: 1,
        backgroundColor: fontColor.borderColorCode
    },
    empty: {
        color: fontColor.TitleColor,
        textAlign: 'center',
        fontSize: 12,
        fontFamily: fontFamily.textFontFamily,
        padding: 10
    },
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    decoratorLine: {
        flex: 1,
        borderColor: fontColor.TitleColor,
        borderWidth: 1,
    },
    textStyle: {
        color: fontColor.TitleColor,
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 10,
        fontFamily: fontFamily.tittleFontFamily,
        textAlign: 'center',
    },
    extendedContainer: {
        paddingBottom: 30
    },
    searchBar: {
        marginTop: 20
    },
    bottomButtonsContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        marginVertical: 20
    },
    subContainer: {
        borderWidth: 1,
        padding: 10,
        borderColor: fontColor.borderColorCode,
        marginTop: 20,
        flex: 1
    },
    searchBarCode: {
        position: 'absolute',
        right: 10,
        marginTop: 10
    },
    searchBarCodeAr: {
        position: 'absolute',
        left: 10,
        marginTop: 10
    },
    editIconStyle: {
        tintColor: fontColor.greenShade,
        height: 15,
        width: 15,
        resizeMode: 'contain'
    },
    actionIcon: {
        tintColor: fontColor.grey,
        height: 20,
        width: 20,
        resizeMode: 'contain',
    },
    fieldSeparator: {
        marginBottom: 10
    },
    fieldSeparatorTop: {
        marginTop: 10
    }
});