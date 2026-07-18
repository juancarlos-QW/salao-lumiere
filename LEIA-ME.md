# Lumière · Site do Salão de Beleza

Site de página única, responsivo, com animações 3D. **Não precisa instalar nada** — é só dar
duplo clique em `index.html` que ele abre no navegador.

```
salao-top/
├── index.html          estrutura, conteúdo e SEO
├── css/style.css       todo o visual
├── img/og.png          imagem que aparece ao compartilhar o link
└── js/
    ├── scene3d.js      motor 3D do fundo (partículas)
    └── main.js         equipe, antes/depois, carrossel, FAQ, formulário
```

Seções: **Home · Sobre · Equipe · Resultados · Produtos · Depoimentos · Contato**
(com mapa e perguntas frequentes dentro do Contato).

Zero dependências, zero build, zero servidor. As únicas coisas que vêm da internet são as
fontes do Google — sem conexão o site continua funcionando, só troca a fonte.

---

## O que precisa ser trocado antes de publicar

### 1. Número do WhatsApp (aparece em 3 lugares)

| Arquivo | Onde | O que trocar |
|---|---|---|
| `js/main.js` | linha ~14, `const WHATSAPP` | `5511999999999` |
| `index.html` | botão verde flutuante (`fab-wa`) | `wa.me/5511999999999` |
| `index.html` | seção Contato, link do telefone | `wa.me/5511999999999` e o texto `(11) 99999-9999` |

O formato é `55` + DDD + número, sem espaços ou traços.

### 2. Nome, endereço e horários
Estão em texto puro no `index.html` — busque por "Lumière", "Rua das Acácias" e "Terça a sexta".

### 3. Produtos
No `js/main.js`, na lista `PRODUTOS`. Cada item tem `nome`, `tag`, `preco`, `desc` e `grad`
(o gradiente de fundo do card). Pode adicionar ou remover à vontade — o carrossel se ajusta sozinho.

### 4. Depoimentos
No `js/main.js`, na lista `DEPOIMENTOS`.

> ⚠️ Os depoimentos são o **prisma 3D girando**, que hoje tem 6 faces porque há 6 depoimentos.
> Se mudar a quantidade, o prisma se recalcula sozinho — mas o efeito fica mais bonito
> entre 4 e 8 depoimentos.

### 5. Serviços e preços
Direto no `index.html`, nos blocos `<article class="service">`.

### 6. Equipe
No `js/main.js`, na lista `EQUIPE`. Cada profissional tem `nome`, `papel`, `bio`, `tags` e `foto`.

Enquanto `foto: null`, aparece um disco dourado com a inicial do nome. Para usar retrato de
verdade, coloque o arquivo em `img/` e troque para `foto: 'img/camila.jpg'` — o card se ajusta
sozinho. **Melhor formato: retrato 4×5** (ex.: 800×1000 px).

### 7. Antes e depois
No `js/main.js`, na lista `RESULTADOS`. Hoje `antes` e `depois` são gradientes de exemplo.
Troque por fotos assim:

```js
antes:  "url('img/antes-1.jpg')",
depois: "url('img/depois-1.jpg')",
```

> ⚠️ As duas fotos precisam ser **do mesmo enquadramento** — mesma distância, mesmo ângulo,
> mesma luz. É isso que faz a comparação funcionar: quando só o cabelo muda entre uma e outra,
> o efeito de arrastar fica impressionante. Fotos tortas ou de tamanhos diferentes estragam o efeito.
> Formato ideal: paisagem 16×10 (ex.: 1600×1000 px).

### 8. Perguntas frequentes
No `js/main.js`, na lista `PERGUNTAS`. Vale revisar as respostas sobre estacionamento,
formas de pagamento e política de cancelamento para bater com a realidade do salão.

### 9. Horários de atendimento
No `js/main.js`, no objeto `EXPEDIENTE` (dentro do bloco 12):

```js
const EXPEDIENTE = {
  2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20],  // terça a sexta, 9h às 20h
  6: [9, 18]                                       // sábado, 9h às 18h
};
```

`0` é domingo e `6` é sábado. Dia que não estiver na lista aparece como fechado.
Os horários são gerados de 30 em 30 minutos, e no dia de hoje os que já passaram
aparecem riscados automaticamente.

---

