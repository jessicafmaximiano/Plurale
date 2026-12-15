package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Categoria;
import br.com.plurale.api.entidades.Negocio;
import br.com.plurale.api.entidades.Usuario;

import br.com.plurale.api.repositories.CategoriaRepository;
import br.com.plurale.api.repositories.NegocioRepository;
import br.com.plurale.api.repositories.UsuarioRepository;

import br.com.plurale.api.servicos.ServicoImagemNegocio;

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
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/negocios")
@CrossOrigin(origins = "http://localhost:5173")
public class NegocioController {

    private static final Logger logger =
            LoggerFactory.getLogger(NegocioController.class);

    private final NegocioRepository negocioRepository;
    private final CategoriaRepository categoriaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ServicoImagemNegocio servicoImagemNegocio;

    public NegocioController(
            NegocioRepository negocioRepository,
            CategoriaRepository categoriaRepository,
            UsuarioRepository usuarioRepository,
            ServicoImagemNegocio servicoImagemNegocio) {

        this.negocioRepository = negocioRepository;
        this.categoriaRepository = categoriaRepository;
        this.usuarioRepository = usuarioRepository;
        this.servicoImagemNegocio = servicoImagemNegocio;
    }

    // Lista negócios ativos de empreendedores com contas ativas
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<DadosNegocioPublico>> listar() {

        List<DadosNegocioPublico> negocios =
                negocioRepository.findByAtivoTrueAndUsuario_AtivoTrue()
                        .stream()
                        .map(this::converterParaPublico)
                        .toList();

        return ResponseEntity.ok(negocios);
    }

    // Lista os negócios ativos do empreendedor autenticado
    @GetMapping("/meus")
    @Transactional(readOnly = true)
    public ResponseEntity<?> listarMeusNegocios(
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        List<DadosResposta> negocios =
                negocioRepository.findByUsuario_IdAndAtivoTrue(usuarioId)
                        .stream()
                        .map(this::converterParaResposta)
                        .toList();

        return ResponseEntity.ok(negocios);
    }

    // Cadastra um novo negócio
    @PostMapping
    public ResponseEntity<?> cadastrar(
            @Valid @RequestBody DadosCadastro dados,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElse(null);

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Usuário não encontrado.");
        }

        Categoria categoria = categoriaRepository
                .findById(dados.categoriaId())
                .orElse(null);

        if (categoria == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Categoria não encontrada.");
        }

        Negocio negocio = new Negocio();

        negocio.setUsuario(usuario);
        negocio.setCategoria(categoria);
        negocio.setNome(dados.nome().trim());
        negocio.setDescricao(dados.descricao().trim());
        negocio.setBairro(dados.bairro().trim());
        negocio.setCidade(dados.cidade().trim());
        negocio.setEstado("RJ");
        negocio.setTelefone(dados.telefone().trim());
        negocio.setInstagram(limparOpcional(dados.instagram()));
        negocio.setSite(limparOpcional(dados.site()));
        negocio.setAtivo(true);

