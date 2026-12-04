# Lume — clone melhorado

Clone local da landing page do Pierre (`https://lp.pierre.finance/lp/converse`), renomeado para **Lume** e com o plano **Premium grátis para sempre**. Feito em HTML/CSS/JS puro, com melhorias de UX, acessibilidade e performance.

## Abrir

Duplo clique em `index.html`, ou:

```powershell
cd "C:\Users\joao.jesus\Documents\Projeto Padrão\pierre-clone"
python -m http.server 8000
# http://localhost:8000
```

## Estrutura

| Arquivo | Descrição |
|---|---|
| `index.html` | Landing page: estrutura semântica de todas as seções (marca Lume e plano free) |
| `register.html` | Cadastro local (etapa do fluxo após a landing) |
| `login.html` | Acesso à conta já criada |
| `chat.html` | Chat mock do Lume, com todo o plano Premium liberado |
| `styles.css` | Design system dark (`#09090b` + verde-limão `#cfff04`), responsivo |
| `script.js` | Menu mobile, FAQ accordion, animações de scroll e contadores |
| `assets/` | 32 imagens originais do CDN Webflow (clone self-contained) |
| `_source/` | HTML + CSS originais (referência) |

## Fluxo local

`index.html` (landing) → `register.html` (cadastro) → `chat.html` (chat mock), com `login.html` como atalho para quem já tem conta. Todos os links internos usam caminhos relativos: nenhum botão aponta para o site original do Pierre. O chat é uma simulação local, sem backend, e o plano Premium gratuito fica liberado do início ao fim — sem paywall ou gating.

## Nome

**Lume** — do latim *lumen* (luz). Transmite clareza, direção e leveza; funciona em português e internacionalmente, e combina com o verde-limão. Alternativas consideradas: Cifra, Farol, Prumo, Norte.

Marca no app/site: `lume` com um marco “L” + ponto.

## Plano Premium grátis

O antigo bloco de 3 planos (Básico/Pro/Premium, com toggle mensal/anual) foi substituído por **um único card centralizado**:

- **Premium — Grátis para sempre**
- Bancos ilimitados, mensagens ilimitadas, até 10 agentes, lembretes, relatórios, alertas avançados, WhatsApp, objetivos e investimentos
- Sem cartão de crédito, sem cobrança extra
- FAQ atualizado com pergunta específica sobre o plano gratuito
- Toggle de preço removido (não faz sentido com um único plano free)

## Melhorias em relação ao original

1. **Plano Premium gratuito** e unificado — diferencial de posicionamento.
2. **Marca própria** (Lume) em título, logo, textos, FAQ, mídia e rodapé.
3. **FAQ interativo** — accordion acessível (`<details>`), um item aberto por vez.
4. **Navbar sticky com blur** e menu hambúrguer em mobile.
5. **Animações de scroll** — reveal, contadores nos stats e parallax dos agentes.
6. **Acessibilidade** — skip link, ARIA, focos visíveis, `prefers-reduced-motion`, HTML semântico.
7. **Performance** — imagens locais com lazy loading, fontes com `preconnect`, sem analytics/GSAP/Lenis.
8. **Responsividade mobile-first**.

## Observações

Os textos e imagens originais pertencem ao Pierre/CloudWalk. O clone é para estudo local. Os botões “Começar grátis” e o link “Suporte” agora apontam para `register.html`, a página de cadastro local — não mais para o cadastro original (`pierre.finance/register`). As páginas `register.html`, `login.html` e `chat.html` são complementos locais criados para fechar o fluxo; o card do plano Premium grátis segue intacto e sem bloqueios.
