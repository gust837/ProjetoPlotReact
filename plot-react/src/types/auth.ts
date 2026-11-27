import type { usuario } from "./usuario";

export interface RespostaLogin{
    token: string;
    nome: string;
    usuario: usuario
    expiracaoUtc: string;
}