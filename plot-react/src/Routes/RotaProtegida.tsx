import { Navigate, Outlet } from "react-router-dom";
import { obterUsuario, sessaoValida } from "../services/sesseaoService";
import type { usuario } from "../types/usuario";

interface Props{
    perfilPermitido?: usuario["tipoUsuario"];
}

function RotaProtegida({perfilPermitido} : Props){
    if(!sessaoValida()){
        return <Navigate to="/" replace/>
    }

    const usuario = obterUsuario()

    if(!usuario)
        return <Navigate to="/" replace/>

    if(perfilPermitido && usuario.tipoUsuario !== perfilPermitido){
        return <Navigate to="/" replace/>
    }

    return <Outlet />
}

export default RotaProtegida;