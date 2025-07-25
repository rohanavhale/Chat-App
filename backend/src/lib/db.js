import mongoose from "mongoose";

export const connectDB = async()=>{
    try {
       let conn =  await mongoose.connect(process.env.MONGODB_URI)

       console.log(`Mongo connect:${conn.connection.host}`)

    }catch(error){
        console.log("mongodb connection error", error)
    }
    
}