import React, { useState, useEffect } from 'react';
import { BookOpen, Code, Play, CheckCircle, BarChart2, Database, Activity, Cpu, AlertTriangle, Terminal, Briefcase, TrendingUp, Zap, AlertOctagon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from 'recharts';

// --- Componentes de UI Reutilizáveis ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, type = "info" }) => {
  const colors = {
    info: "bg-blue-100 text-blue-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    purple: "bg-purple-100 text-purple-800",
    red: "bg-red-100 text-red-800"
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-semibold ${colors[type]}`}>
      {children}
    </span>
  );
};

const CodeBlock = ({ title, code }) => (
  <div className="bg-gray-900 rounded-lg overflow-hidden my-4">
    <div className="bg-gray-800 px-4 py-2 text-xs text-gray-400 flex items-center gap-2 border-b border-gray-700">
      <Code size={14} />
      {title}
    </div>
    <pre className="p-4 overflow-x-auto text-sm text-gray-300 font-mono">
      <code>{code}</code>
    </pre>
  </div>
);

// --- Dados Simulados para Visualização ---
const rocData = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.05, tpr: 0.82 },
  { fpr: 0.1, tpr: 0.88 },
  { fpr: 0.2, tpr: 0.94 },
  { fpr: 0.3, tpr: 0.96 },
  { fpr: 0.5, tpr: 0.98 },
  { fpr: 0.8, tpr: 0.99 },
  { fpr: 1, tpr: 1 },
];

const importanceData = [
  { feature: "Estoque Atual", value: 0.35 },
  { feature: "Previsão (3m)", value: 0.22 },
  { feature: "Vendas (1m)", value: 0.15 },
  { feature: "Em Trânsito", value: 0.10 },
  { feature: "Performance", value: 0.08 },
  { feature: "Estoque Mín.", value: 0.05 },
];

export default function XGBoostDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [trainingData, setTrainingData] = useState([]);
  const [showResults, setShowResults] = useState(false);

  // Simulação do Loop de Treinamento
  const startSimulation = () => {
    setIsTraining(true);
    setProgress(0);
    setLogs([]);
    setTrainingData([]);
    setShowResults(false);

    let step = 0;
    const totalSteps = 20;

    const interval = setInterval(() => {
      step++;
      const currentProgress = (step / totalSteps) * 100;

      // Simula a queda do erro (Loss)
      const simulatedLoss = 0.7 * Math.exp(-0.15 * step) + (Math.random() * 0.02);
      setTrainingData(prev => [...prev, { step, loss: simulatedLoss }]);
      setProgress(currentProgress);

      // Adiciona logs baseados no notebook
      if (step === 1) addLog(`>>> Passo 3: Treinando ${totalSteps} árvores sequenciais...`);
      if (step % 5 === 0) addLog(`   Árvore ${step} finalizada. Loss: ${simulatedLoss.toFixed(4)}`);

      if (step >= totalSteps) {
        clearInterval(interval);
        setIsTraining(false);
        setShowResults(true);
        addLog(">>> Passo 4: Avaliação Final Concluída.");
        setActiveTab('results');
      }
    }, 150); // Velocidade da simulação
  };

  const addLog = (msg) => {
    setLogs(prev => [...prev, msg]);
  };

  // --- Renderização das Abas ---
  const renderOverview = () => (
    <div className="space-y-8 animate-fadeIn">
      {/* Seção 1: O Contexto de Negócio (Para Apresentação) */}
      <section className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-xl border border-blue-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Briefcase className="text-blue-600" />
          Contexto de Negócio: O Desafio do "Back-Order"
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex gap-3 items-start">
              <div className="p-2 bg-red-100 rounded-lg mt-1">
                <AlertOctagon size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">O Problema</h3>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                  Um <strong>Back-order</strong> ocorre quando um cliente faz um pedido de um produto que não está em estoque imediato. Embora mantenha a venda, isso gera frustração, riscos de cancelamento e custos logísticos de urgência.
                </p>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="p-2 bg-green-100 rounded-lg mt-1">
                <TrendingUp size={20} className="text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">O Objetivo</h3>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                  Identificar proativamente quais produtos têm alta probabilidade de entrar em back-order nas próximas semanas para ajustar a cadeia de suprimentos antes que a ruptura ocorra.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <Zap className="text-yellow-500" /> Por que XGBoost?
            </h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-blue-500" />
                <span><strong>Domínio Tabular:</strong> Estado da arte para dados estruturados.</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-blue-500" />
                <span><strong>Robustez:</strong> Lida excepcionalmente bem com dados desbalanceados (nosso caso) e valores nulos.</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-blue-500" />
                <span><strong>Gradient Boosting:</strong> Aprende corrigindo os erros das árvores anteriores sequencialmente.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Seção 2: Resumo Técnico */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 border-l-4 border-blue-500">
          <div className="flex items-center gap-3 mb-2">
            <Database className="text-blue-500" />
            <h3 className="font-bold text-gray-700">Dataset</h3>
          </div>
          <div className="text-xs text-gray-500 mb-2">KaggleHub Source</div>
          <div className="text-2xl font-bold text-gray-800">1.6 Milhões</div>
          <p className="text-xs text-gray-400 mt-1">Linhas totais (Amostrado 10% para treino)</p>
        </Card>

        <Card className="p-6 border-l-4 border-purple-500">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="text-purple-500" />
            <h3 className="font-bold text-gray-700">Desbalanceamento</h3>
          </div>
          <div className="text-xs text-gray-500 mb-2">Proporção de Classes</div>
          <div className="flex items-center gap-2">
            <Badge type="success">Classe 0: 99%</Badge>
            <Badge type="red">Classe 1: ~1%</Badge>
          </div>
          <p className="text-xs text-gray-400 mt-2">Maioria dos produtos não atrasa.</p>
        </Card>

        <Card className="p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="text-green-500" />
            <h3 className="font-bold text-gray-700">Implementação</h3>
          </div>
          <div className="text-xs text-gray-500 mb-2">Estratégia</div>
          <div className="font-semibold text-gray-800">Custom Class</div>
          <p className="text-xs text-gray-400 mt-1">Implementação manual da lógica matemática do paper original.</p>
        </Card>
      </div>

      {/* Seção 3: Pipeline */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Pipeline de Execução do Notebook</h3>
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          {[
            { title: "1. Ingestão de Dados", desc: "Download via KaggleHub API e leitura segura com tratamento de memória.", icon: Database },
            { title: "2. Limpeza & Engenharia", desc: "Remoção de SKU, conversão de binários (Yes/No -> 1/0) e imputação de nulos pela mediana.", icon: AlertTriangle },
            { title: "3. Divisão Estratificada", desc: "Separação Treino/Teste mantendo a proporção das classes raras (stratify=y).", icon: BarChart2 },
            { title: "4. Treinamento Matemático", desc: "Cálculo iterativo de Gradientes e Hessianas para guiar 20 árvores de decisão.", icon: Code },
            { title: "5. Validação de Performance", desc: "Análise via Curva ROC (AUC) e relatório de classificação.", icon: CheckCircle },
          ].map((item, idx) => (
            <div key={idx} className="relative pl-14 pb-8 last:pb-0 group">
              <div className="absolute left-3 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-2 border-blue-500 z-10 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              </div>
              <h4 className="font-bold text-gray-800 flex items-center gap-2">
                <item.icon size={16} className="text-gray-500" />
                {item.title}
              </h4>
              <p className="text-sm text-gray-600 mt-1 max-w-2xl">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLogic = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold mb-2">O Coração do Algoritmo</h3>
        <p className="text-slate-300 mb-6">
          Ao invés de usar a biblioteca pronta, este notebook implementa a matemática do paper original do XGBoost.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-blue-400 mb-2">1. Gradiente & Hessiana</h4>
            <p className="text-sm text-slate-400 mb-3">
              Para cada árvore, calculamos a primeira (gradiente) e segunda (hessiana) derivada da função de perda.
            </p>
            <div className="bg-black/30 p-4 rounded-lg font-mono text-sm border border-slate-700">
              <div className="text-green-400"># Gradiente (g)</div>
              <div>grads = preds - y</div>
              <div className="text-green-400 mt-2"># Hessiana (h)</div>
              <div>hess = preds * (1 - preds)</div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-purple-400 mb-2">2. O "Target" da Árvore</h4>
            <p className="text-sm text-slate-400 mb-3">
              A árvore não tenta prever o Y diretamente, mas sim o ajuste necessário baseado nos erros.
            </p>
            <div className="bg-black/30 p-4 rounded-lg font-mono text-sm border border-slate-700">
              <div className="text-green-400"># Fórmula do Paper (Eq 5)</div>
              <div>target = -grads / (hess + lambda_reg)</div>
            </div>
          </div>
        </div>
      </div>

      <CodeBlock 
        title="Python: Classe XGBoostPaperVersion (Snippet)" 
        code={`class XGBoostPaperVersion:
    def fit(self, X, y):
        # Inicializa com log-odds 0
        current_pred = np.zeros(len(y))
        
        for i in range(self.n_estimators):
            preds = self._sigmoid(current_pred)
            
            # Calcula Derivadas
            grads = preds - y
            hess = preds * (1 - preds)
            
            # Define o alvo da árvore
            target = -grads / (hess + self.lambda_reg)
            
            # Treina uma "Weak Learner"
            tree = DecisionTreeRegressor(max_depth=3)
            tree.fit(X, target)
            
            # Atualiza predição global
            current_pred += self.learning_rate * tree.predict(X)`} 
      />
    </div>
  );

  const renderTraining = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Painel de Treinamento</h3>
          <p className="text-sm text-gray-500">Simulação da execução do modelo com 20 estimadores.</p>
        </div>
        <button 
          onClick={startSimulation}
          disabled={isTraining}
          className={`mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 rounded-full font-bold text-white shadow-md transition-all ${
            isTraining 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          {isTraining ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              Treinando...
            </>
          ) : (
            <>
              <Play size={20} fill="currentColor" />
              Iniciar Treinamento
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Área de Logs */}
        <div className="lg:col-span-1 bg-gray-900 text-green-400 p-4 rounded-xl font-mono text-sm h-64 overflow-y-auto shadow-inner border border-gray-700">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-800 mb-2 text-gray-400">
            <Terminal size={14} /> Console Output
          </div>
          {logs.length === 0 ? (
            <span className="text-gray-600 opacity-50">Aguardando início...</span>
          ) : (
            logs.map((log, i) => <div key={i} className="mb-1">{log}</div>)
          )}
        </div>

        {/* Gráfico de Loss em Tempo Real */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-64">
          <h4 className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">Convergência do Erro (Loss)</h4>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trainingData}>
              <defs>
                <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="step" label={{ value: 'Árvores', position: 'insideBottomRight', offset: -5 }} />
              <YAxis domain={[0, 1]} />
              <Tooltip />
              <Area type="monotone" dataKey="loss" stroke="#3B82F6" fillOpacity={1} fill="url(#colorLoss)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Barra de Progresso */}
      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="text-right text-xs text-gray-500 font-bold">{Math.round(progress)}% Concluído</div>
    </div>
  );

  const renderResults = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Métricas Principais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="text-sm text-gray-500 mb-1">Acurácia</div>
          <div className="text-3xl font-bold text-gray-800">99.33%</div>
          <Badge type="success">Excelente</Badge>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="text-sm text-gray-500 mb-1">AUC-ROC</div>
          <div className="text-3xl font-bold text-purple-600">0.8896</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="text-sm text-gray-500 mb-1">Recall (Classe 0)</div>
          <div className="text-3xl font-bold text-blue-600">1.00</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="text-sm text-gray-500 mb-1">F1-Score (Média)</div>
          <div className="text-3xl font-bold text-gray-800">0.99</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Curva ROC */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-700 mb-4">Curva ROC</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="fpr" 
                  domain={[0, 1]} 
                  label={{ value: 'Falso Positivo', position: 'insideBottom', offset: -5 }} 
                />
                <YAxis 
                  type="number" 
                  dataKey="tpr" 
                  domain={[0, 1]} 
                  label={{ value: 'Verdadeiro Positivo', angle: -90, position: 'insideLeft' }} 
                />
                <Tooltip />
                <Line type="monotone" dataKey="tpr" stroke="#8884d8" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="fpr" stroke="#ccc" strokeDasharray="5 5" dot={false} /> {/* Linha base */}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">A linha roxa mostra a performance do modelo customizado.</p>
        </Card>

        {/* Importância das Variáveis */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-700 mb-4">Top Fatores de Risco (Importância)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={importanceData}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="feature" type="category" width={100} style={{ fontSize: '12px' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">O "Estoque Atual" é o fator mais determinante para prever falta de produto.</p>
        </Card>
      </div>
    </div>
  );

  // --- Layout Principal ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
            XGBoost <span className="text-blue-600">Manual</span>
          </h1>
          <p className="text-lg text-gray-600">Implementação do zero e análise de Back-order Prediction.</p>
        </header>

        {/* Navegação */}
        <nav className="flex flex-wrap gap-2 mb-8 border-b border-gray-200 pb-1">
          {[
            { id: 'overview', label: 'Visão Geral', icon: BookOpen },
            { id: 'logic', label: 'A Lógica', icon: Code },
            { id: 'training', label: 'Treinamento', icon: Play },
            { id: 'results', label: 'Resultados', icon: BarChart2 },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg transition-colors font-medium ${
                activeTab === tab.id 
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Conteúdo Principal */}
        <main className="min-h-[500px]">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'logic' && renderLogic()}
          {activeTab === 'training' && renderTraining()}
          {activeTab === 'results' && renderResults()}
        </main>

        <footer className="mt-12 border-t border-gray-200 pt-6 text-center text-gray-400 text-sm">
          Gerado a partir da análise do notebook <code>aprendizado_de_maquina.ipynb</code>
        </footer>
      </div>
    </div>
  );
}
