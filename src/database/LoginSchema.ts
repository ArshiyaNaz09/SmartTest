const LoginDetailsSchema :any = {

    name: 'Login',

    properties:
    {

        isLoggedIn: 'bool',
        InspectionArea:'string',
        loginResponse: 'string',
        username:'string',
        password:'string',

        // START - Border Control changes
        inspectorId: 'string'
        // END - Border Control changes
    }

};
export default LoginDetailsSchema;