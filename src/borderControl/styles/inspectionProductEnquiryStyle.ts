import { StyleSheet } from "react-native";
import { fontColor } from "../../config/config";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
    },
    preview: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
    cameraIcon: {
        margin: 5,
        height: 20,
        width: 20,
    },
    bottomOverlay: {
        position: "absolute",
        width: "100%",
        flex: 20,
        flexDirection: "row",
        justifyContent: "space-between"
    },
    fieldSeparator: {
        marginBottom: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        marginBottom: 20
    },
    scannerIconEn: {
        right: 0,
    },
    scannerIconAr: {
        left: 0,
    },
    scannerIcon: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        padding: 5,
        backgroundColor: fontColor.mildGrey,
        borderRadius: 10
    },
    cameraPreview: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
})