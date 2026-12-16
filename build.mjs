import { build } from "esbuild"
import { buildExtension } from "@ham2k/extension-tools"
await buildExtension(build, { dir: import.meta.dirname })
import { readFileSync, appendFileSync } from 'node:fs'
appendFileSync(import.meta.dirname+'/build/index.js','\n/*!\n'+readFileSync(import.meta.dirname+'/LICENSE-scope.txt','utf8')+'\n*/\n')
