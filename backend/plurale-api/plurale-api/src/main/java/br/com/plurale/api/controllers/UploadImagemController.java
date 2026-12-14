package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Negocio;
import br.com.plurale.api.repositories.NegocioRepository;
import br.com.plurale.api.servicos.ArmazenamentoImagemService;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/uploads")
@CrossOrigin(origins = "http://localhost:5173")
public class UploadImagemController {

    private final ArmazenamentoImagemService armazenamentoImagemService;
    private final NegocioRepository negocioRepository;

    public UploadImagemController(
            ArmazenamentoImagemService armazenamentoImagemService,
            NegocioRepository negocioRepository) {

        this.armazenamentoImagemService = armazenamentoImagemService;
        this.negocioRepository = negocioRepository;
    }

    @PostMapping(
            value = "/imagem",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> enviarImagem(
            @RequestParam("arquivo") MultipartFile arquivo,
            @RequestParam("negocioId") Long negocioId,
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

        try {

            String imagemUrl = armazenamentoImagemService.salvar(arquivo);

            return ResponseEntity.ok(
                    new DadosUpload(imagemUrl)
            );

        } catch (IllegalArgumentException erro) {

            return ResponseEntity.badRequest()
                    .body(erro.getMessage());

        } catch (IOException erro) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Não foi possível salvar a imagem.");
        }
    }

    public record DadosUpload(String imagemUrl) {}
}
