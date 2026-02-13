import { Dimensions, StyleSheet } from "react-native";
import { fontColor } from "../../config/config";

const dimensions = Dimensions.get("window");

export const styles = StyleSheet.create({
    switchWrapper: {
        marginVertical: 20,
    },
    inspectionDetailsView: {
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
    centeredView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(52, 52, 52, 0.8)',
    },
    modalView: {
        backgroundColor: 'white',
        width: dimensions.width - 40,
        paddingTop: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fff',
        paddingBottom: 20,
        alignItems: 'center',
    },
    input: {
        backgroundColor: 'white',
        borderRadius: 5,
        width: 285,
        padding: 5,
        borderColor: fontColor.borderColorCode,
        borderWidth: 1,
        textAlignVertical: 'top'
    },
    inputColor: {
        color: '#FF6347'
    },
    attachment: {
        justifyContent: 'flex-end',
        flexDirection: 'row',
        padding: 5,
        alignItems: 'center'
    },
    attachmentText: {
        marginHorizontal: 5,
        color: 'red',
        fontWeight: 'bold'
    },
    attachmentImage: {
        tintColor: "red",
        width: 17,
        height: 22
    }
});