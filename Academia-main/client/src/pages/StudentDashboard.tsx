import { useAuth } from "@/_core/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { 
  Activity, Calendar, Dumbbell, TrendingUp, Clock, 
  CheckCircle, AlertCircle, LogOut, User
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const { data: student } = trpc.students.getCurrent.useQuery();
  const { data: checkIns } = trpc.checkIns.getMy.useQuery();
  const { data: bookings } = trpc.bookings.getMy.useQuery();
  const { data: workouts } = trpc.workouts.getMy.useQuery();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      logout();
      setLocation('/');
    } catch (error) {
      toast.error("Erro ao fazer logout");
    }
  };

  const handleCheckIn = trpc.checkIns.create.useMutation({
    onSuccess: () => {
      toast.success("Check-in realizado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao realizar check-in");
    }
  });

  // Calculate stats
  const thisMonthCheckIns = checkIns?.filter(ci => {
    const checkInDate = new Date(ci.checkInTime);
    const now = new Date();
    return checkInDate.getMonth() === now.getMonth() && 
           checkInDate.getFullYear() === now.getFullYear();
  }).length || 0;

  const upcomingBookings = bookings?.filter(b => 
    b.booking.status === 'confirmed' && 
    new Date(b.booking.bookingDate) > new Date()
  ).length || 0;

  const planDaysLeft = student?.planEndDate 
    ? Math.ceil((new Date(student.planEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const isPlanExpiring = planDaysLeft > 0 && planDaysLeft <= 7;
  const isPlanExpired = planDaysLeft <= 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-primary/30 bg-card/30 backdrop-blur sticky top-0 z-40">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-primary neon-text-sm" />
              <span className="text-2xl font-display font-bold gradient-text">
                FITNESS ACADEMY
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm text-muted-foreground">Bem-vindo,</p>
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
        <div className="mb-8">
          <Button 
            onClick={() => handleCheckIn.mutate()}
            disabled={handleCheckIn.isPending}
            className="neon-glow bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold"
            size="lg"
          >
            <Activity className="w-5 h-5 mr-2" />
            {handleCheckIn.isPending ? "REGISTRANDO..." : "FAZER CHECK-IN"}
          </Button>
        </div>

        {/* Plan Status Alert */}
        {student && (isPlanExpiring || isPlanExpired) && (
          <Card className={`p-4 mb-8 border-2 ${
            isPlanExpired 
              ? 'bg-destructive/10 border-destructive' 
              : 'bg-warning/10 border-warning'
          }`}>
            <div className="flex items-start gap-3">
              <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                isPlanExpired ? 'text-destructive' : 'text-warning'
              }`} />
              <div>
                <h3 className="font-display font-bold mb-1">
                  {isPlanExpired ? 'Plano Expirado' : 'Plano Expirando em Breve'}
                </h3>
                <p className="text-sm text-foreground/70">
                  {isPlanExpired 
                    ? 'Seu plano expirou. Entre em contato para renovar.' 
                    : `Seu plano expira em ${planDaysLeft} dias. Renove para continuar aproveitando todos os benefícios.`
                  }
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg neon-border">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-display font-black gradient-text mb-1">
              {thisMonthCheckIns}
            </div>
            <div className="text-sm text-muted-foreground">Check-ins este mês</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-secondary/10 rounded-lg neon-border">
                <Calendar className="w-6 h-6 text-secondary" />
              </div>
            </div>
            <div className="text-3xl font-display font-black text-secondary neon-text-sm mb-1">
              {upcomingBookings}
            </div>
            <div className="text-sm text-muted-foreground">Aulas agendadas</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-accent/10 rounded-lg neon-border">
                <Dumbbell className="w-6 h-6 text-accent" />
              </div>
            </div>
            <div className="text-3xl font-display font-black text-accent neon-text-sm mb-1">
              {workouts?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Treinos ativos</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg neon-border">
                <Clock className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className={`text-3xl font-display font-black mb-1 ${
              isPlanExpired ? 'text-destructive' : 
              isPlanExpiring ? 'text-warning' : 
              'gradient-text'
            }`}>
              {planDaysLeft > 0 ? planDaysLeft : 0}
            </div>
            <div className="text-sm text-muted-foreground">Dias restantes</div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* My Workouts */}
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center gap-3 mb-6">
              <Dumbbell className="w-6 h-6 text-primary neon-text-sm" />
              <h2 className="text-2xl font-display font-bold gradient-text">
                Meus Treinos
              </h2>
            </div>

            {workouts && workouts.length > 0 ? (
              <div className="space-y-4">
                {workouts.map((workout) => (
                  <div 
                    key={workout.id}
                    className="p-4 bg-background/50 rounded-lg border border-primary/20 hover:border-primary/50 transition-all cursor-pointer"
                    onClick={() => setLocation(`/treino/${workout.id}`)}
                  >
                    <h3 className="font-display font-bold text-lg mb-1">
                      {workout.name}
                    </h3>
                    {workout.description && (
                      <p className="text-sm text-foreground/70">
                        {workout.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum treino ativo no momento.</p>
              </div>
            )}
          </Card>

          {/* Upcoming Classes */}
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-secondary neon-text-sm" />
              <h2 className="text-2xl font-display font-bold text-secondary neon-text-sm">
                Próximas Aulas
              </h2>
            </div>

            {bookings && bookings.filter(b => b.booking.status === 'confirmed' && new Date(b.booking.bookingDate) > new Date()).length > 0 ? (
              <div className="space-y-4">
                {bookings
                  .filter(b => b.booking.status === 'confirmed' && new Date(b.booking.bookingDate) > new Date())
                  .slice(0, 5)
                  .map((booking) => (
                    <div 
                      key={booking.booking.id}
                      className="p-4 bg-background/50 rounded-lg border border-secondary/20"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-display font-bold mb-1">
                            {booking.class?.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {new Date(booking.booking.bookingDate).toLocaleDateString('pt-BR')} às {booking.schedule?.startTime}
                          </p>
                        </div>
                        <CheckCircle className="w-5 h-5 text-secondary" />
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="mb-4">Nenhuma aula agendada.</p>
                <Button 
                  variant="outline"
                  className="neon-border border-secondary text-secondary"
                  onClick={() => setLocation('/agendar')}
                >
                  Agendar Aula
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Recent Check-ins */}
        <Card className="p-6 bg-card/50 backdrop-blur border-primary/20 mt-8">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-6 h-6 text-primary neon-text-sm" />
            <h2 className="text-2xl font-display font-bold gradient-text">
              Histórico de Frequência
            </h2>
          </div>

          {checkIns && checkIns.length > 0 ? (
            <div className="space-y-3">
              {checkIns.slice(0, 10).map((checkIn) => (
                <div 
                  key={checkIn.id}
                  className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-primary/10"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">
                        {new Date(checkIn.checkInTime).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(checkIn.checkInTime).toLocaleTimeString('pt-BR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                  {checkIn.checkOutTime && (
                    <p className="text-sm text-muted-foreground">
                      Saída: {new Date(checkIn.checkOutTime).toLocaleTimeString('pt-BR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Nenhum check-in registrado ainda.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
