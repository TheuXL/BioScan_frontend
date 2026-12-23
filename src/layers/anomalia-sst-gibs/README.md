# Anomalia da temperatura do mar

Camada de imagem da anomalia diária da temperatura da superfície do mar.

- Fonte: NASA GIBS, camada `GHRSST_L4_MUR_Sea_Surface_Temperature_Anomalies`
- Os tiles vêm direto do GIBS no navegador, sem passar pelo backend
- Zoom máximo: 7
- A data padrão é o dia mais recente com tiles no GIBS, porque o produto costuma atrasar em relação a ontem (UTC)
- O `TimeSlider` escolhe outro dia a partir dessa data disponível
- Relatório PDF: `GET /api/reports/anomalia_sst/pdf?date=YYYY-MM-DD`
- O PDF inclui o mapa da anomalia da data selecionada, no mesmo produto GIBS da camada
