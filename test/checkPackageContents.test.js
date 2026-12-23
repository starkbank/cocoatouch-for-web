import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { test } from "node:test"
import { packageProblems } from "../scripts/checkPackageContents.mjs"


const completePackage = [{
    files: [
        "package.json", "README.md", "LICENSE", "src/index.js", "types/index.d.ts", "types/globals.d.ts",
        "eslint/globals.cjs", "webpack/xibLoader.cjs", "webpack/aliases.cjs", "styles/uikit.css",
    ].map((path) => ({path})),
}]

const withoutPath = (missingPath) => [{files: completePackage[0].files.filter((file) => file.path !== missingPath)}]

const runCli = (input) => spawnSync(process.execPath, ["scripts/checkPackageContents.mjs"], {input, encoding: "utf8"})


test("lists nothing for a complete package", () => {
    assert.deepEqual(packageProblems(completePackage), [])
})

test("names each required path when it is the only one missing", () => {
    for (const {path} of completePackage[0].files) {
        assert.deepEqual(packageProblems(withoutPath(path)), [`missing: ${path}`])
    }
})

test("the CLI exits 1 naming the path, and 0 on a complete package", () => {
    const missing = runCli(JSON.stringify(withoutPath("eslint/globals.cjs")))
    assert.equal(missing.status, 1)
    assert.match(missing.stderr, /missing: eslint\/globals\.cjs/)
    assert.equal(runCli(JSON.stringify(completePackage)).status, 0)
})
