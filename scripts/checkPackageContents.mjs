import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"


// What a consumer cannot do without. `files` in package.json decides what else ships, and packing with --ignore-scripts
// skips the build that writes types/ and eslint/, so a missing one is the failure worth catching.
const requiredPaths = [
    "package.json",
    "README.md",
    "LICENSE",
    "src/index.js",
    "types/index.d.ts",
    "types/globals.d.ts",
    "eslint/globals.cjs",
    "webpack/xibLoader.cjs",
    "webpack/aliases.cjs",
    "styles/uikit.css",
]


export function packageProblems(packOutput) {
    const paths = new Set(packOutput.flatMap((entry) => entry.files.map((file) => file.path)))
    return requiredPaths.filter((path) => !paths.has(path)).map((path) => `missing: ${path}`)
}


if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const problems = packageProblems(JSON.parse(readFileSync(0, "utf8")))
    for (const problem of problems) {
        console.error(problem)
    }
    process.exit(problems.length === 0 ? 0 : 1)
}
