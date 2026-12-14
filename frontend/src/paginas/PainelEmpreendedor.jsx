import { useNavigate } from 'react-router-dom';
import './PainelEmpreendedor.css';

function PainelEmpreendedor() {
  const navigate = useNavigate();

  // Recupera os dados do usuário conectado
  let usuario = null;

  try {
    const dadosSalvos = sessionStorage.getItem('usuario');

    if (dadosSalvos) {
      usuario = JSON.parse(dadosSalvos);
    }
  } catch (erro) {
    console.error(
      'Não foi possível recuperar os dados do usuário.',
      erro
    );
  }

  // Encerra a sessão
  function sairDaConta() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');

    navigate('/login');
  }

  return (
    <section className="pagina-painel">

      <div className="cabecalho-painel">
        <div>
          <span className="etiqueta-painel">
            ÁREA DO EMPREENDEDOR
          </span>

          <h1>
            Olá, {usuario?.nome || 'empreendedor(a)'}!
          </h1>

          <p>
            Este é o seu espaço para administrar sua presença no Pluralê.
          </p>
        </div>

        <button
          className="botao-sair"
          onClick={sairDaConta}
        >
          Sair da conta
        </button>
      </div>

      <div className="boas-vindas-painel">
        <h2>Vamos fortalecer seu negócio?</h2>

        <p>
          Aqui você poderá organizar as informações da sua empresa,
          divulgar seus produtos e serviços e ampliar sua visibilidade.
        </p>
      </div>

      <div className="grade-painel">

        {/* Card: Meus negócios */}
        <article className="card-painel">
          <span className="icone-painel">🏪</span>

          <h3>Meus negócios</h3>

          <p>
            Consulte e atualize as informações dos seus empreendimentos.
          </p>

          <button
            type="button"
            className="botao-gerenciar-negocios"
            onClick={() => navigate('/meus-negocios')}
          >
            Gerenciar meus negócios
          </button>
        </article>

        {/* Card: Produtos e serviços */}
        <article className="card-painel">
          <span className="icone-painel">🛍️</span>

          <h3>Produtos e serviços</h3>

          <p>
            Cadastre, edite e organize os produtos e serviços
            disponíveis para divulgação na vitrine do Pluralê.
          </p>

          <button
            type="button"
            className="botao-gerenciar-negocios"
            onClick={() => navigate('/produtos-servicos')}
          >
            Gerenciar produtos e serviços
          </button>
        </article>

        {/* Card: Minha conta */}
        <article className="card-painel">
          <span className="icone-painel">👤</span>

          <h3>Minha conta</h3>

          <p>
            Consulte e atualize seus dados pessoais e sua senha de acesso ao Pluralê.
          </p>

          <button
            type="button"
            className="botao-gerenciar-negocios"
            onClick={() => navigate('/minha-conta')}
          >
            Gerenciar minha conta
          </button>
        </article>

      </div>

    </section>
  );
}

export default PainelEmpreendedor;
