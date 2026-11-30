import { Link, useLocation } from "react-router-dom";
import logo from "../assets/Logo vetorizado - claro.svg";
import { obterUsuario } from "../services/sesseaoService";

function MenuLateral() {

    const usuario = obterUsuario()
    const location = useLocation()

    return (
        <aside className="menu-lateral">
            <img className="logo" src={logo} alt="Plot!" />

            <nav className="menu-navegacao">
                <Link to="/home" className={location.pathname === "/home" ? "ativo" : ""}>
                    <i className="fa-solid fa-house"></i>
                    <span>Catálogo</span>
                </Link>

                <a href="#">
                    <i className="fa-solid fa-bookmark"></i>
                    <span>Minhas Listas</span>
                </a>



              { usuario?.tipoUsuario === "Admin" &&  <Link to="/usuarios" className={location.pathname === "/usuarios" ? "ativo" : ""}>
                    <i className="fa-solid fa-users"></i>
                    <span>Usuários</span>
                </Link>}

                <Link to="/filmes" className={location.pathname === "/filmes" ? "ativo" : ""}>
                    <i className="fa-solid fa-film"></i>
                    <span>Filmes</span>
                </Link>
            </nav>
        </aside>
    )
}

export default MenuLateral;