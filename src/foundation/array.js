// Swift's Array.isEmpty and Array.count, on every array once Foundation is
// imported. They are the standard library's, which a Swift file has without
// importing anything; Foundation is the first import every file here has.
//
// Not enumerable, so a for...in over an array does not meet them. An
// assignment still works and makes an own property, as it did before these
// existed: a page or a library that kept a count on an array keeps it.
function _define(name, get) {
    Object.defineProperty(Array.prototype, name, {
        get: get,
        set: function(value) {
            Object.defineProperty(this, name, {value: value, writable: true, enumerable: true, configurable: true})
        },
        configurable: true,
    })
}

_define("isEmpty", /** @this {any[]} @returns {boolean} */ function isEmpty() {
    return this.length === 0
})

_define("count", /** @this {any[]} @returns {number} */ function count() {
    return this.length
})
