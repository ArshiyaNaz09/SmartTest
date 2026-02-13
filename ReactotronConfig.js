import Reactotron from 'reactotron-react-native';
import { NativeModules } from 'react-native';
let log;
let reactotron;
if (__DEV__) {
    const host = NativeModules.SourceCode.scriptURL
        ?.split("://")[1]
        ?.split(":")[0];
    console.log("host", host);
    const tron = Reactotron
        .configure({
            host
        })
        .useReactNative() // add all built-in react native plugins
        .connect();
    log = tron.log
}

export { reactotron, log };




// import Reactotron from 'reactotron-react-native'
// import { AsyncStorage } from '@react-native-community/async-storage'
// Reactotron
//     .setAsyncStorageHandler(AsyncStorage) // AsyncStorage would either come from `react-native` or `@react-native-community/async-storage` depending on where you get it from
//     .configure() // controls connection & communication settings
//     .useReactNative() // add all built-in react native plugins
//     .connect()