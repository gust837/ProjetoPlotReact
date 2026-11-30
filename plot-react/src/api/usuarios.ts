import type { usuario } from "../types/usuario";
import { api } from "./api";

export async function listarUsuarios() : Promise<usuario[]> {
    const resposta = await api.get<usuario[]>("Usuario")

    return resposta.data;
}

export async function buscarUsuarioPorId(id:number): Promise<usuario> {
    const resposta = await api.get<usuario>(`Usuario/${id}`)

    return resposta.data;
}

export async function cadastrarUsuario( dados: FormData ): Promise<usuario> {
    const resposta = await api.post<usuario>("Usuario", dados);

    return resposta.data;
}

export async function editarUsuario(id:number, dados: FormData): Promise<void> {
    await api.put(`Usuario/${id}`, dados);
}

export async function deletarUsuario(id: number): Promise<void> {
    await api.delete(`Usuario/${id}`);
}