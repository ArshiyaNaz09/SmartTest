// Import native modules
import React, { useContext, useEffect, useRef, useState } from 'react';

// Import UI components/widgets
import { View, Text } from "react-native";
import { Stopwatch } from 'react-native-stopwatch-timer';

// Import dependencies
import { RootStoreModel } from '../../store/rootStore';
import useInject from '../../hooks/useInject';
import { observer } from 'mobx-react';
import { Context } from '../../utils/Context';

// Import styles
import { styles as textStyles } from '../styles/textStyles';
import { styles } from '../styles/timerStyles';
import { stopWatchHiddenStyles, stopWatchStyles } from '../styles/stopwatchStyles';

interface Props {
    screenTitle?: string;
    hideTimer?: boolean;
    resetTimer?: boolean;
    updateInspectionTime?: any;
};

// This component shows the a value (Inspection ID) and a StopWatch timer
const TitleWithIdAndTimerBC: React.FC<Props> = (props: Props) => {

    const mapStore = (rootStore: RootStoreModel) => ({
        inspectionDetailsDraft: rootStore.inspectionDetailsModelBC,
    });
    const { inspectionDetailsDraft } = useInject(mapStore);

    const context: any = useContext(Context);
    const chosenLanguage = context?.isArabic ? "ar" : "en";

    let elapsedTime = useRef('');
    let elapsedTimeMs = useRef(0);

    // Update the timer based on each product inspection timer
    const [stopwatchStarted, setStopwatchStarted] = useState(inspectionDetailsDraft.getInspectionStarted());
    const [startTime, updateStartTime] = useState(inspectionDetailsDraft.getInspectionElapsedTimeMs());

    useEffect(() => {
        setStopwatchStarted(inspectionDetailsDraft.getInspectionStarted());
        updateStartTime(inspectionDetailsDraft.getInspectionElapsedTimeMs());

        // Set function of update times to parent without handling app & navigation state
        if (props.updateInspectionTime) props.updateInspectionTime.current = () => updateTimes();
    }, [inspectionDetailsDraft.getInspectionStarted()]);

    const updateTimes = () => {
        inspectionDetailsDraft.updateInspectionElapsedTime(elapsedTime.current);
        inspectionDetailsDraft.updateInspectionElapsedTimeMs(elapsedTimeMs.current);
    }

    const renderTimer = () => {
        return (
            <Stopwatch
                start={stopwatchStarted}
                reset={!stopwatchStarted}
                startTime={props.resetTimer ? 0 : startTime}
                // Use a timer for background calculation in the screens where not required
                options={props.hideTimer ? stopWatchHiddenStyles : stopWatchStyles}
                getTime={(time: any) => {
                    elapsedTime.current = time?.toString();
                }}
                getMsecs={(mSecs: number) => {
                    elapsedTimeMs.current = mSecs;
                }}
            />
        )
    }

    return (
        <View style={styles.container}>
            <View style={[styles.subContainer, context?.isArabic ? textStyles.rowDirectionAr : textStyles.rowDirectionEn]}>
                <View style={styles.requestIdContainer}>
                    <Text numberOfLines={1} style={styles.textStyle}>{inspectionDetailsDraft.getInspectionNumber() || '--'}</Text>
                </View>
                {
                    props.hideTimer ? null :
                        <View style={styles.separatorContainer}>
                            <View style={styles.horizontalSeparator} />
                        </View>
                }
                {renderTimer()}
            </View>
            {(props.screenTitle) && <Text style={styles.titleStyle}>{props.screenTitle}</Text>}
        </View>
    );
}

export default observer(TitleWithIdAndTimerBC);