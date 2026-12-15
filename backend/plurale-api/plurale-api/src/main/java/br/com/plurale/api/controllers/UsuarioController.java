package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Usuario;
import br.com.plurale.api.repositories.UsuarioRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =====================================================
    // CADASTRO DE USUÁRIO
    // =====================================================

    @PostMapping("/cadastro")
    public ResponseEntity<?> cadastrar(
            @Valid @RequestBody DadosCadastro dados) {

        String email = dados.email().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Este e-mail já está cadastrado.");
        }

        Usuario usuario = new Usuario();

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);

        usuario.setSenhaHash(
                passwordEncoder.encode(dados.senha())
        );

        usuario.setTipoUsuario(Usuario.TipoUsuario.EMPREENDEDOR);
        usuario.setAtivo(true);

        Usuario salvo = usuarioRepository.save(usuario);

        DadosResposta resposta = new DadosResposta(
                salvo.getId(),
                salvo.getNome(),
                salvo.getEmail(),
                salvo.getTipoUsuario().name()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    // =====================================================
    // CONSULTAR MINHA CONTA
    // =====================================================

    @GetMapping("/me")
    public ResponseEntity<?> consultarMinhaConta(
            @AuthenticationPrincipal Jwt jwt) {

        Long usuarioId = Long.parseLong(jwt.getSubject());

        Optional<Usuario> resultado =
                usuarioRepository.findById(usuarioId);

        if (resultado.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Usuário não encontrado.");
        }

        Usuario usuario = resultado.get();

        DadosResposta resposta = new DadosResposta(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getTipoUsuario().name()
        );

        return ResponseEntity.ok(resposta);
    }

    // =====================================================
    // ATUALIZAR NOME E E-MAIL
    // =====================================================

    @PutMapping("/me")
    public ResponseEntity<?> atualizarMinhaConta(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody DadosAtualizacao dados) {

        Long usuarioId = Long.parseLong(jwt.getSubject());

        Optional<Usuario> resultado =
                usuarioRepository.findById(usuarioId);

        if (resultado.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Usuário não encontrado.");
        }

        Usuario usuario = resultado.get();

        String novoEmail = dados.email().trim().toLowerCase();

        Optional<Usuario> usuarioComEmail =
                usuarioRepository.findByEmail(novoEmail);

        if (usuarioComEmail.isPresent()
                && !usuarioComEmail.get().getId().equals(usuarioId)) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Este e-mail já está sendo utilizado por outra conta.");
        }

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(novoEmail);

        Usuario atualizado = usuarioRepository.save(usuario);

        DadosResposta resposta = new DadosResposta(
                atualizado.getId(),
                atualizado.getNome(),
                atualizado.getEmail(),
                atualizado.getTipoUsuario().name()
        );

        return ResponseEntity.ok(resposta);
    }

    // =====================================================
    // ALTERAR SENHA
    // =====================================================

    @PatchMapping("/me/senha")
    public ResponseEntity<?> alterarSenha(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody DadosAlteracaoSenha dados) {

        Long usuarioId = Long.parseLong(jwt.getSubject());

        Optional<Usuario> resultado =
                usuarioRepository.findById(usuarioId);

        if (resultado.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Usuário não encontrado.");
        }

        Usuario usuario = resultado.get();

        if (!passwordEncoder.matches(
                dados.senhaAtual(),
                usuario.getSenhaHash())) {

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("A senha atual informada está incorreta.");
        }

        if (passwordEncoder.matches(
                dados.novaSenha(),
                usuario.getSenhaHash())) {

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("A nova senha deve ser diferente da senha atual.");
        }

        usuario.setSenhaHash(
                passwordEncoder.encode(dados.novaSenha())
        );

        usuarioRepository.save(usuario);

        return ResponseEntity.ok(
                "Senha alterada com sucesso."
        );
    }

    // =====================================================
    // EXCLUIR MINHA CONTA
    // =====================================================

    @DeleteMapping("/me")
    public ResponseEntity<?> excluirMinhaConta(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody DadosExclusaoConta dados) {

        Long usuarioId = Long.parseLong(jwt.getSubject());

        Optional<Usuario> resultado =
                usuarioRepository.findById(usuarioId);

        if (resultado.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Usuário não encontrado.");
        }

        Usuario usuario = resultado.get();

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Esta conta já está desativada.");
        }

        if (!passwordEncoder.matches(
                dados.senhaAtual(),
                usuario.getSenhaHash())) {

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("A senha atual informada está incorreta.");
        }

        // Desativa a conta sem apagar os dados relacionados.
        usuario.setAtivo(false);

        usuarioRepository.save(usuario);

        return ResponseEntity.ok(
                "Conta desativada com sucesso."
        );
    }

    // =====================================================
    // DADOS RECEBIDOS E RETORNADOS
    // =====================================================

    public record DadosCadastro(

            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
            String nome,

            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres.")
            String email,

            @NotBlank(message = "A senha é obrigatória.")
            @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
            String senha

    ) {}

    public record DadosAtualizacao(

            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
            String nome,

            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres.")
            String email

    ) {}

    public record DadosAlteracaoSenha(

            @NotBlank(message = "Informe sua senha atual.")
            String senhaAtual,

            @NotBlank(message = "Informe a nova senha.")
            @Size(min = 8, max = 72, message = "A nova senha deve ter entre 8 e 72 caracteres.")
            String novaSenha

    ) {}

    public record DadosExclusaoConta(

            @NotBlank(message = "Informe sua senha atual para excluir a conta.")
            String senhaAtual

    ) {}

    public record DadosResposta(
            Long id,
            String nome,
            String email,
            String tipoUsuario
    ) {}
}
