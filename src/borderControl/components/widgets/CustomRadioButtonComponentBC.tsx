// Import native modules
import { observer } from 'mobx-react';
import React, { useContext } from 'react';

// Import UI components/widgets
import { TouchableOpacity, Image, Text, View } from "react-native";
import { Context } from '../../../utils/Context';

// Import styles
import { styles } from '../../styles/radioButtonStyles';
import { styles as textStyles } from '../../styles/textStyles';

interface Props {
    label?: string;
    isSelected: boolean;
    onPress: () => void;
    style?: any;
    isHeading?: boolean;
    disabled?: boolean;
};

const CustomRadioButtonComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const onPress = () => {
        props.onPress && props.onPress();
    }

    const renderFilledBody = () => {
        return (
            <View style={styles.radioButtonFilledBody} />
        )
    }

    return (
        <View style={[context?.isArabic ? styles.rootAR : styles.rootEN, props?.style]}>
            <TouchableOpacity activeOpacity={0.5} onPress={onPress} hitSlop={{ top: 15, left: 15, bottom: 15, right: 15 }}
                disabled={props?.disabled}
                style={styles.radioButtonContainer}>
                {
                    props.isSelected ? renderFilledBody()
                        : props?.disabled ?
                            <View style={styles.disabledView} />
                            : null
                }
            </TouchableOpacity>
            {props.label ? <Text style={[props?.isHeading ? textStyles.textHeading : textStyles.textValue, context?.isArabic ? styles.labelAR : styles.labelEN]}>{props.label}</Text> : null}
        </View>

    )
}
export default observer(CustomRadioButtonComponentBC);