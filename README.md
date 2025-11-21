# Algoritmo de Previsão de Ruptura de Estoque com XGBoost

Este projeto apresenta uma aplicação web interativa para visualização e análise de um modelo de **Machine Learning** capaz de prever a ruptura de estoque (_backorders_). A solução utiliza o algoritmo **XGBoost**, validado como a abordagem mais eficaz após estudo comparativo, atuando como um sistema de alerta antecipado para a cadeia de suprimentos.

🔗 **Acesse o Dashboard Interativo:** [https://xgboost-dashboard.vercel.app/](https://xgboost-dashboard.vercel.app/)

📄 **Acesse o Notebook com o Código Completo:** [AlgoritmoXGBoost.ipynb](./AlgoritmoXGBoost.ipynb)

## 👥 Integrantes do Grupo

- **AUGUSTO DE BARROS ALMEIDA**
- **BRUNO HENRIQUE GUSMÃO GONCALVES**
- **DANIEL PEREIRA RODRIGUES DE LIMA**
- **GABRIEL MESQUITA DE PAULA**
- **HIAGO GABRIEL OLIVEIRA PINTO**
- **NAUÃ DA SILVA IZIDORIO**

---

## 📊 Contextualização do Problema

A gestão eficiente de inventário é um dos maiores desafios para a indústria e o varejo. A incapacidade de atender a um pedido devido à falta de produtos — fenômeno conhecido como **ruptura de estoque** ou _stockout_ — pode resultar em pedidos em espera (_backorders_), cancelamentos e prejuízos financeiros diretos.

Enquanto métodos tradicionais dependem de regras estáticas de "estoque mínimo", que frequentemente falham em capturar a volatilidade da demanda, o **Machine Learning** permite analisar centenas de variáveis simultaneamente. O objetivo deste projeto é classificar com precisão quais produtos (SKUs) correm risco iminente de ruptura, permitindo ações preventivas.

---

## 🗂️ Dataset: Backorder Prediction

O estudo utiliza o _Backorder Prediction Dataset_ (Kaggle), contendo mais de **1,6 milhão de registros** históricos de uma empresa de manufatura. O dataset é altamente desbalanceado, refletindo a realidade onde a maioria dos itens não sofre ruptura, o que exige técnicas robustas de modelagem

### Dicionário de Variáveis (Features)

As variáveis foram selecionadas para representar o "estado de saúde" do inventário, cruzando disponibilidade atual, previsão de demanda e confiabilidade do fornecedor

| Variável            | Descrição e Relevância                                                                                 |
| :------------------ | :----------------------------------------------------------------------------------------------------- |
| `national_inv`      | **Estoque Atual no País**: Quantidade física disponível. É o principal indicador de risco imediato.    |
| `forecast_3_month`  | **Previsão de Vendas (3 meses)**: Crucial para calcular a cobertura de estoque no curto prazo.         |
| `sales_1_month`     | **Vendas do Mês Anterior**: Indica a velocidade recente de escoamento do produto.                      |
| `in_transit_qty`    | **Produtos em Trânsito**: Estoque já adquirido que está a caminho, amortecendo o risco de ruptura.     |
| `lead_time`         | **Tempo de Entrega**: Semanas necessárias para reposição. Um _lead time_ alto exige maior antecipação. |
| `perf_6_month_avg`  | **Performance do Fornecedor**: Histórico de cumprimento de prazos (0-100%).                            |
| `went_on_backorder` | **Variável Alvo (Target)**: 1 (Sim, haverá ruptura) ou 0 (Não).                                        |

---

## 🧠 Metodologia e Análise Comparativa

Foram implementados e avaliados três algoritmos distintos para determinar a melhor solução para o problema. A avaliação focou na métrica **AUC-ROC**, ideal para distinguir classes em dados desbalanceados


### 1. XGBoost (Extreme Gradient Boosting)

- **Características:** Algoritmo de _boosting_ que treina árvores de decisão sequencialmente, corrigindo os erros das anteriores. Utiliza regularização avançada para evitar _overfitting_
- **Implementação:** Configurdo com `scale_pos_weight` para dar maior peso à classe minoritária (rupturas), garantindo que o modelo não ignore os casos raros
- **Resultado:** Apresentou a melhor generalização e robustez.

### 2. LightGBM (Light Gradient Boosting Machine)

- **Características:** Otimizado para velocidade e eficiência em grandes volumes de dados. Utiliza a estratégia _leaf-wise_ para crescimento das árvores
- **Implementação:** Utilizado parâmetro `is_unbalance=True`
- **Resultado:** Excelente velocidade de treinamento, ideal para cenários de atualização constante, mas com precisão ligeiramente inferior ao XGBoost neste dataset.

### 3. Random Forest

- **Características:** Modelo de _bagging_ que cria múltiplas árvores independentes. Serve como _baseline_ de alta interpretabilidade
- **Implementação:** Utilizado com `class_weight='balanced'`
- **Resultado:** Inferior aos modelos de _boosting_ na capacidade de detectar padrões complexos de ruptura.

---

## 📈 Resultados Obtidos

A tabela abaixo resume a performance dos modelos nos dados de teste. O **XGBoost** foi selecionado como o algoritmo final por entregar a maior capacidade de discriminação (AUC) e melhor equilíbrio entre precisão e recall (F1-Score)

| Algoritmo     | AUC-ROC  | F1-Score | Tempo de Treinamento |
| :------------ | :------- | :------- | :------------------- |
| **XGBoost**   | **0.92** | **0.81** | Médio                |
| LightGBM      | 0.89     | 0.78     | Baixo (Rápido)       |
| Random Forest | 0.86     | 0.75     | Alto (Lento)         |

_Nota: Métricas baseadas na análise comparativa padronizada do projeto._

### Fatores de Influência (Feature Importance)

A análise com o modelo vencedor (XGBoost) revelou que os fatores mais determinantes para a previsão não são apenas o nível de estoque, mas a relação entre **Previsão de Vendas Futuras** e o **Estoque Atual**. As features `forecast_3_month`, `forecast_6_month` e `national_inv` figuram consistentemente como os principais preditores de risco

---

## 🏆 Conclusão

A aplicação do **XGBoost** demonstrou que é possível prever rupturas de estoque com alta confiabilidade, superando abordagens clássicas. O modelo aprende a ponderar o risco cruzando o que a empresa tem (estoque), o que ela vai precisar (previsão) e a velocidade de reposição (lead time), essa diferença de precisão traduz-se na redução de vendas perdidas e na otimização do capital de giro
