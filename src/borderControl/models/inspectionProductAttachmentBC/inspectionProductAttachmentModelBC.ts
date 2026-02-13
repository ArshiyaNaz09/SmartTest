import {
    types,
} from 'mobx-state-tree';
import { modelNames } from '../../../config/config';

const InspectionProductAttachmentModelBC = types.model(modelNames.InspectionProductHistoryModelBC, {
    
    FileName: types.maybeNull(types.string),
    FileExt: types.maybeNull(types.string),
    AssetFileBuffer: types.maybeNull(types.string),
    
}).actions(self => ({

    // Add functions here

})).views(self => ({

    // Add functions here

}));

export default InspectionProductAttachmentModelBC;