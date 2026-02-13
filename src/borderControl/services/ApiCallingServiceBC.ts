import axios from 'axios';
import NetInfo from "@react-native-community/netinfo";

const API_METHODS = {
    GET: 'GET',
    POST: 'POST'
};

const API_TIMEOUT = 30000;

const apiNoInternetResponse = {
    Status: 'Failed',
    Message: 'Internet not available',
    ErrorMessage: 'Internet not available',
};

const apiConfig = (method: string, url: string, data: any = {}, timeout: number = API_TIMEOUT, headers: any = {}) => {
    return {
        method,
        url,
        data,
        timeout,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...headers
        }
    }
};

const isApiResponseOk = (response: any) => {
    return response && response?.status === 200;
};

const failedApiResponse = (response: any) => {
    return {
        Status: 'Failed',
        Message: response.data?.StatusCode,
        ErrorMessage: response.data?.Message
    }
};

const apiExceptionResponse = (error: any) => {
    return {
        Status: 'Failed',
        Error: error
    }
};

let ApiCallingServiceBC = {

    restApiGetRequest: async (url: any, timeout: number = API_TIMEOUT) => {
        let options = apiConfig(API_METHODS.GET, url, undefined, timeout);
        try {
            return await NetInfo.fetch().then(async (state: any) => {
                if (state.isConnected) {
                    return await axios(options).then((response: any) => {
                        if (isApiResponseOk(response)) return (response.data?.Success ? JSON.parse(response.data?.Data) : failedApiResponse(response));
                        else return failedApiResponse(response);
                    });
                }
                else return apiNoInternetResponse;
            });

        } catch (error) {
            return apiExceptionResponse(error);
        }
    },

    restApiPostRequest: async (url: any, payload: any, timeout: number = API_TIMEOUT) => {
        let options = apiConfig(API_METHODS.POST, url, payload, timeout);
        try {
            return await NetInfo.fetch().then(async (state: any) => {
                if (state.isConnected) {
                    return await axios(options).then((response: any) => {
                        if (isApiResponseOk(response)) return (response.data?.Success ? JSON.parse(response.data?.Data) : failedApiResponse(response));
                        else return failedApiResponse(response);
                    });
                }
                else return apiNoInternetResponse;
            });

        } catch (error) {
            return apiExceptionResponse(error);
        }
    },
};

export default ApiCallingServiceBC;