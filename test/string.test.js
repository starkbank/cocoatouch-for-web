import "./setup.js"
import test from "node:test"
import assert from "node:assert/strict"
import { NSString, NSRange, CharacterSet } from "../src/index.js"


const caseInsensitive = NSString.CompareOptions.caseInsensitive
const diacriticInsensitive = NSString.CompareOptions.diacriticInsensitive
const literal = NSString.CompareOptions.literal
const backwards = NSString.CompareOptions.backwards


test("range(of:) answers an NSRange of the first match, in the string as written, and null when there is none", function() {
    var range = "House Stark".range({of: "Stark"})
    assert.ok(range instanceof NSRange)
    assert.deepEqual({location: range.location, length: range.length}, {location: 6, length: 5})
    assert.equal("House Stark".range({of: "Lannister"}), null)
    assert.equal("House Stark".range({of: ""}), null)
})

test("range(of:) is case and diacritic sensitive unless the options say otherwise", function() {
    assert.equal("House Stark".range({of: "stark"}), null)
    assert.equal("Padaria São João".range({of: "Sao"}), null)
    assert.equal("House Stark".range({of: "stark", options: [caseInsensitive]}).location, 6)
    assert.equal("Padaria São João".range({of: "Sao", options: [diacriticInsensitive]}).location, 8)
    assert.equal("Padaria São João".range({of: "sao joao", options: [caseInsensitive]}), null)
})

test("range(of:options:) with both options finds a name whatever its case and accents, and reports where it is in the original", function() {
    var text = "Padaria São João"
    var range = text.range({of: "SAO JOAO", options: [caseInsensitive, diacriticInsensitive]})
    assert.equal(text.slice(range.location, range.location + range.length), "São João")
    var decomposed = "Padaria Sa\u0303o Joa\u0303o"
    var other = decomposed.range({of: "são joão", options: [caseInsensitive, diacriticInsensitive]})
    assert.equal(decomposed.slice(other.location, other.location + other.length), "Sa\u0303o Joa\u0303o")
})

test("range(of:) holds a composed and a decomposed spelling as the same text, and .literal does not", function() {
    assert.equal("S\u00e3o".range({of: "Sa\u0303o"}).length, 3)
    assert.equal("Sa\u0303o".range({of: "S\u00e3o"}).length, 4)
    assert.equal("S\u00e3o".range({of: "Sa\u0303o", options: [literal]}), null)
    assert.equal("S\u00e3o".range({of: "sao", options: [literal, caseInsensitive, diacriticInsensitive]}), null)
    assert.equal("SAO".range({of: "sao", options: [literal, caseInsensitive]}).location, 0)
})

test("range(of:) matches whole characters: a letter is not found inside an accented one", function() {
    assert.equal("S\u00e3o".range({of: "a"}), null)
    assert.equal("Sa\u0303o".range({of: "a"}), null)
    assert.equal("Sa\u0303o".range({of: "a", options: [diacriticInsensitive]}).length, 2)
})

test(".backwards answers the last match", function() {
    assert.equal("stark stark".range({of: "stark"}).location, 0)
    assert.equal("stark stark".range({of: "stark", options: [backwards]}).location, 6)
    assert.equal("stark STARK".range({of: "stark", options: [backwards, caseInsensitive]}).location, 6)
})

test("range(of:) refuses a call without of, a non-string and an option that is not a CompareOptions case", function() {
    assert.throws(function() { "stark".range() }, /String\.range\(of:options:\) requires a of/)
    assert.throws(function() { "stark".range({of: 3}) }, TypeError)
    assert.throws(function() { "stark".range({of: "s", options: ["anchored"]}) }, TypeError)
    assert.throws(function() { "stark".range({of: "s", options: caseInsensitive}) }, TypeError)
})

test("range is not enumerable on strings", function() {
    var keys = []
    for (var key in "ab") { keys.push(key) }
    assert.deepEqual(keys, ["0", "1"])
})

test("trimmingCharacters(in:) takes the set's characters off both ends and leaves the ones in the middle", function() {
    assert.equal("  House Stark \n".trimmingCharacters({in: CharacterSet.whitespacesAndNewlines}), "House Stark")
    assert.equal("\t House Stark \n".trimmingCharacters({in: CharacterSet.whitespaces}), "House Stark \n")
    assert.equal("\n House Stark \r\n".trimmingCharacters({in: CharacterSet.newlines}), " House Stark ")
    assert.equal("\u00A0\u2003Stark\u2028".trimmingCharacters({in: CharacterSet.whitespacesAndNewlines}), "Stark")
    assert.equal(" \n ".trimmingCharacters({in: CharacterSet.whitespacesAndNewlines}), "")
})

test("trimmingCharacters(in:) requires the set, and it has to be a CharacterSet", function() {
    assert.throws(function() { " a ".trimmingCharacters() }, /String\.trimmingCharacters\(in:\) requires a in/)
    assert.throws(function() { " a ".trimmingCharacters({in: " "}) }, /expects a CharacterSet for in/)
})

test("isEmpty and count read a string as Swift does: no characters, and one per letter a reader sees", function() {
    assert.equal("".isEmpty, true)
    assert.equal(" ".isEmpty, false)
    assert.equal("Stark".count, 5)
    assert.equal("Sa\u0303o".count, 3)
    assert.equal("🇧🇷".count, 1)
    assert.equal("🇧🇷".length, 4)
    assert.equal("".count, 0)
})

test("the string members are not met by a for...in over a string", function() {
    var keys = []
    for (var key in "ab") { keys.push(key) }
    assert.deepEqual(keys, ["0", "1"])
})
