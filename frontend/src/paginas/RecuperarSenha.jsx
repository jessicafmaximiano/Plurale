import { useState } from 'react';
import { Link } from 'react-router-dom';

import './RecuperarSenha.css';
import API_URL from '../servicos/api';

function RecuperarSenha() {
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem('');
    setErro('');
    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/recuperacao-senha/redefinir`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem ||
            'N├úo foi poss├¡vel solicitar a recupera├º├úo.'
        );
      }

      setMensagem(
        dados.mensagem ||
          'Se o e-mail estiver cadastrado, voc├¬ receber├í instru├º├Áes para recuperar sua senha.'
      );

    } catch (error) {
      setErro(
        error.message ||
          'Ocorreu um erro. Tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="pagina-recuperar-senha">

      <div className="conteudo-recuperacao">

        {/* LADO VISUAL */}

        <div className="visual-recuperacao">

          <span className="etiqueta-recuperacao">
            Ô£│ ACESSO ├Ç SUA CONTA
          </span>

          <h1>
            Todo recome├ºo
            <span> come├ºa com</span>
            <strong> uma nova senha!</strong>
          </h1>

          <p className="texto-visual-recuperacao">
            Sua jornada no Plural├¬ continua.
            Recupere seu acesso e volte a descobrir
            pequenos neg├│cios e grandes possibilidades.
          </p>

          <div className="elementos-recuperacao">

            <div className="forma-recuperacao forma-roxa">
              Ô£ª
            </div>

            <div className="cartao-recuperacao-decorativo">
              <span>Plural├¬!</span>
              <strong>Seu espa├ºo continua aqui. ­ƒÆ£</strong>
            </div>

            <div className="forma-recuperacao forma-rosa">
              +
            </div>

            <div className="forma-recuperacao forma-verde">
              ÔÖÑ
            </div>

          </div>

          <span className="assinatura-recuperacao">
            Ô£ª Pequenos neg├│cios, grandes possibilidades!
          </span>

        </div>

        {/* FORMUL├üRIO */}

        <div className="card-recuperar-senha">

          <span className="selo-formulario-recuperacao">
            PLURAL├è
          </span>

          <h2>Esqueceu sua senha?</h2>

          <p>
            Acontece! Informe seu e-mail cadastrado
            para receber as instru├º├Áes de recupera├º├úo.
          </p>

          <form onSubmit={handleSubmit}>

            <label htmlFor="email-recuperacao">
              Seu e-mail
            </label>

            <input
              id="email-recuperacao"
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <button type="submit" disabled={carregando}>
              {carregando
                ? 'Enviando...'
                : 'Recuperar minha senha Ôåù'}
            </button>

          </form>

          {mensagem && (
            <div className="mensagem-recuperacao" role="status">
              {mensagem}
            </div>
          )}

          {erro && (
            <div className="erro-recuperacao" role="alert">
              {erro}
            </div>
          )}

          <Link to="/login" className="voltar-login">
            ÔåÉ Voltar para o login
          </Link>

        </div>

      </div>

    </section>
  );
}

export default RecuperarSenha;
