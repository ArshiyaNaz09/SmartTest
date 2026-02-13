// Import native modules
import { observer } from 'mobx-react';
import React, { useContext, useEffect, useRef, useState } from 'react';

// Import UI components/widgets
import { View, FlatList, Text, TouchableOpacity, Image, Alert } from "react-native";
import Modal from "react-native-modal";
import ButtonComponentBC from '../components/widgets/ButtonComponentBC';
import FoodAlertBC from '../components/FoodAlertBC';

// Import depdendencies
import useInject from '../../hooks/useInject';
import { RootStoreModel } from '../../store/rootStore';
import { Context } from '../../utils/Context';
import Strings from '../../config/strings';

// Import styles
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/foodAlertScreenStyles';

interface Props {
    showModal: boolean;
    closeModal: () => void;
    toggleModal: () => void;
};

const InspectionFoodAlertBC: React.FC<Props> = (props: Props) => {

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    const mapStore = (rootStore: RootStoreModel) => ({ inspectionDetailsDraft: rootStore.inspectionDetailsModelBC });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const flatListRef = useRef<FlatList>(null);
    const [expandedAlertId, setExpandedAlertId] = useState('');

    useEffect(() => {
        // Show first alert as always opened
        let firstAlert = inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts()![0];
        setExpandedAlertId(firstAlert?.alertId || '');
    }, [])

    const handleCloseModal = () => {
        props.closeModal && props.closeModal();
    }

    const onDonePress = () => {
        props.toggleModal && props.toggleModal();
    }

    const shouldScrollToEnd = (index: number, length: number) => {
        return index === (length - 1);
    }

    const onDenyAllPress = () => {
        Alert.alert(Strings[chosenLanguage].foodAlertBC.warning, Strings[chosenLanguage].foodAlertBC.noToAllError, [
            {
                text: Strings[chosenLanguage].foodAlertBC.cancel,
                onPress: () => null,
                style: 'cancel',
            },
            {
                text: Strings[chosenLanguage].foodAlertBC.confirm,
                onPress: () => {
                    inspectionDetailsDraft.getSelectedProduct()?.denyAllInspectionFoodAlerts(inspectionDetailsDraft.inspectionNumber!);
                    props.toggleModal && props.toggleModal();
                }
            }
        ]);
    }

    const renderCloseButton = () => {
        return (
            <TouchableOpacity style={[styles.closeButton, context?.isArabic ? styles.closeButtonAr : styles.closeButtonEn]} onPress={() => handleCloseModal()} >
                <Image style={styles.closeIcon} source={require('../../assets/images/utils/icon-cross.png')} />
            </TouchableOpacity>
        )
    }

    const renderHeader = () => {
        return (
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{Strings[chosenLanguage].foodAlertBC.foodAlerts}</Text>
                {renderCloseButton()}
            </View>
        )
    }

    const renderButtonItem = (text: string, onPress: any = () => { }, style: any = {}, isSecondary: boolean = false, disabled: any = undefined) => {
        return (
            <ButtonComponentBC
                buttonStyle={[{ flex: 1 }, style]}
                buttonText={text}
                onPress={onPress}
                isSecondary={isSecondary}
                disabled={disabled} />
        )
    }

    const renderButtons = () => {
        return (
            <View style={[styles.buttonContainer, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                {renderButtonItem(Strings[chosenLanguage].foodAlertBC.done, onDonePress, {}, false, !inspectionDetailsDraft.getSelectedProduct()?.isAllAlertsCompleted())}
                <View style={{ margin: 5 }} />
                {renderButtonItem(Strings[chosenLanguage].foodAlertBC.noToAll, onDenyAllPress, {}, true)}
            </View>
        )
    }

    const renderFoodAlertItem = (index: any, alert: any, length: any) => {
        return (
            <FoodAlertBC
                alertData={alert}
                expandedAlert={expandedAlertId}
                setExpandedAlert={(alertId: any) => setExpandedAlertId(alertId)}
                scrollToEnd={() => shouldScrollToEnd(index, length) ? flatListRef.current?.scrollToEnd() : {}}
            />
        )
    }

    const renderFoodAlertList = () => {
        return (
            <FlatList
                ref={flatListRef}
                data={inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.contentContainer}
                style={styles.listView}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, index }) => renderFoodAlertItem(index, item, inspectionDetailsDraft.getSelectedProduct()?.getSelectedProductFoodAlerts()?.length)}
                keyboardShouldPersistTaps={'handled'}
                fadingEdgeLength={50}
            />
        )
    }

    return (
        <Modal isVisible={props.showModal} style={styles.root}>
            {renderHeader()}
            <View style={styles.containter}>
                {renderFoodAlertList()}
                {renderButtons()}
            </View>
        </Modal>
    )
}
export default observer(InspectionFoodAlertBC);