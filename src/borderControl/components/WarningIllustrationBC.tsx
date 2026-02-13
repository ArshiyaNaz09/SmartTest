import React from "react";
import { Image, TouchableOpacity } from "react-native";

// Import depdendencies
import { observer } from "mobx-react";

// Import styles
import { styles } from '../styles/inspectionProductStyle';

interface Props {
    style?: any;
    isRightAligned?: any;
    onPress?: any;
};

// This component renders an icon for warning, usually for Alerts
const WarningIllustrationBC: React.FC<Props> = (props: Props) => {

    const onAlertPress = () => {
        props?.onPress && props?.onPress();
    }

    return (
        <TouchableOpacity hitSlop={{ top: 15, bottom: 15, right: 15, left: 15 }}
            onPress={onAlertPress}
            style={[styles.warningWrapper, props?.isRightAligned ? styles.warningWrapperEN : styles.warningWrapperAR, props.style]}>
            <Image
                style={styles.warningImage}
                source={
                    require('./../../assets/images/utils/icon-warning.png')
                }
            />
        </TouchableOpacity>
    )
}

export default observer(WarningIllustrationBC);