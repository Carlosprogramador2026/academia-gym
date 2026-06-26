import PublicNav from "@/components/PublicNav";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { MapView } from "@/components/Map";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const submitMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      toast.success("Mensagem enviada com sucesso! Entraremos em contato em breve.");
      setFormData({ name: "", email: "", phone: "", message: "" });
    },
    onError: (error) => {
      toast.error("Erro ao enviar mensagem. Tente novamente.");
      console.error(error);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <div className="pt-32 pb-20">
        <div className="container">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-black mb-4">
              <span className="gradient-text neon-text">ENTRE EM</span>
              <br />
              <span className="text-secondary neon-text-sm">CONTATO</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tem alguma dúvida? Estamos aqui para ajudar. 
              Entre em contato conosco e responderemos o mais rápido possível.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg neon-border">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg mb-1">Endereço</h3>
                    <p className="text-foreground/70">
                      Av. Tecnologia, 1000<br />
                      Centro - São Paulo, SP<br />
                      CEP: 01000-000
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg neon-border">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg mb-1">Telefone</h3>
                    <p className="text-foreground/70">
                      (11) 9999-9999<br />
                      (11) 8888-8888
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg neon-border">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg mb-1">Email</h3>
                    <p className="text-foreground/70">
                      contato@fitnessacademy.com<br />
                      suporte@fitnessacademy.com
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
                <h3 className="font-display font-bold text-lg mb-3">Horário de Funcionamento</h3>
                <div className="space-y-2 text-foreground/70">
                  <div className="flex justify-between">
                    <span>Segunda a Sexta:</span>
                    <span className="text-primary">06:00 - 22:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sábado:</span>
                    <span className="text-primary">08:00 - 18:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Domingo:</span>
                    <span className="text-primary">09:00 - 14:00</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Contact Form */}
            <Card className="p-8 bg-card/50 backdrop-blur border-primary/20">
              <h2 className="text-2xl font-display font-bold gradient-text mb-6">
                Envie sua Mensagem
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Nome *</label>
                  <Input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-background/50 border-primary/30 focus:border-primary"
                    placeholder="Seu nome completo"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <Input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-background/50 border-primary/30 focus:border-primary"
                    placeholder="seu@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Telefone</label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-background/50 border-primary/30 focus:border-primary"
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Mensagem *</label>
                  <Textarea
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="bg-background/50 border-primary/30 focus:border-primary min-h-[150px]"
                    placeholder="Como podemos ajudar?"
                  />
                </div>

                <Button 
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="w-full neon-glow bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold"
                  size="lg"
                >
                  {submitMutation.isPending ? (
                    "Enviando..."
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      ENVIAR MENSAGEM
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </div>

          {/* Map Section */}
          <div className="mt-12">
            <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="w-6 h-6 text-primary neon-text-sm" />
                <h2 className="text-2xl font-display font-bold gradient-text">
                  Nossa Localização
                </h2>
              </div>
              <div className="h-96 rounded-lg overflow-hidden border border-primary/20">
                <MapView
                  initialCenter={{ lat: -23.5505, lng: -46.6333 }}
                  initialZoom={15}
                  onMapReady={(map: any) => {
                    // Fitness Academy location
                    const gymLocation = { lat: -23.5505, lng: -46.6333 };
                    
                    // Add marker using Advanced Marker
                    new google.maps.marker.AdvancedMarkerElement({
                      position: gymLocation,
                      map: map,
                      title: "Fitness Academy",
                    });
                  }}
                />
              </div>
              <div className="mt-4 text-center">
                <a 
                  href="https://www.google.com/maps/search/academia+fitness/@-23.5505,-46.6333,15z" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 font-medium inline-flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Abrir no Google Maps
                </a>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
