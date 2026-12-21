import { Bind } from "../utils/bind.js"
import { decoratedDescriptor } from "../utils/decoratedDescriptor.js"


/**
 * @param {string} selector
 * @param {Function} [cls]
 * @param {"touchUpInside"|"valueChanged"|"editingChanged"|"editingDidBegin"|"editingDidEnd"|"touchDown"} [controlEvent]
 * @returns {(target: object, name: string, descriptor?: PropertyDescriptor) => any}
 */
export function IBAction(selector, cls, controlEvent) {
    return (target, name, descriptor) => {
        var array = target["ibactions"] || []
        target["ibactions"] = array.concat({
            cls: cls,
            selector: selector,
            method: name,
            controlEvent: controlEvent,
            target: target,
        })
        Bind.registerPrototypeForRestore(target)
        return decoratedDescriptor(descriptor)
    }
}