## Sobre o formulário de agendamento

Ele **não envia e-mail** — quando a cliente preenche e clica em enviar, o site monta uma
mensagem formatada e abre o WhatsApp do salão com tudo preenchido. É o caminho com maior
taxa de resposta e não exige contratar servidor.

Se um dia quiser receber por e-mail, dá para ligar em serviços como Formspree ou EmailJS
sem mudar o visual.

Validações já prontas: nome com no mínimo 3 letras, WhatsApp com DDD (com máscara automática),
e-mail opcional mas verificado se preenchido, serviço, data e horário obrigatórios, e datas
passadas bloqueadas.

Se a cliente clicar em "agendar com a Camila" na seção Equipe, o nome da profissional vai
junto na mensagem — sem ela precisar digitar nada.

---

## SEO e compartilhamento

Já está configurado no `<head>` do `index.html`:

- **Dados estruturados (`HairSalon`)** — é o que permite ao Google mostrar o salão na busca
  local com endereço, horário de funcionamento, faixa de preço, serviços e avaliação.
- **Open Graph** — o cartão com imagem que aparece quando alguém manda o link no WhatsApp,
  Instagram ou Facebook. A imagem é a `img/og.png`.

As tags já apontam para o endereço publicado: **https://juancarlos-qw.github.io/salao-lumiere/**

Ao migrar para um domínio próprio (ex.: `https://www.seusalao.com.br/`), troque esse endereço
na tag `<link rel="canonical">`, nas tags `og:`/`twitter:` e dentro do bloco de dados
estruturados — são seis ocorrências no topo do `index.html`. Se ficarem apontando para o
endereço antigo, o preview do link para de carregar a imagem.

Também vale atualizar, no mesmo bloco de dados estruturados: `geo` (latitude e longitude reais),
`postalCode` e a nota em `aggregateRating` — o Google pode penalizar avaliação que não
corresponde a avaliações reais.

Para conferir se ficou tudo certo depois de publicar:
- `search.google.com/test/rich-results` — valida os dados estruturados
- `developers.facebook.com/tools/debug/` — mostra como o link vai aparecer ao ser compartilhado

---

## Animações incluídas

- **Fundo 3D do topo** — nuvem de partículas em perspectiva real que gira sozinha, reage ao
  mouse e se move em parallax no scroll. Foi escrita do zero em canvas, sem biblioteca.
- **Título letra por letra** com rotação 3D na entrada.
- **Comparador antes/depois** — arrasta com mouse, dedo ou setas do teclado.
- **Carrossel de produtos em coverflow 3D** — arrasta com o mouse, dedo ou setas do teclado.
- **Depoimentos em prisma hexagonal 3D** que gira a cada 6 segundos.
- **Cartão do "Sobre"** com camadas em profundidade que inclinam seguindo o mouse.
- Cursor personalizado, botões magnéticos, contadores animados, brilho que segue o mouse
  nos cards, preloader, revelação no scroll, FAQ em acordeão e menu mobile em círculo.

Tudo respeita a preferência de **movimento reduzido** do sistema: quem tem essa opção ligada
(por enjoo ou sensibilidade) vê o site completo, porém estático.

---

## Publicar na internet

O site **já está no ar** em https://juancarlos-qw.github.io/salao-lumiere/, pelo GitHub Pages.

Para atualizar depois de mexer em qualquer arquivo:

```bash
git add -A
git commit -m "descreva o que mudou"
git push
```

Em cerca de um minuto a alteração aparece no site.

### Usar domínio próprio (ex.: salaolumiere.com.br)

1. No painel do seu registrador de domínio, aponte para o GitHub Pages:
   - registro `CNAME` de `www` → `juancarlos-qw.github.io`
   - ou registros `A` do domínio raiz → `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`
2. No repositório: **Settings → Pages → Custom domain**, digite o domínio e salve.
3. Marque **Enforce HTTPS** (aparece alguns minutos depois, quando o certificado é emitido).
4. Troque o endereço nas tags de SEO do `index.html`, como descrito na seção acima.

---

## Testado em

Renderizado e verificado em navegador de verdade (Chromium/Edge) a 1440×900 e 390×844,
sem erros de console, sem rolagem horizontal no celular e com todas as interações
(carrossel, prisma, âncoras, validação do formulário) funcionando.
