import type { RespostaLogin } from "../types/auth";
import type { usuario } from "../types/usuario";

export function salvarSessao(dados: RespostaLogin){
    sessionStorage.setItem("token", dados.token);
    sessionStorage.setItem("usuario", JSON.stringify(dados.usuario));
    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function obterToken(){
    return sessionStorage.getItem("token");
}

export function obterUsuario(){
    const usuario = sessionStorage.getItem("usuario")

    return usuario ? JSON.parse(usuario) as usuario : null
}

export function encerrarSessao(){
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("expiracaoUtc");
}

export function sessaoValida(){
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc");

    if(!token || !expiracaoUtc){
        return false;
    }

    return new Date(expiracaoUtc).getTime() > Date.now();
}