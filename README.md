# Pluralê

**Conectando talentos, fortalecendo negócios e valorizando a diversidade.**

O **Pluralê** é uma plataforma digital criada para ampliar a visibilidade de pequenos empreendimentos locais, especialmente negócios liderados por mulheres e pessoas LGBTQIAPN+.

O projeto começa pela região da Ilha do Governador, no Rio de Janeiro, e busca aproximar empreendedores e consumidores por meio de uma vitrine digital acessível, inclusiva e organizada.

Desenvolvido como projeto final do programa **Recode Transforma Futuros**, o Pluralê está alinhado ao **Objetivo de Desenvolvimento Sustentável 5 (ODS 5) — Igualdade de Gênero**, da Organização das Nações Unidas.

## Acesse o projeto

- **Aplicação:** https://plurale.vercel.app/
- **API:** https://plurale-api-production.up.railway.app
- **Repositório:** https://github.com/jessicafmaximiano/Plurale

## Problema e proposta

Pequenos empreendedores frequentemente enfrentam dificuldades para divulgar seus produtos e serviços, alcançar novos consumidores e conquistar espaço no mercado digital.

Essa realidade pode ser ainda mais desafiadora para grupos que enfrentam desigualdades de oportunidades e visibilidade.

O Pluralê propõe uma vitrine digital para reunir negócios locais, facilitar a consulta de produtos e serviços e oferecer ferramentas para que os próprios empreendedores gerenciem suas informações.

## Objetivos sociais

A iniciativa contribui para:

- Incentivar o empreendedorismo feminino.
- Ampliar a visibilidade de empreendedores LGBTQIAPN+.
- Fortalecer a economia local.
- Facilitar a conexão entre consumidores e pequenos negócios.
- Promover inclusão, diversidade e igualdade de oportunidades.

**ODS 5 — Igualdade de Gênero:** o projeto busca contribuir para o empoderamento econômico e a ampliação de oportunidades para mulheres empreendedoras.

## Público-alvo

- Mulheres empreendedoras.
- Pessoas LGBTQIAPN+ que possuem pequenos negócios.
- Consumidores interessados em conhecer e apoiar empreendimentos locais.
- Comunidade da Ilha do Governador e, futuramente, de outras regiões.

## Funcionalidades

### Para visitantes

- Visualização da vitrine de negócios.
- Pesquisa e navegação pelos empreendimentos.
- Consulta às informações dos negócios.
- Visualização de produtos e serviços.
- Acesso aos canais de contato dos empreendedores.

### Para usuários e empreendedores

- Cadastro de usuário.
- Login e autenticação.
- Recuperação de senha.
- Visualização e atualização dos próprios dados.
- Alteração de senha.
- Desativação da própria conta mediante confirmação da senha.

### Gerenciamento de negócios

- Cadastro de negócios.
- Listagem e consulta dos próprios empreendimentos.
- Edição de informações.
- Upload de imagens.
- Desativação e reativação de negócios.

### Gerenciamento de produtos e serviços

- Cadastro de produtos e serviços.
- Listagem e consulta dos itens.
- Edição de informações.
- Controle de disponibilidade.
- Exclusão de itens.

O sistema contempla três conjuntos de operações de gerenciamento: usuários, negócios e produtos e serviços.

**Observação:** a desativação de contas e negócios é lógica. Os registros relacionados são preservados no banco de dados.

## Tecnologias utilizadas

### Frontend

- React 19
- JavaScript
- React Router
- Vite
- CSS

### Backend

- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security
- API REST
- Maven

### Banco de dados

- MySQL

### Hospedagem

- Vercel — aplicação frontend.
- Railway — API backend e banco de dados.

### Versionamento

- Git
- GitHub

## Arquitetura do projeto

A aplicação utiliza uma arquitetura dividida em frontend, backend e banco de dados.

```text
Pluralê/
├── database/
│   └── schema.sql
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── componentes/
│   │   ├── paginas/
│   │   └── servicos/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   └── plurale-api/
│       └── plurale-api/
│           ├── src/
│           ├── pom.xml
│           └── mvnw.cmd
│
└── README.md
```

