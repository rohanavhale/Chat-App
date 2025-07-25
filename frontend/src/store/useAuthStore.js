import { create } from "zustand";
import { axiosInstance } from '../lib/axios.js'
import toast from "react-hot-toast";
import {io} from "socket.io-client"

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001":"/"


export const useAuthStore = create((set, get) => ({
    // by default value's be like
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,
    isCheckingAuth: true,
     onlineUsers:[],
     socket:null,

    // checking the user is authorised or not
    checkAuth: async () => {
        try {

            const res = await axiosInstance.get("/auth/check");

            set({ authUser: res.data })
            get().connectSocket()

        } catch (error) {

            console.log("Error in CheckAuth", error)
            set({ authUser: null })

        } finally {
            set({ isCheckingAuth: false })
        }
    },

    //  for signup
    signup: async (data) => {
        set({ isSigningUp: true })

        try {

            const res = await axiosInstance.post("/auth/signup", data)
            set({ authUser: res.data })
            toast.success("Account Created SuccessFully")
            get().connectSocket()

        } catch (error) {
            toast.error(error.response.data.message)

        } finally {
            set({ isSigningUp: false })
        }

    },

    login: async (data) => {
        set({ isLoggingIng: true });
        try {
            // sending the post request in data to update the authUser 
            // state because user is just logging 
            const res = await axiosInstance.post("/auth/login", data)
            set({ authUser: res.data })
            toast.success("Logging in successfully");

            get().connectSocket()
        } catch (error) {
            toast.error(error.response.data.message)
        } finally {
            // update the logging state
            set({ isLoggingIng: false })
        }
    },

    // for logout 
    logout: async () => {
        try {

            await axiosInstance.post('/auth/logout')
            set({ authUser: null })
            toast.success("Logging out successfully")
            get().disconnectSocket()
        } catch (error) {

            toast.error(error.response.data.message)

        }
    },

    // for update profile
    updateProfile: async (data) => {
        set({ isUpdatingProfile: true });
        try {
            const res = await axiosInstance.put("/auth/update-profile", data);
            set({ authUser: res.data });
            toast.success("Profile updated successfully");
        } catch (error) {
            console.log("updateProfile error:", error); 
            toast.error(error?.response?.data?.message || "Error updating profile");
        } finally {
            set({ isUpdatingProfile: false });
        }
    },

    connectSocket: ()=>{
        // if user is not authenticated don't connect 
        const {authUser} = get()
        if(!authUser || get().socket?.connected) return

       const socket = io(BASE_URL,{
        query:{
            userId:authUser._id,
        }
       })
       socket.connect() 

       set({socket:socket})

       socket.on("getOnlineUsers",(userIds)=>{
        set({onlineUsers:userIds})
       })
    },

    disconnectSocket:()=>{
        if(get().socket?.connected)get().socket.disconnect()
    },




}))