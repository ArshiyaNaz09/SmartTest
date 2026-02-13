import { observer } from "mobx-react";
import React from "react";
import { Text, View } from "react-native";
import { styles } from '../styles/commonStyles';

interface Props {
    screenTitle: string;
};

// This component renders a text to show as screen name
const ScreenTitleBC: React.FC<Props> = (props: Props) => {
    return (
        <View style={styles.container}>
            <View style={styles.decoratorLine} />
            <Text style={styles.textStyle}>
                {props.screenTitle}
            </Text>
            <View style={styles.decoratorLine} />
        </View>
    );
}

export default observer(ScreenTitleBC);