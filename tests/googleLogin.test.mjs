import test from 'node:test'
import assert from 'node:assert/strict'
import {startGoogle,authMessage} from '../src/app/googleLogin.mjs'
import config from '../next.config.mjs'

const blocked = {code:'auth/popup-blocked'}
const popup = async () => { throw blocked }
const redirect = async () => 'redirect'

test('desktop opens one popup and keeps its result',async()=>{
  assert.equal(await startGoogle({popup:async()=>'user',redirect}),'user')
})
test('blocked popup falls back once',async()=>{
  const calls=[]
  await startGoogle({popup:async()=>{calls.push('popup');throw blocked},redirect:async()=>calls.push('redirect')})
  assert.deepEqual(calls,['popup','redirect'])
})
test('cancelling does not trigger another login',async()=>{
  const error={code:'auth/popup-closed-by-user'}
  await assert.rejects(startGoogle({popup:async()=>{throw error},redirect}),error)
})
test('without same-origin configuration, the original error is actionable',async()=>{
  await assert.rejects(startGoogle({popup}),blocked)
  assert.match(authMessage(blocked),/email/)
})
test('touch and explicit same-tab flows skip popups',async()=>{
  for(const option of ['mobile','sameTab']){
    assert.equal(await startGoogle({popup:()=>assert.fail(),redirect,[option]:true}),'redirect')
  }
})
test('proxy destination is fixed to the Firebase project',async()=>{
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID='demo-project'
  assert.equal((await config.rewrites())[0].destination,'https://demo-project.firebaseapp.com/__/auth/:path*')
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID='untrusted.example/path'
  assert.deepEqual(await config.rewrites(),[])
})
