import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Signup from './components/Signup'
import Home from './components/Home'
import NavBar from './components/NavBar'
import { useState, useEffect, createContext } from 'react'
import api from './api'

export const UserContext = createContext(null);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/user')
      .then((res) => setUser(res.data.user || null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  // wait for the session check so a logged-in refresh does not bounce through /login
  if (loading) return null;
  return (
    <UserContext.Provider value={{ user, setUser }}>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/home" /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/home" /> : <Signup />} />
          <Route path="/home" element={user ? <Home /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to={user ? '/home' : '/login'} />} />
        </Routes>
      </BrowserRouter>
    </UserContext.Provider>
  )
}

export default App
