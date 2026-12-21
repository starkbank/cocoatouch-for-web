import { page } from "./dom.js"
import test from "node:test"
import assert from "node:assert/strict"
import { UIView } from "../src/index.js"


class Dots extends UIView {
    log = []
    willMove({toSuperview}) { if (this.log) { this.log.push("willMove") } }
    didMoveToSuperview() { this.log.push("didMoveToSuperview") }
    didMoveToWindow() { this.log.push("didMoveToWindow") }
    awakeFromNib() { this.log.push("awakeFromNib") }
    layoutSubviews() { this.log.push("layoutSubviews") }
}
Dots.nib = "<div class=\"dots\"></div>"

test("addSubview of a view that is already a subview moves it to the end and sends it nothing", function() {
    page("<div id=\"holder\"></div>")
    var holder = new UIView("#holder")
    var dots = new Dots()
    var other = UIView.loadFromNib("<div class=\"other\"></div>")
    holder.addSubview(dots)
    holder.addSubview(other)
    var element = dots.$el[0]
    dots.log = []

    holder.addSubview(dots)

    assert.deepEqual(dots.log, [])
    assert.equal(dots.$el[0], element)
    assert.equal(document.querySelectorAll("#holder .dots").length, 1)
    assert.equal(document.querySelector("#holder").lastElementChild, element)
    assert.deepEqual(holder.subviews, [other, dots])
})
