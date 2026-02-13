
import { addMiddleware } from "mobx-state-tree";

const rootMiddleware = (rootStore: any) => {

    addMiddleware(rootStore, (call, next, abort) => {
        // debugger;
        if (call.name === "addTodo") {
            // wont be logged and underlying action wont be reached
            abort(call.args[0])
        } else if (call.name === "setUsername") {
            next({ ...call, args: [call.args[0]] });
        } else {
            next(call);
        }
    });

}

export default rootMiddleware;