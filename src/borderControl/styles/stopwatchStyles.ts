import { fontColor, fontFamily } from "../../config/config";

export const stopWatchStyles = {
    container: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 4
    },
    text: {
        color: fontColor.TextBoxTitleColor,
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: fontFamily.tittleFontFamily,
    },
};
export const stopWatchHiddenStyles = {
    text: {
        // To hide the stopwatch values where not required
        fontSize: 0,
    },
};