import { useAuth } from "@/_core/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Calendar, Clock, Users, ArrowLeft, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

const DAYS_OF_WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function BookClasses() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const { data: schedules } = trpc.schedules.getAll.useQuery();
  const utils = trpc.useUtils();

  const bookMutation = trpc.bookings.create.useMutation({
    onSuccess: () => {
      toast.success("Aula agendada com sucesso!");
      utils.bookings.getMy.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao agendar aula");
    }
  });

  const handleBook = (scheduleId: number) => {
    bookMutation.mutate({
      scheduleId,
      bookingDate: selectedDate
    });
  };

  // Get next 7 days
  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  // Filter schedules for selected day of week
  const selectedDayOfWeek = selectedDate.getDay();
  const availableSchedules = schedules?.filter(s => s.schedule.dayOfWeek === selectedDayOfWeek);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-primary/30 bg-card/30 backdrop-blur sticky top-0 z-40">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/dashboard')}
              className="text-primary hover:text-primary/80"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-display font-bold gradient-text">
              AGENDAR AULAS
            </h1>
            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Date Selector */}
        <Card className="p-6 bg-card/50 backdrop-blur border-primary/20 mb-8">
          <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Selecione o Dia
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3">
            {next7Days.map((date, index) => {
              const isSelected = date.toDateString() === selectedDate.toDateString();
              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(date)}
                  className={`p-4 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/20 neon-border'
                      : 'border-primary/20 hover:border-primary/50 bg-background/50'
                  }`}
                >
                  <div className={`text-sm mb-1 ${isSelected ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                    {DAYS_OF_WEEK[date.getDay()]}
                  </div>
                  <div className={`text-2xl font-display font-bold ${isSelected ? 'gradient-text' : ''}`}>
                    {date.getDate()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {date.toLocaleDateString('pt-BR', { month: 'short' })}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Available Classes */}
        <div>
          <h2 className="text-2xl font-display font-bold gradient-text mb-6">
            Aulas Disponíveis - {DAYS_OF_WEEK[selectedDayOfWeek]}
          </h2>

          {availableSchedules && availableSchedules.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableSchedules
                .sort((a, b) => a.schedule.startTime.localeCompare(b.schedule.startTime))
                .map((item) => (
                  <Card 
                    key={item.schedule.id}
                    className="p-6 bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-display font-bold text-foreground mb-1">
                          {item.class?.name}
                        </h3>
                        {item.instructor && (
                          <p className="text-sm text-muted-foreground">
                            com {item.instructor.name}
                          </p>
                        )}
                      </div>
                      <Badge className="bg-primary/20 text-primary border-primary/30 neon-text-sm">
                        {item.schedule.startTime}
                      </Badge>
                    </div>

                    {item.class?.description && (
                      <p className="text-foreground/70 mb-4 text-sm">
                        {item.class.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{item.class?.duration} min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        <span>Máx. {item.class?.maxCapacity}</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleBook(item.schedule.id)}
                      disabled={bookMutation.isPending}
                      className="w-full neon-border bg-primary/10 hover:bg-primary/20 text-primary font-display font-bold"
                    >
                      {bookMutation.isPending ? (
                        "AGENDANDO..."
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5 mr-2" />
                          AGENDAR
                        </>
                      )}
                    </Button>
                  </Card>
                ))}
            </div>
          ) : (
            <Card className="p-12 bg-card/50 backdrop-blur border-primary/20 text-center">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
              <p className="text-xl text-muted-foreground">
                Nenhuma aula disponível para este dia.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Selecione outro dia para ver as aulas disponíveis.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
