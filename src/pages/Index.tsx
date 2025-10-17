import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Scale, Users, Trophy, Zap } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <Scale className="h-20 w-20 mx-auto mb-6 text-primary" />
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            DebateAI
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Where Arguments Meet Artificial Intelligence
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => navigate("/auth")}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/lobby")}>
              Browse Debates
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6">
            <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Real-Time Debates</h3>
            <p className="text-muted-foreground">
              Engage in structured 1-on-1 or team debates with live opponents
            </p>
          </div>
          <div className="text-center p-6">
            <Zap className="h-12 w-12 mx-auto mb-4 text-accent" />
            <h3 className="text-lg font-semibold mb-2">AI Judgment</h3>
            <p className="text-muted-foreground">
              Get unbiased, automated evaluations from advanced AI judges
            </p>
          </div>
          <div className="text-center p-6">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Fair Scoring</h3>
            <p className="text-muted-foreground">
              Transparent scoring based on logic, evidence, and persuasiveness
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
