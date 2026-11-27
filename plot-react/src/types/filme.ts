import type { Genero } from "./genero";

export interface Filme{
    idFilme: number;
    titulo: string;
    sinopse: string;
    dataLancamento: string;
    duracao: number;
    urlImagem: string;
    idGenero: Genero[]
}

export interface RespostaFilmes{
    itens: Filme[]
    total: number;
    pagina: number;
    tamanhoPagina: number;
}