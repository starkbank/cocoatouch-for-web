import "./setup.js"
import test from "node:test"
import assert from "node:assert/strict"
import { UIView } from "../src/index.js"


function viewWithLog() {
    var view = new UIView("#layout")
    view.log = []
    view.layoutSubviews = function() { this.log.push("layoutSubviews") }
    return view
}

// One frame at a time, run by hand, as a browser runs them between paints.
function withFrames(body) {
    var frames = []
    globalThis.requestAnimationFrame = function(run) { frames.push(run) }
    try {
        body(function() { frames.splice(0).forEach(function(run) { run() }) })
    } finally {
        delete globalThis.requestAnimationFrame
    }
}

test("setNeedsLayout() lays the view out at the next frame, once however many times it was asked", function() {
    withFrames(function(runFrame) {
        var view = viewWithLog()
        view.setNeedsLayout()
        view.setNeedsLayout()
        assert.deepEqual(view.log, [])
        runFrame()
        assert.deepEqual(view.log, ["layoutSubviews"])
        runFrame()
        assert.deepEqual(view.log, ["layoutSubviews"])
        view.setNeedsLayout()
        runFrame()
        assert.deepEqual(view.log, ["layoutSubviews", "layoutSubviews"])
    })
})

test("layoutIfNeeded() lays out now a view that was asked to, and does nothing for one that was not", function() {
    withFrames(function(runFrame) {
        var view = viewWithLog()
        view.layoutIfNeeded()
        assert.deepEqual(view.log, [])
        view.setNeedsLayout()
        view.layoutIfNeeded()
        assert.deepEqual(view.log, ["layoutSubviews"])
        runFrame()
        assert.deepEqual(view.log, ["layoutSubviews"])
    })
})

test("a view disposed before the frame is not laid out", function() {
    withFrames(function(runFrame) {
        var view = viewWithLog()
        view.setNeedsLayout()
        view._dispose()
        runFrame()
        assert.deepEqual(view.log, [])
    })
})

test("where there are no frames setNeedsLayout() lays out at once", function() {
    var view = viewWithLog()
    view.setNeedsLayout()
    assert.deepEqual(view.log, ["layoutSubviews"])
})
