// Import native modules
import React, { useContext } from 'react';

// Import UI components/widgets
import { View } from "react-native";
import TextComponent from '../../components/TextComponent';
import Strings from '../../config/strings';
import { Context } from '../../utils/Context';

// Import styles
import { styles } from '../styles/commonStyles';

interface Props {
    value?: string;
};

const EmptyComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    return (
        <TextComponent
            textStyle={styles.empty}
            label={props?.value ?? Strings[chosenLanguage].EMPTY_LIST_ERROR}
        />
    );
}

const SeparatorComponentBC = () => {
    return <View style={styles.separator} />
}

const VerticalBarSeparatorComponentBC = () => {
    return <View style={styles.verticalBarSeparator} />
}

export { EmptyComponentBC, SeparatorComponentBC, VerticalBarSeparatorComponentBC };