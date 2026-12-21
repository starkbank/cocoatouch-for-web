// Foundation's CharacterSet. A frozen namespace of the sets this package
// honours, not a class: a set built by hand (init(charactersIn:), union) has
// no member here that would read it.
//
// Apple's definitions: whitespaces is Unicode General Category Zs and
// CHARACTER TABULATION; newlines is U+000A to U+000D, U+0085, U+2028 and
// U+2029.
const whitespaces = "\\p{Zs}\\t"
const newlines = "\\n\\u000B\\f\\r\\u0085\\u2028\\u2029"

function _set(characters) {
    return Object.freeze({characters: characters})
}


export const CharacterSet = Object.freeze({
    whitespaces: _set(whitespaces),
    newlines: _set(newlines),
    whitespacesAndNewlines: _set(whitespaces + newlines),
})
