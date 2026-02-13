// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';
import { BackHandler, ImageBackground, SafeAreaView, ScrollView, View } from 'react-native';

// Import UI components/widgets
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import BottomComponent from '../../components/BottomComponent';
import Header from '../../components/Header';
import TitleWithIdAndTimerBC from '../components/TitleWithIdAndTimerBC';
import ScreenTitleBC from '../components/ScreenTitleBC';
import TextInputComponentBC from '../components/widgets/TextInputComponentBC';
import SpinnerComponentBC from '../components/SpinnerComponentBC';

// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import NavigationService from '../../services/NavigationService';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';
import { observer } from 'mobx-react';
import { isResponseSuccess } from '../utils';

// Import styles
import { styles as commonStyles } from '../styles/commonStyles';
import { styles } from '../styles/undertakingStyles';
import { styles as transferStyles } from '../styles/transferStyles';

interface Props {
    route: any;
};

const InspectionNocUpdateBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const [loading, setLoading] = useState(false);
    const [zadNumber, setZadNumber] = useState('');

    useEffect(() => {
        setZadNumber(() => inspectionDetailsDraft.getSrData()?.getZadRefNumber() || "");
        BackHandler.addEventListener("hardwareBackPress", handleBackPress);
        return () => {
            BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
        };
    }, []);

    const handleBackPress = () => {
        NavigationService.goBack();
        return true;
    }

    const onConfirmPress = () => {
        setLoading(true);
        inspectionDetailsDraft.updateNocApi(context?.isArabic, zadNumber)?.then((response: any) => {
            setLoading(false);
            if (isResponseSuccess(response?.Status) || isResponseSuccess(response?.Message)) {
                setLoading(true);
                // On success, call inspection details api to update the NOC number in task details
                let payload = { InspectionReference: props?.route?.params?.taskId };
                inspectionDetailsDraft.callInspectionDetailsApi(payload, context?.isArabic)?.then((res: any) => {
                    setLoading(false);
                    NavigationService.goBack();
                });
            }
        });
    }

    const renderHeaderTitle = () => {
        return (
            <View style={commonStyles.listHeader}>
                <TitleWithIdAndTimerBC hideTimer
                />
            </View>
        )
    }

    const renderHeader = () => {
        return (
            <View style={commonStyles.header}>
                <Header isArabic={context?.isArabic} />
            </View>
        )
    }

    const renderBottomBar = () => {
        return (
            <View style={commonStyles.bottomBar}>
                <BottomComponent isArabic={context?.isArabic} isNavigate={true} />
            </View>
        )
    }

    const renderScreenTitle = () => {
        return (
            <ScreenTitleBC screenTitle={Strings[chosenLanguage].updateNoc.updateNoc} />
        )
    }

    const renderTextInput = (label: any, placeholder: any = "", value: string | any = "", onChange: any = undefined, editable: boolean = true, keyboardType: string = 'default', maxLength: number = 30, error: boolean | string = "", onSubmit: any = undefined) => {
        return (
            <View style={transferStyles.fieldSeparator}>
                <TextInputComponentBC
                    value={value}
                    onTextChange={(text: string) => onChange && onChange(text)}
                    label={label}
                    placeholder={placeholder}
                    editable={editable}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    error={error}
                    onSubmitEditing={onSubmit ? (text: any) => onSubmit(text) : undefined}
                />
            </View>
        )
    }

    const renderForm = () => {
        return (
            <ScrollView style={commonStyles.subContainer} showsVerticalScrollIndicator={false} contentContainerStyle={[commonStyles.scrollViewContentContainer, { flexGrow: 0, padding: 5 }]}>
                {
                    renderTextInput(
                        Strings[chosenLanguage].updateNoc.zadNoc,
                        Strings[chosenLanguage].updateNoc.zadTransferNoc,
                        zadNumber,
                        setZadNumber
                    )
                }
            </ScrollView>
        )
    }

    const renderBottomButtons = () => {
        return (
            <View style={[styles.buttonContainer]}>
                <ButtonComponentBC
                    buttonText={Strings[chosenLanguage].inspectionTransferBC.proceed}
                    disabled={!zadNumber}
                    onPress={onConfirmPress} />
            </View>
        )
    }

    const renderSpinner = () => {
        return (
            <SpinnerComponentBC loading={loading} />
        )
    }

    return (
        <SafeAreaView style={commonStyles.root}>
            <ImageBackground style={commonStyles.imageBg} source={context?.isArabic ? require('./../../assets/images/backgroundimgReverse.jpg') : require('./../../assets/images/backgroundimg.jpg')}>
                {renderHeader()}
                <View style={commonStyles.listContainer}>
                    {renderScreenTitle()}
                    {renderHeaderTitle()}
                    {renderForm()}
                    {renderBottomButtons()}
                    {renderSpinner()}
                </View>
                {renderBottomBar()}
            </ImageBackground>
        </SafeAreaView>
    );
}

export default observer(InspectionNocUpdateBC);