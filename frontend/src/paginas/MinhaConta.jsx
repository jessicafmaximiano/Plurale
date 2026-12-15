import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../servicos/api';
import './MinhaConta.css';

function MinhaConta() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    nome: '',
    email: '',
    tipoUsuario: ''
  });

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [senhaExclusao, setSenhaExclusao] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [salvandoDados, setSalvandoDados] = useState(false);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [excluindoConta, setExcluindoConta] = useState(false);

  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState('');

  const token = sessionStorage.getItem('token');

  useEffect(() => {
    async function carregarDados() {
      try {
        const resposta = await fetch(`${API_URL}/usuarios/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (resposta.status === 401) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('usuario');
          navigate('/login');
          return;
        }

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar os dados da conta.');
        }

        const dados = await resposta.json();

        setUsuario(dados);
        setNome(dados.nome);
        setEmail(dados.email);

        sessionStorage.setItem('usuario', JSON.stringify(dados));

      } catch (erro) {
        setMensagem(erro.message);
        setTipoMensagem('erro');

      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, [token, navigate]);

  function exibirMensagem(texto, tipo) {
    setMensagem(texto);
    setTipoMensagem(tipo);
  }

  async function salvarDados(evento) {
    evento.preventDefault();

    setMensagem('');

    if (!nome.trim() || !email.trim()) {
      exibirMensagem('Preencha todos os campos.', 'erro');
      return;
    }

    try {
      setSalvandoDados(true);

      const resposta = await fetch(`${API_URL}/usuarios/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim()
        })
      });

      const resultado = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        throw new Error(
          typeof resultado === 'string'
            ? resultado
            : resultado?.message || 'Não foi possível atualizar seus dados.'
        );
      }

      setUsuario(resultado);
      setNome(resultado.nome);
      setEmail(resultado.email);

      sessionStorage.setItem('usuario', JSON.stringify(resultado));

      exibirMensagem('Seus dados foram atualizados com sucesso!', 'sucesso');

    } catch (erro) {
      exibirMensagem(erro.message, 'erro');

    } finally {
      setSalvandoDados(false);
    }
  }

  async function salvarNovaSenha(evento) {
    evento.preventDefault();

    setMensagem('');

    if (novaSenha.length < 8) {
      exibirMensagem('A nova senha deve ter pelo menos 8 caracteres.', 'erro');
      return;
    }

    if (novaSenha.length > 72) {
      exibirMensagem('A nova senha deve ter no máximo 72 caracteres.', 'erro');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      exibirMensagem('A confirmação da nova senha não corresponde.', 'erro');
      return;
    }

    try {
      setAlterandoSenha(true);

      const resposta = await fetch(`${API_URL}/usuarios/me/senha`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          senhaAtual,
          novaSenha
        })
      });

      const resultado = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        throw new Error(
          typeof resultado === 'string'
            ? resultado
            : resultado?.message || 'Não foi possível alterar a senha.'
        );
      }

      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');

      exibirMensagem('Sua senha foi alterada com sucesso!', 'sucesso');

    } catch (erro) {
      exibirMensagem(erro.message, 'erro');

    } finally {
      setAlterandoSenha(false);
    }
  }

  async function excluirConta(evento) {
    evento.preventDefault();

    setMensagem('');

    if (!senhaExclusao.trim()) {
      exibirMensagem('Informe sua senha atual para continuar.', 'erro');
      return;
    }

    const confirmou = window.confirm(
      'Tem certeza de que deseja excluir sua conta do Pluralê? Essa ação desativará seu acesso e não poderá ser desfeita por esta tela.'
    );

    if (!confirmou) {
      return;
    }

    try {
      setExcluindoConta(true);

      const resposta = await fetch(`${API_URL}/usuarios/me`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          senhaAtual: senhaExclusao
        })
      });

      const resultado = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        throw new Error(
          typeof resultado === 'string'
            ? resultado
            : resultado?.message || 'Não foi possível excluir sua conta.'
        );
      }

      sessionStorage.removeItem('token');
      sessionStorage.removeItem('usuario');

      window.alert(
        'Sua conta foi desativada com sucesso. Agradecemos por ter feito parte do Pluralê!'
      );

      navigate('/', { replace: true });

    } catch (erro) {
      exibirMensagem(erro.message, 'erro');

    } finally {
      setExcluindoConta(false);
    }
  }

  if (carregando) {
    return (
      <section className="pagina-minha-conta">
        <p className="mensagem-carregamento">
          Carregando seus dados...
        </p>
      </section>
    );
  }

  return (
    <section className="pagina-minha-conta">

      <header className="cabecalho-minha-conta">
        <div>
          <span className="etiqueta-minha-conta">
            ÁREA DO EMPREENDEDOR
          </span>

          <h1>Minha conta</h1>

          <p>
            Gerencie suas informações pessoais e seus dados de acesso ao Pluralê.
          </p>
        </div>

        <button
          type="button"
          className="botao-voltar-conta"
          onClick={() => navigate('/painel')}
        >
          Voltar ao painel
        </button>
      </header>

      {mensagem && (
        <div
          className={`mensagem-conta ${tipoMensagem}`}
          role="alert"
        >
          {mensagem}
        </div>
      )}

      <div className="conteudo-minha-conta">

        <article className="card-minha-conta dados-conta">

          <div className="titulo-card-conta">
            <span className="icone-conta">👤</span>

            <div>
              <h2>Dados pessoais</h2>
              <p>Atualize suas informações de cadastro.</p>
            </div>
          </div>

          <form onSubmit={salvarDados}>

            <div className="campo-conta">
              <label htmlFor="nome">Nome completo</label>

              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                maxLength={150}
                required
              />
            </div>

            <div className="campo-conta">
              <label htmlFor="email">E-mail</label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                maxLength={150}
                required
              />
            </div>

            <div className="campo-conta">
              <label>Tipo de conta</label>

              <input
                type="text"
                value={usuario.tipoUsuario || ''}
                disabled
              />
            </div>

            <button
              type="submit"
              className="botao-salvar-conta"
              disabled={salvandoDados}
            >
              {salvandoDados ? 'Salvando...' : 'Salvar alterações'}
            </button>

          </form>
        </article>

        <article className="card-minha-conta senha-conta">

          <div className="titulo-card-conta">
            <span className="icone-conta">🔐</span>

            <div>
              <h2>Segurança</h2>
              <p>Altere sua senha de acesso.</p>
            </div>
          </div>

          <form onSubmit={salvarNovaSenha}>

            <div className="campo-conta">
              <label htmlFor="senhaAtual">Senha atual</label>

              <input
                id="senhaAtual"
                type="password"
                value={senhaAtual}
                onChange={(evento) => setSenhaAtual(evento.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="campo-conta">
              <label htmlFor="novaSenha">Nova senha</label>

              <input
                id="novaSenha"
                type="password"
                value={novaSenha}
                onChange={(evento) => setNovaSenha(evento.target.value)}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="campo-conta">
              <label htmlFor="confirmarSenha">Confirmar nova senha</label>

              <input
                id="confirmarSenha"
                type="password"
                value={confirmarSenha}
                onChange={(evento) => setConfirmarSenha(evento.target.value)}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="botao-alterar-senha"
              disabled={alterandoSenha}
            >
              {alterandoSenha ? 'Alterando...' : 'Alterar senha'}
            </button>

          </form>
        </article>

        <article className="card-minha-conta exclusao-conta">

          <div className="titulo-card-conta">
            <span className="icone-conta">⚠️</span>

            <div>
              <h2>Excluir minha conta</h2>
              <p>Desative sua conta e encerre seu acesso ao Pluralê.</p>
            </div>
          </div>

          <p>
            Ao confirmar, sua conta será desativada e você perderá o acesso.
            Seus negócios e dados relacionados serão preservados no sistema,
            mas deixarão de aparecer na vitrine pública.
          </p>

          <form onSubmit={excluirConta}>

            <div className="campo-conta">
              <label htmlFor="senhaExclusao">
                Confirme sua senha atual
              </label>

              <input
                id="senhaExclusao"
                type="password"
                value={senhaExclusao}
                onChange={(evento) => setSenhaExclusao(evento.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="botao-excluir-conta"
              disabled={excluindoConta}
            >
              {excluindoConta ? 'Desativando conta...' : 'Excluir minha conta'}
            </button>

          </form>
        </article>

      </div>
    </section>
  );
}

export default MinhaConta;
