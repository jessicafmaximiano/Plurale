import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import './RedefinirSenha.css';
import API_URL from '../servicos/api';

function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem('');
    setErro('');

    if (!token) {
      setErro('Link de recupera├º├úo inv├ílido ou sem token.');
      return;
    }

    if (novaSenha.length < 8 || novaSenha.length > 72) {
      setErro('A senha deve ter entre 8 e 72 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas informadas n├úo s├úo iguais.');
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/recuperacao-senha/redefinir`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            novaSenha,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || 'N├úo foi poss├¡vel redefinir sua senha.'
        );
      }

      setMensagem(
        dados.mensagem || 'Senha redefinida com sucesso!'
      );

      setNovaSenha('');
      setConfirmarSenha('');

    } catch (error) {
      setErro(error.message || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="pagina-redefinir-senha">

      <div className="conteudo-redefinicao">

        {/* LADO VISUAL */}

        <div className="visual-redefinicao">

          <span className="etiqueta-redefinicao">
            Ô£│ SUA JORNADA CONTINUA
          </span>

          <h1>
            Uma nova senha,
            <span> novas possibilidades!</span>
          </h1>

          <p className="texto-visual-redefinicao">
            Est├í quase tudo pronto! Crie uma nova senha
            e volte a fazer parte dessa comunidade que
            valoriza talentos, hist├│rias e pequenos neg├│cios.
          </p>

          <div className="elementos-redefinicao">

            <div className="forma-redefinicao forma-roxa">
              Ô£ª
            </div>

            <div className="cartao-redefinicao-decorativo">
              <span>PLURAL├è!</span>
              <strong>Seu pr├│ximo cap├¡tulo come├ºa aqui. ­ƒÆ£</strong>
            </div>

            <div className="forma-redefinicao forma-rosa">
              +
            </div>

            <div className="forma-redefinicao forma-verde">
              ÔÖÑ
            </div>

          </div>

          <span className="assinatura-redefinicao">
            Ô£ª Pequenos neg├│cios, grandes possibilidades!
          </span>

        </div>

        {/* FORMUL├üRIO */}

        <div className="card-redefinir-senha">

          <span className="selo-redefinicao">
            PLURAL├è
          </span>

          <h2>Crie uma nova senha</h2>

          <p>
            Escolha uma senha segura para voltar
            a acessar sua conta no Plural├¬.
          </p>

          {!mensagem && (
            <form onSubmit={handleSubmit}>

              <label htmlFor="nova-senha">
                Nova senha
              </label>

              <input
                id="nova-senha"
                type="password"
                placeholder="Digite sua nova senha"
                value={novaSenha}
                onChange={(event) => setNovaSenha(event.target.value)}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />

              <label htmlFor="confirmar-senha">
                Confirmar nova senha
              </label>

              <input
                id="confirmar-senha"
                type="password"
                placeholder="Digite novamente sua senha"
                value={confirmarSenha}
                onChange={(event) => setConfirmarSenha(event.target.value)}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />

              <span className="dica-senha">
                Sua senha deve ter entre 8 e 72 caracteres.
              </span>

              <button type="submit" disabled={carregando}>
                {carregando ? 'Salvando...' : 'Salvar nova senha Ôåù'}
              </button>

            </form>
          )}

          {mensagem && (
            <div className="mensagem-redefinicao" role="status">
              {mensagem}
            </div>
          )}

          {erro && (
            <div className="erro-redefinicao" role="alert">
              {erro}
            </div>
          )}

          <Link to="/login" className="voltar-login-redefinicao">
            ÔåÉ Voltar para o login
          </Link>

        </div>

      </div>

    </section>
  );
}

export default RedefinirSenha;
