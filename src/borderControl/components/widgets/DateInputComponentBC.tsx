import React, { useState, useEffect, useContext } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { getDateForPicker, getDayFromDate, getMonthFromDate, getYearFromDate } from '../../utils';
import { Context } from '../../../utils/Context';
import { observer } from 'mobx-react';
import { fontColor } from '../../../config/config';

// Import styles
import { styles as textStyles } from '../../styles/textStyles';
import { styles } from '../../styles/inputComponentStyles';

interface Props {
    label?: string;
    dateValue?: any;
    onDateChange?: any;
    disabled?: boolean;
    minimumDate?: any;
    maximumDate?: any;
    openPicker?: boolean;
    onCancelPress?: any;
    hideDateField?: boolean;
};

const DateInputComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isPickerOpen, setPickerOpen] = useState(false);

    useEffect(() => {
        let formattedDate = getDateForPicker(props.dateValue);
        setSelectedDate(new Date(formattedDate));
        setPickerOpen(props?.openPicker || false);
    }, []);

    // Custom date field with 3 separate sections
    const showDateField = () => {
        return (
            <TouchableOpacity style={[styles.dateInputView, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]} onPress={() => setPickerOpen(true)} disabled={props.disabled}>
                <Text style={[styles.dateInputField, props.disabled ? styles.dateInputFieldDisabled : {}]}>{selectedDate && getDayFromDate(selectedDate)}</Text>
                <Text style={[styles.dateInputField, styles.dateInputMiddleField, props.disabled ? styles.dateInputFieldDisabled : {}]}>{getMonthFromDate(selectedDate)}</Text>
                <Text style={[styles.dateInputField, props.disabled ? styles.dateInputFieldDisabled : {}]}>{getYearFromDate(selectedDate)}</Text>
            </TouchableOpacity>
        )
    }

    const showDatePicker = () => {
        return (
            <DatePicker
                modal
                mode={"date"}
                open={isPickerOpen}
                date={selectedDate}
                minimumDate={props.minimumDate && new Date(getDateForPicker(props.minimumDate))}
                maximumDate={props.maximumDate && new Date(getDateForPicker(props.maximumDate))}
                textColor={fontColor.TitleColor}
                onConfirm={(date: any) => {
                    setPickerOpen(false);
                    setSelectedDate(date);
                    props.onDateChange && props.onDateChange(date);
                }}
                onCancel={() => {
                    setPickerOpen(false);
                    props.onCancelPress && props.onCancelPress();
                }}
            />
        )
    }

    return (
        <View style={[styles.container, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
            {props?.label ? <Text style={[styles.titleStyle, context?.isArabic ? textStyles.textAlignAr : textStyles.textAlignEn, { flex: 0.85 }]}>{props?.label}</Text> : null}
            <View style={{ margin: 2.5 }} />
            {props.hideDateField ? null : showDateField()}
            {showDatePicker()}
        </View>
    );

}

export default observer(DateInputComponentBC);