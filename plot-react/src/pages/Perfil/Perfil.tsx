
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";

import avatar from "../../assets/avatar.png";

import "./Perfil.css";
import { obterUsuario } from "../../services/sesseaoService";
import { useEffect, useState, type FormEvent } from "react";
import { buscarUsuarioPorId, editarUsuario } from "../../api/usuarios";

function Perfil() {

    const usuarioLogado = obterUsuario();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [fotoPerfil, setFotoPerfil] = useState("");

    const [senha, setSenha] = useState("");

    const [carregando, setCarregando] = useState(true);

    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    const [visualizacaoFoto, setVisualizacaoFoto] = useState("");

    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        async function carregarPerfil() {
            if(!usuarioLogado){
                setCarregando(false);
                return;
            }

            try{
                const usuario = await buscarUsuarioPorId(usuarioLogado.idUsuario);

                setNome(usuario.nome);
                setEmail(usuario.email);
                setFotoPerfil(usuario.fotoPerfil || "");
            }
            catch(error){
                console.error("Erro ao carregar o perfil:", error)
                alert("Não foi possivel carregar o perfil.");
            }
            finally{
                setCarregando(false);
            }
        }
        carregarPerfil();
    },[usuarioLogado?.idUsuario])

    function selecionarFoto(arquivo: File | null){
        setArquivoImagem(arquivo);
    }

    async function limparFormulario() {
        if(!usuarioLogado) return;

        try{
            const usuario = await buscarUsuarioPorId(usuarioLogado.idUsuario);

            setNome(usuario.nome);
            setEmail(usuario.email);
            setSenha("");
            setFotoPerfil(usuario.fotoPerfil || "");
            setVisualizacaoFoto(usuario.fotoPerfil || "");
            setArquivoImagem(null);

            const campoFoto = document.getElementById("arquivo-foto") as HTMLInputElement;

            if(campoFoto)
                campoFoto.value = "";
        }
        catch(error){
            console.error("Erro ao restaurar dados:", error);
        }
    }

    async function salvarPerfil(evento:FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if(!usuarioLogado || salvando) return;

        const dados = new FormData();

        dados.append("Nome", nome);
        dados.append("Email", email);

        if(senha)
            dados.append("Senha", senha);
        
        if(arquivoImagem)
            dados.append("ArquivoImagem", arquivoImagem);

        try{
            setSalvando(true);

            await editarUsuario(usuarioLogado.idUsuario, dados);

            const usuarioAtualizado = await buscarUsuarioPorId(usuarioLogado.idUsuario);

            setNome(usuarioAtualizado.nome);
            setEmail(usuarioAtualizado.email);
            setSenha("");
            setFotoPerfil(usuarioAtualizado.fotoPerfil || "");
            setVisualizacaoFoto(usuarioAtualizado.fotoPerfil || "");
            setArquivoImagem(null);

            const campoFoto = document.getElementById("arquivo-foto") as HTMLInputElement;

            if(campoFoto)
                campoFoto.value = "";

            const usuarioSessao = {
                ...usuarioLogado, nome: usuarioAtualizado.nome, email: usuarioAtualizado.email, fotoPerfil: usuarioAtualizado.fotoPerfil
            };

            sessionStorage.setItem("usuario", JSON.stringify(usuarioSessao));

            window.dispatchEvent(new Event("usuarioAtualizado"));

            alert("Perfil atualizado com sucesso!")
        }
        catch(error){
            console.error("Erro oa atualizar perfil: ", error);
            alert("Não foi possivel atualizar o perfil");
        }finally{
            setSalvando(false);
        }
    }

    useEffect(() => {
        if(!arquivoImagem){
            setVisualizacaoFoto(fotoPerfil);
            return;
        }
        const url = URL.createObjectURL(arquivoImagem);
        setVisualizacaoFoto(url);

        return () => URL.revokeObjectURL(url);
    },[arquivoImagem, fotoPerfil])

    if(carregando)
        return <p>Carregando perfil...</p>
    

    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className="conteudo-principal">

                <header className="cabecalho">

                    <div className="titulo-pagina">
                        <h1>Meu Perfil</h1>
                        <p>Edite suas informações pessoais.</p>
                    </div>

                    <MenuUsuario />

                </header>

                <section className="conteudo-perfil">

                    {/* FOTO DE PERFIL */}
                    <section className="foto-perfil">

                        <h2>Foto de perfil</h2>

                        <div className="alterar-foto">

                            <img src={visualizacaoFoto || avatar} alt="Foto de perfil" />

                            <label htmlFor="arquivo-foto" className="botao-foto">
                                <i className="fa-solid fa-camera"></i>
                            </label>

                            <input type="file" id="arquivo-foto" accept="image/*" onChange={(e) => selecionarFoto(e.target.files?.[0] || null)}/>

                        </div>

                        <p>Clique para alterar sua foto</p>

                    </section>

                    {/* DADOS PESSOAIS */}
                    <section className="dados-pessoais">

                        <h2>Dados pessoais</h2>

                        <form className="formulario-perfil" onSubmit={salvarPerfil}>

                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input type="text" id="nome" name="nome"
                                    placeholder="Digite o nome completo" value={nome} onChange={(e) => setNome(e.target.value)} required/>
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="email">E-mail</label>
                                <input type="email" id="email" name="email"
                                    placeholder="Digite o e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="senha">Senha</label>
                                <input type="password" id="senha" name="senha"
                                    placeholder="Deixe em branco para manter a senha" value={senha} onChange={(e) => setSenha(e.target.value)} minLength={8}/>
                            </div>

                            <div className="botoes-formulario">

                                <button type="button" className="botao-limpar" onClick={limparFormulario}>
                                    Limpar
                                </button>

                                <button type="submit" className="botao-salvar" disabled={salvando}>
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar informações"}
                                </button>

                            </div>

                        </form>

                    </section>

                </section>

            </main>

        </div>
    );
}

export default Perfil;