        Negocio salvo = negocioRepository.save(negocio);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(converterParaResposta(salvo));
    }

    // Envia ou substitui a imagem de um negócio
    @PostMapping(
            value = "/{id}/imagem",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<?> enviarImagem(
            @PathVariable Long id,
            @RequestParam("arquivo") MultipartFile arquivo,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoTrue(id, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio não encontrado na sua conta.");
        }

        try {
            // Guarda a URL da imagem atualmente cadastrada.
            String imagemAntiga = negocio.getImagemUrl();

            // Salva a nova imagem.
            String imagemNova = servicoImagemNegocio.salvarImagem(arquivo);

            negocio.setImagemUrl(imagemNova);

            // Atualiza o negócio no banco.
            Negocio atualizado = negocioRepository.save(negocio);

            // Depois de salvar, tenta excluir a imagem anterior.
            excluirImagemSeNaoUtilizada(imagemAntiga);

            return ResponseEntity.ok(converterParaResposta(atualizado));

        } catch (IllegalArgumentException erro) {
            return ResponseEntity.badRequest().body(erro.getMessage());

        } catch (IOException erro) {
            logger.error(
                    "Erro ao salvar ou excluir imagem do negócio ID {}.",
                    id,
                    erro
            );

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Não foi possível salvar a imagem.");
        }
    }

    // Exclui imagem antiga somente se nenhum negócio ainda a utilizar.
    private void excluirImagemSeNaoUtilizada(String imagemUrl) {

        if (imagemUrl == null || imagemUrl.isBlank()) {
            return;
        }

        boolean imagemEmUso =
                negocioRepository.existsByImagemUrl(imagemUrl);

        if (imagemEmUso) {
            logger.info(
                    "Imagem preservada porque ainda está em uso: {}",
                    imagemUrl
            );
            return;
        }

        try {
            servicoImagemNegocio.excluirImagem(imagemUrl);

            logger.info(
                    "Imagem antiga excluída: {}",
                    imagemUrl
            );

        } catch (IOException erro) {
            logger.warn(
                    "Não foi possível excluir a imagem antiga: {}",
                    imagemUrl,
                    erro
            );
        }
    }

    // Atualiza um negócio pertencente ao empreendedor autenticado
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

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoTrue(id, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio não encontrado na sua conta.");
        }

        Categoria categoria = categoriaRepository
                .findById(dados.categoriaId())
                .orElse(null);

        if (categoria == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Categoria não encontrada.");
        }

        negocio.setCategoria(categoria);
        negocio.setNome(dados.nome().trim());
        negocio.setDescricao(dados.descricao().trim());
        negocio.setBairro(dados.bairro().trim());
        negocio.setCidade(dados.cidade().trim());
        negocio.setEstado("RJ");
        negocio.setTelefone(dados.telefone().trim());
        negocio.setInstagram(limparOpcional(dados.instagram()));
        negocio.setSite(limparOpcional(dados.site()));

        Negocio atualizado = negocioRepository.save(negocio);

        return ResponseEntity.ok(converterParaResposta(atualizado));
    }

    // Desativa um negócio pertencente ao empreendedor autenticado
    @DeleteMapping("/{id}")
    public ResponseEntity<?> desativar(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoTrue(id, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio não encontrado na sua conta.");
        }

        negocio.setAtivo(false);
        negocioRepository.save(negocio);

        return ResponseEntity.noContent().build();
    }

    // Lista os negócios desativados do empreendedor
    @GetMapping("/meus/desativados")
    @Transactional(readOnly = true)
    public ResponseEntity<?> listarMeusNegociosDesativados(
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        List<DadosResposta> negocios =
                negocioRepository.findByUsuario_IdAndAtivoFalse(usuarioId)
                        .stream()
                        .map(this::converterParaResposta)
                        .toList();

        return ResponseEntity.ok(negocios);
    }

    // Reativa um negócio desativado pelo próprio empreendedor
    @PostMapping("/{id}/reativar")
    public ResponseEntity<?> reativar(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt token) {

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("É necessário entrar na sua conta.");
        }

        Long usuarioId = Long.parseLong(token.getSubject());

        Negocio negocio = negocioRepository
                .findByIdAndUsuario_IdAndAtivoFalse(id, usuarioId)
                .orElse(null);

        if (negocio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Negócio desativado não encontrado na sua conta.");
        }

        negocio.setAtivo(true);

        Negocio reativado = negocioRepository.save(negocio);

        return ResponseEntity.ok(converterParaResposta(reativado));
    }

    // Converte a entidade para os dados da vitrine pública
    private DadosNegocioPublico converterParaPublico(Negocio negocio) {

        return new DadosNegocioPublico(
                negocio.getId(),
                negocio.getNome(),
                negocio.getDescricao(),
                negocio.getCategoria().getId(),
                negocio.getCategoria().getNome(),
                negocio.getBairro(),
                negocio.getCidade(),
                negocio.getEstado(),
                negocio.getTelefone(),
                negocio.getInstagram(),
                negocio.getSite(),
                negocio.getImagemUrl()
        );
    }

    // Converte a entidade para a resposta do empreendedor
    private DadosResposta converterParaResposta(Negocio negocio) {

        return new DadosResposta(
                negocio.getId(),
                negocio.getNome(),
                negocio.getDescricao(),
                negocio.getCategoria().getId(),
                negocio.getCategoria().getNome(),
                negocio.getBairro(),
                negocio.getCidade(),
                negocio.getEstado(),
                negocio.getTelefone(),
                negocio.getInstagram(),
                negocio.getSite(),
                negocio.getUsuario().getId(),
                negocio.getImagemUrl()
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

            @NotBlank(message = "O nome do negócio é obrigatório.")
            @Size(max = 150)
            String nome,

            @NotBlank(message = "A descrição é obrigatória.")
            String descricao,

            @NotNull(message = "Selecione uma categoria.")
            Long categoriaId,

            @NotBlank(message = "O bairro é obrigatório.")
            @Size(max = 100)
            String bairro,

            @NotBlank(message = "A cidade é obrigatória.")
            @Size(max = 100)
            String cidade,

            @NotBlank(message = "O telefone é obrigatório.")
            @Size(max = 20)
            String telefone,

            @Size(max = 150)
            String instagram,

            @Size(max = 255)
            String site

    ) {}

    // Dados enviados à vitrine pública
    public record DadosNegocioPublico(
            Long id,
            String nome,
            String descricao,
            Long categoriaId,
            String categoriaNome,
            String bairro,
            String cidade,
            String estado,
            String telefone,
            String instagram,
            String site,
            String imagemUrl
    ) {}

    // Dados enviados ao empreendedor
    public record DadosResposta(
            Long id,
            String nome,
            String descricao,
            Long categoriaId,
            String categoriaNome,
            String bairro,
            String cidade,
            String estado,
            String telefone,
            String instagram,
            String site,
            Long usuarioId,
            String imagemUrl
    ) {}
}
