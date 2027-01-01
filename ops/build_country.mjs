import {build} from 'vite'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const spec = JSON.parse(readFileSync('ops/public-update/request.json', 'utf8'))
const accountBuild = ['access-review', 'access-source'].includes(spec.scope)
// Keep local builds aligned with the protected Hosting workflow.
if (accountBuild) {
  if (process.env.VITE_INDIA_ACCESS !== undefined && process.env.VITE_INDIA_ACCESS !== 'true') {
    throw new Error('This release requires VITE_INDIA_ACCESS=true')
  }
  process.env.VITE_INDIA_ACCESS = 'true'
}
await build({publicDir:false,build:{outDir:'dist-country',manifest:true}})

// Repeat the protected job's digest check before uploading or requesting approval.
if (accountBuild && spec.reviewBuild) {
  execFileSync('python3', ['ops/check_build_digest.py'], {stdio:'inherit'})
}
