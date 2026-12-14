# Pluralê

**Conectando talentos, fortalecendo negócios e valorizando a diversidade.**

O Pluralê é uma plataforma digital desenvolvida como projeto final da Recode. Seu objetivo é dar visibilidade a empreendimentos locais, especialmente negócios liderados por mulheres e pessoas LGBTQIAPN+, começando pela região da Ilha do Governador, no Rio de Janeiro.

A iniciativa está alinhada ao **Objetivo de Desenvolvimento Sustentável 5 (ODS 5) — Igualdade de Gênero**, da Organização das Nações Unidas.

## Acesse o projeto

- **Aplicação:** https://plurale.vercel.app/
- **API:** https://plurale-api-production.up.railway.app
- **Repositório:** https://github.com/jessicafmaximiano/Plurale

## Funcionalidades

### Para visitantes
- Visualização dos negócios cadastrados.
- Consulta de informações dos empreendimentos.
- Pesquisa e navegação pela vitrine de negócios.
- Visualização de produtos e serviços disponíveis.

### Para empreendedores
- Cadastro e autenticação de usuários.
- Cadastro e gerenciamento de negócios.
- Edição das informações dos empreendimentos.
- Upload de imagens.
- Cadastro e edição de produtos e serviços.
- Controle de disponibilidade dos itens.
- Exclusão de produtos e serviços.
- Painel de gerenciamento dos negócios.
- Recuperação de senha.

## Tecnologias utilizadas

### Frontend
- React 19
- JavaScript
- React Router
- Vite
- CSS

### Backend
- Java 21
- Spring Boot 4.2
- Spring Data JPA
- Spring Security
- API REST
- Maven

### Banco de dados
- MySQL

### Hospedagem
- Vercel — frontend
- Railway — backend e banco de dados

### Versionamento
- Git
- GitHub

## Estrutura do projeto

```text
Pluralê/
├── frontend/
│   ├── public/
│   ├── src/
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

- Node.js e npm.
- Java JDK 21.
- MySQL.
- Git.

### 2. Clonar o repositório

```bash
git clone https://github.com/jessicafmaximiano/Plurale.git
cd Plurale
```

### 3. Configurar o banco de dados

Crie um banco de dados MySQL para o projeto.

Configure as credenciais e a URL de conexão no ambiente do backend, de acordo com as propriedades utilizadas pela aplicação.

As tabelas devem corresponder às entidades JPA existentes no projeto.

**Importante:** nunca publique senhas, tokens ou credenciais de acesso ao banco de dados no repositório.

### 4. Executar o backend

No terminal:

```powershell
cd backend/plurale-api/plurale-api
.\mvnw.cmd spring-boot:run
```

O backend utiliza a porta 8080 por padrão.

### 5. Executar o frontend

Em outro terminal:

```powershell
cd frontend
npm install
```

Configure a variável de ambiente `VITE_API_URL` com o endereço da API, incluindo `/api`.

Para execução local, utilize:

```env
VITE_API_URL=http://localhost:8080/api
```

Depois execute:

```powershell
npm run dev
```

O Vite disponibilizará o frontend no endereço indicado no terminal, normalmente:

http://localhost:5173

## Objetivo social

O Pluralê busca contribuir para a valorização do empreendedorismo local, ampliar a visibilidade de pequenos negócios e incentivar oportunidades econômicas mais inclusivas.

A plataforma começa pela Ilha do Governador e possui potencial de expansão para outras regiões.

## Autoria

Projeto desenvolvido por **Jéssica Maximiano**, como projeto final da Recode.

---
Pluralê — diversidade, empreendedorismo e oportunidades.
