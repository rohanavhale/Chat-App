  import React, { useEffect } from 'react'
  import Navbar from './components/Navbar'
  import { Navigate, Route, Routes } from 'react-router-dom'
  import HomePage from './pages/HomePage'
  import SignUpPage from './pages/SignUpPage'
  import ProfilePage from './pages/ProfilePage'
  import LoginPage from './pages/LoginPage'
  import { useAuthStore } from './store/useAuthStore'
  import { Toaster } from 'react-hot-toast'
  import { Loader } from 'lucide-react'

  function App() {

    const {authUser, checkAuth , isCheckingAuth, onlineUsers} = useAuthStore()

    console.log(onlineUsers)
    
    useEffect(()=>{
      checkAuth()
    },[checkAuth])
    
    // console.log({authUser})

    if(isCheckingAuth && !authUser)
      return(
        // default loader 
          <div className='flex items-center justify-center h-screen'>
            <Loader className='size-10 animate-spin'/>
          </div>
      )

    return (
      <>

        <div>

          <Navbar/>

          <Routes>
            <Route path='/' element={authUser ? <HomePage/> : <Navigate to='/login'/>}/>
            <Route path='/signup' element={ !authUser ? <SignUpPage/> : <Navigate to='/'/> }/>
            <Route path='/login' element={ !authUser ? <LoginPage/> : <Navigate to='/'/> }/>
            <Route path='/profile' element={<ProfilePage/>}/>

          </Routes>


          <Toaster/>

        </div>
      
      </>
    )
  }

  export default App