# Evidências de Auditoria Lighthouse

Esta pasta está preparada para armazenar as capturas de tela e o relatório exportado do **Google Lighthouse** executados contra a URL de produção publicada em **aba anônima** (sem extensões interferindo nas métricas).

## Arquivos esperados para entrega

1. `lighthouse-mobile.png` — Captura completa das 4 notas (Performance, Accessibility, Best Practices, SEO) e métricas de Web Vitals no perfil **Mobile**.
2. `lighthouse-desktop.png` — Captura completa das 4 notas e métricas de Web Vitals no perfil **Desktop**.
3. `lighthouse-report.pdf` *(opcional)* — Relatório impresso/exportado diretamente do Chrome DevTools.

## Como gerar os prints

1. Abra o site publicado em produção em uma **janela anônima** do Google Chrome.
2. Pressione `F12` e acesse a aba **Lighthouse**.
3. Selecione todas as categorias (*Performance*, *Accessibility*, *Best practices*, *SEO*).
4. Execute primeiro em **Mobile**, salve a imagem como `docs/lighthouse-mobile.png`.
5. Execute novamente em **Desktop**, salve a imagem como `docs/lighthouse-desktop.png`.
6. Faça o commit e push para que as imagens apareçam automaticamente no `README.md` do repositório.
