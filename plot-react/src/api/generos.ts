import type { Genero } from "../types/genero";
import { api } from "./api";

export async function listarGeneros() : Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Genero");

    return resposta.data;
}

export async function cadastrarGenero(nome: string) {
    const resposta = await api.post("Genero", {nome})

    return resposta.data;
}