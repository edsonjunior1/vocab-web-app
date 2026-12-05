# Evidências de Auditoria Lighthouse

Relatórios do **Google Lighthouse** 13.7.0 gerados contra a URL de produção (https://vocab-web-app-liard.vercel.app).

## Arquivos

1. [`lighthouse-mobile.png`](./lighthouse-mobile.png): notas e métricas no perfil **Mobile**.
2. [`lighthouse-desktop.png`](./lighthouse-desktop.png): notas e métricas no perfil **Desktop**.
3. [`lighthouse-report.pdf`](./lighthouse-report.pdf): relatório do perfil **Mobile** em PDF.

## Como reproduzir

```bash
npx lighthouse https://vocab-web-app-liard.vercel.app --view
```

```bash
npx lighthouse https://vocab-web-app-liard.vercel.app --preset=desktop --view
```
