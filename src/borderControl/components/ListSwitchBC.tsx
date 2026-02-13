// Import native modules
import { observer } from 'mobx-react';
import React, { useContext } from 'react';

// Import UI components/widgets
import { View, TouchableOpacity, Text } from "react-native";
import { fontColor } from '../../config/config';
import { Context } from '../../utils/Context';

// Import styles
import { styles } from '../styles/listSwitchStyles';

interface Props {
    primaryButtonTitle: string;
    secondaryButtonTitle: string;
    isPrimarySelected: boolean;
    primaryButtonPress: any;
    secondaryButtonPress: any;
};

// This component renders a tab view for two options
const ListSwitchBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);

    // OnPress functions for both buttons
    const onPrimaryButtonPress = () => {
        props.primaryButtonPress && props.primaryButtonPress();
    }

    const onSecondaryButtonPress = () => {
        props.secondaryButtonPress && props.secondaryButtonPress();
    }

    // component to render a button with custom styles and onPress
    const renderButton = (title: string, onPress: any, style: any) => {
        return (
            <TouchableOpacity onPress={() => onPress()}
                activeOpacity={0.5}
                style={[style, styles.buttonStyle]}>
                <Text numberOfLines={1} style={styles.buttonTextStyle}>{title}</Text>
            </TouchableOpacity>
        )
    }

    return (
        <View style={[styles.container, context?.isArabic ? styles.containerAR: styles.containerEN]}>
            {renderButton(props?.primaryButtonTitle, () => onPrimaryButtonPress(),
                { marginStart: 5, backgroundColor: props?.isPrimarySelected ? fontColor.greenShade : fontColor.TextInputBoxColor }
            )}
            {renderButton(props?.secondaryButtonTitle, () => onSecondaryButtonPress(),
                { marginEnd: 5, backgroundColor: props?.isPrimarySelected ? fontColor.TextInputBoxColor : fontColor.greenShade }
            )}
        </View>
    )
}
export default observer(ListSwitchBC);