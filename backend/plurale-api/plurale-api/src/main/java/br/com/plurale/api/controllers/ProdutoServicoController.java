package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Negocio;
import br.com.plurale.api.entidades.ProdutoServico;
import br.com.plurale.api.repositories.NegocioRepository;
import br.com.plurale.api.repositories.ProdutoServicoRepository;
import br.com.plurale.api.servicos.ArmazenamentoImagemService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/produtos-servicos")
@CrossOrigin(origins = "http://localhost:5173")
public class ProdutoServicoController {

    private static final Logger logger =
            LoggerFactory.getLogger(ProdutoServicoController.class);

    private final ProdutoServicoRepository produtoServicoRepository;
    private final NegocioRepository negocioRepository;
    private final ArmazenamentoImagemService armazenamentoImagemService;

    public ProdutoServicoController(
            ProdutoServicoRepository produtoServicoRepository,
            NegocioRepository negocioRepository,
            ArmazenamentoImagemService armazenamentoImagemService) {

        this.produtoServicoRepository = produtoServicoRepository;
        this.negocioRepository = negocioRepository;
        this.armazenamentoImagemService = armazenamentoImagemService;
    }

    // Lista os produtos e serviços disponíveis de um negócio
    @GetMapping("/negocio/{negocioId}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<DadosResposta>> listarPublicos(
            @PathVariable Long negocioId) {

        Negocio negocio = negocioRepository.findById(negocioId)
                .filter(Negocio::getAtivo)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.notFound().build();
        }

        List<DadosResposta> produtos = produtoServicoRepository
                .findByNegocioIdAndDisponivelTrue(negocioId)
                .stream()
                .map(this::converterParaResposta)
                .toList();

        return ResponseEntity.ok(produtos);
    }

    // Lista todos os produtos e serviços do empreendedor
    @GetMapping("/meus/{negocioId}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> listarMeus(
            @PathVariable Long negocioId,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoTrue(negocioId, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio não encontrado na sua conta.");
        }

        List<DadosResposta> produtos = produtoServicoRepository
                .findByNegocioId(negocioId)
                .stream()
                .map(this::converterParaResposta)
                .toList();

        return ResponseEntity.ok(produtos);
    }

    // Cadastra um produto ou serviço
    @PostMapping("/negocio/{negocioId}")
    public ResponseEntity<?> cadastrar(
            @PathVariable Long negocioId,
            @Valid @RequestBody DadosCadastro dados,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoTrue(negocioId, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio não encontrado na sua conta.");
        }

        ProdutoServico produto = new ProdutoServico();

        produto.setNegocio(negocio);
        produto.setNome(dados.nome().trim());
        produto.setDescricao(dados.descricao());
        produto.setTipo(dados.tipo());
        produto.setPreco(dados.preco());
        produto.setImagemUrl(limparOpcional(dados.imagemUrl()));
        produto.setDisponivel(true);

        ProdutoServico salvo = produtoServicoRepository.save(produto);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(converterParaResposta(salvo));
    }

    // Atualiza um produto ou serviço
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody DadosCadastro dados,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        ProdutoServico produto = produtoServicoRepository.findById(id)
                .orElse(null);

        if (produto == null ||
                !produto.getNegocio().getUsuario().getId().equals(usuarioId) ||
                !produto.getNegocio().getAtivo()) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Produto ou serviço não encontrado na sua conta.");
        }

        // Guarda a imagem anterior antes da atualização.
        String imagemAnterior = produto.getImagemUrl();

        produto.setNome(dados.nome().trim());
        produto.setDescricao(dados.descricao());
        produto.setTipo(dados.tipo());
        produto.setPreco(dados.preco());

        String novaImagem = limparOpcional(dados.imagemUrl());

        produto.setImagemUrl(novaImagem);

        ProdutoServico atualizado = produtoServicoRepository.save(produto);

        // Se a imagem mudou, tenta remover a antiga com segurança.
        if (imagemAnterior != null &&
                !imagemAnterior.equals(novaImagem)) {

            excluirImagemSeNaoUtilizada(imagemAnterior);
        }

        return ResponseEntity.ok(converterParaResposta(atualizado));
    }

    // Altera a disponibilidade de um produto ou serviço
    @PatchMapping("/{id}/disponibilidade")
    public ResponseEntity<?> alterarDisponibilidade(
            @PathVariable Long id,
            @RequestParam Boolean disponivel,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        ProdutoServico produto = produtoServicoRepository.findById(id)
                .orElse(null);

        if (produto == null ||
                !produto.getNegocio().getUsuario().getId().equals(usuarioId) ||
                !produto.getNegocio().getAtivo()) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Produto ou serviço não encontrado na sua conta.");
        }

        produto.setDisponivel(disponivel);

        ProdutoServico atualizado = produtoServicoRepository.save(produto);

        return ResponseEntity.ok(converterParaResposta(atualizado));
    }

    // Exclui um produto ou serviço
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        ProdutoServico produto = produtoServicoRepository.findById(id)
                .orElse(null);

        if (produto == null ||
                !produto.getNegocio().getUsuario().getId().equals(usuarioId) ||
                !produto.getNegocio().getAtivo()) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Produto ou serviço não encontrado na sua conta.");
        }

        // Guarda o endereço da imagem antes de excluir o registro.
        String imagem = produto.getImagemUrl();

        produtoServicoRepository.delete(produto);

        // Só exclui o arquivo se nenhum outro produto o utilizar.
        if (imagem != null) {
            excluirImagemSeNaoUtilizada(imagem);
        }

        return ResponseEntity.noContent().build();
    }

    // Exclui a imagem somente quando não houver outros registros utilizando-a.
    private void excluirImagemSeNaoUtilizada(String imagemUrl) {

        if (imagemUrl == null || imagemUrl.isBlank()) {
            return;
        }

        boolean imagemEmUso =
                produtoServicoRepository.existsByImagemUrl(imagemUrl);

        if (imagemEmUso) {
            return;
        }

        try {
            armazenamentoImagemService.excluir(imagemUrl);

        } catch (IOException e) {
            logger.warn(
                    "Não foi possível excluir o arquivo de imagem: {}",
                    imagemUrl,
                    e
            );
        }
    }

    // Converte a entidade para os dados de resposta
    private DadosResposta converterParaResposta(ProdutoServico produto) {

        return new DadosResposta(
                produto.getId(),
                produto.getNegocio().getId(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getTipo(),
                produto.getPreco(),
                produto.getImagemUrl(),
                produto.getDisponivel(),
                produto.getDataCriacao(),
                produto.getDataAtualizacao()
        );
    }

    private String limparOpcional(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }

        return valor.trim();
    }

    // Dados recebidos no cadastro e na edição
    public record DadosCadastro(

            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 150)
            String nome,

            String descricao,

            @NotNull(message = "Informe se é produto ou serviço.")
            ProdutoServico.Tipo tipo,

            BigDecimal preco,

            @Size(max = 500)
            String imagemUrl

    ) {}

    // Dados enviados pela API
    public record DadosResposta(
            Long id,
            Long negocioId,
            String nome,
            String descricao,
            ProdutoServico.Tipo tipo,
            BigDecimal preco,
            String imagemUrl,
            Boolean disponivel,
            java.time.LocalDateTime dataCriacao,
            java.time.LocalDateTime dataAtualizacao
    ) {}
}
