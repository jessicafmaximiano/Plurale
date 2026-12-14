import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API_URL from '../servicos/api';
import './LoginUsuario.css';

function LoginUsuario() {
  const navigate = useNavigate();
  const location = useLocation();

  // Recupera o endereço que a pessoa tentou acessar
  const destinoOriginal = location.state?.from;

  // Recupera o aviso enviado pela rota protegida
  const avisoInicial = location.state?.aviso || '';

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState(avisoInicial);
  const [tipoMensagem, setTipoMensagem] = useState(
    avisoInicial ? 'aviso' : ''
  );
  const [carregando, setCarregando] = useState(false);

  async function realizarLogin(evento) {
    evento.preventDefault();

    setMensagem('');
    setTipoMensagem('');
    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/autenticacao/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            senha,
          }),
        }
      );

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        const mensagemErro =
          typeof dados === 'string'
            ? dados
            : dados?.message;

        throw new Error(
          mensagemErro || 'E-mail ou senha inválidos.'
        );
      }

      if (!dados?.token) {
        throw new Error('A API não retornou o token de acesso.');
      }

      // Salva o token e os dados do usuário na sessão
      sessionStorage.setItem('token', dados.token);

      sessionStorage.setItem(
        'usuario',
        JSON.stringify({
          id: dados.id,
          nome: dados.nome,
          email: dados.email,
          tipoUsuario: dados.tipoUsuario,
        })
      );

      // Retorna à página solicitada ou abre o painel
      const caminhoDestino = destinoOriginal
        ? `${destinoOriginal.pathname || '/'}${destinoOriginal.search || ''}${destinoOriginal.hash || ''}`
        : '/painel';

      navigate(caminhoDestino, { replace: true });

    } catch (erro) {
      setTipoMensagem('erro');
      setMensagem(erro.message);

    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="pagina-login">
      <div className="conteudo-login">

        <section className="visual-login">
          <span className="etiqueta-visual-login">
            <span className="ponto-etiqueta-login"></span>
            SEU ESPAÇO NO PLURALÊ
          </span>

          <h1>
            Que bom ter
            <br />
            você <span>de volta!</span>
          </h1>

          <p className="texto-visual-login">
            Entre na sua conta e continue descobrindo,
            compartilhando e fortalecendo os negócios
            que fazem a nossa comunidade crescer.
          </p>

          <div className="decoracao-login decoracao-login-um"></div>
          <div className="decoracao-login decoracao-login-dois"></div>

          <div className="cartao-visual-login">
            <span className="icone-visual-login">✳</span>

            <div>
              <strong>Conexões que fortalecem.</strong>
              <p>Talentos locais, oportunidades reais.</p>
            </div>
          </div>

          <span className="texto-decorativo-login">
            FEITO NA ILHA, FEITO POR NÓS!
          </span>
        </section>

        <section className="cartao-login">

          <span className="etiqueta-login">
            BEM-VINDA AO PLURALÊ
          </span>

          <h2>Entre na sua conta</h2>

          <p className="descricao-login">
            Acesse sua conta para continuar fortalecendo
            o empreendedorismo local.
          </p>

          <form
            className="formulario-login"
            onSubmit={realizarLogin}
          >
            <div className="campo-login">
              <label htmlFor="email">
                E-mail
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                placeholder="Digite seu e-mail"
                autoComplete="email"
                required
              />
            </div>

            <div className="campo-login">
              <label htmlFor="senha">
                Senha
              </label>

              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="recuperar-senha-login">
              <Link to="/recuperar-senha">
                Esqueceu a senha?
              </Link>
            </div>

            <button
              type="submit"
              disabled={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          {mensagem && (
            <p className={`mensagem-login ${tipoMensagem}`}>
              {mensagem}
            </p>
          )}

          <p className="link-cadastro-login">
            Ainda não tem uma conta?{' '}
            <Link to="/cadastro-usuario">
              Cadastre-se
            </Link>
          </p>

        </section>

      </div>
    </main>
  );
}

export default LoginUsuario;