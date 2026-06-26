import { useAuth } from "@/_core/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { 
  Users, Calendar, Dumbbell, Activity, TrendingUp,
  LogOut, Settings, UserPlus, CalendarPlus, Plus
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const { data: students } = trpc.students.getAll.useQuery();
  const { data: todayCheckIns } = trpc.checkIns.getToday.useQuery();
  const { data: classes } = trpc.classes.getAll.useQuery();
  const { data: exercises } = trpc.exercises.getAll.useQuery();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      logout();
      setLocation('/');
    } catch (error) {
      toast.error("Erro ao fazer logout");
    }
  };

  const activeStudents = students?.filter(s => s.student.planStatus === 'active').length || 0;
  const totalStudents = students?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-primary/30 bg-card/30 backdrop-blur sticky top-0 z-40">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-primary neon-text-sm" />
              <div>
                <span className="text-2xl font-display font-bold gradient-text">
                  ADMIN PANEL
                </span>
                <p className="text-xs text-muted-foreground">Fitness Academy</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm text-muted-foreground">Administrador</p>
                <p className="font-display font-bold text-primary">{user?.name}</p>
              </div>
              <Button 
                variant="outline" 
                size="icon"
                onClick={handleLogout}
                className="neon-border border-primary/30 hover:border-primary"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Button 
            onClick={() => setLocation('/admin/alunos')}
            className="h-auto py-4 neon-border bg-primary/10 hover:bg-primary/20 text-primary font-display font-bold justify-start"
          >
            <UserPlus className="w-5 h-5 mr-3" />
            Gerenciar Alunos
          </Button>
          <Button 
            onClick={() => setLocation('/admin/aulas')}
            className="h-auto py-4 neon-border bg-secondary/10 hover:bg-secondary/20 text-secondary font-display font-bold justify-start"
          >
            <CalendarPlus className="w-5 h-5 mr-3" />
            Gerenciar Aulas
          </Button>
          <Button 
            onClick={() => setLocation('/admin/exercicios')}
            className="h-auto py-4 neon-border bg-accent/10 hover:bg-accent/20 text-accent font-display font-bold justify-start"
          >
            <Plus className="w-5 h-5 mr-3" />
            Adicionar Exercício
          </Button>
          <Button 
            onClick={() => toast.info("Configurações em breve")}
            className="h-auto py-4 neon-border bg-muted/10 hover:bg-muted/20 text-foreground font-display font-bold justify-start"
          >
            <Settings className="w-5 h-5 mr-3" />
            Configurações
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg neon-border">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-display font-black gradient-text mb-1">
              {totalStudents}
            </div>
            <div className="text-sm text-muted-foreground">Total de Alunos</div>
            <div className="text-xs text-primary mt-2">
              {activeStudents} ativos
            </div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-secondary/10 rounded-lg neon-border">
                <Activity className="w-6 h-6 text-secondary" />
              </div>
            </div>
            <div className="text-3xl font-display font-black text-secondary neon-text-sm mb-1">
              {todayCheckIns?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Check-ins Hoje</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-accent/10 rounded-lg neon-border">
                <Calendar className="w-6 h-6 text-accent" />
              </div>
            </div>
            <div className="text-3xl font-display font-black text-accent neon-text-sm mb-1">
              {classes?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Aulas Ativas</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg neon-border">
                <Dumbbell className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="text-3xl font-display font-black gradient-text mb-1">
              {exercises?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Exercícios</div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Check-ins */}
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Activity className="w-6 h-6 text-primary neon-text-sm" />
                <h2 className="text-2xl font-display font-bold gradient-text">
                  Check-ins Hoje
                </h2>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/admin/frequencia')}
                className="text-primary hover:text-primary/80"
              >
                Ver Todos
              </Button>
            </div>

            {todayCheckIns && todayCheckIns.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {todayCheckIns.slice(0, 10).map((item) => (
                  <div 
                    key={item.checkIn.id}
                    className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-primary/10"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{item.user?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(item.checkIn.checkInTime).toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum check-in hoje.</p>
              </div>
            )}
          </Card>

          {/* Recent Students */}
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-secondary neon-text-sm" />
                <h2 className="text-2xl font-display font-bold text-secondary neon-text-sm">
                  Alunos Recentes
                </h2>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/admin/alunos')}
                className="text-secondary hover:text-secondary/80"
              >
                Ver Todos
              </Button>
            </div>

            {students && students.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {students.slice(0, 10).map((item) => (
                  <div 
                    key={item.student.id}
                    className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-secondary/10"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <p className="font-medium">{item.user?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.plan?.name || "Sem plano"}
                        </p>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded ${
                      item.student.planStatus === 'active' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {item.student.planStatus === 'active' ? 'Ativo' : 'Inativo'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum aluno cadastrado.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
