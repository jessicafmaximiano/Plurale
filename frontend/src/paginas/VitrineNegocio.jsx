import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import API_URL from '../servicos/api';
import './VitrineNegocio.css';

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

// Monta a URL completa da imagem.
function montarUrlImagem(imagemUrl) {
  if (!imagemUrl) return null;

  if (/^https?:\/\//i.test(imagemUrl)) {
    return imagemUrl;
  }

  const enderecoServidor = API_URL.replace(/\/api\/?$/, '');

  const caminhoImagem = imagemUrl.startsWith('/')
    ? imagemUrl
    : `/${imagemUrl}`;

  return `${enderecoServidor}${caminhoImagem}`;
}

// Normaliza o endereço do Instagram.
function normalizarLinkInstagram(valor) {
  if (!valor) return null;

  const link = valor.trim();

  if (/^https?:\/\//i.test(link)) {
    return link;
  }

  const usuario = link
    .replace(/^@/, '')
    .replace(/\/+$/, '');

  return `https://www.instagram.com/${usuario}/`;
}

// Normaliza o endereço do site.
function normalizarLinkSite(valor) {
  if (!valor) return null;

  const link = valor.trim();

  return /^https?:\/\//i.test(link)
    ? link
    : `https://${link}`;
}

// Monta o link do WhatsApp.
function montarLinkWhatsApp(telefone) {
  if (!telefone) return null;

  let numero = telefone.replace(/\D/g, '');

  if (!numero) return null;

  if (!numero.startsWith('55')) {
    numero = `55${numero}`;
  }

  return `https://wa.me/${numero}`;
}

