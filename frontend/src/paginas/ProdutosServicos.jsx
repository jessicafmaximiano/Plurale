import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../servicos/api';
import './ProdutosServicos.css';

const formularioInicial = {
  nome: '',
  descricao: '',
  tipo: 'PRODUTO',
  preco: '',
  imagemUrl: '',
};

async function lerResposta(resposta) {
  const texto = await resposta.text();

  if (!texto) return {};

  try {
    return JSON.parse(texto);
  } catch {
    return { mensagem: texto };
  }
}

const API_ORIGEM = API_URL.replace(/\/api\/?$/, '');

function obterEnderecoImagem(imagemUrl) {
  if (!imagemUrl) return '';

  if (
    imagemUrl.startsWith('http://') ||
    imagemUrl.startsWith('https://')
  ) {
    return imagemUrl;
  }

  return `${API_ORIGEM}${imagemUrl.startsWith('/') ? '' : '/'}${imagemUrl}`;
}

function ProdutosServicos() {
  const navigate = useNavigate();

  const [negocios, setNegocios] = useState([]);
  const [negocioSelecionado, setNegocioSelecionado] = useState('');
  const [produtos, setProdutos] = useState([]);

  const [carregandoNegocios, setCarregandoNegocios] = useState(true);
  const [carregandoProdutos, setCarregandoProdutos] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [alterandoDisponibilidadeId, setAlterandoDisponibilidadeId] =
    useState(null);
  const [excluindoId, setExcluindoId] = useState(null);

  const [produtoEditando, setProdutoEditando] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [formulario, setFormulario] = useState(formularioInicial);

  const [arquivoImagem, setArquivoImagem] = useState(null);
  const [previewArquivo, setPreviewArquivo] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState('');

  // Cria uma prévia temporária da imagem escolhida no dispositivo
  useEffect(() => {
    if (!arquivoImagem) {
      setPreviewArquivo('');
      return;
    }

    const enderecoTemporario = URL.createObjectURL(arquivoImagem);

    setPreviewArquivo(enderecoTemporario);

    return () => {
      URL.revokeObjectURL(enderecoTemporario);
    };
  }, [arquivoImagem]);

  function tratarSessaoExpirada() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    navigate('/login', { replace: true });
  }

  function exibirMensagem(texto, tipo) {
    setMensagem(texto);
    setTipoMensagem(tipo);
  }

  // Carrega os negócios do empreendedor
  useEffect(() => {
    let ativo = true;

    async function carregarNegocios() {
      const token = sessionStorage.getItem('token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        setCarregandoNegocios(true);

        const resposta = await fetch(`${API_URL}/negocios/meus`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (resposta.status === 401) {
          tratarSessaoExpirada();
          return;
        }

        const dados = await lerResposta(resposta);

        if (!resposta.ok) {
          throw new Error(
            dados.mensagem ||
            dados.message ||
            'Não foi possível carregar seus negócios.'
          );
        }

        if (ativo) {
          setNegocios(dados);

          if (dados.length > 0) {
            setNegocioSelecionado(String(dados[0].id));
          }
        }
      } catch (erro) {
        console.error('Erro ao carregar negócios:', erro);

        if (ativo) {
          exibirMensagem(erro.message, 'erro');
        }
      } finally {
        if (ativo) {
          setCarregandoNegocios(false);
        }
      }
    }

    carregarNegocios();

    return () => {
      ativo = false;
    };
  }, [navigate]);

  // Carrega os produtos e serviços do negócio selecionado
  useEffect(() => {
    let ativo = true;

    async function carregarProdutos() {
      if (!negocioSelecionado) {
        setProdutos([]);
        return;
      }

      const token = sessionStorage.getItem('token');

      if (!token) {
        tratarSessaoExpirada();
        return;
      }

      try {
        setCarregandoProdutos(true);

        const resposta = await fetch(
          `${API_URL}/produtos-servicos/meus/${negocioSelecionado}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (resposta.status === 401) {
          tratarSessaoExpirada();
          return;
        }

        const dados = await lerResposta(resposta);

        if (!resposta.ok) {
          throw new Error(
            dados.mensagem ||
            dados.message ||
            'Não foi possível carregar os produtos e serviços.'
          );
        }

        if (ativo) {
          setProdutos(dados);
        }
      } catch (erro) {
        console.error('Erro ao carregar produtos e serviços:', erro);

        if (ativo) {
          setProdutos([]);
          exibirMensagem(erro.message, 'erro');
        }
      } finally {
        if (ativo) {
          setCarregandoProdutos(false);
        }
      }
    }

    carregarProdutos();

    return () => {
      ativo = false;
    };
  }, [negocioSelecionado, navigate]);

  // Fecha o modal com a tecla Esc
  useEffect(() => {
    if (!modalAberto) return;

    function fecharComEsc(evento) {
      if (evento.key === 'Escape' && !salvando) {
        limparFormulario();
      }
    }

    window.addEventListener('keydown', fecharComEsc);

    return () => {
      window.removeEventListener('keydown', fecharComEsc);
    };
  }, [modalAberto, salvando]);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario(anterior => ({
      ...anterior,
      [name]: value,
    }));
  }

  // Valida a imagem selecionada
  function selecionarImagem(evento) {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    const formatosPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (!formatosPermitidos.includes(arquivo.type)) {
      exibirMensagem(
        'Formato não permitido. Escolha JPG, PNG, WEBP ou GIF.',
        'erro'
      );

      evento.target.value = '';
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      exibirMensagem('A imagem deve ter no máximo 5 MB.', 'erro');

      evento.target.value = '';
      return;
    }

    setArquivoImagem(arquivo);
    exibirMensagem('', '');
  }

  function removerImagemSelecionada() {
    setArquivoImagem(null);

    setFormulario(anterior => ({
      ...anterior,
      imagemUrl: '',
    }));
  }

  function limparFormulario() {
    setFormulario(formularioInicial);
    setArquivoImagem(null);
    setProdutoEditando(null);
    setModalAberto(false);
  }

  function iniciarEdicao(produto) {
    setProdutoEditando(produto);
    setArquivoImagem(null);

    setFormulario({
      nome: produto.nome || '',
      descricao: produto.descricao || '',
      tipo: produto.tipo || 'PRODUTO',
      preco: produto.preco ?? '',
      imagemUrl: produto.imagemUrl || '',
    });

    setMensagem('');
    setModalAberto(true);
  }

  // Envia a imagem para o backend
  async function enviarImagem(token) {
    if (!arquivoImagem) {
      return formulario.imagemUrl.trim() || null;
    }

    const dadosImagem = new FormData();

    dadosImagem.append('arquivo', arquivoImagem);
    dadosImagem.append('negocioId', negocioSelecionado);

    const resposta = await fetch(`${API_URL}/uploads/imagem`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: dadosImagem,
    });

    if (resposta.status === 401) {
      tratarSessaoExpirada();
      throw new Error('Sua sessão expirou. Entre novamente na sua conta.');
    }

    const resultado = await lerResposta(resposta);

    if (!resposta.ok) {
      throw new Error(
        resultado.mensagem ||
        resultado.message ||
        'Não foi possível enviar a imagem.'
      );
    }

    if (!resultado.imagemUrl) {
      throw new Error('O servidor não retornou o endereço da imagem.');
    }

    return resultado.imagemUrl;
  }

  // Cadastra ou atualiza um produto ou serviço
  async function salvarProduto(evento) {
    evento.preventDefault();

    const token = sessionStorage.getItem('token');

    if (!token) {
      tratarSessaoExpirada();
      return;
    }

    if (!negocioSelecionado) {
      exibirMensagem('Selecione um negócio antes de continuar.', 'erro');
      return;
    }

    const precoInformado = String(formulario.preco).trim();

    if (precoInformado && Number(precoInformado.replace(',', '.')) < 0) {
      exibirMensagem('O preço não pode ser negativo.', 'erro');
      return;
    }

    const precoNumerico = precoInformado
      ? Number(precoInformado.replace(',', '.'))
      : null;

    if (
      precoInformado &&
      (!Number.isFinite(precoNumerico) || precoNumerico > 99999999.99)
    ) {
      exibirMensagem('Informe um preço válido.', 'erro');
      return;
    }

    const editando = Boolean(produtoEditando);

    const url = editando
      ? `${API_URL}/produtos-servicos/${produtoEditando.id}`
      : `${API_URL}/produtos-servicos/negocio/${negocioSelecionado}`;

    try {
      setSalvando(true);
      setMensagem('');

      // Primeiro envia a imagem, caso uma nova tenha sido selecionada
      const imagemUrl = await enviarImagem(token);

      const dados = {
        nome: formulario.nome.trim(),
        descricao: formulario.descricao,
        tipo: formulario.tipo,
        preco: precoNumerico,
        imagemUrl,
      };

      // Depois salva os dados do produto ou serviço
      const resposta = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dados),
      });

      if (resposta.status === 401) {
        tratarSessaoExpirada();
        return;
      }

      const resultado = await lerResposta(resposta);

      if (!resposta.ok) {
        throw new Error(
          resultado.mensagem ||
          resultado.message ||
          'Não foi possível salvar as informações.'
        );
      }

      if (editando) {
        setProdutos(anterior =>
          anterior.map(item =>
            item.id === resultado.id ? resultado : item
          )
        );

        // Fecha o modal e limpa o formulário após a edição
        limparFormulario();

        exibirMensagem(
          'Produto ou serviço atualizado com sucesso!',
          'sucesso'
        );
      } else {
        setProdutos(anterior => [...anterior, resultado]);

        exibirMensagem(
          'Produto ou serviço cadastrado com sucesso!',
          'sucesso'
        );
      }
    } catch (erro) {
      console.error('Erro ao salvar produto ou serviço:', erro);
      exibirMensagem(erro.message, 'erro');
    } finally {
      setSalvando(false);
    }
  }

  // Altera a disponibilidade do produto ou serviço
  async function alterarDisponibilidade(produto) {
    const token = sessionStorage.getItem('token');

    if (!token) {
      tratarSessaoExpirada();
      return;
    }

    const novaDisponibilidade = !produto.disponivel;

    try {
      setAlterandoDisponibilidadeId(produto.id);
      setMensagem('');

      const resposta = await fetch(
        `${API_URL}/produtos-servicos/${produto.id}/disponibilidade?disponivel=${novaDisponibilidade}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (resposta.status === 401) {
        tratarSessaoExpirada();
        return;
      }

      const resultado = await lerResposta(resposta);

      if (!resposta.ok) {
        throw new Error(
          resultado.mensagem ||
          resultado.message ||
          'Não foi possível alterar a disponibilidade.'
        );
      }

      setProdutos(anterior =>
        anterior.map(item =>
          item.id === resultado.id ? resultado : item
        )
      );

      exibirMensagem(
        novaDisponibilidade
          ? 'Item marcado como disponível!'
          : 'Item marcado como indisponível.',
        'sucesso'
      );
    } catch (erro) {
      console.error('Erro ao alterar disponibilidade:', erro);
      exibirMensagem(erro.message, 'erro');
    } finally {
      setAlterandoDisponibilidadeId(null);
    }
  }

  // Exclui um produto ou serviço
  async function excluirProduto(produto) {
    const confirmar = window.confirm(
      `Deseja realmente excluir "${produto.nome}"?\n\n` +
      'Essa ação não poderá ser desfeita.'
    );

    if (!confirmar) return;

    const token = sessionStorage.getItem('token');

    if (!token) {
      tratarSessaoExpirada();
      return;
    }

    try {
      setExcluindoId(produto.id);
      setMensagem('');

      const resposta = await fetch(
        `${API_URL}/produtos-servicos/${produto.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (resposta.status === 401) {
        tratarSessaoExpirada();
        return;
      }

      if (!resposta.ok) {
        const resultado = await lerResposta(resposta);

        throw new Error(
          resultado.mensagem ||
          resultado.message ||
          'Não foi possível excluir o item.'
        );
      }

      setProdutos(anterior =>
        anterior.filter(item => item.id !== produto.id)
      );

      if (produtoEditando?.id === produto.id) {
        limparFormulario();
      }

      exibirMensagem('Item excluído com sucesso!', 'sucesso');
    } catch (erro) {
      console.error('Erro ao excluir produto ou serviço:', erro);
      exibirMensagem(erro.message, 'erro');
    } finally {
      setExcluindoId(null);
    }
  }

  function formatarPreco(preco) {
    if (preco === null || preco === undefined || preco === '') {
      return 'Preço sob consulta';
    }

    return Number(preco).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  // Campo de upload e pré-visualização da imagem
  function renderizarCampoImagem(sufixo) {
    const imagemAtual = arquivoImagem
      ? previewArquivo
      : obterEnderecoImagem(formulario.imagemUrl);

    return (
      <div className="campo-produtos-servicos campo-upload-imagem">
        <label htmlFor={`arquivoImagem${sufixo}`}>
          Imagem do produto ou serviço
        </label>

        <input
          id={`arquivoImagem${sufixo}`}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={selecionarImagem}
          disabled={salvando}
        />

        <small>
          Escolha uma imagem do seu dispositivo. Formatos JPG, PNG, WEBP
          ou GIF, com até 5 MB.
        </small>

        {imagemAtual && (
          <div className="previa-imagem-produto">
            <img
              src={imagemAtual}
              alt="Prévia da imagem do produto ou serviço"
            />

            <button
              type="button"
              onClick={removerImagemSelecionada}
              disabled={salvando}
            >
              Remover imagem
            </button>
          </div>
        )}
      </div>
    );
  }

  const negocioAtual = negocios.find(
    negocio => String(negocio.id) === negocioSelecionado
  );

  return (
    <section className="pagina-produtos-servicos">
      <div className="cabecalho-produtos-servicos">
        <span className="etiqueta-produtos-servicos">
          ÁREA DO EMPREENDEDOR
        </span>

        <h1>Produtos e serviços</h1>

        <p>
          Divulgue o que seu negócio oferece e mantenha seu catálogo
          sempre atualizado.
        </p>
      </div>

      <div className="conteudo-produtos-servicos">
        {mensagem && (
          <p
            className={`mensagem-produtos-servicos ${tipoMensagem}`}
            role="status"
          >
            {mensagem}
          </p>
        )}

        {carregandoNegocios ? (
          <p className="estado-produtos-servicos">
            Carregando seus negócios...
          </p>
        ) : negocios.length === 0 ? (
          <div className="vazio-produtos-servicos">
            <span>🏪</span>

            <h2>Você ainda não tem negócios ativos.</h2>

            <p>
              Para cadastrar produtos e serviços, primeiro cadastre
              um empreendimento no Pluralê.
            </p>

            <button
              type="button"
              onClick={() => navigate('/cadastro')}
            >
              Cadastrar meu negócio
            </button>
          </div>
        ) : (
          <>
            <div className="selecao-negocio-produtos">
              <label htmlFor="negocioSelecionado">
                Selecione o negócio que deseja administrar
              </label>

              <select
                id="negocioSelecionado"
                value={negocioSelecionado}
                onChange={evento => {
                  setNegocioSelecionado(evento.target.value);
                  limparFormulario();
                  setMensagem('');
                }}
              >
                {negocios.map(negocio => (
                  <option key={negocio.id} value={negocio.id}>
                    {negocio.nome}
                  </option>
                ))}
              </select>

              {negocioAtual && (
                <p>
                  Gerenciando o catálogo de <strong>{negocioAtual.nome}</strong>.
                </p>
              )}
            </div>

            {/* FORMULÁRIO EXCLUSIVO PARA CADASTRO */}
            <div className="area-formulario-produtos">
              <div className="titulo-formulario-produtos">
                <span>NOVO ITEM</span>

                <h2>Cadastre um produto ou serviço</h2>

                <p>
                  Preencha os dados abaixo para organizar seu catálogo.
                </p>
              </div>

              <form onSubmit={salvarProduto}>
                <div className="campo-produtos-servicos">
                  <label htmlFor="nomeProduto">
                    Nome *
                  </label>

                  <input
                    id="nomeProduto"
                    name="nome"
                    value={formulario.nome}
                    onChange={atualizarCampo}
                    maxLength="150"
                    placeholder="Ex.: Bolo de chocolate"
                    required
                  />
                </div>

                <div className="campo-produtos-servicos">
                  <label htmlFor="tipoProduto">
                    Tipo *
                  </label>

                  <select
                    id="tipoProduto"
                    name="tipo"
                    value={formulario.tipo}
                    onChange={atualizarCampo}
                    required
                  >
                    <option value="PRODUTO">Produto</option>
                    <option value="SERVICO">Serviço</option>
                  </select>
                </div>

                <div className="campo-produtos-servicos">
                  <label htmlFor="descricaoProduto">
                    Descrição
                  </label>

                  <textarea
                    id="descricaoProduto"
                    name="descricao"
                    rows="4"
                    value={formulario.descricao}
                    onChange={atualizarCampo}
                    placeholder="Conte um pouco sobre o que você oferece."
                  />
                </div>

                <div className="campo-produtos-servicos">
                  <label htmlFor="precoProduto">
                    Preço em reais
                  </label>

                  <input
                    id="precoProduto"
                    name="preco"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={formulario.preco}
                    onChange={atualizarCampo}
                    placeholder="Ex.: 49,90"
                  />

                  <small>
                    Deixe em branco se o preço for sob consulta.
                  </small>
                </div>

                {renderizarCampoImagem('Cadastro')}

                <div className="botoes-formulario-produtos">
                  <button
                    type="submit"
                    disabled={salvando}
                  >
                    {salvando ? 'Salvando...' : 'Cadastrar item'}
                  </button>
                </div>
              </form>
            </div>

            {/* LISTAGEM DOS PRODUTOS E SERVIÇOS */}
            <section className="secao-listagem-produtos">
              <div className="titulo-listagem-produtos">
                <div>
                  <span>SEU CATÁLOGO</span>
                  <h2>Itens cadastrados</h2>
                </div>

                <span className="contador-produtos">
                  {produtos.length === 1
                    ? '1 item'
                    : `${produtos.length} itens`}
                </span>
              </div>

              {carregandoProdutos ? (
                <p className="estado-produtos-servicos">
                  Carregando produtos e serviços...
                </p>
              ) : produtos.length === 0 ? (
                <div className="vazio-produtos-servicos">
                  <span>🛍️</span>

                  <h3>Seu catálogo ainda está vazio.</h3>

                  <p>
                    Cadastre seu primeiro produto ou serviço usando
                    o formulário acima.
                  </p>
                </div>
              ) : (
                <div className="grade-produtos-servicos">
                  {produtos.map(produto => (
                    <article
                      className={`card-produto-servico ${
                        produto.disponivel ? '' : 'item-indisponivel'
                      }`}
                      key={produto.id}
                    >
                      {produto.imagemUrl ? (
                        <img
                          className="imagem-produto-servico"
                          src={obterEnderecoImagem(produto.imagemUrl)}
                          alt={produto.nome}
                          loading="lazy"
                        />
                      ) : (
                        <div className="imagem-produto-sem-foto">
                          {produto.tipo === 'PRODUTO' ? '🛍️' : '✨'}
                        </div>
                      )}

                      <div className="conteudo-card-produto">
                        <div className="etiquetas-card-produto">
                          <span
                            className={`tipo-card-produto ${
                              produto.tipo === 'PRODUTO'
                                ? 'tipo-produto'
                                : 'tipo-servico'
                            }`}
                          >
                            {produto.tipo === 'PRODUTO'
                              ? 'Produto'
                              : 'Serviço'}
                          </span>

                          <span
                            className={`status-card-produto ${
                              produto.disponivel
                                ? 'disponivel'
                                : 'indisponivel'
                            }`}
                          >
                            {produto.disponivel
                              ? 'Disponível'
                              : 'Indisponível'}
                          </span>
                        </div>

                        <h3>{produto.nome}</h3>

                        <p className="descricao-card-produto">
                          {produto.descricao || 'Sem descrição cadastrada.'}
                        </p>

                        <strong className="preco-card-produto">
                          {formatarPreco(produto.preco)}
                        </strong>

                        <div className="acoes-card-produto">
                          <button
                            type="button"
                            className="botao-editar-produto"
                            onClick={() => iniciarEdicao(produto)}
                            disabled={
                              salvando ||
                              excluindoId !== null ||
                              alterandoDisponibilidadeId !== null
                            }
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="botao-disponibilidade-produto"
                            onClick={() => alterarDisponibilidade(produto)}
                            disabled={
                              alterandoDisponibilidadeId !== null ||
                              excluindoId !== null
                            }
                          >
                            {alterandoDisponibilidadeId === produto.id
                              ? 'Alterando...'
                              : produto.disponivel
                                ? 'Indisponibilizar'
                                : 'Disponibilizar'}
                          </button>

                          <button
                            type="button"
                            className="botao-excluir-produto"
                            onClick={() => excluirProduto(produto)}
                            disabled={
                              excluindoId !== null ||
                              alterandoDisponibilidadeId !== null
                            }
                          >
                            {excluindoId === produto.id
                              ? 'Excluindo...'
                              : 'Excluir'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <button
          type="button"
          className="botao-voltar-painel-produtos"
          onClick={() => navigate('/painel')}
        >
          Voltar ao painel
        </button>
      </div>

      {/* JANELA MODAL DE EDIÇÃO */}
      {modalAberto && produtoEditando && (
        <div
          className="modal-overlay-produtos"
          onMouseDown={evento => {
            if (
              evento.target === evento.currentTarget &&
              !salvando
            ) {
              limparFormulario();
            }
          }}
        >
          <div
            className="modal-conteudo-produtos"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-produto"
            onMouseDown={evento => evento.stopPropagation()}
          >
            <div className="modal-cabecalho-produtos">
              <div>
                <span>EDITANDO ITEM</span>

                <h2 id="titulo-modal-produto">
                  Atualize as informações
                </h2>

                <p>
                  Altere os dados do produto ou serviço do seu catálogo.
                </p>
              </div>

              <button
                type="button"
                className="modal-fechar-produtos"
                onClick={limparFormulario}
                disabled={salvando}
                aria-label="Fechar janela"
              >
                ×
              </button>
            </div>

            {mensagem && (
              <p
                className={`mensagem-produtos-servicos ${tipoMensagem}`}
                role="alert"
              >
                {mensagem}
              </p>
            )}

            <form onSubmit={salvarProduto}>
              <div className="campo-produtos-servicos">
                <label htmlFor="nomeProdutoEdicao">
                  Nome *
                </label>

                <input
                  id="nomeProdutoEdicao"
                  name="nome"
                  value={formulario.nome}
                  onChange={atualizarCampo}
                  maxLength="150"
                  required
                />
              </div>

              <div className="campo-produtos-servicos">
                <label htmlFor="tipoProdutoEdicao">
                  Tipo *
                </label>

                <select
                  id="tipoProdutoEdicao"
                  name="tipo"
                  value={formulario.tipo}
                  onChange={atualizarCampo}
                  required
                >
                  <option value="PRODUTO">Produto</option>
                  <option value="SERVICO">Serviço</option>
                </select>
              </div>

              <div className="campo-produtos-servicos">
                <label htmlFor="descricaoProdutoEdicao">
                  Descrição
                </label>

                <textarea
                  id="descricaoProdutoEdicao"
                  name="descricao"
                  rows="4"
                  value={formulario.descricao}
                  onChange={atualizarCampo}
                  placeholder="Conte um pouco sobre o que você oferece."
                />
              </div>

              <div className="campo-produtos-servicos">
                <label htmlFor="precoProdutoEdicao">
                  Preço em reais
                </label>

                <input
                  id="precoProdutoEdicao"
                  name="preco"
                  type="number"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  value={formulario.preco}
                  onChange={atualizarCampo}
                  placeholder="Ex.: 49,90"
                />

                <small>
                  Deixe em branco se o preço for sob consulta.
                </small>
              </div>

              {renderizarCampoImagem('Edicao')}

              <div className="botoes-formulario-produtos">
                <button
                  type="submit"
                  disabled={salvando}
                >
                  {salvando ? 'Salvando...' : 'Salvar alterações'}
                </button>

                <button
                  type="button"
                  className="botao-cancelar-produto"
                  onClick={limparFormulario}
                  disabled={salvando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProdutosServicos;
