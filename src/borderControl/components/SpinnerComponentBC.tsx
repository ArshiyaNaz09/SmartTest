// Import native widgets
import React, { useContext, useEffect, useState } from "react";

// Import components
import Spinner from "react-native-loading-spinner-overlay";

// Import styles
import { fontColor } from "../../config/config";
import { styles as loaderStyles } from '../styles/loadingStyles';

// Import dependencies
import { Context } from "../../utils/Context";
import { observer } from "mobx-react";
import Strings from "../../config/strings";

interface Props {
    loading?: boolean;
};

// This component renders a loading view based on a boolean value received
const SpinnerComponentBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const [loading, setLoading] = useState(props?.loading);

    useEffect(() => {
        setLoading(props?.loading);
    }, [props?.loading]);

    return (
        <Spinner
            visible={loading}
            textContent={Strings[chosenLanguage].LOADING}
            overlayColor={fontColor.spinnerOverlayColor}
            color={fontColor.greenShade}
            textStyle={loaderStyles.loaderStyle}
        />
    )
}
export default observer(SpinnerComponentBC);