import { Dimensions, StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

const { height, width } = Dimensions.get("window");

export const styles = StyleSheet.create({
    productItem: {
        borderWidth: 1,
        borderTopColor: fontColor.borderColorCode,
        borderBottomColor: fontColor.borderColorCode,
        paddingHorizontal: 10,
        paddingVertical: 7.5,
        flex: 1
    },
    productItemAR: {
        borderRightWidth: 3,
        borderLeftColor: fontColor.borderColorCode,
        borderTopLeftRadius: 5,
        borderBottomLeftRadius: 5,
    },
    productItemEN: {
        borderLeftWidth: 3,
        borderRightColor: fontColor.borderColorCode,
        borderTopRightRadius: 5,
        borderBottomRightRadius: 5,
    },
    productDetailsName: {
        fontWeight: "bold",
        fontFamily: fontFamily.tittleFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
    },
    productDetailsValue: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        fontSize: 12,
        flex: 1
    },
    checkIconContainer: {
        height: 15,
        width: 15,
        borderRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    checkIcon: {
        height: 8,
        width: 8,
        resizeMode: 'contain',
        tintColor: 'white'
    },
    inspectionProductRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    inspectionProductRowExtended: {
        marginVertical: 2.5,
        alignItems: 'flex-start',
        flex: 0
    },
    inspectionCompletedRow: {
        marginTop: 10,
        justifyContent: 'center',
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    inspectionCompletedText: {
        fontFamily: fontFamily.textFontFamily,
        color: fontColor.TitleColor,
        // fontStyle: 'italic',
        fontSize: 12,
        marginStart: 5
    },
    actionButtonStyle: {
        marginTop: 10,
        marginBottom: 5,
        paddingVertical: 5,
        width: '50%',
        alignSelf: 'center',
        borderWidth: 1.5,
    },
    textFieldStyle: {
        flex: 1,
        marginVertical: 5,
    },
    textFieldStyleEN: {
        marginStart: -10
    },
    textFieldStyleAR: {
        marginEnd: -10
    },
    buttonContainer: {
        justifyContent: 'flex-end',
        marginVertical: 20,
    },
    buttonRow: {
        flexDirection: 'row',
        marginBottom: 10
    },
    filterViewStyle: {
        marginTop: 10
    },
    filterItem: {
        flex: 1
    },
    filerColumnSeparator: {
        margin: 10
    },
    productListStyle: {
        marginTop: 10,
    },
    warningWrapper: {
        position: 'absolute',
        bottom: 10,
        zIndex: 1
    },
    warningWrapperEN: {
        right: 10,
    },
    warningWrapperAR: {
        left: 10,
    },
    warningImage: {
        width: 20,
        height: 20,
        resizeMode: 'contain'
    },
    productItemWithCheck: {
        flex: 1
    },
    checkBoxContainer: {
        alignSelf: 'center',
        marginEnd: 10
    },
    checkBoxContainerAr: {
        alignSelf: 'center',
        marginStart: 10
    },
    imageHorizontalStyle: {
        width: width * 0.2,
        height: width * 0.2,
        flex: 1,
        resizeMode: 'contain',
        marginHorizontal: 10,
    },
    dropdownWrapper: {
        marginBottom: -10,
    },
    dropdownStyle: {
        marginStart: 10
    },
    checkBoxWrapper: {
        flex: 1,
        marginVertical: 5
    },
    hiddenFilterView: {
        marginTop: 10
    },
    suspendButton: {
        borderColor: fontColor.yellowBorderColor,
    },
    suspendButtonDisabled: {
    }
});