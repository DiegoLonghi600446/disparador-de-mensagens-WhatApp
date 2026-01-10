# 🚀 Deploy na Vercel - ZapCampaigner

## Pré-requisitos

- Conta na [Vercel](https://vercel.com)
- Repositório Git (GitHub, GitLab, ou Bitbucket)

## 📝 Passo a Passo

### 1. Preparar o Repositório

Primeiro, você precisa ter seu código em um repositório Git.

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
2. Selecione o repositório `whatsapp-personalized-campaigner`
3. A Vercel detectará automaticamente as configurações do Vite.

### 3. Deploy

Clique em **"Deploy"** e aguarde o processo finalizar.

## 🔄 Deploy Automático

Após o primeiro deploy, toda vez que você fizer push para a branch `main`, a Vercel automaticamente executará um novo deploy.

## 🔧 Comandos Úteis (Vercel CLI)

```bash
# Deploy de preview
vercel

# Deploy para produção
vercel --prod
```

## 📚 Recursos

- [Documentação Vercel](https://vercel.com/docs)
- [Vercel + Vite](https://vercel.com/docs/frameworks/vite)
