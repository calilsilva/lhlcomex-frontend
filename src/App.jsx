import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog.jsx';
import {
  Truck,
  Package,
  DollarSign,
  Users,
  BarChart3,
  Search,
  Plus,
  Filter,
  Download,
  Bell,
  Settings,
  LogOut,
  Container,
  Ship,
  Calendar,
  MapPin
} from 'lucide-react';
import ApiService from './services/api.js';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  
  // Estados para dados do backend
  const [operacoes, setOperacoes] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Estados para formulários
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [novaOperacaoForm, setNovaOperacaoForm] = useState({
    cliente: '',
    transportadora: '',
    container: '',
    tipo: '',
    status: 'Aguardando',
    valor: '',
    data: '',
    origem: '',
    destino: ''
  });

  useEffect(() => {
    checkAuthentication();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const checkAuthentication = async () => {
    if (ApiService.isAuthenticated()) {
      try {
        const profile = await ApiService.getProfile();
        setUser(profile);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        ApiService.logout();
        setIsAuthenticated(false);
      }
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [operacoesData, statsData] = await Promise.all([
        ApiService.getOperacoes(),
        ApiService.getStatistics()
      ]);
      setOperacoes(operacoesData);
      setStatistics(statsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await ApiService.login(loginForm.email, loginForm.password);
      setUser(response.user);
      setIsAuthenticated(true);
      setActiveTab('dashboard');
    } catch (error) {
      alert('Erro no login: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    ApiService.logout();
    setUser(null);
    setIsAuthenticated(false);
    setActiveTab('login');
  };

  const handleCreateOperacao = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ApiService.createOperacao({
        ...novaOperacaoForm,
        valor: parseFloat(novaOperacaoForm.valor)
      });
      
      // Resetar formulário
      setNovaOperacaoForm({
        cliente: '',
        transportadora: '',
        container: '',
        tipo: '',
        status: 'Aguardando',
        valor: '',
        data: '',
        origem: '',
        destino: ''
      });
      
      // Recarregar dados
      await loadData();
      setActiveTab('operacoes');
      alert('Operação criada com sucesso!');
    } catch (error) {
      alert('Erro ao criar operação: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (ops) => {
    return ops.filter(op => {
      const matchesSearchTerm = 
        op.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        op.container.toLowerCase().includes(searchTerm.toLowerCase()) ||
        op.transportadora.toLowerCase().includes(searchTerm.toLowerCase()) ||
        op.status.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = filterStatus ? op.status === filterStatus : true;

      const opDate = new Date(op.data);
      const start = filterStartDate ? new Date(filterStartDate) : null;
      const end = filterEndDate ? new Date(filterEndDate) : null;

      const matchesDate = (!start || opDate >= start) && (!end || opDate <= end);

      return matchesSearchTerm && matchesStatus && matchesDate;
    });
  };

  const filteredOperacoes = applyFilters(operacoes);

  const handleExportCsv = () => {
    const headers = Object.keys(operacoes[0] || {}).join(',');
    const csv = operacoes.map(row => Object.values(row).join(',')).join('\n');
    const blob = new Blob([headers + '\n' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'operacoes.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleApplyAdvancedFilters = () => {
    setIsFilterDialogOpen(false);
  };

  const Dashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Operações</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalOperacoes || 0}</div>
            <p className="text-xs text-muted-foreground">Operações cadastradas</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {(statistics.receita || 0).toLocaleString('pt-BR')}</div>
            <p className="text-xs text-muted-foreground">Valor total das operações</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Trânsito</CardTitle>
            <Container className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.status?.emTransito || 0}</div>
            <p className="text-xs text-muted-foreground">Operações em andamento</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entregues</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.status?.entregue || 0}</div>
            <p className="text-xs text-muted-foreground">Operações concluídas</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Operações Recentes</CardTitle>
            <CardDescription>Últimas movimentações do sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {operacoes.slice(0, 3).map((op) => (
                <div key={op.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Ship className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="font-medium">{op.cliente}</p>
                      <p className="text-sm text-muted-foreground">{op.container}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="text-xs px-2 py-1" variant={op.status === 'Entregue' ? 'default' : op.status === 'Em Trânsito' ? 'secondary' : 'outline'}>
                      {op.status}
                    </Badge>
                    <p className="text-sm font-medium mt-1">R$ {op.valor.toLocaleString('pt-BR')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status das Operações</CardTitle>
            <CardDescription>Distribuição por status atual</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Entregue</span>
                </div>
                <span className="font-medium">{statistics.status?.entregue || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Em Trânsito</span>
                </div>
                <span className="font-medium">{statistics.status?.emTransito || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span>Aguardando</span>
                </div>
                <span className="font-medium">{statistics.status?.aguardando || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const Operacoes = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestão de Operações</h2>
        <Button onClick={() => setActiveTab('nova')} className="flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          Nova Operação
        </Button>
      </div>

      <div className="flex space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Buscar por cliente, container..."
            className="w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Filtros Avançados</DialogTitle>
              <DialogDescription>
                Selecione os filtros que deseja aplicar na tabela de operações.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status-filtro" className="text-right">
                  Status
                </Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione um status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos</SelectItem>
                    <SelectItem value="Em Trânsito">Em Trânsito</SelectItem>
                    <SelectItem value="Entregue">Entregue</SelectItem>
                    <SelectItem value="Aguardando">Aguardando</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="data-inicio" className="text-right">
                  Data Início
                </Label>
                <Input id="data-inicio" type="date" className="col-span-3" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="data-fim" className="text-right">
                  Data Fim
                </Label>
                <Input id="data-fim" type="date" className="col-span-3" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleApplyAdvancedFilters}>Aplicar Filtros</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button variant="outline" onClick={handleExportCsv}>
          <Download className="h-4 w-4 mr-2" />
          Exportar
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left p-4">Cliente</th>
                  <th className="text-left p-4">Transportadora</th>
                  <th className="text-left p-4">Container</th>
                  <th className="text-left p-4">Tipo</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Valor</th>
                  <th className="text-left p-4">Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredOperacoes.map((op) => (
                  <tr key={op.id} className="border-b hover:bg-muted/50">
                    <td className="p-4 font-medium">{op.cliente}</td>
                    <td className="p-4">{op.transportadora}</td>
                    <td className="p-4 font-mono text-sm">{op.container}</td>
                    <td className="p-4">{op.tipo}</td>
                    <td className="p-4">
                      <Badge className="text-xs px-2 py-1" variant={op.status === 'Entregue' ? 'default' : op.status === 'Em Trânsito' ? 'secondary' : 'outline'}>
                        {op.status}
                      </Badge>
                    </td>
                    <td className="p-4 font-medium">R$ {op.valor.toLocaleString('pt-BR')}</td>
                    <td className="p-4">{new Date(op.data).toLocaleDateString('pt-BR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const NovaOperacao = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Nova Operação</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>Dados da Operação</CardTitle>
          <CardDescription>Preencha os dados para criar uma nova operação logística</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateOperacao} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cliente">Cliente</Label>
                <Input 
                  id="cliente" 
                  placeholder="Nome do cliente" 
                  value={novaOperacaoForm.cliente}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, cliente: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transportadora">Transportadora</Label>
                <Input 
                  id="transportadora" 
                  placeholder="Nome da transportadora" 
                  value={novaOperacaoForm.transportadora}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, transportadora: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="container">Container</Label>
                <Input 
                  id="container" 
                  placeholder="Número do container" 
                  value={novaOperacaoForm.container}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, container: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select value={novaOperacaoForm.tipo} onValueChange={(value) => setNovaOperacaoForm({ ...novaOperacaoForm, tipo: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Importação">Importação</SelectItem>
                    <SelectItem value="Exportação">Exportação</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="valor">Valor</Label>
                <Input 
                  id="valor" 
                  type="number" 
                  placeholder="Valor da operação" 
                  value={novaOperacaoForm.valor}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, valor: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data">Data</Label>
                <Input 
                  id="data" 
                  type="date" 
                  value={novaOperacaoForm.data}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, data: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="origem">Origem</Label>
                <Input 
                  id="origem" 
                  placeholder="Local de origem" 
                  value={novaOperacaoForm.origem}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, origem: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destino">Destino</Label>
                <Input 
                  id="destino" 
                  placeholder="Local de destino" 
                  value={novaOperacaoForm.destino}
                  onChange={(e) => setNovaOperacaoForm({ ...novaOperacaoForm, destino: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={novaOperacaoForm.status} onValueChange={(value) => setNovaOperacaoForm({ ...novaOperacaoForm, status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aguardando">Aguardando</SelectItem>
                  <SelectItem value="Em Trânsito">Em Trânsito</SelectItem>
                  <SelectItem value="Entregue">Entregue</SelectItem>
                  <SelectItem value="Cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Criar Operação</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );

  const Login = () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">Login</CardTitle>
          <CardDescription className="text-center">
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@email.com" 
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input 
                id="password" 
                type="password" 
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full">Entrar</Button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p>Usuários de teste:</p>
            <p>admin@lhlcomex.com / admin123</p>
            <p>usuario@lhlcomex.com / usuario123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <nav className="flex flex-row items-center gap-5 text-sm font-medium sm:w-fit sm:gap-6">
          <a
            href="#"
            className={`flex items-center gap-2 text-lg font-semibold sm:text-base ${activeTab === 'dashboard' ? 'text-foreground' : 'text-muted-foreground transition-colors hover:text-foreground'}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 className="h-5 w-5" />
            Dashboard
          </a>
          <a
            href="#"
            className={`flex items-center gap-2 text-lg font-semibold sm:text-base ${activeTab === 'operacoes' ? 'text-foreground' : 'text-muted-foreground transition-colors hover:text-foreground'}`}
            onClick={() => setActiveTab('operacoes')}
          >
            <Package className="h-5 w-5" />
            Operações
          </a>
          <a
            href="#"
            className={`flex items-center gap-2 text-lg font-semibold sm:text-base ${activeTab === 'nova' ? 'text-foreground' : 'text-muted-foreground transition-colors hover:text-foreground'}`}
            onClick={() => setActiveTab('nova')}
          >
            <Plus className="h-5 w-5" />
            Nova Operação
          </a>
        </nav>
        <div className="relative ml-auto flex-1 md:grow-0">
          <Button variant="outline" size="icon" className="ml-auto flex-shrink-0" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
            <span className="sr-only">Sair</span>
          </Button>
        </div>
      </header>
      <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'operacoes' && <Operacoes />}
          {activeTab === 'nova' && <NovaOperacao />}
        </div>
      </main>
    </div>
  );
}

export default App;


