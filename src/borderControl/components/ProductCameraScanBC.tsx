import { observer } from 'mobx-react';
import React from 'react';
import { Vibration } from 'react-native';
import { RNCamera } from 'react-native-camera';
import Modal from "react-native-modal";
import { styles } from '../styles/inspectionProductEnquiryStyle';
import BarcodeMask from 'react-native-barcode-mask';


interface Props {
    showModal: boolean;
    closeModal: (event?: any) => void;
};

const ProductCameraScanBC: React.FC<Props> = (props: Props) => {

    const onBarCodeRead = (event?: any) => {
        // If a barcode is read successfully, vibrate to inform user
        setTimeout(() => Vibration.vibrate(), 250);
        event && props.closeModal && props.closeModal(event);
    }

    return (
        <Modal isVisible={props.showModal} onBackButtonPress={() => props?.closeModal && props?.closeModal()}>
            <RNCamera
                captureAudio={false}
                flashMode={RNCamera.Constants.FlashMode.auto}
                style={styles.cameraPreview}
                type={RNCamera.Constants.Type.back}
                onBarCodeRead={onBarCodeRead}>
                <BarcodeMask edgeBorderWidth={2} edgeColor={'red'} animatedLineColor='red'  showAnimatedLine={true} outerMaskOpacity={0.8} backgroundColor='transparent'/>
            </RNCamera>
        </Modal>
    )
};

export default observer(ProductCameraScanBC);