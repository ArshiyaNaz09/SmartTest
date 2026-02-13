import React, { useContext, useEffect, useState } from 'react';
import {
	View,
	Text,
	TouchableOpacity,
	Image,
	Dimensions
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

// Import widgets
import { EmptyComponentBC } from '../ListHelperComponentsBC';

// Import dependencies
import { fontColor } from '../../../config/config';
import { Context } from '../../../utils/Context';
import { observer } from 'mobx-react';
import { constants } from '../../../config/constants';
import { matchSubString } from '../../utils';
import TextComponent from '../../../components/TextComponent';

// Import styles
import { styles as textStyles } from '../../styles/textStyles';
import { styles } from '../../styles/dropdownStyles';
import Strings from '../../../config/strings';
const HEIGHT = Dimensions.get("window").height;
const WIDTH = Dimensions.get("window").width;
interface Props {
	name: string;
	data: any;
	type?: string;
	openedListName?: string;
	setOpenedListName?: any;
	onClickScoreListViolationItem?: any;
	onSelectItem?: any;
	selectedItem?: any;
	isHorizontal?: boolean;
	scrollToEnd?: () => void;
	pickerAreaStyle?: any;
}

// A custom dropdown to handle long texts
// The data should be an array of instances of InspectionChecklistAnswerModal i.e. {default: 'name', answer: 'value'};
// Where default is the field being sent to the API as language independent code & answer to be shown on UI

const PickerViolationComponentBC: React.FC<Props> = (props: Props) => {

	const context: any = useContext(Context);
	const chosenLanguage = context?.isArabic ? "ar" : "en";

	const [selectedValue, setSelectedValue] = useState('');
	const [isClicked, setIsClicked] = useState(false);

	useEffect(() => {
		setSelectedValue(props.selectedItem);
	}, [props.selectedItem]);

	const onDropdownItemPress = (item: any) => {
		setSelectedValue(item.answer);
		setIsClicked(!isClicked);
		props.onSelectItem && props.onSelectItem({ ...item, name: props.name });
	}

	const onDropdownToggle = () => {
		setIsClicked(!(isClicked && props.openedListName === props.name));
		props.setOpenedListName && props.setOpenedListName(props.name);
		// If last item, then scroll to end to show to the user
		setTimeout(() => {
			props.scrollToEnd && props.scrollToEnd();
		}, 200);
	}

	const getPickerIcon = () => {
		if (isClicked && props.openedListName == props.name) return require('./../../../assets/images/utils/icon-chevron-up.png');
		else return require('./../../../assets/images/utils/icon-chevron-down.png')
	}

	const renderPickerItem = (index: any, item: any, length: any) => {
		return (
			// <TouchableOpacity activeOpacity={0.5}
			// 	style={[styles.dropdownItem, { backgroundColor: index % 2 === 0 ? fontColor.mildGrey : fontColor.lightGrey }]}
			// 	onPress={() => onDropdownItemPress(item)}>
			// 	<Text style={selectedValue === item?.QuestionNameEnglish ? { ...styles.selectedDropdownText, textAlign: 'center' } : styles.dropdownText}>{item?.QuestionNameEnglish /* || "N/A" */}</Text>

			// </TouchableOpacity>
			<TouchableOpacity
				onPress={() => props.onClickScoreListViolationItem(item, index)}
				style={{ flex: 0.7, flexDirection: context.isArabic ? 'row-reverse' : 'row', minHeight: HEIGHT * 0.09/* , borderBottomWidth: 1, borderBottomColor: '#5c666f' */ }}>

				{(item.fine !== ''/* &&item.fine!=='' */) && <View style={{ flex: 0.3, justifyContent: 'center', alignItems: 'center', borderRightWidth: context.isArabic ? 0 : 1, borderRightColor: '#5c666f', borderLeftWidth: context.isArabic ? 1 : 0, borderLeftColor: '#5c666f' }}>

					{(item.fine && item.check) ?
						<View style={{ alignItems: 'center' }}>
							<Image style={{ transform: [{ rotateY: context?.isArabic ? '180deg' : '0deg' }] }}
								resizeMode={'contain'}
								source={require('../../../assets/images/startInspection/documentation/check.png')} />
							<Text style={{ color: '#5c666f', textAlign: 'center', fontSize: 10, textAlignVertical: 'center', paddingTop: 8 }}>Code {`${item.violation_code}`} </Text>
						</View>
						:
						(item.fine) ?
							<View style={{ alignItems: 'center' }}>
								<Image style={{ transform: [{ rotateY: context?.isArabic ? '180deg' : '0deg' }] }}
									resizeMode={'contain'}
									source={require('../../../assets/images/startInspection/documentation/unCheck.png')} />
								<Text style={{ color: '#5c666f', textAlign: 'center', fontSize: 10, textAlignVertical: 'center', paddingTop: 8 }}>Code {`${item.violation_code}`} </Text>
							</View>
							: null
					}
				</View>
				}
				<View style={{ flex: 0.7, justifyContent: 'center', alignItems: 'center', borderRightWidth: context.isArabic ? 0 : 1, borderRightColor: '#5c666f', borderLeftWidth: context.isArabic ? 1 : 0, borderLeftColor: '#5c666f' }}>
					<TextComponent
						textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 13, fontWeight: 'normal' }}
						label={context?.isArabic ? item.QuestionNameArabic : item.QuestionNameEnglish}
					/>
				</View>

				<View style={{ flex: 0.3, justifyContent: 'center', alignItems: 'center' }}>
					<TextComponent
						textStyle={{ color: '#5c666f', textAlign: 'center', fontSize: 13, fontWeight: 'normal' }}
						label={item.fine}
					/>
				</View>

			</TouchableOpacity>

		)
	}

	const renderEmptyList = () => {
		return (<EmptyComponentBC />)
	}

	const renderPickerIcon = () => {
		return (
			<View style={[styles.iconContainer, styles.defaultIconContainer]}>
				<Image style={[styles.icon, styles.defaultIcon]} source={getPickerIcon()} />
			</View>
		)
	}

	const renderPickerView = () => {
		return (
			<>
				{/* <Text style={[styles.dropdownTitle, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{props.name}</Text> */}
				<TouchableOpacity activeOpacity={0.5}
					style={[styles.pickerContainer, styles.pickerContainerVertical, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn,
					{
						backgroundColor: selectedValue ? (
							props.type === constants.PICKER_TYPES.CHECKLIST && matchSubString(selectedValue, constants.CHECKLIST_STATUS.NON_COMPLIANT) ? fontColor.nonCompliantColor : fontColor.greenShade
						) : fontColor.mildGrey
					}
					]}
					onPress={() => onDropdownToggle()}>
					<Text style={[styles.selectedDropdownText, context?.isArabic ? { marginStart: 5 } : { marginEnd: 5 }]}>Issue Violation</Text>
					{renderPickerIcon()}
				</TouchableOpacity>
			</>
		)
	}

	const renderHorizontalPickerView = () => {
		return (
			<View style={context?.isArabic ? styles.horizontalpickerContainerAr : styles.horizontalpickerContainer}>
				{/* <Text style={[styles.dropdownTitleHorizontal, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{props.name}</Text> */}
				<TouchableOpacity activeOpacity={0.5}
					style={[styles.pickerContainer, styles.pickerContainerHorizontal, props?.pickerAreaStyle, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn, { backgroundColor: selectedValue ? fontColor.greenShade : fontColor.mildGrey }]}
					onPress={() => onDropdownToggle()}>
					<Text style={[styles.selectedDropdownText, context?.isArabic ? { marginStart: 5, textAlign: 'right' } : { marginEnd: 5 }]} numberOfLines={1}>Issue Violation</Text>
					{renderPickerIcon()}
				</TouchableOpacity>
			</View>
		)
	}

	const renderPickerList = () => {
		if (isClicked && props.openedListName === props.name) {
			return (
				<FlatList
					keyExtractor={(item, index) => index.toString()}
					showsVerticalScrollIndicator={false}
					style={styles.pickerArea}
					contentContainerStyle={styles.contentContainer}
					data={props.data}
					nestedScrollEnabled
					ItemSeparatorComponent={() => {
						return (<View style={{ height: 1, backgroundColor: '#5c666f' }} />);
					}}
					renderItem={({ item, index }) => renderPickerItem(index, item, (props.data.length ? props.data?.length - 1 : 0))}
					ListEmptyComponent={() => renderEmptyList()}
				/>
			)
		}
		return <View style={{ margin: 5 }} />;
	}

	return (
		<View style={styles.root}>
			{props?.isHorizontal ? renderHorizontalPickerView() : renderPickerView()}
			{renderPickerList()}
		</View>
	);
};

export default observer(PickerViolationComponentBC);