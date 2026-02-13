import React, { useContext, useEffect, useState } from 'react';
import {
	View,
	Text,
	TouchableOpacity,
	Image,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

// Import widgets
import { EmptyComponentBC } from '../ListHelperComponentsBC';

// Import dependencies
import { fontColor } from '../../../config/config';
import { Context } from '../../../utils/Context';
import { observer } from 'mobx-react';
import Strings from '../../../config/strings';

// Import styles
import { styles as textStyles } from '../../styles/textStyles';
import { styles } from '../../styles/dropdownStyles';
import { styles as inputStyles } from '../../styles/inputComponentStyles';

interface Props {
	name: string;
	data: any;
	openedListName?: string;
	setOpenedListName?: any;
	onSelectItem?: any;
	selectedItem?: any;
	scrollToEnd?: () => void;
}

// This component renders a horizontal dropdown with label
// The data should be an array of instances of InspectionChecklistAnswerModal i.e. {default: 'name', answer: 'value'};
// Where default is the field being sent to the API as language independent code & answer to be shown on UI

const ClassicPickerComponentBC: React.FC<Props> = (props: Props) => {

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
			<TouchableOpacity activeOpacity={0.5}
				style={[styles.dropdownItem, { backgroundColor: index % 2 === 0 ? fontColor.mildGrey : fontColor.lightGrey }]}
				onPress={() => onDropdownItemPress(item)}>
				<Text style={selectedValue === item?.answer ? { ...styles.selectedDropdownText, textAlign: 'center' } : styles.dropdownText}>{item?.answer || "N/A"}</Text>
			</TouchableOpacity>
		)
	}

	const renderEmptyList = () => {
		return (<EmptyComponentBC />)
	}

	const renderPickerIcon = () => {
		return (
			<View style={[styles.defaultIconContainer, styles.classicIconContainer]}>
				<Image style={[styles.defaultIcon, styles.classicIcon]} source={getPickerIcon()} />
			</View>
		)
	}

	const renderPickerView = () => {
		return (
			<View style={[inputStyles.container, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
				<Text style={[styles.dropdownTitle, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn]}>{props.name}</Text>
				<TouchableOpacity activeOpacity={0.5}
					style={[styles.classicPickerContainer, context?.isArabic ? [textStyles.rowDirectionAr, styles.classicPickerContainerAR] : [textStyles.rowDirectionEn, styles.classicPickerContainerEN]]}
					onPress={() => onDropdownToggle()}>
					<Text numberOfLines={1} style={[styles.dropdownValueHolder, context?.isArabic ? { textAlign: 'right', marginStart: 5 } : { marginEnd: 5 }]}>{selectedValue || Strings[chosenLanguage].inspectionConfirmationBC.select}</Text>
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
					style={styles.classicPickerArea}
					data={props.data}
					contentContainerStyle={styles.contentContainer}
					showsVerticalScrollIndicator={false}
					nestedScrollEnabled
					renderItem={({ item, index }) => renderPickerItem(index, item, (props.data.length ? props.data?.length - 1 : 0))}
					ListEmptyComponent={() => renderEmptyList()}
				/>
			)
		}
		return <View style={{ margin: 5 }} />;
	}

	return (
		<View style={styles.classicRoot}>
			{renderPickerView()}
			{renderPickerList()}
		</View>
	);
};

export default observer(ClassicPickerComponentBC);