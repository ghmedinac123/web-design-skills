// Node.js 18+ · Sin paquetes externos y sin comandos de red.
import {cp, mkdir, lstat, readFile} from 'node:fs/promises'
import {resolve, join, dirname} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'
const source=join(dirname(fileURLToPath(import.meta.url)), 'skills')
const [mode, path, ...extra]=process.argv.slice(2)
const user=mode==='--global' && !path
const project=mode==='--project' && path && !extra.length
const custom=mode==='--dest' && path && !extra.length
if(!user && !project && !custom){
  console.error('Uso: node install.mjs --global | --project RUTA | --dest DIRECTORIO_DE_SKILLS')
  process.exit(2)
}
if(project && !(await lstat(resolve(path))).isDirectory()) throw Error('Indica una carpeta de proyecto existente')
const dir=custom?resolve(path):join(user?homedir():resolve(path),'.agents','skills')
const names=['landing-pro','componentes-pro','scroll-inmersivo']
const conflicts=[]
for(const name of names){
  const header=await readFile(join(source,name,'SKILL.md'),'utf8')
  if(!header.split(/\r?\n/).includes('name: '+name)) throw Error('Nombre inválido en '+name)
  try{await lstat(join(dir,name));conflicts.push(name)}
  catch(error){if(error.code!=='ENOENT') throw error}
}
if(conflicts.length){
 console.error('Ya existen en '+dir+'\n'+conflicts.join(', ')+'\nNo se ha copiado nada. Revisa las versiones antes de reemplazarlas.')
 process.exit(1)
}
await mkdir(dir,{recursive:true})
for(const name of names){
 const target=join(dir,name)
 await cp(join(source,name),target,{recursive:true,force:false,errorOnExist:true})
 console.log('Instalada en '+target)
}