// Formata o preço em reais.
function formatarPreco(preco) {
  if (
    preco === null ||
    preco === undefined ||
    preco === ''
  ) {
    return null;
  }

  const valor = Number(preco);

  if (!Number.isFinite(valor)) {
    return null;
  }

  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

function VitrineNegocio() {
  const { id } = useParams();

  const [negocio, setNegocio] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // =====================================================
  // CARREGAMENTO DOS DADOS DA API
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function carregarVitrine() {
      try {
        setCarregando(true);
        setErro('');

        // Busca os negócios cadastrados.
        const respostaNegocios = await fetch(
          `${API_URL}/negocios`
        );

        if (!respostaNegocios.ok) {
          throw new Error(
            'Não foi possível carregar os negócios.'
          );
        }

        const listaNegocios = await respostaNegocios.json();

        if (!Array.isArray(listaNegocios)) {
          throw new Error(
            'A resposta da API de negócios é inválida.'
          );
        }

        // Localiza o negócio pelo ID da URL.
        const negocioEncontrado = listaNegocios.find(
          (item) => String(item.id) === String(id)
        );

        if (!ativo) return;

        if (!negocioEncontrado) {
          setNegocio(null);
          setProdutos([]);
          setErro('Não encontramos esse negócio.');
          return;
        }

        setNegocio(negocioEncontrado);

        // Busca os produtos e serviços públicos do negócio.
        const respostaProdutos = await fetch(
          `${API_URL}/produtos-servicos/negocio/${id}`
        );

        if (!respostaProdutos.ok) {
          throw new Error(
            'Não foi possível carregar os produtos e serviços.'
          );
        }

        const listaProdutos = await respostaProdutos.json();

        if (!ativo) return;

        setProdutos(
          Array.isArray(listaProdutos)
            ? listaProdutos
            : []
        );

      } catch (error) {
        console.error('Erro ao carregar vitrine:', error);

        if (ativo) {
          setErro(
            'Não foi possível carregar esta vitrine. Tente novamente.'
          );
        }

      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarVitrine();

    return () => {
      ativo = false;
    };
  }, [id]);

  // =====================================================
  // ESTADO DE CARREGAMENTO
  // =====================================================

  if (carregando) {
    return (
      <main className="pagina-vitrine">
        <div className="container">
          <p className="vitrine-mensagem">
            Carregando vitrine...
          </p>
        </div>
      </main>
    );
  }

  // =====================================================
  // ESTADO DE ERRO
  // =====================================================

  if (erro || !negocio) {
    return (
      <main className="pagina-vitrine">
        <div className="container">

          <div className="vitrine-erro">
            <h2>
              Ops! Não encontramos esta vitrine.
            </h2>

            <p>
              {erro ||
                'O negócio que você procura não está disponível.'}
            </p>
          </div>

          <Link
            to="/negocios"
            className="vitrine-voltar"
          >
            Voltar para todos os negócios
          </Link>

        </div>
      </main>
    );
  }

  // =====================================================
  // INFORMAÇÕES DE CONTATO DO NEGÓCIO
  // =====================================================

  const linkWhatsApp = montarLinkWhatsApp(
    negocio.telefone
  );

  const linkInstagram = normalizarLinkInstagram(
    negocio.instagram
  );

  const linkSite = normalizarLinkSite(
    negocio.site
  );

  // =====================================================
  // EXIBIÇÃO DA VITRINE
  // =====================================================

  return (
    <main className="pagina-vitrine">

      {/* CABEÇALHO DA VITRINE */}
      <section className="vitrine-cabecalho">

        <div className="container">

          <span className="vitrine-categoria">
            {negocio.categoriaNome || 'Negócio local'}
          </span>

          <h1>{negocio.nome}</h1>

          {negocio.descricao && (
            <p className="vitrine-descricao-cabecalho">
              {negocio.descricao}
            </p>
          )}

        </div>

      </section>

      {/* INFORMAÇÕES E CONTATOS */}
      <section className="container">

        <div className="vitrine-informacoes">

          <p className="vitrine-localizacao">
            <span>📍</span>

            {[
              negocio.bairro,
              negocio.cidade,
              negocio.estado,
            ]
              .filter(Boolean)
              .join(' - ')}
          </p>

          <div className="vitrine-contatos">

            {linkWhatsApp && (
              <a
                href={linkWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            )}

            {linkInstagram && (
              <a
                href={linkInstagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            )}

            {linkSite && (
              <a
                href={linkSite}
                target="_blank"
                rel="noopener noreferrer"
              >
                Site
              </a>
            )}

          </div>

        </div>

      </section>

      {/* PRODUTOS E SERVIÇOS */}
      <section className="container vitrine-conteudo">

        <h2 className="vitrine-titulo-secao">
          Produtos e serviços
        </h2>

        <p className="vitrine-subtitulo">
          Conheça o que este negócio tem para oferecer!
        </p>

        {produtos.length > 0 ? (

          <div className="vitrine-grade-produtos">

            {produtos.map((produto) => {

              const imagem = montarUrlImagem(
                produto.imagemUrl
              );

              const preco = formatarPreco(
                produto.preco
              );

              // Mensagem personalizada para cada item.
              const mensagemWhatsApp =
                produto.tipo === 'SERVICO'
                  ? `Olá! Vi o serviço "${produto.nome}" na vitrine do negócio ${negocio.nome}, pelo Pluralê. Gostaria de solicitar informações e um orçamento.`
                  : `Olá! Vi o produto "${produto.nome}" na vitrine do negócio ${negocio.nome}, pelo Pluralê. Gostaria de saber sobre disponibilidade e como fazer um pedido.`;

              const linkPedido = linkWhatsApp
                ? `${linkWhatsApp}?text=${encodeURIComponent(
                    mensagemWhatsApp
                  )}`
                : null;

              return (
                <article
                  className="vitrine-card-produto"
                  key={produto.id}
                >

                  {/* IMAGEM DO PRODUTO OU SERVIÇO */}
                  {imagem ? (

                    <img
                      className="vitrine-imagem-produto"
                      src={imagem}
                      alt={produto.nome}
                      loading="lazy"
                    />

                  ) : (

                    <div className="vitrine-sem-imagem">
                      <span>🛍️</span>
                      <p>Imagem não disponível</p>
                    </div>

                  )}

                  {/* INFORMAÇÕES DO ITEM */}
                  <div className="vitrine-dados-produto">

                    <span className="vitrine-tipo-produto">
                      {produto.tipo === 'SERVICO'
                        ? 'Serviço'
                        : 'Produto'}
                    </span>

                    <h3>{produto.nome}</h3>

                    {produto.descricao && (
                      <p className="vitrine-descricao-produto">
                        {produto.descricao}
                      </p>
                    )}

                    {preco && (
                      <p className="vitrine-preco-produto">
                        {preco}
                      </p>
                    )}

                    {/* BOTÃO DE CONTATO INDIVIDUAL */}
                    {linkPedido && (

                      <a
                        href={linkPedido}
                        className="vitrine-botao-interesse"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>💬</span>

                        {produto.tipo === 'SERVICO'
                          ? 'Solicitar orçamento'
                          : 'Tenho interesse'}
                      </a>

                    )}

                  </div>

                </article>
              );
            })}

          </div>

        ) : (

          <div className="vitrine-vazia">

            <h3>Em breve, novidades!</h3>

            <p>
              Este negócio ainda não cadastrou produtos ou
              serviços para sua vitrine.
            </p>

          </div>

        )}

        {/* VOLTAR PARA A LISTAGEM */}
        <Link
          to="/negocios"
          className="vitrine-voltar"
        >
          ← Voltar para todos os negócios
        </Link>

      </section>

    </main>
  );
}

export default VitrineNegocio;
