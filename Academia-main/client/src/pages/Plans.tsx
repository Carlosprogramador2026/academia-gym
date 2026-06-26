import PublicNav from "@/components/PublicNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Check, Zap } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Plans() {
  const { data: plans, isLoading } = trpc.plans.getAll.useQuery();

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <div className="pt-32 pb-20">
        <div className="container">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-black mb-4">
              <span className="gradient-text neon-text">ESCOLHA SEU</span>
              <br />
              <span className="text-secondary neon-text-sm">PLANO IDEAL</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Planos flexíveis para todos os objetivos. Sem taxas escondidas, sem contratos longos.
            </p>
          </div>

          {/* Plans Grid */}
          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-8 bg-card/50 backdrop-blur border-primary/20 animate-pulse">
                  <div className="h-8 bg-primary/20 rounded mb-4"></div>
                  <div className="h-12 bg-primary/20 rounded mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-primary/20 rounded"></div>
                    <div className="h-4 bg-primary/20 rounded"></div>
                    <div className="h-4 bg-primary/20 rounded"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {plans?.map((plan, index) => {
                const features = plan.features ? JSON.parse(plan.features) : [];
                const isPopular = index === 1; // Middle plan is popular

                return (
                  <Card 
                    key={plan.id} 
                    className={`relative p-8 bg-card/50 backdrop-blur transition-all hover:scale-105 ${
                      isPopular 
                        ? 'border-primary neon-border' 
                        : 'border-primary/20 hover:border-primary/50'
                    }`}
                  >
                    {isPopular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                        <div className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1 rounded-full neon-glow">
                          <Zap className="w-4 h-4" />
                          <span className="text-sm font-display font-bold">MAIS POPULAR</span>
                        </div>
                      </div>
                    )}

                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-display font-bold text-foreground mb-2">
                        {plan.name}
                      </h3>
                      <div className="flex items-baseline justify-center gap-2">
                        <span className="text-5xl font-display font-black gradient-text neon-text-sm">
                          R$ {parseFloat(plan.price).toFixed(0)}
                        </span>
                        <span className="text-muted-foreground">
                          /{plan.durationDays} dias
                        </span>
                      </div>
                    </div>

                    {plan.description && (
                      <p className="text-center text-muted-foreground mb-6">
                        {plan.description}
                      </p>
                    )}

                    <div className="space-y-3 mb-8">
                      {features.map((feature: string, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <span className="text-foreground/80">{feature}</span>
                        </div>
                      ))}
                      {plan.maxClassesPerWeek && (
                        <div className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <span className="text-foreground/80">
                            Até {plan.maxClassesPerWeek} aulas por semana
                          </span>
                        </div>
                      )}
                    </div>

                    <a href={getLoginUrl()}>
                      <Button 
                        className={`w-full font-display font-bold ${
                          isPopular
                            ? 'neon-glow bg-primary hover:bg-primary/90 text-primary-foreground'
                            : 'neon-border bg-primary/10 hover:bg-primary/20 text-primary'
                        }`}
                        size="lg"
                      >
                        COMEÇAR AGORA
                      </Button>
                    </a>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Additional Info */}
          <div className="mt-16 text-center">
            <div className="inline-block relative hud-corners p-8 bg-card/50 backdrop-blur border border-primary/30">
              <h3 className="text-2xl font-display font-bold gradient-text mb-4">
                TODOS OS PLANOS INCLUEM
              </h3>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div>
                  <Check className="w-5 h-5 text-primary mb-2" />
                  <p className="text-foreground/80">Acesso total aos equipamentos</p>
                </div>
                <div>
                  <Check className="w-5 h-5 text-primary mb-2" />
                  <p className="text-foreground/80">Avaliação física inicial</p>
                </div>
                <div>
                  <Check className="w-5 h-5 text-primary mb-2" />
                  <p className="text-foreground/80">App de acompanhamento</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
