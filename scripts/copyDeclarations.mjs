import { copyFileSync, mkdirSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"


// The build runs code from devDependencies, so nothing it writes is published as it is. Only the declaration files tsc writes are
// taken, as plain files: no code runs from them. The tarball itself is packed afterwards from the commit's own files.
// `entries` is what is found in the build's types folder: {path, kind}, with kind "file", "directory", "symlink" or "other".
function checkDeclarationEntries(entries) {
    const problems = []
    for (const {path, kind} of entries) {
        if (kind === "directory") {
            continue
        }
        if (kind !== "file") {
            problems.push(`not a regular file or directory: ${path}`)
            continue
        }
        if (!path.endsWith(".d.ts")) {
            problems.push(`not a declaration file: ${path}`)
        }
    }
    return problems
}


function readEntries(directory, prefix = "") {
    const entries = []
    for (const entry of readdirSync(join(directory, prefix), {withFileTypes: true})) {
        const path = prefix ? `${prefix}/${entry.name}` : entry.name
        if (entry.isDirectory()) {
            entries.push({path, kind: "directory"}, ...readEntries(directory, path))
            continue
        }
        entries.push({path, kind: entry.isFile() ? "file" : entry.isSymbolicLink() ? "symlink" : "other"})
    }
    return entries
}


// globals.d.ts is left out: the trusted script `scripts/globals.cjs` regenerates it from the commit.
function copyDeclarations(from, to) {
    const entries = readEntries(from)
    const problems = checkDeclarationEntries(entries)
    if (problems.length > 0) {
        return problems
    }
    for (const {path} of entries.filter((entry) => entry.kind === "file" && entry.path !== "globals.d.ts")) {
        mkdirSync(dirname(join(to, path)), {recursive: true})
        copyFileSync(join(from, path), join(to, path))
    }
    return []
}


if (process.argv[1] === fileURLToPath(import.meta.url)) {
    try {
        const problems = copyDeclarations(process.argv[2], process.argv[3])
        for (const problem of problems) {
            console.error(problem)
        }
        process.exit(problems.length === 0 ? 0 : 1)
    } catch (error) {
        console.error(error.message)
        process.exit(1)
    }
}
