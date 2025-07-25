import User from "../models/user.model.js";
import Message from '../models/message.model.js'
import cloudnary from "../lib/cloudnary.js";
import { getRecevierSocketId, io } from "../lib/socket.js";

export  const getUserForSidebar = async(req, res)=>{

    try {
        
        const loggedInUserId = req.user._id;
        const filteredUser = await User.find({_id:{$ne: loggedInUserId}}).select("-password")

        res.status(200).json(filteredUser)


    } catch (error) {
        
        console.log("Error in getUsersForSidebar",error.message)
        res.status(500).json({error:"Internal server error"})

    }

}

export const getMessage = async(req,res)=>{
    try {
        
        const {id:userToChatId} = req.params
        const myId = req.user._id

        const messages = await Message.find({
            $or:[
                {senderId:myId, receiverId:userToChatId},
                {senderId:userToChatId, receiverId:myId}
            ]
        })

        res.status(200).json(messages)

    } catch (error) {
        
        console.log("Error in getMessage Controller", error.message)
        res.status(500).json({error:"Internal server error"})

    }
}

export const sendMessage = async (req,res)=>{
    try {
        
        const {text, image} = req.body
        const {id:receiverId} = req.params
        const senderId = req.user._id

        let imageUrl;
        if(image){
            const uploadResponse = await cloudnary.uploader.upload(image)
            imageUrl = uploadResponse.secure_url
        }

        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image:imageUrl
        })

        await newMessage.save()

        // realtime function of chatting 
        const receiverSocketID = getRecevierSocketId(receiverId)
        if(receiverSocketID){
            io.to(receiverSocketID).emit("newMessage",newMessage)
        }



        res.status(201).json(newMessage)

    } catch (error) {
         console.log("Error in sendMessage Controller", error.message)
        res.status(500).json({error:"Internal server error"})
    }
}