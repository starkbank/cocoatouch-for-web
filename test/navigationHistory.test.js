import { page } from "./dom.js"
import test from "node:test"
import assert from "node:assert/strict"
import { UINavigationController, UIViewController } from "../src/index.js"
import { stackCanHandle } from "../sample/src/navigationHistory.mjs"


test("the sample router leaves Back to the stack and rebuilds a discarded Forward destination", async function() {
    page("<cocoatouch></cocoatouch>")
    window.history.replaceState(null, "", "/navigation")
    class List extends UIViewController {}
    class Detail extends UIViewController {}
    List.nib = "<p>List</p>"
    Detail.nib = "<p>Detail</p>"
    var list = new List()
    var nav = new UINavigationController({rootViewController: list})
    var decisions = []
    function route(event) {
        decisions.push(stackCanHandle(nav, event.state))
    }
    function traverse(delta) {
        return new Promise((resolve) => {
            window.addEventListener("popstate", resolve, {once: true})
            window.history.go(delta)
        })
    }
    window.addEventListener("popstate", route)
    try {
        await new Promise((resolve) => nav.present(nav, {completion: resolve}))
        var detail = new Detail()
        detail.userActivity = {webpageURL: "/navigation/detail"}
        nav.pushViewController(detail, {animated: false})
        await traverse(-1)
        assert.equal(nav.topViewController, list)
        assert.equal(window.location.pathname, "/navigation")
        await traverse(1)
        assert.equal(window.location.pathname, "/navigation/detail")
        assert.deepEqual(decisions, [true, false])
        assert.equal(stackCanHandle(nav, null), false)
        assert.equal(stackCanHandle(nav, {cocoatouchNavDepth: -1}), false)
    } finally {
        window.removeEventListener("popstate", route)
    }
})
