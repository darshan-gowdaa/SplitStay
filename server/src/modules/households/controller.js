import {list,open,member,invite} from './service.js'
export async function me(req,res){res.json(await list(req.user))}
export async function enter(req,res){res.json(await open(req.user,req.body,req.path==='/join'))}
export async function scope(req,res,next){req.flat=await member(req.user,req.params.id);next()}
export async function read(req,res){const {name,members,activity}=req.flat;res.json({name,members,activity:activity.slice(0,20)})}
export async function issue(req,res){res.json(await invite(req.flat,req.user))}
