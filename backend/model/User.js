const mongoose = require('mongoose')

const schema = new mongoose.Schema({
    name:{
        type: String,
        required : true
    },
    email: {
        type: String,
        required : true,
        unique: true
    },
    password: {
        type: String,
        required : true
    }  ,
    contact:{
        type:String,
        required:true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
      },

    referral_code: { type: String, unique: true },
     points: { type: Number, default: 0 } ,
     cancelCount: { 
        type: Number, 
        default: 0 
    },
    isFraud: { 
        type: Boolean, 
        default: false 
    } ,
    active:{
        type:Boolean,
        default: true
    }

},{timestamps:true})

module.exports = mongoose.model("user",schema)