
package br.com.plurale.api.configuracoes;

import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ConfiguracaoArquivos implements WebMvcConfigurer {

    // Diretório já utilizado pelas imagens dos negócios
    @Value("${plurale.upload.diretorio:uploads/negocios}")
    private String diretorioUploadsNegocios;

    // Diretório exclusivo para produtos e serviços
    @Value("${plurale.upload.produtos-servicos.diretorio:uploads/produtos-servicos}")
    private String diretorioUploadsProdutos;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        // Mantém o acesso às imagens dos negócios
        Path caminhoNegocios = Paths.get(diretorioUploadsNegocios)
                .toAbsolutePath()
                .normalize();

        System.out.println("DIRETORIO DE IMAGENS DOS NEGOCIOS: " + caminhoNegocios);

        String localizacaoNegocios = caminhoNegocios.toUri().toString();

        if (!localizacaoNegocios.endsWith("/")) {
            localizacaoNegocios += "/";
        }

        registry.addResourceHandler("/uploads/negocios/**")
            .addResourceLocations(localizacaoNegocios);

        // Configura o acesso às imagens de produtos e serviços
        Path caminhoProdutos = Paths.get(diretorioUploadsProdutos)
                .toAbsolutePath()
                .normalize();
                
        System.out.println("DIRETORIO DE IMAGENS DOS PRODUTOS: " + caminhoProdutos);

        String localizacaoProdutos = caminhoProdutos.toUri().toString();

        if (!localizacaoProdutos.endsWith("/")) {
            localizacaoProdutos += "/";
        }

        registry.addResourceHandler("/uploads-produtos-servicos/**")
                .addResourceLocations(localizacaoProdutos);
    }
}
