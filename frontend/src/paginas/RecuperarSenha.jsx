import { useState } from 'react';
import { Link } from 'react-router-dom';

import './RecuperarSenha.css';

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
        'http://localhost:8080/api/recuperacao-senha/solicitar',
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
            'Não foi possível solicitar a recuperação.'
        );
      }

      setMensagem(
        dados.mensagem ||
          'Se o e-mail estiver cadastrado, você receberá instruções para recuperar sua senha.'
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
            ✳ ACESSO À SUA CONTA
          </span>

          <h1>
            Todo recomeço
            <span> começa com</span>
            <strong> uma nova senha!</strong>
          </h1>

          <p className="texto-visual-recuperacao">
            Sua jornada no Pluralê continua.
            Recupere seu acesso e volte a descobrir
            pequenos negócios e grandes possibilidades.
          </p>

          <div className="elementos-recuperacao">

            <div className="forma-recuperacao forma-roxa">
              ✦
            </div>

            <div className="cartao-recuperacao-decorativo">
              <span>Pluralê!</span>
              <strong>Seu espaço continua aqui. 💜</strong>
            </div>

            <div className="forma-recuperacao forma-rosa">
              +
            </div>

            <div className="forma-recuperacao forma-verde">
              ♥
            </div>

          </div>

          <span className="assinatura-recuperacao">
            ✦ Pequenos negócios, grandes possibilidades!
          </span>

        </div>

        {/* FORMULÁRIO */}

        <div className="card-recuperar-senha">

          <span className="selo-formulario-recuperacao">
            PLURALÊ
          </span>

          <h2>Esqueceu sua senha?</h2>

          <p>
            Acontece! Informe seu e-mail cadastrado
            para receber as instruções de recuperação.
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
                : 'Recuperar minha senha ↗'}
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
            ← Voltar para o login
          </Link>

        </div>

      </div>

    </section>
  );
}

export default RecuperarSenha;
