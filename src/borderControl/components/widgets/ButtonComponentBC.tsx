// Import native modules
import React, { useContext } from 'react';
import { Context } from '../../../utils/Context';

// Import UI components/widgets
import { TouchableOpacity, Text, Image, View } from "react-native";

// Import styles
import { styles } from '../../styles/buttonStyles';

interface Props {
    buttonText: string;
    onPress: () => void;
    isSecondary?: boolean;
    disabled?: boolean;
    buttonStyle?: any;
    textStyle?: any;
    icon?: any;
};

const ButtonComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);

    const onButtonPress = () => {
        props.onPress && props.onPress();
    }

    return (
        <TouchableOpacity onPress={() => onButtonPress()}
            activeOpacity={0.5}
            disabled={props?.disabled}
            style={[props?.disabled ? styles.disabledButtonStyle : props?.isSecondary ? styles.secondaryButtonStyle : styles.buttonStyle, props?.buttonStyle, { flexDirection: context?.isArabic ? 'row-reverse' : 'row' }]}>
            {props?.icon ?
                <>
                    <Image style={styles.iconStyle} source={props?.icon} />
                    <View style={{ margin: 5 }} />
                </> : null}
            <Text numberOfLines={1} style={[styles.buttonTextStyle, props?.textStyle]}>{props?.buttonText}</Text>
        </TouchableOpacity>
    )
}
export default ButtonComponentBC;