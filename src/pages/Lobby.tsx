import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Scale, Plus, LogOut, Users, Clock } from "lucide-react";
import CreateDebateDialog from "@/components/CreateDebateDialog";

interface Debate {
  id: string;
  topic: string;
  format: string;
  status: string;
  created_at: string;
  participants: number;
}

const Lobby = () => {
  const [debates, setDebates] = useState<Debate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
    loadDebates();

    const channel = supabase
      .channel("debates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "debates" },
        () => loadDebates()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const loadDebates = async () => {
    try {
      const { data, error } = await supabase
        .from("debates")
        .select(`
          *,
          debate_participants(count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const debatesWithCounts = data.map((debate) => ({
        ...debate,
        participants: debate.debate_participants?.[0]?.count || 0,
      }));

      setDebates(debatesWithCounts);
    } catch (error: any) {
      toast({
        title: "Error loading debates",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const joinDebate = (debateId: string) => {
    navigate(`/debate/${debateId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Scale className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">DebateAI</h1>
                <p className="text-sm text-muted-foreground">AI-Judged Debates</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="ghost" size="sm">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Active Debates</h2>
            <p className="text-muted-foreground">
              Join a debate or create your own
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} size="lg">
            <Plus className="h-5 w-5 mr-2" />
            Create Debate
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading debates...</p>
          </div>
        ) : debates.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Scale className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No debates yet</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to create a debate!
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                Create Your First Debate
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {debates.map((debate) => (
              <Card
                key={debate.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => joinDebate(debate.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge
                      variant={
                        debate.status === "waiting"
                          ? "secondary"
                          : debate.status === "active"
                          ? "default"
                          : "outline"
                      }
                    >
                      {debate.status}
                    </Badge>
                    <Badge variant="outline">{debate.format}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2">{debate.topic}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{debate.participants}/2</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{new Date(debate.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <CreateDebateDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onDebateCreated={(debateId) => {
          setShowCreateDialog(false);
          navigate(`/debate/${debateId}`);
        }}
      />
    </div>
  );
};

export default Lobby;
