package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Usuario;
import br.com.plurale.api.repositories.UsuarioRepository;
import br.com.plurale.api.servicos.ServicoTokenJWT;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/autenticacao")
@CrossOrigin(origins = "http://localhost:5173")
public class AutenticacaoController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final ServicoTokenJWT servicoTokenJWT;

    public AutenticacaoController(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            ServicoTokenJWT servicoTokenJWT) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.servicoTokenJWT = servicoTokenJWT;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody DadosLogin dados) {

        String email = dados.email().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElse(null);

        if (usuario == null ||
                !passwordEncoder.matches(
                        dados.senha(),
                        usuario.getSenhaHash())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("E-mail ou senha inválidos.");
        }

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Esta conta está desativada.");
        }

        String token = servicoTokenJWT.gerarToken(
                usuario.getId(),
                usuario.getEmail()
        );

        return ResponseEntity.ok(
                new DadosResposta(
                        token,
                        usuario.getId(),
                        usuario.getNome(),
                        usuario.getEmail(),
                        usuario.getTipoUsuario().name()
                )
        );
    }

    public record DadosLogin(
            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            String email,

            @NotBlank(message = "A senha é obrigatória.")
            String senha
    ) {}

    public record DadosResposta(
            String token,
            Long id,
            String nome,
            String email,
            String tipoUsuario
    ) {}
}
