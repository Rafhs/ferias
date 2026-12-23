# Controle de Férias

Painel web em Next.js integrado ao Google Sheets para acompanhamento de férias, validação de conformidade com a CLT (Art. 134, § 3º), calendário anual e estatísticas por empresa e setor.

## Funcionalidades

- **Tabela interativa** com busca, filtros por empresa, setor e status, ordenação com prioridade para colaboradores em gozo e rolagem interna com cabeçalho fixo.
- **Cronograma anual** com mapa de calor diário dos 12 meses, visualização mensal detalhada, filtro por dia, marcação de feriados nacionais e cards expansíveis de férias simultâneas por empresa e setor.
- **Estatísticas** com distribuição por setor, empresa, mês e indicadores de abono e cálculo.
- **Conformidade CLT** destacando automaticamente inícios de férias em feriados ou até 2 dias antes de feriados nacionais.
- **Exportação CSV** dos registros filtrados e alternância entre temas **Off-White** e **Dark Gray**.

## Pré-requisitos

- Node.js 20+
- Planilha do Google Sheets com leitura pública habilitada

