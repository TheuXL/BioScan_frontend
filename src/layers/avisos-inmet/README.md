# Avisos do INMET

Camada de polígonos dos avisos meteorológicos oficiais do INMET.

- Endpoint: `GET /api/enso/alerts/geometry`
- Lê só o cache Mongo `enso_alert_cache`
- Filtros opcionais: `region`, `uf`, `severity`, `group`
- A lista `GET /api/enso/alerts` continua sem geometria
- Relatório PDF: `GET /api/reports/aviso_inmet/pdf`
- O PDF desenha os polígonos dos avisos com a cor oficial, no mesmo visual da camada
