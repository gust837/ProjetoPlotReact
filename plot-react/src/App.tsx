import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home/Home'
import RotaProtegida from './Routes/RotaProtegida'
import Detalhes from './pages/Detalhes/Detalhes'
import Filmes from './pages/Filmes/Filmes'
import Usuarios from './pages/Usuario/Usuarios'
import Perfil from './pages/Perfil/Perfil'
import NaoEncontrada from './pages/NaoEncontrado/NaoEncontrado'

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login/>} />

        <Route element={<RotaProtegida/>}>
          <Route path="/home" element={<Home/>}/>
          <Route path="/detalhes/:id" element={<Detalhes/>}></Route>
          <Route path="/filmes" element={<Filmes/>}></Route>
          <Route path="/perfil" element={<Perfil/>}></Route>
        </Route>

        <Route element={<RotaProtegida perfilPermitido="Admin"/>}>
          <Route path='/usuarios' element={<Usuarios/>}></Route>
        </Route>

        <Route path="*" element={<NaoEncontrada/>}/>
        
      </Routes>
    </BrowserRouter>
  )
}

export default App
