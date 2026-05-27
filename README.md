# KIND — Mood Tracker

Aplicação mobile (web) de tracking de humor e atividades, construída com HTML, CSS e JavaScript puro. Totalmente responsiva — adapta-se a qualquer tamanho de ecrã, com aspeto de "device" em ecrãs maiores.

## Estrutura

```
app_kind/
├── index.html      # Marcação semântica da app
├── styles.css      # Tema escuro olive + acentos lime
├── script.js       # Relógio, cronómetro LIVE, tabs e filtros
└── README.md
```

## Funcionalidades

- **Saudação personalizada** ("GOOD MORNING / Patricia")
- **Cartão de humor atual** com tempo desde a última alteração
- **Tags de atividades** com scroll horizontal
- **Cronómetro LIVE** com dígitos estilo flip-clock
- **Seletor de período** (TODAY / WEEK / MONTH / YEAR)
- **Tempo total** acumulado em formato flip-clock (h, m, s)
- **Gráfico de barras** de humores (happy, excited, anxiety, tired) por dia
- **Seletor de dia** (MON–FRI)
- **Relógio da barra de estado** em tempo real
- **Filtro do gráfico** ao clicar nas pills de humor

## Como abrir

Basta abrir o ficheiro `index.html` num browser moderno. Para tirar partido das fontes Google é necessária ligação à internet.

Em alternativa, com Python:

```bash
python -m http.server 8000
```

E aceder a `http://localhost:8000`.

## Design

- **Cores**: paleta escura olive (`#1c1f12`) com acento lime (`#d8e35a`)
- **Tipografia**: Inter (400–800)
- **Cantos**: cards com raio de 18px, pills com raio total
- **Mobile-first**: largura máxima 430px, com aspeto de smartphone em desktop
