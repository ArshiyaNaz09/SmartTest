import { StyleSheet, Dimensions } from "react-native";
import { fontColor, fontFamily } from "../../config/config";

const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;

export const styles = StyleSheet.create({
	root: {
		marginBottom: 5,
		width: '100%',
	},
	classicRoot: {
	},
	dropdownContainer: {
		borderRadius: 20,
		alignSelf: 'center',
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 15,
		paddingVertical: 10,
	},
	dropdownTitle: {
		color: fontColor.TitleColor,
		fontFamily: fontFamily.tittleFontFamily,
		fontWeight: 'bold',
		fontSize: 12,
		flex: 1
	},
	dropdownTitleHorizontal: {
		color: fontColor.TitleColor,
		fontFamily: fontFamily.tittleFontFamily,
		fontWeight: 'bold',
		fontSize: 12,
		flex: 1
	},
	classicDropdownTitle: {
	},
	icon: {
		width: 10,
		height: 10,
	},
	iconContainer: {
		height: 18,
		width: 18,
		borderRadius: 9,
		alignItems: 'center',
		justifyContent: 'center'
	},
	defaultIconContainer: {
		backgroundColor: 'white',
		alignItems: 'center',
		justifyContent: 'center',
	},
	defaultIcon: {
		resizeMode: 'contain',
		alignSelf: 'center'
	},
	classicIcon: {
		width: 8,
		height: 8,
	},
	classicIconContainer: {
		height: 15,
		width: 15,
		borderRadius: 7.5,
	},
	dropdownText: {
		color: fontColor.TitleColor,
		fontFamily: fontFamily.textFontFamily,
		fontSize: 12,
		textAlign: 'center'
	},
	dropdownValueHolder: {
		color: fontColor.TitleColor,
		fontFamily: fontFamily.textFontFamily,
		fontSize: 12,
		flex: 1
	},
	selectedDropdownText: {
		color: fontColor.TitleColor,
		fontFamily: fontFamily.textFontFamily,
		fontSize: 12,
		fontWeight: 'bold',
		flex: 1,
	},
	dropdownItem: {
		paddingHorizontal: 15,
		paddingVertical: 10,
		width: '100%',
		alignSelf: 'center',
		borderRadius: 10
	},
	onlyDropdownItem: {
		borderRadius: 10
	},
	dropdownItem1: {
		borderTopRightRadius: 10,
		borderTopLeftRadius: 10
	},
	dropdownItemN: {
		borderBottomRightRadius: 10,
		borderBottomLeftRadius: 10
	},
	pickerContainer: {
		borderRadius: 10,
		alignSelf: 'center',
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	pickerContainerVertical: {
		padding: 10,
		width: '100%',
		marginTop: 7.5,
	},
	pickerContainerHorizontal: {
		paddingHorizontal: 10,
		flex: 1,
		height: 40
	},
	pickerArea: {
		width: '100%',
		marginTop: 5,
		marginBottom: 20,
		borderRadius: 10,
		backgroundColor: fontColor.lightGrey,
		alignSelf: 'center',
		maxHeight: 260,
	},
	contentContainer: {
		padding: 10
	},
	classicPickerArea: {
		position: 'absolute',
		zIndex: 1,
		width: '100%',
		top: 35,
		borderRadius: 10,
		backgroundColor: fontColor.lightGrey,
		alignSelf: 'flex-end',
		elevation: 5,
		maxHeight: 160
	},
	classicPickerContainer: {
		borderRadius: 10,
		alignSelf: 'center',
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingVertical: 7.5,
		flex: 1,
		backgroundColor: fontColor.mildGrey,
	},
	classicPickerContainerEN: {
		paddingLeft: 10,
		paddingRight: 5,
	},
	classicPickerContainerAR: {
		paddingLeft: 5,
		paddingRight: 10,
	},
	horizontalpickerContainer: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	horizontalpickerContainerAr: {
		flexDirection: 'row-reverse',
		alignItems: 'center',
	}
});