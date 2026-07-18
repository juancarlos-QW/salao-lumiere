# Lumière · Site para Salão de Beleza

Site de página única para salão de beleza, com animações 3D, agendamento pelo WhatsApp e
SEO local configurado. **Sem frameworks, sem build, sem dependências** — HTML, CSS e
JavaScript puros.

### 🔗 [**Ver o site ao vivo**](https://juancarlos-qw.github.io/salao-lumiere/)

[![Lumière — Beleza que transforma](img/og.png)](https://juancarlos-qw.github.io/salao-lumiere/)

---

## Como abrir

Baixe o repositório e dê duplo clique em `index.html`. É só isso — não precisa instalar nada
nem rodar servidor.

```bash
git clone https://github.com/juancarlos-QW/salao-lumiere.git
cd salao-lumiere
# abra o index.html no navegador
```

---

## O que tem dentro

**Seções:** Home · Sobre · Equipe · Resultados · Produtos · Depoimentos · Contato

### Animações 3D

- **Fundo de partículas** — nuvem com projeção em perspectiva real, rotação nos três eixos e
  constelações ligando pontos próximos no espaço. Motor escrito do zero em canvas, sem
  Three.js nem qualquer biblioteca.
- **Carrossel coverflow 3D** de produtos — arrasta com mouse, dedo ou setas do teclado.
- **Prisma hexagonal giratório** com os depoimentos.
- **Comparador antes/depois** com linha arrastável.
- **Cartão com camadas em profundidade** que inclinam seguindo o mouse.
- Título revelado letra por letra, cursor personalizado, botões magnéticos, contadores
  animados e FAQ em acordeão.

### Funcional

- **Agendamento pelo WhatsApp** — o formulário monta a mensagem formatada e abre o WhatsApp
  já preenchido. Não precisa de servidor nem back-end.
- **Horários por dia da semana** — gerados de 30 em 30 minutos conforme o expediente; horários
  já passados aparecem riscados; dias fechados são sinalizados.
- **Agendar com profissional específico** — o nome vai junto na mensagem.
- **Validação completa** com máscara de telefone e bloqueio de datas passadas.
- **SEO local** — dados estruturados `HairSalon` (endereço, horários, serviços, avaliação) e
  Open Graph para o cartão de preview ao compartilhar o link.

### Cuidados

- Responsivo, testado em 1440×900 e 390×844.
- Respeita `prefers-reduced-motion`: quem tem movimento reduzido ativado vê o site completo,
  porém estático.
- Contraste de texto em ~7:1.
- FAQ com `aria-expanded`, comparador operável por teclado.

---

## Estrutura

```
├── index.html          estrutura, conteúdo e SEO
├── css/style.css       todo o visual
├── img/og.png          imagem de preview ao compartilhar
└── js/
    ├── scene3d.js      motor 3D do fundo
    └── main.js         equipe, antes/depois, carrossel, FAQ, formulário
```

---

## Personalizar

O conteúdo — nome do salão, endereço, telefone, equipe, produtos, preços, depoimentos,
horários e perguntas frequentes — é todo editável e está documentado passo a passo em
**[LEIA-ME.md](LEIA-ME.md)**.

> ⚠️ **Os dados atuais são fictícios.** O salão "Lumière", o endereço, o telefone
> `(11) 99999-9999` e os depoimentos são exemplos de demonstração. Troque antes de usar
> de verdade — o LEIA-ME indica exatamente onde.

---

## No ar

**https://juancarlos-qw.github.io/salao-lumiere/**

Publicado via GitHub Pages a partir da branch `main`. Cada `git push` atualiza o site
automaticamente em cerca de um minuto.

Também funciona em qualquer outra hospedagem estática — basta arrastar a pasta em
[Netlify Drop](https://app.netlify.com/drop) ou usar a Vercel.

Ao migrar para um domínio próprio, troque o endereço nas tags de SEO no topo do `index.html`
(`canonical`, `og:`, `twitter:` e o bloco de dados estruturados).
