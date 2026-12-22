import {it,expect} from 'vitest'
import {MongoMemoryServer} from 'mongodb-memory-server-core'
import mongoose from 'mongoose'
import request from 'supertest'
import {createApp} from './app.js'
it('enforces CSRF, login, household isolation and roles',async()=>{
const db=await MongoMemoryServer.create()
try{
await mongoose.connect(db.getUri())
const origin='http://localhost:3000'
const app=createApp(origin,'a'.repeat(40))
const agent=()=>request.agent(app).set('Origin',origin).set('X-SplitStay','1')
const a=agent(),b=agent()
await request(app).post('/api/auth/login').expect(403)
const credentials={name:'Ana',email:'a@example.org',password:'long password'}
await a.post('/api/auth/register').send(credentials).expect(200)
await b.post('/api/auth/register').send({...credentials,email:'b@example.org'}).expect(200)
const base='/api/households'
const path=base+'/'+(await a.post(base).send({name:'Lake'}).expect(200)).body.id
await b.get(path).expect(404)
await b.post(base+'/join').send({code:{$ne:null}}).expect(400)
const {code}=(await a.post(path+'/invites').expect(200)).body
await b.post(base+'/join').send({code}).expect(200)
await b.post(path+'/invites').expect(403)
expect((await b.get(path)).body.members).toHaveLength(2)
await b.post('/api/auth/logout').expect(200)
await b.get(path).expect(401)
}finally{await mongoose.disconnect();await db.stop()}
},120000)
