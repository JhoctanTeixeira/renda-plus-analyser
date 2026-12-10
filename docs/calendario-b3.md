# Calendário de dias úteis da B3

Última atualização: 2026-12-10

A contagem de dias úteis usada pela precificação (`app/src/lib/diasUteis.ts`) exclui fins de semana e os dias sem pregão listados abaixo. Esses dias são a base do prazo das opções: prazo em anos = dias úteis ÷ 252.

## Dias sem pregão cadastrados

| Data | Motivo |
| --- | --- |
| 24/12/2026 | Véspera de Natal (comunicado da B3) |
| 25/12/2026 | Natal |
| 31/12/2026 | Véspera de Ano-Novo (comunicado da B3) |
| 01/01/2027 | Ano-Novo |
| 08/02/2027 | Carnaval (segunda-feira) |
| 09/02/2027 | Carnaval (terça-feira) |
| 26/03/2027 | Sexta-feira Santa |
| 21/04/2027 | Tiradentes |
| 27/05/2027 | Dia do Trabalho |
| 07/09/2027 | Independência |
| 12/10/2027 | Nossa Senhora Aparecida |
| 02/11/2027 | Finados |
| 15/11/2027 | Proclamação da República |
| 24/12/2027 | Véspera de Natal |
| 31/12/2027 | Véspera de Ano-Novo |

Fonte declarada no código: Ofício Circular 057/2026-VNC e comunicado de Natal e Ano-Novo de 2026; os dias de 2027 a partir de outubro seguem a lista de 12 dias sem pregão de 2027 divulgada pela B3. Conferir essas datas no site oficial da B3 antes de usar a contagem para decisões.

## Como atualizar

1. Ao virar o ano, ou quando a B3 divulgar uma nova lista, edite o conjunto `FERIADOS_B3` em `app/src/lib/diasUteis.ts`.
2. Use o formato `aaaa-mm-dd`.
3. Atualize também esta tabela e a data de "Última atualização".
4. Ajuste o teste de `diasUteis` se a contagem de referência mudar.

## Limitação

Os feriados de 2027 de fevereiro a setembro e os de outubro a dezembro vêm de fontes diferentes no código. Se a B3 alterar algum dia, a lista precisa ser revista de uma vez.
