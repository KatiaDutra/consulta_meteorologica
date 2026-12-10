# Consulta do Tempo

Aplicação web de consulta meteorológica desenvolvida como projeto do **Curso de Desenvolvimento Front-end** do **Programa de Formação Acelerada – Bolsa Futuro Digital** (Instituto Hardware BR, Softex, MCTI, IFRS e IFSul – Câmpus Charqueadas).

A aplicação permite pesquisar cidades, consultar as condições meteorológicas atuais e a previsão para os próximos cinco dias, além de manter uma lista de cidades favoritas salva no próprio navegador.

🔗 **Acesse a aplicação:** https://katiadutra.github.io/consulta_meteorologica/

![Consulta do Tempo no computador: pesquisa, tempo agora e previsão de 5 dias](docs/capturas/computador.png)

| Tema de noite | Tema de chuva | Celular |
|---|---|---|
| ![Painel com o tema escuro da noite](docs/capturas/tema-noite.png) | ![Painel com o tema azul da chuva](docs/capturas/tema-chuva.png) | ![Aplicação no celular](docs/capturas/celular.png) |

## Funcionalidades

- Pesquisa de cidades pelo nome, com lista de resultados para escolher a localidade correta (cidade, estado e país)
- Painel com as condições atuais: temperatura, sensação térmica, descrição do tempo, vento e umidade relativa do ar
- Previsão para os próximos 5 dias: data, descrição do tempo, temperaturas mínima e máxima e probabilidade de chuva
- Botão "Usar minha localização", que consulta o tempo de onde a pessoa está (com a permissão do navegador)
- Lista de cidades favoritas, com inclusão, remoção e consulta rápida; o botão do painel adiciona ou remove a cidade exibida
- Favoritos salvos no `localStorage`, mantidos ao atualizar a página
- Mensagens de estado na interface: aguardando pesquisa, carregando, sucesso, nenhum resultado e erros
- Painel e previsão com cores e ícones que mudam conforme o tempo (sol, nuvens, chuva, tempestade, noite)
- Layout responsivo: no celular, a lista de localidades encolhe após a escolha e a tela rola até o resultado

## Tecnologias

- HTML5
- CSS3 (variáveis CSS, Grid e Flexbox, layout responsivo)
- JavaScript puro (sem frameworks)
  - `fetch()` com Promises
  - Manipulação do DOM
  - `localStorage`
  - Geolocalização do navegador (`navigator.geolocation`)

## API utilizada

Os dados vêm da API pública e gratuita [Open-Meteo](https://open-meteo.com/), que não exige chave de acesso. A consulta acontece em duas etapas dependentes:

1. **Geocodificação** – a [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) recebe o nome da cidade e devolve as localidades encontradas com suas coordenadas.
2. **Previsão** – a [Forecast API](https://open-meteo.com/en/docs) recebe a latitude e a longitude da cidade selecionada e devolve as condições atuais e a previsão diária.

A descrição do tempo é gerada a partir dos códigos WMO retornados pela API.

## Estrutura do projeto

```
consulta_meteorologica/
├── index.html
├── README.md
├── TESTES.md
├── .editorconfig       # padrão de formatação (tabulação) dos arquivos
├── docs/
│   └── capturas/       # capturas de tela usadas neste README
├── css/
│   └── style.css
└── js/
    ├── api.js          # requisições à Open-Meteo (localidades e previsão)
    ├── clima.js        # códigos WMO, ícones e formatação de valores e datas
    ├── favoritos.js    # cidades favoritas no localStorage
    ├── localizacao.js  # "Usar minha localização" (Geolocalização do navegador)
    └── script.js       # tela: pesquisa, resultados, painel e previsão
```

O JavaScript é dividido por responsabilidade: `api.js` só conversa com a API, `clima.js` só transforma valores, `favoritos.js` cuida do que fica salvo no navegador, `localizacao.js` obtém a posição da pessoa e `script.js` monta a tela usando os outros. Os arquivos são carregados nessa ordem no `index.html`, sem módulos, para que a aplicação continue funcionando ao abrir o `index.html` direto no navegador.

## Decisões técnicas

**Sem módulos, de propósito.** Os arquivos JavaScript são carregados em ordem por `<script>` comuns, e não com `type="module"`, para que a aplicação funcione abrindo o `index.html` direto da pasta, sem servidor.

**Respostas fora de ordem.** Se a pessoa clica numa cidade e logo depois em outra, a resposta da primeira pode chegar por último. Cada consulta recebe um número, e só a resposta da consulta mais recente é mostrada.

**Nenhum `innerHTML`.** Todos os elementos são criados com `createElement` e `textContent`, então nenhum texto vindo da API ou do `localStorage` pode ser interpretado como código.

**Dados de fora são conferidos.** As respostas da API e os favoritos lidos do `localStorage` são validados antes do uso; campos ausentes aparecem como "Não informado" e favoritos corrompidos são descartados sem travar a página.

**"Hoje" no fuso da cidade.** A consulta usa `timezone: 'auto'`, e a data de hoje é tirada do horário atual que a própria API devolve para a cidade. Assim, em Tóquio o "Hoje" já pode ser o dia seguinte ao do Brasil.

**Temas por variáveis CSS.** Cada tema de tempo (sol, nuvens, chuva, neve, tempestade, noite…) só redefine variáveis como `--tema-fundo` e `--tema-borda`; o painel usa sempre as mesmas variáveis.

## Limitações conhecidas

- A Open-Meteo não informa o nome do lugar a partir das coordenadas, por isso a localização atual aparece como "Minha localização", com latitude e longitude.
- "Usar minha localização" só funciona no site publicado (https) ou com servidor local; abrindo o `index.html` direto da pasta, o navegador não libera a localização e a aplicação avisa.
- Os favoritos ficam salvos só no navegador em que foram adicionados.

## Como executar

A forma mais simples é acessar a versão publicada no GitHub Pages:
https://katiadutra.github.io/consulta_meteorologica/

Para executar localmente, não é necessário instalar nada:

1. Clone o repositório:
   ```bash
   git clone https://github.com/KatiaDutra/consulta_meteorologica.git
   ```
2. Abra o arquivo `index.html` no navegador.

Também é possível usar a extensão **Live Server** do VS Code para recarregar a página automaticamente durante o desenvolvimento.

## Testes

O roteiro dos 13 cenários de teste do enunciado e dos cenários das melhorias da versão 1.1, com o passo a passo e o resultado esperado de cada um, está em [TESTES.md](TESTES.md).

## Etapas de desenvolvimento

O projeto foi desenvolvido em etapas, registradas no histórico de commits:

- [x] Etapa 1 – Estrutura HTML e CSS base
- [x] Etapa 2 – Pesquisa de cidades (geocodificação)
- [x] Etapa 3 – Condições atuais e previsão de 5 dias
- [x] Etapa 4 – Cidades favoritas com `localStorage`
- [x] Etapa 5 – Revisão e cenários de teste
- [x] Melhorias – responsividade, cores e ícones conforme o tempo e seleção de localidades no celular
- [x] Versão 1.1 – JavaScript dividido por responsabilidade, "Usar minha localização", remover favorito pelo painel, "Hoje" no fuso da cidade e cores do CSS em variáveis

## Créditos

Dados meteorológicos fornecidos por [Open-Meteo.com](https://open-meteo.com/), sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Autora

**Katia Dutra** – [github.com/KatiaDutra](https://github.com/KatiaDutra)
