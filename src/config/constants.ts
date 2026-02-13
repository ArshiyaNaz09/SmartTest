export const constants = {
    CHECKLIST_STATUS: {
        COMPLIANT: "compliant",
        NON_COMPLIANT: "non compliant",
        UNSATISFACTORY: "unsatisfactory",
        GRANT_RELEASED: "grant released",
        FORWARD_FOR_SAMPLING: "forward for sampling",
        RETEST: "retest",
        UNDERTAKING_REQUIRED: 'undertaking required',
        TRANSFER_INITIATED: "transfer initiated",
        CLOSED: "closed",
        RETURNED: "returned",
        DISPOSAL_LETTER_ISSUED: "disposal letter issued"
    },
    SR_STATUS: {
        EXPORT: "export",
        IMPORT: "import",
        TRANSFER: "transfer",
        WAREHOUSE: "warehouse",
        IMPORT_REQUEST: "import request",
        REQUEST_FOR_INFORMATION: "request for information"
    },
    CHANNEL_COLORS: {
        RED: 'red',
        YELLOW: 'yellow',
        GREEN: 'green'
    },
    PRODUCT_FILTER_TYPES: {
        CHANNEL: 'channel',
        COUNTRY: 'country',
        BRAND: 'brand',
        ALERT: 'alert',
        SEARCH: 'search'
    },
    TRANSFER_TYPES: {
        WAREHOUSE: 'WAREHOUSE',
        EMIRATE: 'EMIRATE'
    },
    DASHBOARD_TASK_TYPES: {
        MY_TASKS: 'MyTasks',
        TEAMS_TASKS: 'TeamTasks',
        COMPLETED_TASKS: 'Completed',
        TRANSFER_TASKS: 'Transfer',
        ALL_TASKS: 'All',
        PENDING_TASKS: 'Pending'
    },
    REPORT_TYPES: {
        IMPORT: "Import",
        SAMPLE: "Sample"
    },
    DEFAULT_SAMPLING_QUANTITY: 5,
    ALLOWED_IMAGE_EXTENSIONS: {
        PNG: 'png',
        JPG: 'jpg',
        JPEG: 'JPEG'
    },
    SAMPLING_REASONS: {
        OTHERS: "Others",
        IMPORT: "Import Request"
    },
    LANGUAGES: {
        ENGLISH: 'en',
        ARABIC: 'ar'
    },
    INSPECTION_CONFIRMATION_FIELDS: {
        PRODUCT_ACTION: 'PRODUCT_ACTION',
        CONTRAVENTION: 'CONTRAVENTION',
        REMARKS: 'REMARKS'
    },
    PICKER_TYPES: {
        CHECKLIST: 'CHECKLIST',
        PRODUCT_STATUS: 'PRODUCT_STATUS'
    },
    CUSTOMS_STATUS: {
        WAITING_BORDER_RELEASE: 'Waiting Border Release',
        ACKNOWLEDGED: 'Acknowledged',
        APPROVED: 'Request Approved',
        REJECTED: 'Request Rejected',
        SUSPENDED: 'Suspended',
        SUSPENDED_OFF: 'Suspended Off',
        CLOSED: 'Closed',
        IN_PROGRESS: 'Declaration In Progress',
        LINK_DECLARATION: 'Link Declaration'
    },
    ATTACHMENTS: {
        BILL_OF_ENTRY: 'BillOfEntry',
        SR_INFORMATION :'SrInformation'
    },
    COMPLIANT_ICON_STATUS: {
        COMPLIANT: 'COMPLIANT',
        NON_COMPLIANT: 'NON_COMPLIANT',
        SUSPEND: 'SUSPEND',
    },
    ALERT_APPLICABLE: 'APPLICABLE',
    ALERT_NOT_APPLICABLE: 'NOT_APPLICABLE',
    BORDER_INSPECTION_AREA: 'border',
    ACKNOWLEDGED_STATUS: 'acknowledged',
    SCHEDULED_STATUS: 'scheduled',
    DELAYED_STATUS: 'delayed',
    RECALL_TASK: 'recall',
    SUCCESS_API_STATUS: 'success',
    FAILED_API_STATUS: 'failed',
    DATE_PICKER_FORMAT: 'YYYY-MM-DD',
    DATE_DEFAULT_FORMAT: 'DD/MM/yyyy',
    DATE_TIME_FORMAT_ACK: 'MM/DD/yyyy HH:mm:ss',
    DATE_TIME_FORMAT: 'DD/MM/yyyy HH:mm:ss',
    DATE_TIME_FORMAT_ACKNOWLEDGE: 'MM/DD/yyyy HH:mm:ss',
    SIEBEL_DEFAULT_DATE_FORMAT: 'MM/DD/yyyy',
    FORWARD_FOR_SAMPLING: "forward for sampling",
    FORWARD_FOR_SAMPLING_AND_RELEASE: "forward for sampling & release",
    DEFAULT_SAMPLING_REASON: "Import Request",
    SCHEDULED_STATUS_VALUE: 'Scheduled',
    ACKNOWLEDGED_STATUS_VALUE: "Acknowledged",
    COMPLETED_STATUS_VALUE: "Completed",
    IN_PROGRESS_STATUS_VALUE: 'In Progress',
    UNDERTAKING_FINANCIAL_FLAG: "FinancialUTFlag",
    UNDERTAKING_NORMAL_FLAG: "NonfinancialUTFlag",
    UNDERTAKING_FINALIZE_FLAG: "UTFinalFlag",
    ALL_FILTER: 'all',
    FILTER_YES: 'yes',
    FILTER_NO: 'no',
    TASK_FILTER_DELAYED: 'delayed',
    TASK_FILTER_SCHEDULED: 'scheduled',
    TASK_FILTER_INSPECTION: 'inspection',
    TASK_PAGE_SIZE: 10,
    TRANSFER_PAGE_SIZE: 100,
    BACKGROUND_STATE: "background"
};

