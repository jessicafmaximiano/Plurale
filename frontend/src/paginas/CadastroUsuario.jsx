import { useState } from 'react';
import { Link } from 'react-router-dom';
import './CadastroUsuario.css';
import API_URL from '../servicos/api';

function CadastroUsuario() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrarUsuario(evento) {
    evento.preventDefault();
    setMensagem('');

    if (senha !== confirmarSenha) {
      setMensagem('As senhas não coincidem.');
      return;
    }

    if (senha.length < 8) {
      setMensagem('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/usuarios/cadastro`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nome,
            email,
            senha
          })
        }
      );

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        throw new Error(
          typeof dados === 'string'
            ? dados
            : 'Não foi possível realizar o cadastro.'
        );
      }

      setMensagem('Conta criada com sucesso!');

      setNome('');
      setEmail('');
      setSenha('');
      setConfirmarSenha('');

    } catch (erro) {
      setMensagem(erro.message);

    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="cadastro-usuario">
      <div className="cadastro-usuario-layout">

        <section className="cadastro-boas-vindas">

          <div className="decoracao decoracao-bola"></div>
          <div className="decoracao decoracao-estrela">✦</div>
          <div className="decoracao decoracao-coracao">♥</div>
          <div className="decoracao decoracao-circulo"></div>

          <div className="boas-vindas-conteudo">

            <span className="boas-vindas-etiqueta">
              <span className="ponto-cadastro"></span>
              BEM-VINDA(O) AO PLURALÊ
            </span>

            <h1>
              Ideias incríveis
              <br />
              merecem <span>espaço!</span>
            </h1>

            <p>
              Aqui, pequenos negócios ganham visibilidade,
              talentos encontram oportunidades e a comunidade
              cresce junto.
            </p>

            <div className="boas-vindas-ilustracao">

              <div className="ilustracao-cartao cartao-amarelo">
                <span>✦</span>
                <strong>Talento</strong>
              </div>

              <div className="ilustracao-cartao cartao-turquesa">
                <span>♡</span>
                <strong>Diversidade</strong>
              </div>

              <div className="ilustracao-cartao cartao-coral">
                <span>✿</span>
                <strong>Conexões</strong>
              </div>

              <div className="ilustracao-centro">
                <span>pluralê</span>
                <strong>+</strong>
              </div>

            </div>

            <div className="boas-vindas-frase">
              <span>💜</span>
              Pequenos negócios, grandes possibilidades.
            </div>

          </div>
        </section>

        <section className="cadastro-formulario-usuario">

          <div className="cadastro-usuario-conteudo">

            <div className="formulario-icone">
              <span>👋</span>
            </div>

            <span className="formulario-etiqueta">
              SUA JORNADA COMEÇA AQUI
            </span>

            <h2>Crie sua conta!</h2>

            <p className="formulario-descricao">
              É rapidinho! Preencha seus dados e faça parte
              dessa comunidade.
            </p>

            <form onSubmit={cadastrarUsuario}>

              <div className="campo-cadastro">
                <label htmlFor="nome">Nome completo</label>

                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                  placeholder="Como podemos te chamar?"
                  maxLength={150}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="campo-cadastro">
                <label htmlFor="email">E-mail</label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  placeholder="seuemail@exemplo.com"
                  maxLength={150}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="campo-cadastro">
                <label htmlFor="senha">Senha</label>

                <input
                  id="senha"
                  type="password"
                  value={senha}
                  onChange={(evento) => setSenha(evento.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="campo-cadastro">
                <label htmlFor="confirmarSenha">
                  Confirme sua senha
                </label>

                <input
                  id="confirmarSenha"
                  type="password"
                  value={confirmarSenha}
                  onChange={(evento) =>
                    setConfirmarSenha(evento.target.value)
                  }
                  placeholder="Digite sua senha novamente"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" disabled={carregando}>
                {carregando ? 'Criando sua conta...' : 'Criar minha conta →'}
              </button>

              {mensagem && (
                <p
                  className={`mensagem-cadastro ${mensagem.includes('sucesso') ? 'sucesso' : 'erro'}`}
                  role="status"
                >
                  {mensagem}
                </p>
              )}

            </form>

            <p className="texto-login">
              Já tem uma conta?{' '}
              <Link to="/login">Faça login</Link>
            </p>

          </div>
        </section>

      </div>
    </main>
  );
}

export default CadastroUsuario;