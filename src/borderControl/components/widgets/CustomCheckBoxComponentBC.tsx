// Import native modules
import { observer } from 'mobx-react';
import React, { useContext } from 'react';

// Import UI components/widgets
import { TouchableOpacity, Image, Text, View } from "react-native";
import { Context } from '../../../utils/Context';

// Import styles
import { styles } from '../../styles/checkBoxStyles';
import { styles as textStyles } from '../../styles/textStyles';

interface Props {
    label?: string;
    isSelected: boolean;
    onPress: () => void;
    style?: any;
    isHeading?: boolean;
    disabled?: boolean;
};

const CustomCheckBoxComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const onPress = () => {
        props.onPress && props.onPress();
    }

    return (
        <View style={[context?.isArabic ? styles.rootAR : styles.rootEN, props?.style]}>
            <TouchableOpacity activeOpacity={0.5} onPress={onPress} hitSlop={{ top: 20, left: 20, bottom: 20, right: 20 }} disabled={props?.disabled}
                style={[styles.checkBoxContainer, props.isSelected ? styles.checkBoxContainerFilled : styles.checkBoxContainerBorder]}>
                {
                    props.isSelected ?
                        <Image style={styles.checkIcon}
                            source={require('./../../../assets/images/utils/icon-tick.png')} />
                        : props?.disabled ?
                            <View style={styles.disabledView} />
                            : null
                }
            </TouchableOpacity>
            {props.label ? <Text style={[props?.isHeading ? textStyles.textHeading : textStyles.textValue, context?.isArabic ? { ...styles.labelAR, textAlign: 'right' } : styles.labelEN]}>{props.label}</Text> : null}
        </View>

    )
}
export default observer(CustomCheckBoxComponentBC);