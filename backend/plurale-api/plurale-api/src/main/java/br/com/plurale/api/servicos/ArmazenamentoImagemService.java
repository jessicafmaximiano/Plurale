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
public class ArmazenamentoImagemService {

    private final Path diretorio;

    private static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

    private static final Tika TIKA = new Tika();

    private static final String PREFIXO_IMAGENS =
            "/uploads-produtos-servicos/";

    private static final Map<String, String> TIPOS_PERMITIDOS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif"
    );

    public ArmazenamentoImagemService(
            @Value("${plurale.upload.produtos-servicos.diretorio:uploads/produtos-servicos}")
            String caminhoDiretorio) {

        this.diretorio = Paths.get(caminhoDiretorio)
                .toAbsolutePath()
                .normalize();
    }

    public String salvar(MultipartFile arquivo) throws IOException {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException("Selecione uma imagem.");
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new IllegalArgumentException(
                    "A imagem deve ter no máximo 5 MB."
            );
        }

        String tipoConteudo = arquivo.getContentType();

        String extensao = TIPOS_PERMITIDOS.get(tipoConteudo);

        if (extensao == null) {
            throw new IllegalArgumentException(
                    "Formato não permitido. Use JPG, PNG, WEBP ou GIF."
            );
        }

        // Identifica o formato real pelo conteúdo do arquivo.
        String tipoReal = TIKA.detect(arquivo.getInputStream());

        if (!tipoConteudo.equals(tipoReal)) {
            throw new IllegalArgumentException(
                    "O conteúdo do arquivo não corresponde ao formato informado."
            );
        }

        Files.createDirectories(diretorio);

        String nomeArquivo = UUID.randomUUID() + extensao;

        Path destino = diretorio.resolve(nomeArquivo).normalize();

        if (!destino.startsWith(diretorio)) {
            throw new IllegalArgumentException(
                    "Caminho de arquivo inválido."
            );
        }

        arquivo.transferTo(destino);

        return PREFIXO_IMAGENS + nomeArquivo;
    }

    /**
     * Exclui uma imagem armazenada localmente, caso exista.
     * Não permite excluir arquivos fora do diretório de imagens
     * de produtos e serviços.
     */
    public void excluir(String imagemUrl) throws IOException {

        if (imagemUrl == null || imagemUrl.isBlank()) {
            return;
        }

        // Aceita somente URLs relativas do diretório de imagens.
        if (!imagemUrl.startsWith(PREFIXO_IMAGENS)) {
            return;
        }

        String nomeArquivo = imagemUrl.substring(
                PREFIXO_IMAGENS.length()
        );

        // Impede caminhos com subpastas ou tentativas de navegação.
        if (nomeArquivo.isBlank()
                || nomeArquivo.contains("/")
                || nomeArquivo.contains("\\")
                || nomeArquivo.equals(".")
                || nomeArquivo.equals("..")) {
            return;
        }

        Path arquivo = diretorio.resolve(nomeArquivo)
                .toAbsolutePath()
                .normalize();

        // Confirma que o destino permanece dentro do diretório permitido.
        if (!arquivo.startsWith(diretorio)) {
            return;
        }

        Files.deleteIfExists(arquivo);
    }
}