## Como executar localmente

### 1. Pré-requisitos

- Git.
- Node.js e npm.
- Java JDK 21.
- MySQL e MySQL Workbench.

### 2. Clonar o repositório

```bash
git clone https://github.com/jessicafmaximiano/Plurale.git
cd Plurale
```

### 3. Criar e configurar o banco de dados

No MySQL Workbench:

1. Abra sua conexão local com o MySQL.
2. Crie um banco de dados chamado `plurale_vitrine`:

```sql
CREATE DATABASE plurale_vitrine;
```

3. Selecione o banco recém-criado.
4. Acesse **Server > Data Import**.
5. Escolha **Import from Self-Contained File**.
6. Selecione o arquivo `database/schema.sql` do projeto.
7. Em **Default Target Schema**, selecione `plurale_vitrine`.
8. Clique em **Start Import**.

**Importante:** o arquivo `schema.sql` contém a estrutura das tabelas, sem os dados cadastrados. Ele deve ser importado em um banco novo e vazio. Não o execute sobre um banco que já contenha dados, pois o script possui comandos que removem e recriam as tabelas.

### 4. Configurar o backend

O backend utiliza um arquivo local `application.properties`, localizado em:

`backend/plurale-api/plurale-api/src/main/resources/application.properties`

Configure nesse arquivo:

- URL de conexão com o banco `plurale_vitrine`.
- Usuário e senha do MySQL local.
- Variável `PLURALE_JWT_SECRET`, necessária para a assinatura dos tokens JWT.
- Demais propriedades exigidas pela aplicação.

O arquivo de configuração local é ignorado pelo Git e não deve ser publicado no repositório.

**Atenção:** o Hibernate está configurado com `ddl-auto=validate`. Portanto, ele valida a estrutura existente e não cria as tabelas automaticamente. É necessário importar o esquema antes de iniciar o backend.

### 5. Executar o backend

Entre na pasta do backend:

```powershell
cd backend/plurale-api/plurale-api
```

Execute:

```powershell
.\mvnw.cmd spring-boot:run
```

Por padrão, a API utiliza a porta `8080`.

### 6. Configurar e executar o frontend

Em outro terminal, entre na pasta do frontend:

```powershell
cd frontend
```

Instale as dependências:

```powershell
npm install
```

Configure a variável de ambiente `VITE_API_URL` com o endereço-base do backend, sem acrescentar `/api`.

Para execução local, crie ou configure o arquivo `.env`:

```env
VITE_API_URL=http://localhost:8080
```

A aplicação acrescenta `/api` automaticamente ao endereço configurado.

Execute o frontend:

```powershell
npm run dev
```

O Vite disponibilizará a aplicação, normalmente, em:

http://localhost:5173

## Construção para produção

Para verificar a compilação do frontend:

```bash
npm run build
```

Para compilar o backend:

```powershell
.\mvnw.cmd package -DskipTests
```

## Segurança

O projeto utiliza Spring Security para proteger as rotas que exigem autenticação.

Entre os mecanismos implementados estão:

- Autenticação por token JWT.
- Senhas armazenadas com hash.
- Proteção de operações privadas.
- Validação da situação da conta durante a autenticação do token.
- Bloqueio de acesso para contas desativadas.
- Validação da senha atual para desativação da própria conta.

## Impacto e possibilidades de expansão

O Pluralê começa com foco na Ilha do Governador, valorizando iniciativas locais e incentivando a circulação de oportunidades na própria comunidade.

A proposta poderá ser expandida para outras regiões, ampliando a rede de empreendedores e consumidores.

Entre as possibilidades futuras estão melhorias de acessibilidade, recursos de divulgação, ferramentas de análise e novas funcionalidades para apoiar os empreendedores.

## Autoria

Projeto desenvolvido por **Jéssica Maximiano**, como projeto final do programa Recode Transforma Futuros.

---

**Pluralê — diversidade, empreendedorismo e oportunidades.**