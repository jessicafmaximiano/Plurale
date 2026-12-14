package br.com.plurale.api.controllers;

import br.com.plurale.api.servicos.ServicoRecuperacaoSenha;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recuperacao-senha")
@CrossOrigin(origins = "http://localhost:5173")
public class RecuperacaoSenhaController {

    private final ServicoRecuperacaoSenha servicoRecuperacaoSenha;

    public RecuperacaoSenhaController(
            ServicoRecuperacaoSenha servicoRecuperacaoSenha) {

        this.servicoRecuperacaoSenha = servicoRecuperacaoSenha;
    }

    @PostMapping("/solicitar")
    public ResponseEntity<?> solicitarRecuperacao(
            @Valid @RequestBody DadosSolicitacao dados) {

        servicoRecuperacaoSenha.gerarLinkRecuperacao(
                dados.email()
        );

        return ResponseEntity.ok(
                new DadosResposta(
                        "Se o e-mail estiver cadastrado, "
                                + "você receberá instruções para "
                                + "recuperar sua senha.",
                        null
                )
        );
    }

    @PostMapping("/redefinir")
    public ResponseEntity<?> redefinirSenha(
            @Valid @RequestBody DadosRedefinicao dados) {

        try {
            servicoRecuperacaoSenha.redefinirSenha(
                    dados.token(),
                    dados.novaSenha()
            );

            return ResponseEntity.ok(
                    new DadosResposta(
                            "Senha redefinida com sucesso!",
                            null
                    )
            );

        } catch (IllegalArgumentException erro) {

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new DadosResposta(
                            erro.getMessage(),
                            null
                    ));
        }
    }

    public record DadosSolicitacao(
            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            String email
    ) {}

    public record DadosRedefinicao(
            @NotBlank(message = "O token é obrigatório.")
            String token,

            @NotBlank(message = "A nova senha é obrigatória.")
            @Size(
                    min = 8,
                    max = 72,
                    message = "A senha deve ter entre 8 e 72 caracteres."
            )
            String novaSenha
    ) {}

    public record DadosResposta(
            String mensagem,
            String linkRecuperacao
    ) {}
}
