// Node.js 18+ · Instalación local, sin paquetes externos ni acceso a la red.
import {cp, mkdir, lstat, readFile, readdir} from 'node:fs/promises'
import {resolve, join, dirname} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'

const source = join(dirname(fileURLToPath(import.meta.url)), 'skills')
const names = ['landing-pro', 'componentes-pro', 'scroll-inmersivo']
const clients = {codex: ['.agents'], claude: ['.claude'], both: ['.agents', '.claude']}
const args = process.argv.slice(2)
const client = Object.hasOwn(clients, args[0]) ? args.shift() : 'codex'
const [mode, path, ...extra] = args
const user = mode === '--global' && !path
const project = mode === '--project' && path && !extra.length
const custom = mode === '--dest' && path && !extra.length && client === 'codex'
if (!user && !project && !custom) {
  console.error('Uso: node install.mjs [codex|claude|both] --global | --project RUTA\n     node install.mjs --dest RUTA')
  process.exit(2)
}
if (project && !(await lstat(resolve(path))).isDirectory()) throw Error('Indica una carpeta de proyecto existente')
const destinations = custom ? [resolve(path)] : clients[client].map(folder =>
  join(user ? homedir() : resolve(path), folder, 'skills'))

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

const conflicts = [], jobs = []
for (const name of names) {
  const src = join(source, name)
  const header = await readFile(join(src,'SKILL.md'),'utf8')
  if (!header.split(/\r?\n/).includes('name: '+name)) throw Error('Nombre inválido en '+name)
  for (const dir of destinations) {
    const target = join(dir,name)
    try { await lstat(target) }
    catch (error) {
      if (error.code !== 'ENOENT') throw error
      jobs.push({dir,src,target})
      continue
    }
    if (await identical(src,target)) console.log('Ya instalada en '+target)
    else conflicts.push(target)
  }
}
if (conflicts.length) {
  console.error('Hay versiones distintas en estas rutas\n'+conflicts.join('\n')+'\nNo se ha copiado nada. Revisa los cambios antes de reemplazarlas.')
  process.exit(1)
}
for (const {dir,src,target} of jobs) {
  await mkdir(dir,{recursive:true})
  await cp(src,target,{recursive:true,force:false,errorOnExist:true})
  console.log('Instalada en '+target)
}
