import mongoose from 'mongoose'
export const Flat=mongoose.model('Flat',new mongoose.Schema({name:String,members:[{uid:{type:String,index:true},name:String,role:String}],invite:{type:String,index:true},expires:Date,activity:[String]}, {optimisticConcurrency:true}))
