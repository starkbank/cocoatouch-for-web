// A pop can reveal an existing controller. Forward to a discarded one needs
// the same route construction as a fresh load, without pushing another entry.
export function stackCanHandle(stack, state) {
    var depth = state && state.cocoatouchNavDepth
    return Number.isInteger(depth) && depth >= 0 && depth < stack.viewControllers.length
}
