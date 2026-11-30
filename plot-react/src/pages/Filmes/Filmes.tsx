
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";

import "./Filmes.css";
import React, { useEffect, useState } from "react";
import type { Filme } from "../../types/filme";
import { cadastrarFilme, editarFilme, excluirFilme, listarFilmes } from "../../api/filme";
import { cadastrarGenero, listarGeneros } from "../../api/generos";
import type { Genero } from "../../types/genero";
import { obterUsuario } from "../../services/sesseaoService";

function Filmes() {
    const [titulo, setTitulo] = useState("");
    const [sinopse, setSinopse] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [duracao, setDuracao] = useState("");
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
    const [generosSelecionado, setGenerosSelecionado] = useState<number[]>([])
    const [idEdicao, setIdEdicao] = useState<number | null>(null);

    const [filmes, setFilmes] = useState<Filme[]>([])
    const [generos, setGeneros] = useState<Genero[]>([])

    const [popupGenero, setPopupGenero] = useState(false);
    const [nomeGenero, setNomeGenero] = useState("");

    const [busca, setBusca] = useState("");
    const [ano, setAno] = useState("");

    const usuario = obterUsuario();

    const ehAdmin = usuario?.tipoUsuario === "Admin";

    useEffect(() => {
        async function carregarDados() {
            try {
                const respostaFilmes = await listarFilmes(1, 100);
                const respostaGeneros = await listarGeneros();

                setFilmes(respostaFilmes.itens);
                setGeneros(respostaGeneros);
            }
            catch (erro) {
                console.error("Erro ao carregar dados", erro);
            }
        }

        carregarDados();
    }, [])

    function formatarData(data: string) {
        const partes = data.substring(0, 10).split("-");

        return `${partes[2]}/${partes[1]}/${partes[0]}`
    }

    function formatarDuracao(minutos: number) {
        const horas = Math.floor(minutos / 60);
        const minutosRestantes = minutos % 60;

        return `${horas}h ${minutosRestantes}min`
    }

    const filmesFiltrados = filmes.filter((filme) => {
        const correspondeTitulo = filme.titulo.toLowerCase().includes(busca.toLowerCase())

        const correspondeAno = ano === "" || filme.dataLancamento.substring(0, 4) === ano;

        return correspondeTitulo && correspondeAno
    })

    const anos = [... new Set(
        filmes.map((filme) => filme.dataLancamento.substring(0, 4))
    )].sort((a, b) => b.localeCompare(a))

    function limparFormulario() {
        setTitulo("");
        setSinopse("");
        setDataLancamento("");
        setDuracao("");
        setArquivoImagem(null);
        setGenerosSelecionado([]);
        setIdEdicao(null);

        const campoPoster = document.getElementById("poster") as HTMLInputElement;

        if (campoPoster) {
            campoPoster.value = "";
        }
    }

    async function salvarFilme(evento: React.SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (generosSelecionado.length === 0) {
            alert("Selecione pelo menos um gênero")
            return;
        }

        const dados = new FormData();

        dados.append("Titulo", titulo);
        dados.append("Sinopse", sinopse);
        dados.append("DataLancamento", dataLancamento);
        dados.append("Duracao", duracao);

        if (arquivoImagem) {
            dados.append("ArquivoImagem", arquivoImagem);
        }

        generosSelecionado.forEach((id) => {
            dados.append("IdGeneros", id.toString());
        });

        try {

            if (idEdicao === null) {
                await cadastrarFilme(dados);
                alert("Filme cadastrado com sucesso!");
            } else {
                await editarFilme(idEdicao, dados)
                alert("Filme atualizado com sucesso!")
            }


            const resposta = await listarFilmes(1, 100)
            setFilmes(resposta.itens);

            limparFormulario();
        }
        catch (erro) {
            console.error("Erro ao salvar filme.", erro);
            alert("Não foi possível cadastrar o filme.")
        }
    }

    function selecionarFilme(filme: Filme) {
        setIdEdicao(filme.idFilme);

        setTitulo(filme.titulo);
        setSinopse(filme.sinopse);
        setDataLancamento(filme.dataLancamento.substring(0, 10));
        setDuracao(String(filme.duracao));

        setArquivoImagem(null);

        setGenerosSelecionado(filme.idGenero.map(generos => generos.idGenero));

        const campoPoster = document.getElementById("poster") as HTMLInputElement;

        if (campoPoster)
            campoPoster.value = "";

        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    async function removerFilme(id: number) {
        const confirmar = window.confirm(
            "Deseja realmente excluir esse filme?"
        )

        if (!confirmar) return;

        try {
            await excluirFilme(id);

            const resposta = await listarFilmes(1, 100);
            setFilmes(resposta.itens)

            if (idEdicao === id)
                limparFormulario();

            alert("Filme excluido com sucesso")
        }
        catch (erro) {
            console.error("Erro ao excluir o filme.", erro)
            alert("Erro ao excluir o filme")
        }
    }

    async function salvarGenero(evento : React.SubmitEvent<HTMLFormElement>){
        evento.preventDefault();

        if(!nomeGenero.trim())
            return;

        try{
            await cadastrarGenero(nomeGenero.trim());

            const resposta = await listarGeneros()
            setGeneros(resposta);

            setNomeGenero("");
            setPopupGenero(false);

            alert("Genero cadastrado com sucesso.");
        }
        catch(erro)
        {
            console.log("Erro ao cadastrar genero.", erro)
            alert("Não foi possivle cadastrar o genero.")
        }
    }

    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className="conteudo-principal pagina-filmes">

                <header className="cabecalho">

                    <div className="titulo-pagina">
                        <h1>Filmes</h1>
                        <p>Cadastre, edite ou remova os filmes do sistema.</p>
                    </div>

                    <MenuUsuario />

                </header>

                {/* CADASTRAR / EDITAR FILME */}

                {(ehAdmin && <section className="secao-filmes">

                    <h2>Cadastrar / Editar Filme</h2>

                    <form className="formulario-filme" onSubmit={salvarFilme}>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="titulo">Título</label>
                                <input
                                    type="text"
                                    id="titulo"
                                    name="titulo"
                                    placeholder="Digite o título do filme"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="data">Data de lançamento</label>
                                <input
                                    type="date"
                                    id="data"
                                    name="data"
                                    value={dataLancamento}
                                    onChange={(e) => setDataLancamento(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="sinopse">Sinopse</label>
                                <textarea
                                    id="sinopse"
                                    name="sinopse"
                                    placeholder="Digite a sinopse ou descrição do filme"
                                    value={sinopse}
                                    onChange={(e) => setSinopse(e.target.value)}
                                    required
                                />
                            </div>

                        </div>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="poster">Pôster</label>

                                <label htmlFor="poster" className="campo-arquivo">
                                    <i className="fa-solid fa-download"></i>
                                    <span>{arquivoImagem ? arquivoImagem.name : "Selecione o arquivo desejado"}</span>
                                </label>

                                <input
                                    type="file"
                                    id="poster"
                                    name="poster"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => setArquivoImagem(e.target.files?.[0] || null)}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="duracao">Duração</label>
                                <input
                                    type="number"
                                    id="duracao"
                                    name="duracao"
                                    min="1"
                                    placeholder="Digite a duração em minutos"
                                    value={duracao}
                                    onChange={(e) => setDuracao(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="generos">Gênero</label>

                                <select id="generos" value="" onChange={(e) => {
                                    const id = Number(e.target.value)

                                    if (!generosSelecionado.includes(id)) {
                                        setGenerosSelecionado([...generosSelecionado, id])
                                    }

                                }}>
                                    <option value="" disabled>
                                        Selecione o(s) gênero(s)
                                    </option>
                                    {generos.map((genero) => (
                                        <option key={genero.idGenero} value={genero.idGenero}>{genero.nome}</option>
                                    ))}
                                </select>

                                <div className="generos-selecionados">
                                    {generosSelecionado.map((id) => {
                                        const genero = generos.find((g) => g.idGenero === id)

                                        return (
                                            <button key={id} type="button" className="genero-selecionado" onClick={() => setGenerosSelecionado(generosSelecionado.filter((g) => g !== id))}>
                                                {genero?.nome}
                                                <i className="fa-solid fa-xmark"></i>
                                            </button>
                                        )
                                    })}
                                </div>

                                <a href="#" className="adicionar-genero" onClick={(e) => {e.preventDefault(); setPopupGenero(true)}}>
                                    + Adicione um gênero
                                </a>
                            </div>

                            <div className="botoes-formulario">
                                <button type="reset" className="botao-limpar" onClick={limparFormulario}>
                                    Limpar
                                </button>

                                <button type="submit" className="botao-salvar">
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    Salvar Filme
                                </button>
                            </div>

                        </div>

                    </form>

                </section>)}

                {/* FILMES CADASTRADOS */}

                <section className="secao-filmes filmes-cadastrados">

                    <h2>Filmes Cadastrados</h2>

                    <div className="filtros-filmes">

                        <div className="pesquisa-filme">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                id="pesquisa-filme"
                                placeholder="Buscar por título"
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                            />
                        </div>

                        <div className="filtro-ano">
                            <label htmlFor="ano">Ano de lançamento</label>

                            <select id="ano" value={ano} onChange={(e) => setAno(e.target.value)}>
                                <option value="">Todos</option>
                                {
                                    anos.map((anoFilme) => (
                                        <option key={anoFilme} value={anoFilme}>
                                            {anoFilme}
                                        </option>
                                    ))
                                }
                            </select>
                        </div>

                    </div>

                    <div className="tabela-filmes">
                        <table>
                            <thead>
                                <tr>
                                    <th>Título</th>
                                    <th>Data de lançamento</th>
                                    <th>Gênero(s)</th>
                                    <th>Duração</th>
                                    {ehAdmin && <th>Ações</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filmesFiltrados.map((filme) => (
                                    <tr key={filme.idFilme}>
                                        <td>{filme.titulo}</td>
                                        <td>{formatarData(filme.dataLancamento)}</td>
                                        <td>{filme.idGenero.map((genero) => genero.nome).join(", ")}</td>

                                        <td>{formatarDuracao(filme.duracao)}</td>
                                        {ehAdmin && (
                                            <td className="acoes"><button type="button" className="botao-acao" title="Editar" onClick={() => selecionarFilme(filme)}><i className="fa-regular fa-pen-to-square" ></i></button>
                                                <button type="button" className="botao-acao" title="Excluir"><i className="fa-regular fa-trash-can" onClick={() => removerFilme(filme.idFilme)}></i></button>
                                            </td>

                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </section>
                
                {popupGenero && <div className="fundo-popup">
                    <div className="popup-genero">
                        <h2>Cadastrar gênero</h2>
                        <form onSubmit={salvarGenero}>
                            <label htmlFor="nome-genero">Nome do gênero</label>
                            <input type="text" id="nome-genero" placeholder="Ex.: Comédia" value={nomeGenero} onChange={(e) => setNomeGenero(e.target.value)} required />
                            <div className="botoes-popup">
                                <button type="button" className="botao-limpar" onClick={() => {setPopupGenero(false); setNomeGenero("");}}>Cancelar</button>
                                <button type="submit" className="botao-salvar">Salvar</button>
                            </div>
                        </form>
                    </div>
                </div>}
            </main>
        </div>
    );
}

export default Filmes;
