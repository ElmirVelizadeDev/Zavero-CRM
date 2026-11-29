import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceRoot = path.join(frontendRoot, 'src')
const routeRoot = path.join(sourceRoot, 'app', 'router', 'routes')

async function collectFiles(directory, extension) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const fullPath = path.join(directory, entry.name)
    return entry.isDirectory() ? collectFiles(fullPath, extension) : entry.name.endsWith(extension) ? [fullPath] : []
  }))
  return nested.flat()
}

test('registered routes retain unique names, page components, and dedicated stylesheets', async () => {
  const routeFiles = await collectFiles(routeRoot, '.ts')
  const routeRecords = []

  for (const file of routeFiles) {
    const source = await readFile(file, 'utf8')
    const records = [...source.matchAll(/\{[\s\S]*?path:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?component:\s*\(\)\s*=>\s*import\('([^']+\.vue)'\)/g)]
    routeRecords.push(...records.map(([, routePath, routeName, componentImport]) => ({ routePath, routeName, componentImport })))
  }

  assert.equal(routeRecords.length, 72, 'expected all 72 existing route records')
  assert.equal(new Set(routeRecords.map(({ routePath }) => routePath)).size, 72, 'route paths must be unique')
  assert.equal(new Set(routeRecords.map(({ routeName }) => routeName)).size, 72, 'route names must be unique')

  const stylesheetImports = new Set()
  for (const { componentImport, routeName } of routeRecords) {
    const componentPath = path.join(sourceRoot, componentImport.replace('@/',''))
    const componentSource = await readFile(componentPath, 'utf8')
    const imports = [...componentSource.matchAll(/import\s+['"]([^'"]+\.css)['"]/g)]
    assert.equal(imports.length, 1, `${routeName} must import exactly one page stylesheet`)

    const stylesheetPath = path.resolve(path.dirname(componentPath), imports[0][1])
    const relativeStylesheetPath = path.relative(sourceRoot, stylesheetPath)
    assert.ok(relativeStylesheetPath.startsWith('features'), `${routeName} stylesheet must stay in its feature`)
    assert.ok(!stylesheetImports.has(stylesheetPath), `${routeName} stylesheet must be unique`)
    stylesheetImports.add(stylesheetPath)

    const stylesheet = await readFile(stylesheetPath, 'utf8')
    assert.ok(stylesheet.trim().length > 0, `${routeName} stylesheet must contain CSS`)
  }

  const allStylesheets = await collectFiles(path.join(sourceRoot, 'features'), '.css')
  const pageStylesheets = allStylesheets.filter((file) => file.includes(`${path.sep}styles${path.sep}`))
  assert.equal(pageStylesheets.length, 72, 'expected exactly 72 feature page stylesheets')
  assert.equal(stylesheetImports.size, 72, 'every page stylesheet must be imported once')
})
