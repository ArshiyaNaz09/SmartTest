import React from "react";
import { View, Image } from "react-native";
import { getCompliantIconOrColor } from "../utils";

// Import depdendencies
import { observer } from "mobx-react";

// Import styles
import { styles } from '../styles/inspectionProductStyle';

interface Props {
    compliant?: boolean;
    compliantStatus?: string;
    style?: any;
};

// This component renders an icon for Tick/Cross based on a boolean value received via props
const CompliantStatusIllustrationBC: React.FC<Props> = (props: Props) => {

    return (
        <View style={[styles.checkIconContainer, props.style, { backgroundColor: getCompliantIconOrColor(props?.compliant, props?.compliantStatus, true) }]}>
            <Image
                style={styles.checkIcon}
                source={getCompliantIconOrColor(props?.compliant, props?.compliantStatus)}
            />
        </View>
    )
}

export default observer(CompliantStatusIllustrationBC);