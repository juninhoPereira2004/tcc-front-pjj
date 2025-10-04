import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Edit, Trash2, Calendar, MapPin, Activity, Clock } from 'lucide-react';

interface Court {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  todayBookings: number;
  occupancyRate: number;
  sports: string[];
  nextBooking: string | null;
}

const AdminCourts = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Buscar quadras
  useEffect(() => {
    const fetchCourts = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8000/api/quadras'); // ajuste se necessário
        if (!res.ok) throw new Error('Falha ao carregar quadras');
        const data = await res.json();

        setCourts(
          data.map((c: any) => ({
            id: c.id,
            name: c.name,
            location: c.location,
            isActive: c.status,
            todayBookings: c.todayBookings || 0,
            occupancyRate: c.occupancyRate || 0,
            sports: c.sport ? [c.sport] : [],
            nextBooking: c.nextBooking || null
          }))
        );
      } catch (error: any) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        });
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourts();
  }, [toast]);

  const handleDelete = async (courtId: string, courtName: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/quadras/${courtId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover quadra');

      setCourts(prev => prev.filter(c => c.id !== courtId));
      toast({ title: 'Quadra removida!', description: `${courtName} foi removida com sucesso.` });
    } catch (error: any) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    }
  };

  const filteredCourts = courts.filter(court =>
    court.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalBookingsToday = courts.reduce((sum, c) => sum + c.todayBookings, 0);
  const avgOccupancy = courts.filter(c => c.isActive).length
    ? courts.filter(c => c.isActive).reduce((sum, c) => sum + c.occupancyRate, 0) / courts.filter(c => c.isActive).length
    : 0;

  return (
    <div className="min-h-screen bg-dashboard-bg text-dashboard-fg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Gestão de Quadras</h1>
          <p className="text-white/80">Gerencie as quadras esportivas do FITWAY</p>
        </div>
        <Button className="bg-fitway-green hover:bg-fitway-green/90 text-white" onClick={() => navigate('/admin/quadras/novo')}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Quadra
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-dashboard-card border-dashboard-border">
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium text-dashboard-fg">Total de Quadras</CardTitle>
            <MapPin className="h-4 w-4 text-fitway-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{courts.length}</div>
            <p className="text-xs text-white/70">{courts.filter(c => c.isActive).length} ativas</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-border">
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium text-dashboard-fg">Reservas Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-fitway-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{totalBookingsToday}</div>
            <p className="text-xs text-white/70">reservas confirmadas</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-border">
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium text-dashboard-fg">Ocupação Média</CardTitle>
            <Activity className="h-4 w-4 text-fitway-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{Math.round(avgOccupancy)}%</div>
            <p className="text-xs text-white/70">taxa de ocupação</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-border">
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium text-dashboard-fg">Próxima Reserva</CardTitle>
            <Clock className="h-4 w-4 text-fitway-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{courts[0]?.nextBooking || '-'}</div>
            <p className="text-xs text-white/70">{courts[0]?.name || '-'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-white/50" />
          <Input
            placeholder="Buscar quadras..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 bg-dashboard-card border-dashboard-border text-white placeholder:text-white/50"
          />
        </div>
      </div>

      {/* Courts List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <p className="text-white">Carregando quadras...</p>
        ) : (
          filteredCourts.map(court => (
            <Card key={court.id} className="bg-dashboard-card border-dashboard-border">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-white text-xl">{court.name}</CardTitle>
                    <p className="text-white/60 mt-1">{court.location}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={court.isActive ? 'default' : 'secondary'} className={court.isActive ? 'bg-fitway-green text-white' : ''}>
                        {court.isActive ? 'Ativa' : 'Inativa'}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="border-dashboard-border text-white hover:bg-dashboard-border"
                      onClick={() => navigate(`/admin/quadras/editar/${court.id}`)}>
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
                            Deseja realmente remover a quadra <span className="font-semibold text-white">{court.name}</span>?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-dashboard-border border-dashboard-border text-white hover:bg-dashboard-border/80">
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction className="bg-red-500 hover:bg-red-600 text-white"
                            onClick={() => handleDelete(court.id, court.name)}>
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
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-white/70 text-sm">Reservas hoje:</span>
                      <p className="text-white font-medium">{court.todayBookings}</p>
                    </div>
                    <div>
                      <span className="text-white/70 text-sm">Ocupação:</span>
                      <p className="text-white font-medium">{court.occupancyRate}%</p>
                    </div>
                  </div>

                  <div className="w-full bg-dashboard-bg rounded-full h-2">
                    <div className="bg-fitway-green h-2 rounded-full transition-all duration-300" style={{ width: `${court.occupancyRate}%` }} />
                  </div>

                  <div>
                    <span className="text-white/70 text-sm block mb-2">Esportes disponíveis:</span>
                    <div className="flex flex-wrap gap-1">
                      {court.sports.map((sport, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs border-fitway-green/50 text-fitway-green">
                          {sport}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {court.nextBooking && (
                    <div className="pt-4 border-t border-dashboard-border">
                      <span className="text-white/70 text-sm">Próxima reserva:</span>
                      <p className="text-white font-medium">{court.nextBooking}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminCourts;
