# 🚀 Deploy na Vercel - WhatsApp Personalized Campaigner

## Pré-requisitos

- Conta na [Vercel](https://vercel.com)
- Repositório Git (GitHub, GitLab, ou Bitbucket)
- Chave da API Gemini

## 📝 Passo a Passo

### 1. Preparar o Repositório

Primeiro, você precisa ter seu código em um repositório Git. Se ainda não tem:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <URL_DO_SEU_REPOSITORIO>
git push -u origin main
```

### 2. Importar Projeto na Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **"Add New Project"** ou **"Import Project"**
3. Conecte sua conta do GitHub/GitLab/Bitbucket
4. Selecione o repositório `whatsapp-personalized-campaigner`

### 3. Configurar Variáveis de Ambiente

Durante a importação ou depois em **Project Settings > Environment Variables**, adicione:

| Nome da Variável | Valor | Descrição |
|-----------------|-------|-----------|
| `GEMINI_API_KEY` | `sua-chave-api-aqui` | Chave da API do Google Gemini |

> ⚠️ **IMPORTANTE**: Nunca commite o arquivo `.env.local` no repositório! Ele já está no `.gitignore`.

### 4. Configurações de Build (já configurado)

O projeto já está configurado com o arquivo `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

### 5. Deploy

Clique em **"Deploy"** e aguarde o processo finalizar. A Vercel irá:

1. Instalar as dependências (`npm install`)
2. Executar o build (`npm run build`)
3. Fazer o deploy do diretório `dist`

## 🔄 Deploy Automático

Após o primeiro deploy, toda vez que você fizer push para a branch `main`, a Vercel automaticamente:

- Executa um novo build
- Faz deploy da nova versão
- Gera um preview da produção

## 🌿 Preview de Branches

Crie branches para testar features:

```bash
git checkout -b feature/nova-funcionalidade
git push origin feature/nova-funcionalidade
```

A Vercel criará automaticamente um preview deployable dessa branch com URL única.

## 📱 Acesso ao Projeto

Após o deploy, você receberá:

- **URL de Produção**: `https://seu-projeto.vercel.app`
- **URLs de Preview**: Para cada branch/PR

## 🔧 Comandos Úteis (Vercel CLI)

Se preferir usar a CLI da Vercel:

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy de preview
vercel

# Deploy para produção
vercel --prod
```

## 🐛 Troubleshooting

### Build falhando?

1. Verifique se todas as dependências estão no `package.json`
2. Teste localmente: `npm run build`
3. Verifique os logs de build na Vercel

### Variáveis de ambiente não funcionam?

1. Verifique se adicionou `GEMINI_API_KEY` nas Environment Variables
2. Redeploy o projeto após adicionar variáveis
3. Lembre-se: no Vite, use `import.meta.env.VITE_` para variáveis públicas (cliente)

### API Key não funciona no cliente?

Como este projeto usa a API do Gemini diretamente no cliente, certifique-se de:

1. A variável está configurada corretamente no `vite.config.ts`
2. O acesso está sendo feito via `process.env.GEMINI_API_KEY` conforme configurado

> ⚠️ **Segurança**: Considere criar um backend para proteger sua API key em produção!

## 📚 Recursos

- [Documentação Vercel](https://vercel.com/docs)
- [Vercel + Vite](https://vercel.com/docs/frameworks/vite)
- [Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

---

✨ **Pronto!** Seu projeto WhatsApp Personalized Campaigner agora está configurado para deploy na Vercel!
