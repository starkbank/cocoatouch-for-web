import { NSString } from "./nsstring.js"
import { NSRange } from "./nsrange.js"
import { CharacterSet } from "./characterset.js"
import { required, typed, arrayOf, enumeration, StringType } from "../utils/required.js"


const method = "String.range(of:options:)"
const signature = "Apple's is range(of:options:); write text.range({of: \"word\", options: [NSString.CompareOptions.caseInsensitive]})."
const optionsType = arrayOf(enumeration(NSString.CompareOptions, "NSString.CompareOptions"))
// A character as Foundation compares it: a base and the marks that follow it.
const composedCharacter = /\P{M}\p{M}*|\p{M}+/gu
const mark = /\p{M}/gu


// The text as the compare reads it, one piece per character, each keeping its
// place in the original so the match is reported there and not in the folded
// copy. .literal compares the code points as written, so it wins over
// .diacriticInsensitive, as in PDFDocument's find.
function _pieces(text, options) {
    var isLiteral = options.indexOf(NSString.CompareOptions.literal) !== -1
    var isCaseInsensitive = options.indexOf(NSString.CompareOptions.caseInsensitive) !== -1
    var isDiacriticInsensitive = !isLiteral && options.indexOf(NSString.CompareOptions.diacriticInsensitive) !== -1
    var characters = isLiteral ? Array.from(text) : text.match(composedCharacter) || []
    var location = 0
    return characters.map(function(character) {
        var folded = isLiteral ? character : character.normalize("NFD")
        if (isDiacriticInsensitive) { folded = folded.replace(mark, "") }
        if (isCaseInsensitive) { folded = folded.toLowerCase() }
        var piece = {location: location, length: character.length, folded: folded}
        location += character.length
        return piece
    })
}

// A match starts and ends between characters: "a" is not found inside "ã"
// unless the marks were asked away. A character folded to nothing (a lone
// mark under .diacriticInsensitive) neither starts a match nor is counted in
// its end.
function _range(text, of, options) {
    var pieces = _pieces(text, options)
    var needle = _pieces(of, options).map(function(piece) { return piece.folded }).join("")
    if (needle === "") { return null }
    var offsets = []
    var folded = ""
    for (var piece of pieces) {
        offsets.push(folded.length)
        folded += piece.folded
    }
    offsets.push(folded.length)
    var isBackwards = options.indexOf(NSString.CompareOptions.backwards) !== -1
    for (var step = 0; step < pieces.length; step++) {
        var first = isBackwards ? pieces.length - 1 - step : step
        if (pieces[first].folded === "" || !folded.startsWith(needle, offsets[first])) { continue }
        var after = offsets.indexOf(offsets[first] + needle.length, first + 1)
        if (after === -1) { continue }
        return new NSRange({
            location: pieces[first].location,
            length: pieces[after - 1].location + pieces[after - 1].length - pieces[first].location,
        })
    }
    return null
}

// Swift's String.range(of:options:), on every string once Foundation is
// imported, as the method is on every Swift string once Foundation is. Not
// enumerable, so a for...in over a string's keys does not meet it.
Object.defineProperty(String.prototype, "range", {
    /**
     * @this {string}
     * @param {object} labels
     * @param {string} labels.of
     * @param {string[]} [labels.options] NSString.CompareOptions cases
     * @returns {NSRange|null}
     */
    value: function range({of, options = []} = {}) {
        required(of, "of", StringType, method, signature)
        typed(options, "options", optionsType, method, signature)
        return _range(String(this), of, options)
    },
    writable: true,
    configurable: true,
})


const trimMethod = "String.trimmingCharacters(in:)"
const trimSignature = "Apple's is trimmingCharacters(in:); write text.trimmingCharacters({in: CharacterSet.whitespacesAndNewlines})."
const characterSetType = enumeration(CharacterSet, "CharacterSet")

// Swift's String.trimmingCharacters(in:): the string without the set's
// characters at both ends; the ones in the middle stay.
Object.defineProperty(String.prototype, "trimmingCharacters", {
    /**
     * @this {string}
     * @param {object} labels
     * @param {{characters: string}} labels.in a CharacterSet
     * @returns {string}
     */
    value: function trimmingCharacters({in: set} = {}) {
        required(set, "in", characterSetType, trimMethod, trimSignature)
        return String(this).replace(new RegExp(`^[${set.characters}]+|[${set.characters}]+$`, "gu"), "")
    },
    writable: true,
    configurable: true,
})

// Swift's String.isEmpty and String.count. count is the number of Characters,
// what a reader sees as one letter, so a flag or an accented letter written as
// two code points counts one, where length counts UTF-16 units.
Object.defineProperty(String.prototype, "isEmpty", {
    /** @this {string} @returns {boolean} */
    get: function isEmpty() {
        return this.length === 0
    },
    configurable: true,
})

Object.defineProperty(String.prototype, "count", {
    /** @this {string} @returns {number} */
    get: function count() {
        return _characterCount(String(this))
    },
    configurable: true,
})

function _characterCount(text) {
    if (typeof Intl === "undefined" || typeof Intl.Segmenter !== "function") {
        return (text.match(composedCharacter) || []).length
    }
    var count = 0
    for (var _ of new Intl.Segmenter(undefined, {granularity: "grapheme"}).segment(text)) { count++ }
    return count
}
