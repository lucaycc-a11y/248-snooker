import { Project, SyntaxKind, Node, SourceFile } from 'ts-morph'
import * as fs from 'fs'

const mode = process.argv[2] // 'scan' | 'apply'
const files: string[] = JSON.parse(fs.readFileSync('/tmp/cm_files.json', 'utf8'))
const CJK = /[一-鿿]/
const project = new Project({ tsConfigFilePath: 'tsconfig.json', skipAddingFilesFromTsConfig: true })
for (const f of files) project.addSourceFileAtPath(f)

type Hit = { node: Node; text: string; kind: 'jsx' | 'attr' | 'str' }

function collect(sf: SourceFile): Hit[] {
  const out: Hit[] = []
  sf.forEachDescendant((n) => {
    if (Node.isJsxText(n)) {
      const t = n.getText().replace(/\s+/g, ' ').trim()
      if (CJK.test(t)) out.push({ node: n, text: t, kind: 'jsx' })
    } else if (Node.isStringLiteral(n) || Node.isNoSubstitutionTemplateLiteral(n)) {
      const t = n.getLiteralText()
      if (!CJK.test(t)) return
      const p = n.getParent()
      if (Node.isImportDeclaration(p) || Node.isExportDeclaration(p)) return
      if (Node.isJsxAttribute(p)) {
        const name = p.getNameNode().getText()
        if (name === 'data-cms-key' || name === 'className') return
        out.push({ node: n, text: t.trim(), kind: 'attr' })
      } else if (Node.isJsxExpression(p) && Node.isJsxAttribute(p.getParent())) {
        out.push({ node: n, text: t.trim(), kind: 'str' })
      } else {
        if (Node.isBinaryExpression(p) && p.getOperatorToken().getText() === '||') return
        out.push({ node: n, text: t.trim(), kind: 'str' })
      }
    }
  })
  return out
}

function insideComment(n: Node): boolean {
  return false
}

if (mode === 'scan') {
  const out: { file: string; text: string }[] = []
  for (const sf of project.getSourceFiles()) {
    for (const h of collect(sf)) out.push({ file: sf.getFilePath().replace(process.cwd() + '/', ''), text: h.text })
  }
  fs.writeFileSync('/tmp/cm_cands.json', JSON.stringify(out))
  console.log('candidates', out.length)
} else {
  const keymap: Record<string, string | null> = JSON.parse(fs.readFileSync('/tmp/cm_keymap.json', 'utf8'))
  const report: string[] = []
  let changed = 0
  for (const sf of project.getSourceFiles()) {
    const rel = sf.getFilePath().replace(process.cwd() + '/', '')
    const isClient = /^['"]use client['"]/.test(sf.getFullText().trimStart())
    const hits = collect(sf)
    const todo: { h: Hit; key: string; fn: Node }[] = []
    for (const h of hits) {
      const key = keymap[rel + '::' + h.text]
      if (!key) { report.push(`SKIP(no key) ${rel}: ${h.text.slice(0, 40)}`); continue }
      // enclosing function (component) — must be a function whose body is a block
      let fn: Node | undefined = h.node.getFirstAncestor(
        (a) => Node.isFunctionDeclaration(a) || Node.isArrowFunction(a) || Node.isFunctionExpression(a) || Node.isMethodDeclaration(a),
      )
      // climb to the outermost function that is a component (PascalCase name) if nested callbacks
      let comp: Node | undefined
      let cur: Node | undefined = fn
      while (cur) {
        let name = ''
        if (Node.isFunctionDeclaration(cur)) name = cur.getName() ?? ''
        else {
          const vd = cur.getFirstAncestorByKind(SyntaxKind.VariableDeclaration)
          if (vd && vd.getInitializer() && (vd.getInitializer() === cur || cur.getParent() === vd.getInitializer() || Node.isCallExpression(vd.getInitializer()!))) name = vd.getName()
        }
        if (/^[A-Z]/.test(name) || /^(Page|Layout|NotFound|Error)$/.test(name)) { comp = cur }
        cur = cur.getParent()?.getFirstAncestor(
          (a) => Node.isFunctionDeclaration(a) || Node.isArrowFunction(a) || Node.isFunctionExpression(a),
        )
        if (comp) break
      }
      if (!comp) {
        // default exported anonymous
        report.push(`SKIP(no component) ${rel}: ${h.text.slice(0, 40)}`)
        continue
      }
      // skip if inside a non-render context at module level
      todo.push({ h, key, fn: comp })
    }
    if (!todo.length) continue
    const fns = new Map<Node, boolean>()
    // apply replacements from the end so positions stay valid
    todo.sort((a, b) => b.h.node.getStart() - a.h.node.getStart())
    for (const { h, key } of todo) {
      const n = h.node
      const q = JSON.stringify(key)
      if (h.kind === 'jsx') {
        // keep leading/trailing whitespace of the text node
        const raw = n.getText()
        const lead = raw.match(/^\s*/)![0]
        const trail = raw.match(/\s*$/)![0]
        n.replaceWithText(`${lead}{tx(${q})}${trail}`)
      } else if (h.kind === 'attr') {
        const attr = n.getParent()
        if (attr && Node.isJsxAttribute(attr)) attr.getInitializerOrThrow().replaceWithText(`{tx(${q})}`)
      } else {
        n.replaceWithText(`tx(${q})`)
      }
    }
    // hooks
    const seen = new Set<Node>()
    for (const { fn } of todo) {
      if (seen.has(fn)) continue
      seen.add(fn)
      const f = fn as any
      const body = f.getBody?.()
      if (!body || !Node.isBlock(body)) { report.push(`SKIP(expr body) ${rel}`); continue }
      const isAsync = f.isAsync?.() === true
      const decl = isAsync
        ? `const tx = await getTranslations()`
        : `const tx = useTranslations()`
      if (!body.getText().includes('const tx =')) body.insertStatements(0, decl)
    }
    const needsServer = todo.some(() => !isClient) && sf.getFullText().includes('await getTranslations()')
    const hasUT = sf.getImportDeclarations().some((d) => d.getModuleSpecifierValue() === 'next-intl' && d.getNamedImports().some((i) => i.getName() === 'useTranslations'))
    if (sf.getFullText().includes('useTranslations()') && !hasUT) {
      const ex = sf.getImportDeclaration('next-intl')
      if (ex) ex.addNamedImport('useTranslations')
      else sf.insertImportDeclaration(0, { moduleSpecifier: 'next-intl', namedImports: ['useTranslations'] })
    }
    const hasGT = sf.getImportDeclarations().some((d) => d.getModuleSpecifierValue() === 'next-intl/server' && d.getNamedImports().some((i) => i.getName() === 'getTranslations'))
    if (sf.getFullText().includes('await getTranslations()') && !hasGT) {
      const ex = sf.getImportDeclaration('next-intl/server')
      if (ex) ex.addNamedImport('getTranslations')
      else sf.insertImportDeclaration(0, { moduleSpecifier: 'next-intl/server', namedImports: ['getTranslations'] })
    }
    // keep 'use client' first
    sf.saveSync()
    changed++
  }
  fs.writeFileSync('/tmp/cm_report.txt', report.join('\n'))
  console.log('changed files', changed, 'report lines', report.length)
}