// Following the existing approach already implemented in MyTasks to avoid logic changes

export const BORDER_TASKS_FILTER_OPTIONS_EN = [
    { label: 'No Filter', value: '' },
    { label: 'Inspection', value: 'Inspection' },
    { label: 'Delayed', value: 'Delayed' },
    { label: 'Scheduled', value: 'Scheduled' },
];

export const BORDER_TASKS_SORT_OPTIONS_EN = [
    { label: 'Status', value: 'Status' },
    { label: 'Date', value: 'Date' },
    { label: 'Priority', value: 'Priority' },
];

export const BORDER_TASKS_INSPECTION_OPTIONS_EN = [
    { label: 'Import', value: 'Imp' },
    { label: 'Export', value: 'Exp' },
    { label: 'Recall', value: 'Recall' },
    { label: 'Warehouse', value: 'Warehouse' },
    { label: 'Border', value: 'Border' },
];

export const PRODUCT_FILTERS_DATA = [
    { type: constants.PRODUCT_FILTER_TYPES.CHANNEL, value: "" },
    { type: constants.PRODUCT_FILTER_TYPES.ALERT, value: "" },
    { type: constants.PRODUCT_FILTER_TYPES.COUNTRY, value: "" },
    { type: constants.PRODUCT_FILTER_TYPES.BRAND, value: "" },
    { type: constants.PRODUCT_FILTER_TYPES.SEARCH, value: "" },
];

export const PRODUCT_CHANNEL_OPTIONS_EN = [
    { default: '', answer: 'All' },
    { default: 'red', answer: 'Red' },
    { default: 'yellow', answer: 'Yellow' },
    { default: 'green', answer: 'Green' },
];

export const PRODUCT_CHANNEL_OPTIONS_AR = [
    { default: '', answer: 'الكل' },
    { default: 'red', answer: 'أحمر' },
    { default: 'yellow', answer: 'أصفر' },
    { default: 'green', answer: 'أخضر' },
];

export const PRODUCT_ALERT_OPTIONS_EN = [
    { default: '', answer: 'All' },
    { default: 'yes', answer: 'Yes' },
    { default: 'no', answer: 'No' },
];

export const PRODUCT_ALERT_OPTIONS_AR = [
    { default: '', answer: 'الكل' },
    { default: 'yes', answer: 'نعم' },
    { default: 'no', answer: 'لا' },
];