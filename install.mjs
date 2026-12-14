// Node.js 18+ · Instalación local, sin paquetes externos ni acceso a la red.
import {cp, mkdir, rename, mkdtemp, lstat, readFile, readdir} from 'node:fs/promises'
import {resolve, join, dirname} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'

const source = join(dirname(fileURLToPath(import.meta.url)), 'skills')
const names = ['landing-pro', 'rendimiento-web']
const legacy = ['componentes-pro', 'scroll-inmersivo']
// Carpeta de skills de cada cliente dentro del proyecto y dentro del usuario.
const places = {
  codex: {project: ['.agents', 'skills'], user: ['.agents', 'skills']},
  claude: {project: ['.claude', 'skills'], user: ['.claude', 'skills']},
  antigravity: {project: ['.agents', 'skills'], user: ['.gemini', 'config', 'skills']},
}
const clients = {codex: ['codex'], claude: ['claude'], antigravity: ['antigravity'], both: ['codex', 'claude'], all: ['codex', 'claude', 'antigravity']}
const args = process.argv.slice(2)
const migrate = args.at(-1) === '--migrate'
if (migrate) args.pop()
const client = Object.hasOwn(clients, args[0]) ? args.shift() : 'codex'
const [mode, path, ...extra] = args
const user = mode === '--global' && !path
const project = mode === '--project' && path && !extra.length
const custom = mode === '--dest' && path && !extra.length && client === 'codex'
if (!user && !project && !custom) {
  console.error('Uso: node install.mjs [codex|claude|antigravity|both|all] --global | --project RUTA\n     node install.mjs --dest RUTA [--migrate]')
  process.exit(2)
}
if (project && !(await lstat(resolve(path))).isDirectory()) throw Error('Indica una carpeta de proyecto existente')
const destinations = custom ? [resolve(path)] : [...new Set(clients[client].map(name =>
  join(user ? homedir() : resolve(path), ...places[name][user ? 'user' : 'project'])))]

async function identical(a,b) {
  const info = await lstat(b)
  if (!info.isDirectory()) return false
  const files = await readdir(a, {withFileTypes:true})
  const other = await readdir(b)
  if (files.length !== other.length) return false
  for (const file of files) {
    if (!other.includes(file.name)) return false
    const src = join(a,file.name), dest = join(b,file.name)
    if (file.isDirectory()) {
      if (!await identical(src,dest)) return false
    } else if (!file.isFile() || !(await lstat(dest)).isFile() ||
               !(await readFile(src)).equals(await readFile(dest))) return false
  }
  return true
}

const conflicts = [], jobs = [], moved = []
for (const dir of destinations) {
  if (dir === source) throw Error('Elige una carpeta de destino distinta de la fuente')
  for (const name of [...names,...legacy]) {
    const src = join(source, name)
    const target = join(dir,name)
    const current = names.includes(name)
    if (current) {
      const header = await readFile(join(src,'SKILL.md'),'utf8')
      if (!header.split(/\r?\n/).includes('name: '+name)) throw Error('Nombre inválido en '+name)
    }
    let info
    try { info = await lstat(target) }
    catch (error) {
      if (error.code !== 'ENOENT') throw error
      if (current) jobs.push({dir,src,target})
      continue
    }
    if (current && await identical(src,target)) {
      console.log('Ya instalada en '+target)
      continue
    }
    if (!migrate || !info.isDirectory() || !(await readFile(join(target,'SKILL.md'),'utf8')).split(/\r?\n/).includes('name: '+name)) {
      conflicts.push(target)
      continue
    }
    moved.push({dir,target,name})
    if (current) jobs.push({dir,src,target})
  }
}
if (conflicts.length) {
  console.error('Se encontraron otras versiones en\n'+conflicts.join('\n')+'\nRevisa esas carpetas. Usa --migrate al final para guardar las versiones anteriores y actualizar.')
  process.exit(1)
}
const backups = new Map()
for (const {dir,target,name} of moved) {
  if (!backups.has(dir)) backups.set(dir,await mkdtemp(join(dirname(dir),'web-design-backup-')))
  const dest=join(backups.get(dir),name)
  await rename(target,dest)
  console.log('Versión anterior conservada en '+dest)
}
for (const {dir,src,target} of jobs) {
  await mkdir(dir,{recursive:true})
  await cp(src,target,{recursive:true,force:false,errorOnExist:true})
  console.log('Instalada en '+target)
}
