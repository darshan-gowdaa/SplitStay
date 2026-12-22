import {Router} from 'express'
import {enter,scope,read,issue} from './controller.js'
import {limit} from '../../middleware/limit.js'
export const flats=Router().post('/',enter).post('/join',limit(),enter).use('/:id',scope).get('/:id',read).post('/:id/invites',limit(),issue)
