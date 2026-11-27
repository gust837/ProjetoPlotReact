import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home/Home'
import RotaProtegida from './Routes/RotaProtegida'
import Detalhes from './pages/Detalhes/Detalhes'
import Filmes from './pages/Filmes/Filmes'

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login/>} />

        <Route element={<RotaProtegida/>}>
          <Route path="/home" element={<Home/>}/>
          <Route path="/detalhes/:id" element={<Detalhes/>}></Route>
          <Route path="/filmes" element={<Filmes/>}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
