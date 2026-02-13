import { StyleSheet } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

export const styles = StyleSheet.create({
    subContainer: {
        width: '80%',
        alignSelf: 'center',
        paddingTop: 10,
        flex: 1,
    },
    headerTitle: {
        marginTop: 20,
    },
    listContentContainer: {
        flexGrow: 1,
        paddingBottom: 20,
    },
    inspectionSummaryView: {
        borderTopRightRadius: 5,
        borderBottomRightRadius: 5,
        borderLeftWidth: 3,
        borderWidth: 1,
        padding: 10,
        marginTop: 20,
        borderRightColor: fontColor.borderColorCode,
        borderTopColor: fontColor.borderColorCode,
        borderBottomColor: fontColor.borderColorCode,
        borderLeftColor: fontColor.redBorderColor,
    },
    reviewContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    reviewTitle: {
        fontWeight: 'bold',
        fontSize: 12,
        flex: 1
    },
    reviewValue: {
        color: fontColor.TitleColor,
        fontSize: 12,
        fontFamily: fontFamily.textFontFamily,
        flex: 1,
        marginStart: 5
    },
    buttonContainer: {
        justifyContent: 'flex-end',
        marginVertical: 20,
    },
    buttonRow: {
        flexDirection: 'row',
    },
});