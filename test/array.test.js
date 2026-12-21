import "./setup.js"
import test from "node:test"
import assert from "node:assert/strict"
import "../src/index.js"


test("isEmpty and count read an array as Swift does", function() {
    assert.equal([].isEmpty, true)
    assert.equal([0].isEmpty, false)
    assert.equal([].count, 0)
    assert.equal(["a", "b", "c"].count, 3)
})

test("the array members are not met by a for...in, by its keys or by its JSON", function() {
    var keys = []
    for (var key in ["a"]) { keys.push(key) }
    assert.deepEqual(keys, ["0"])
    assert.deepEqual(Object.keys(["a"]), ["0"])
    assert.equal(JSON.stringify(["a"]), "[\"a\"]")
})

test("an array that is given a count of its own keeps it, as before the members existed", function() {
    var page = ["a", "b"]
    page.count = 40
    page.isEmpty = "kept"
    assert.equal(page.count, 40)
    assert.equal(page.isEmpty, "kept")
    assert.equal(["a"].count, 1)
})
