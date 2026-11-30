
import { useEffect, useState, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import "./Usuarios.css";
import type { usuario } from "../../types/usuario";
import { cadastrarUsuario, deletarUsuario, editarUsuario, listarUsuarios } from "../../api/usuarios";

function Usuarios() {

    const [usuarios, setUsuarios] = useState<usuario[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [busca, setBusca] = useState("");

    const [filtroTipo, setFiltroTipo] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState("Usuario");
    const [ativo, setAtivo] = useState(true);
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    const [salvando, setSalvando] = useState(false);

    const [idEdcao, setIdEdicao] = useState<number | null>(null);

    async function carregarUsuarios() {
        setCarregando(true);

        try {
            const resposta = await listarUsuarios();
            setUsuarios(resposta);
        }
        catch (error) {
            console.error("Erro ao carregar usuarios:", error)
            alert("Não foi possivel carregar os usuarios.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarUsuarios();
    }, [])

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const correspondeBusca =
            usuario.nome.toLowerCase().includes(busca.toLowerCase()) ||
            usuario.email.toLowerCase().includes(busca.toLowerCase())

        const correspondeTipo = filtroTipo === "" || usuario.tipoUsuario === filtroTipo;

        const correspondeStatus = filtroStatus === "" || String(usuario.ativo) === filtroStatus;

        return correspondeBusca && correspondeTipo && correspondeStatus;
    });

    function limparFormulario() {
        setNome("");
        setEmail("");
        setSenha("");
        setTipoUsuario("Usuario");
        setAtivo(true);
        setArquivoImagem(null);
        setIdEdicao(null);

        const campoFoto = document.getElementById("foto") as HTMLInputElement;

        if (campoFoto)
            campoFoto.value = "";
    }

    async function salvarUsuario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (salvando) return;

        const dados = new FormData();

        dados.append("Nome", nome);
        dados.append("Email", email);
        dados.append("TipoUsuario", tipoUsuario);
        dados.append("Ativo", String(ativo));

        if (senha)
            dados.append("Senha", senha);

        if (arquivoImagem)
            dados.append("ArquivoImagem", arquivoImagem);

        try {
            setSalvando(true);

            if (idEdcao === null) {
                await cadastrarUsuario(dados);
                alert("Usuario cadastrado com sucesso!")
            }else{
                await editarUsuario(idEdcao, dados)
                alert("Usuario atualizado com sucesso")
            }

            limparFormulario();
            await carregarUsuarios();
        }
        catch (error) {
            console.error("Erro ao salvar usuario.", error)
            alert("Não foi possivel salvar o usuario.")
        } finally {
            setSalvando(false);
        }
    }

    function selecionarUsuario(usuario: usuario) {
        setIdEdicao(usuario.idUsuario);
        setNome(usuario.nome);
        setEmail(usuario.email);
        setTipoUsuario(usuario.tipoUsuario);
        setSenha("");
        setAtivo(usuario.ativo);
        setArquivoImagem(null);

        const campoFoto = document.getElementById("foto") as HTMLInputElement;

        if (campoFoto)
            campoFoto.value = ""

        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    async function removerUsuario(id:number) {
        const confirmar = window.confirm("Deseja realmente excluir esse usuario?");

        if(!confirmar)
            return;

        try{
            await deletarUsuario(id);
            if(idEdcao === id)
                limparFormulario();

            await carregarUsuarios();
            alert("Usuario deletado com sucesso!");
        }
        catch(error){
            console.error("Erro ao deletar o usuario", error);
            alert("Não foi possivel deletar o usuario");
        }
    }

    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className="conteudo-principal pagina-usuarios">

                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Usuários</h1>
                        <p>Cadastre, edite ou remova usuários do sistema.</p>
                    </div>

                    <MenuUsuario />
                </header>

                {/* FORMULÁRIO DE USUÁRIOS */}
                <section className="secao-usuarios">

                    <h2>{idEdcao == null ? "Cadastrar usuario" : "Editar usuario"}</h2>

                    <form className="formulario-usuario" onSubmit={salvarUsuario}>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input type="text" id="nome" placeholder="Digite o nome completo" value={nome} onChange={(e) => setNome(e.target.value)} required />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="email">E-mail</label>
                                <input type="email" id="email" placeholder="Digite o e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="tipo">Tipo de usuário</label>
                                <select id="tipo" value={tipoUsuario} onChange={(e) => setTipoUsuario(e.target.value)}>
                                    <option value="Admin">Administrador</option>
                                    <option value="Usuario">Usuário</option>
                                </select>
                            </div>

                        </div>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="foto">Foto</label>
                                <label htmlFor="foto" className="campo-arquivo">
                                    <i className="fa-solid fa-download"></i>
                                    <span>{arquivoImagem ? arquivoImagem.name : "Selecione o arquivo desejado"}</span>
                                </label>
                                <input type="file" id="foto" accept="image/*" hidden onChange={(e) => setArquivoImagem(e.target.files?.[0] || null)} />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="senha">Senha</label>
                                <input type="password" id="senha" placeholder={idEdcao === null ? "Digite a senha" : "Deixe em branco para manter a senha"} value={senha} onChange={(e) => setSenha(e.target.value)} required={idEdcao === null} minLength={8} />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="status">Status</label>
                                <select id="status" value={String(ativo)} onChange={(e) => setAtivo(e.target.value === "true")}>
                                    <option value="true">Ativo</option>
                                    <option value="false">Inativo</option>
                                </select>
                            </div>

                            <div className="botoes-formulario">
                                <button type="button" className="botao-limpar" onClick={limparFormulario}>
                                    Limpar
                                </button>

                                <button type="submit" className="botao-salvar" disabled={salvando}>
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando.." : "Salvar usuario"}
                                </button>
                            </div>

                        </div>

                    </form>
                </section>

                {/* USUÁRIOS CADASTRADOS */}
                <section className="secao-usuarios usuarios-cadastrados">

                    <h2>Usuários Cadastrados</h2>

                    <div className="filtros-usuarios">

                        <div className="pesquisa-usuario">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input type="search" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-tipo">Tipo de usuário</label>
                            <select id="filtro-tipo" value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
                                <option value="">Todos</option>
                                <option value="Admin">Administrador</option>
                                <option value="Usuario">Usuário</option>
                            </select>
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-status">Status</label>
                            <select id="filtro-status" value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
                                <option value="">Todos</option>
                                <option value="true">Ativo</option>
                                <option value="false">Inativo</option>
                            </select>
                        </div>

                    </div>

                    {carregando ? <p>Carregando usuarios...</p> : <div className="tabela-usuarios">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Email</th>
                                    <th>Tipo</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {usuariosFiltrados.map((usuario) => (
                                    <tr key={usuario.idUsuario}>
                                        <td>{usuario.nome}</td>
                                        <td>{usuario.email}</td>
                                        <td>{usuario.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}</td>
                                        <td className={usuario.ativo ? "status-ativo" : "status-inativo"}>{usuario.ativo ? "Ativo" : "Inativo"}</td>
                                        <td className="acoes">
                                            <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarUsuario(usuario)}><i className="fa-regular fa-pen-to-square"></i></button>
                                            <button type="button" className="botao-acao" title="Excluir" onClick={() => removerUsuario(usuario.idUsuario)}><i className="fa-regular fa-trash-can"></i></button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {usuariosFiltrados.length === 0 && <p>Nenhum usuario encontrado.</p>}
                    </div>}

                </section>

            </main>
        </div>
    );
}

export default Usuarios;
