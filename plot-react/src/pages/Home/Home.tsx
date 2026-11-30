import { Link } from "react-router-dom";
import "./Home.css";

import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { useEffect, useState } from "react";
import type { Genero } from "../../types/genero";
import type { Filme } from "../../types/filme";
import { listarFilmes } from "../../api/filme";
import { listarGeneros } from "../../api/generos";
import CardFilme from "../../components/CardFilme";

function Home() {

    const [filmes, setFilmes] = useState<Filme[]>([])
    const [generos, setGeneros] = useState<Genero[]>([])

    const [generoSelecionado, setGeneroSelecionado] = useState(0);
    const [filmeDestaque, setFilmeDestaque] = useState<Filme | null>(null)

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [busca, setBusca] = useState("");

    const filmesFiltrados = filmes.filter((filme) => {
        if (generoSelecionado === 0)
            return true;

        return filme.idGenero.some(
            (genero) => genero.idGenero === generoSelecionado
        )
    })


    useEffect(() => {
        async function carregarFilmes() {
            setCarregando(true);
            setErro("");

            try {
                const resposta = await listarFilmes(1, 100, busca)
                setFilmes(resposta.itens);
            }
            catch (erro) {
                console.error("Erro ao carregar filmes:", erro);
                setErro("Não foi possível carregar os filmes.");
            }
            finally {
                setCarregando(false);
            }
        }

        carregarFilmes();

    }, [busca]);

    useEffect(() => {
        async function carregarGeneros() {

            try {
                const resposta = await listarGeneros();
                setGeneros(resposta);
            }
            catch (erro) {
                console.error("Erro ao carregar generos", erro)
            }
        }

        carregarGeneros();
    }, [])

    useEffect(() => {
        async function carregarDestaque() {
            try {
                const resposta = await listarFilmes(1, 100);
                setFilmeDestaque(resposta.itens[0] ?? null)
            }
            catch (erro) {
                console.error("Erro ao carregar filme em destaque.", erro)
            }
        }

        carregarDestaque()
    }, [])

    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input type="search" placeholder="Buscar filmes, gêneros, atores..." value={busca} onChange={(event) => setBusca(event.target.value)} />
                    </div>

                    <MenuUsuario />
                </header>

                <section
                    className="filme-destaque"
                    style={{
                        backgroundImage: filmeDestaque?.urlImagem ? `linear-gradient(to right, #040311 10%, transparent 100%), url("${filmeDestaque.urlImagem}")` : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center"
                    }}
                >
                    {filmeDestaque && <div className="informacoes-destaque">
                        <p className="generos-destaque">
                            {filmeDestaque.idGenero.map((genero, index) => (
                                <span key={genero.idGenero}>
                                    {index > 0 && "•"}
                                    {genero.nome}
                                </span>
                            ))}

                            <span>•</span>
                            {filmeDestaque.dataLancamento.substring(0, 4)}
                        </p>

                        <h1>{filmeDestaque.titulo}</h1>

                        <p className="sinopse">
                            {filmeDestaque.sinopse}
                        </p>

                        <div className="botoes-destaque">
                            <Link to={`/detalhes/${filmeDestaque.idFilme}`} className="botao-rosa">
                                <i className="fa-solid fa-play"></i>
                                Ver detalhes
                            </Link>

                            <button type="button" className="botao-escuro">
                                <i className="fa-solid fa-plus"></i>
                                Adicionar à minha lista
                            </button>
                        </div>
                    </div>}
                </section>

                <section className="filtro-generos">
                    <h2>Gêneros</h2>
                    <button className={generoSelecionado === 0 ? "selecionado" : ""} type="button" onClick={() => setGeneroSelecionado(0)}>
                        <i className="fa-solid fa-border-all"></i> Todos
                    </button>
                    {
                        generos.map((genero) => (
                            <button key={genero.idGenero} type="button" className={generoSelecionado === genero.idGenero ? "selecionado" : ""} onClick={() => setGeneroSelecionado(genero.idGenero)}>
                                {genero.nome}
                            </button>
                        ))
                    }
                </section>

                <section>
                    <div className="lista-recentes">

                        {carregando && <p>Carregando filmes...</p>}
                        {erro && <p>{erro}</p>}

                        {!carregando && !erro && filmesFiltrados.length === 0 && (
                            <p>Nenhum filme encontrado.</p>
                        )}

                        {!carregando && !erro && filmesFiltrados.slice(0, 6).map((f) => (
                            <CardFilme key={f.idFilme} filme={f} />
                        ))}

                    </div>
                </section>

                {generos.map((genero) => {
                    if (generoSelecionado !== 0 && generoSelecionado !== genero.idGenero) {
                        return null
                    }

                    const filmesDoGenero = filmesFiltrados.filter((filme) => filme.idGenero.some((g) => g.idGenero === genero.idGenero));

                    if (filmesDoGenero.length === 0)
                        return null

                    return (
                        <section className="secao-filmes" key={genero.idGenero}>
                            <div className="titulo-secao">
                                <h2>{genero.nome}</h2>

                                <Link to="/filmes">Ver todos <i className="fa-solid fa-arrow-right"></i></Link>
                            </div>

                            <div className="lista-horizontal">
                                {
                                    filmesDoGenero.map((filme) => (
                                        <article className="filme-horizontal" key={filme.idFilme} style={{ backgroundImage: filme.urlImagem ? `url("${filme.urlImagem}")` : "none", backgroundColor: "var(--campo)" }}>
                                            <div className="">
                                                <h3>{filme.titulo}</h3>
                                                <small>{filme.dataLancamento.substring(0, 4)}</small>
                                            </div>

                                            <Link to={`/detalhes/${filme.idFilme}`}><i className="fa-solid fa-chevron-right"></i></Link>
                                        </article>
                                    ))
                                }
                            </div>
                        </section>
                    )
                })}

            </main>
        </div>
    );
}

export default Home;
