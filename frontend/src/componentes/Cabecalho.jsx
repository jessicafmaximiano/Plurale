import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import './Cabecalho.css';

function Cabecalho() {
  const location = useLocation();

  const usuarioLogado = Boolean(
    sessionStorage.getItem('token')
  );

  // Leva até uma seção da página inicial, mesmo quando
  // a pessoa está navegando em outra página.
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const idSecao = location.hash.replace('#', '');

      const temporizador = window.setTimeout(() => {
        const secao = document.getElementById(idSecao);

        if (secao) {
          secao.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }, 300);

      return () => window.clearTimeout(temporizador);
    }

    // Ao entrar em uma página sem âncora, começa do topo.
    if (!location.hash) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <header className="cabecalho">
      <div className="container cabecalho-conteudo">

        <Link to="/" className="logotipo" aria-label="Pluralê - Página inicial">
          <span className="logotipo-nome">Pluralê<span>!</span></span>
          <span className="logotipo-descricao">
            Pequenos negócios, grandes possibilidades
          </span>
        </Link>

        <nav className="menu" aria-label="Navegação principal">
          <Link
            to="/"
            className={`link-menu ${
              location.pathname === '/' && !location.hash ? 'ativo' : ''
            }`}
          >
            Início
          </Link>

          <Link to="/#categorias" className="link-menu">
            Categorias
          </Link>

          <Link
            to="/negocios"
            className={`link-menu ${
              location.pathname === '/negocios' ? 'ativo' : ''
            }`}
          >
            Negócios
          </Link>

          <Link to="/#sobre" className="link-menu">
            Sobre
          </Link>
        </nav>

        <div className="acoes-cabecalho">
          {usuarioLogado ? (
            <>
              <Link to="/painel" className="link-menu">
                Meu painel
              </Link>

              <Link to="/cadastro" className="botao-cabecalho">
                Cadastrar negócio
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="link-menu">
                Entrar
              </Link>

              <Link to="/cadastro-usuario" className="botao-cabecalho">
                Participar
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

export default Cabecalho;