import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Edit, Trash2, Users, Calendar, DollarSign, Star } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: number;
  subscribers: number;
  status: 'active' | 'inactive';
  benefits: string[];
  futureBookingsLimit: number;
  includedClasses: number;
}

const AdminPlans = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Buscar planos do backend
  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8000/api/plano'); // ajuste a porta do Laravel
        if (!res.ok) throw new Error('Falha ao carregar planos');
        const data = await res.json();
setPlans(
  data.map((p: any) => ({
    ...p,
    price: Number(p.price),       // <- converte para número
    subscribers: p.subscribers || 0,
    futureBookingsLimit: p.futureBookingsLimit ?? 0,
    includedClasses: p.includedClasses ?? 0,
    status: p.status === true || p.status === 1 ? 'active' : 'inactive'
  }))
);

      } catch (error: any) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, [toast]);

  // Deletar plano
  const handleDelete = async (planId: string, planName: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/plano/${planId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Falha ao remover plano');

      // Remove do estado
      setPlans(prev => prev.filter(p => p.id !== planId));

      toast({
        title: "Plano removido!",
        description: `${planName} foi removido com sucesso.`,
      });
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  // Filtrar planos pela busca
  const filteredPlans = plans.filter(plan => 
    plan.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = plans
    .filter(plan => plan.status === 'active')
    .reduce((sum, plan) => sum + (plan.price * plan.subscribers), 0);

  const totalActivePlans = plans.filter(p => p.status === 'active').length;
  const totalSubscribers = plans.reduce((sum, p) => sum + p.subscribers, 0);
  const popularPlan = plans.reduce((prev, curr) => (curr.subscribers > prev.subscribers ? curr : prev), { subscribers: 0 } as Plan);

  return (
    <div className="min-h-screen bg-dashboard-bg text-dashboard-fg">
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestão de Planos</h1>
            <p className="text-white/80">Gerencie os planos de assinatura do FITWAY</p>
          </div>
          <Button className="bg-fitway-green hover:bg-fitway-green/90 text-white" onClick={() => navigate('/admin/planos/novo')}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Plano
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-dashboard-card border-dashboard-border">
            <CardHeader className="flex justify-between pb-2">
              <CardTitle className="text-sm font-medium text-dashboard-fg">Total de Planos</CardTitle>
              <Star className="h-4 w-4 text-fitway-green" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{plans.length}</div>
              <p className="text-xs text-white/70">{totalActivePlans} ativos</p>
            </CardContent>
          </Card>

          <Card className="bg-dashboard-card border-dashboard-border">
            <CardHeader className="flex justify-between pb-2">
              <CardTitle className="text-sm font-medium text-dashboard-fg">Assinantes</CardTitle>
              <Users className="h-4 w-4 text-fitway-green" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalSubscribers}</div>
              <p className="text-xs text-white/70">total de assinantes</p>
            </CardContent>
          </Card>

          <Card className="bg-dashboard-card border-dashboard-border">
            <CardHeader className="flex justify-between pb-2">
              <CardTitle className="text-sm font-medium text-dashboard-fg">Receita Mensal</CardTitle>
              <DollarSign className="h-4 w-4 text-fitway-green" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-white/70">receita recorrente</p>
            </CardContent>
          </Card>

          <Card className="bg-dashboard-card border-dashboard-border">
            <CardHeader className="flex justify-between pb-2">
              <CardTitle className="text-sm font-medium text-dashboard-fg">Plano Popular</CardTitle>
              <Calendar className="h-4 w-4 text-fitway-green" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{popularPlan?.name || '-'}</div>
              <p className="text-xs text-white/70">{popularPlan?.subscribers || 0} assinantes</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-white/50" />
            <Input
              placeholder="Buscar planos..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 bg-dashboard-card border-dashboard-border text-white placeholder:text-white/50"
            />
          </div>
        </div>

        {/* Plans List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPlans.map(plan => (
            <Card key={plan.id} className="bg-dashboard-card border-dashboard-border">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-white text-xl">{plan.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-2xl font-bold text-fitway-green">
                        R$ {plan.price.toFixed(2)}
                      </span>
                      <span className="text-white/60">/mês</span>
           <Badge 
  className={`px-2 py-1 text-xs font-semibold rounded-full ${
    plan.status === 'active' 
      ? 'bg-fitway-green text-white' 
      : 'bg-red-500 text-white'
  }`}
>
  {plan.status === 'active' ? 'Ativo' : 'Inativo'}
</Badge>

                    </div>
                  </div>
                  <div className="flex gap-2">
                <Button 
  size="sm" 
  variant="outline" 
  className="border-dashboard-border text-white hover:bg-dashboard-border"
  onClick={() => navigate(`/admin/planos/editar/${plan.id}`)}
>
  <Edit className="h-4 w-4" />
</Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-dashboard-card border-dashboard-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-white">Confirmar exclusão</AlertDialogTitle>
                          <AlertDialogDescription className="text-white/70">
                            Deseja realmente remover o plano <span className="font-semibold text-white">{plan.name}</span>? 
                            Esta ação não pode ser desfeita e afetará todos os assinantes.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-dashboard-border border-dashboard-border text-white hover:bg-dashboard-border/80">
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction 
                            className="bg-red-500 hover:bg-red-600 text-white"
                            onClick={() => handleDelete(plan.id, plan.name)}
                          >
                            Remover
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Assinantes:</span>
                    <span className="text-white font-medium">{plan.subscribers}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Receita mensal:</span>
                    <span className="text-white font-medium">
                      R$ {(plan.price * plan.subscribers).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div>
                    <span className="text-white/70 text-sm block mb-2">Benefícios:</span>
                    <div className="flex flex-wrap gap-1">
                      {plan.benefits.map((benefit, index) => (
                        <Badge key={index} variant="outline" className="text-xs border-fitway-green/50 text-fitway-green">
                          {benefit}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-dashboard-border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-white/70">Reservas futuras:</span>
                        <p className="text-white font-medium">
                          {plan.futureBookingsLimit === -1 ? 'Ilimitadas' : plan.futureBookingsLimit}
                        </p>
                      </div>
                      <div>
                        <span className="text-white/70">Aulas/mês:</span>
                        <p className="text-white font-medium">
                          {plan.includedClasses === -1 ? 'Ilimitadas' : plan.includedClasses}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPlans;
