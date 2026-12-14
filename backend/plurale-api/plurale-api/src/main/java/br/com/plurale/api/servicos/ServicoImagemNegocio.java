package br.com.plurale.api.servicos;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ServicoImagemNegocio {

    private final Path diretorioUploads;

    private static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

    private static final Tika TIKA = new Tika();

    private static final Map<String, String> FORMATOS_PERMITIDOS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private static final String PREFIXO_IMAGEM_NEGOCIO =
            "/uploads/negocios/";

    public ServicoImagemNegocio(
            @Value("${plurale.upload.diretorio:uploads/negocios}")
            String diretorio) {

        this.diretorioUploads = Paths.get(diretorio)
                .toAbsolutePath()
                .normalize();
    }

    public String salvarImagem(MultipartFile arquivo) throws IOException {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException(
                    "Selecione uma imagem para enviar."
            );
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new IllegalArgumentException(
                    "A imagem deve ter no máximo 5 MB."
            );
        }

        String tipoConteudo = arquivo.getContentType();

        String extensao = FORMATOS_PERMITIDOS.get(tipoConteudo);

        if (extensao == null) {
            throw new IllegalArgumentException(
                    "Formato inválido. Envie uma imagem JPG, PNG ou WEBP."
            );
        }

        // Identifica o formato real pelo conteúdo do arquivo.
        String tipoReal = TIKA.detect(arquivo.getInputStream());

        if (!tipoConteudo.equals(tipoReal)) {
            throw new IllegalArgumentException(
                    "O conteúdo do arquivo não corresponde ao formato informado."
            );
        }

        Files.createDirectories(diretorioUploads);

        String nomeArquivo = UUID.randomUUID() + extensao;

        Path destino = diretorioUploads.resolve(nomeArquivo)
                .normalize();

        if (!destino.startsWith(diretorioUploads)) {
            throw new IllegalArgumentException(
                    "Caminho de arquivo inválido."
            );
        }

        arquivo.transferTo(destino);

        return PREFIXO_IMAGEM_NEGOCIO + nomeArquivo;
    }

    // Exclui uma imagem antiga armazenada na pasta de negócios.
    public void excluirImagem(String imagemUrl) throws IOException {

        if (imagemUrl == null || imagemUrl.isBlank()) {
            return;
        }

        if (!imagemUrl.startsWith(PREFIXO_IMAGEM_NEGOCIO)) {
            return;
        }

        String nomeArquivo = imagemUrl.substring(
                PREFIXO_IMAGEM_NEGOCIO.length()
        );

        // Aceita somente nomes simples de arquivos.
        if (nomeArquivo.isBlank()
                || nomeArquivo.contains("/")
                || nomeArquivo.contains("\\")
                || nomeArquivo.contains("..")) {
            return;
        }

        Path arquivo = diretorioUploads.resolve(nomeArquivo)
                .normalize();

        if (!arquivo.startsWith(diretorioUploads)) {
            return;
        }

        Files.deleteIfExists(arquivo);
    }
}
