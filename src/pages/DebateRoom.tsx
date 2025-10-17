import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Send, Trophy } from "lucide-react";
import ArgumentBubble from "@/components/ArgumentBubble";
import JudgmentDisplay from "@/components/JudgmentDisplay";

interface DebateArgument {
  id: string;
  content: string;
  side: string;
  round_number: number;
  created_at: string;
  profiles: {
    username: string;
  };
}

const DebateRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [debate, setDebate] = useState<any>(null);
  const [debateArguments, setDebateArguments] = useState<DebateArgument[]>([]);
  const [newArgument, setNewArgument] = useState("");
  const [userSide, setUserSide] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [judgment, setJudgment] = useState<any>(null);
  const [requestingJudgment, setRequestingJudgment] = useState(false);

  useEffect(() => {
    if (id) {
      loadDebateData();
      subscribeToUpdates();
    }
  }, [id]);

  const loadDebateData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: debateData, error: debateError } = await supabase
        .from("debates")
        .select("*")
        .eq("id", id)
        .single();

      if (debateError) throw debateError;
      setDebate(debateData);

      const { data: participantData } = await supabase
        .from("debate_participants")
        .select("side")
        .eq("debate_id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (participantData) {
        setUserSide(participantData.side);
      }

      const { data: argumentsData, error: argsError } = await supabase
        .from("arguments")
        .select(`
          *,
          profiles(username)
        `)
        .eq("debate_id", id)
        .order("created_at", { ascending: true });

      if (argsError) throw argsError;
      setDebateArguments(argumentsData || []);

      const { data: judgmentData } = await supabase
        .from("ai_judgments")
        .select("*")
        .eq("debate_id", id)
        .maybeSingle();

      if (judgmentData) {
        setJudgment(judgmentData);
      }
    } catch (error: any) {
      toast({
        title: "Error loading debate",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribeToUpdates = () => {
    const argsChannel = supabase
      .channel(`arguments:${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "arguments",
          filter: `debate_id=eq.${id}`,
        },
        () => loadDebateData()
      )
      .subscribe();

    const judgmentChannel = supabase
      .channel(`judgments:${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "ai_judgments",
          filter: `debate_id=eq.${id}`,
        },
        () => loadDebateData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(argsChannel);
      supabase.removeChannel(judgmentChannel);
    };
  };

  const handleJoinSide = async (side: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from("debate_participants").insert({
        debate_id: id!,
        user_id: user.id,
        side: side as any,
      });

      if (error) throw error;

      setUserSide(side);
      
      if (debate.status === "waiting") {
        await supabase
          .from("debates")
          .update({ status: "active", started_at: new Date().toISOString() })
          .eq("id", id);
      }

      toast({ title: `Joined as ${side === "side_a" ? "Side A" : "Side B"}!` });
    } catch (error: any) {
      toast({
        title: "Error joining debate",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSubmitArgument = async () => {
    if (!newArgument.trim() || !userSide) return;

    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const sideArguments = debateArguments.filter((arg) => arg.side === userSide);
      const roundNumber = sideArguments.length + 1;

      const { error } = await supabase.from("arguments").insert({
        debate_id: id!,
        user_id: user.id,
        side: userSide as any,
        content: newArgument,
        round_number: roundNumber,
      });

      if (error) throw error;

      setNewArgument("");
      toast({ title: "Argument submitted!" });
    } catch (error: any) {
      toast({
        title: "Error submitting argument",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestJudgment = async () => {
    setRequestingJudgment(true);
    try {
      const { error } = await supabase.functions.invoke("judge-debate", {
        body: { debateId: id },
      });

      if (error) throw error;

      toast({ title: "AI Judge is evaluating..." });
    } catch (error: any) {
      toast({
        title: "Error requesting judgment",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setRequestingJudgment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading debate...</p>
      </div>
    );
  }

  if (!debate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Debate not found</p>
      </div>
    );
  }

  const sideAArgs = debateArguments.filter((arg) => arg.side === "side_a");
  const sideBArgs = debateArguments.filter((arg) => arg.side === "side_b");
  const canSubmit = userSide && debate.status === "active" && !judgment;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b bg-card/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/lobby")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Lobby
            </Button>
            <Badge>{debate.status}</Badge>
          </div>
          <div className="mt-4">
            <h1 className="text-2xl font-bold mb-2">{debate.topic}</h1>
            {debate.description && (
              <p className="text-muted-foreground">{debate.description}</p>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!userSide && debate.status !== "completed" ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Choose Your Side</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Button
                onClick={() => handleJoinSide("side_a")}
                className="flex-1"
                style={{ backgroundColor: "hsl(var(--side-a))" }}
              >
                Join Side A
              </Button>
              <Button
                onClick={() => handleJoinSide("side_b")}
                className="flex-1"
                style={{ backgroundColor: "hsl(var(--side-b))" }}
              >
                Join Side B
              </Button>
              <Button
                onClick={() => handleJoinSide("observer")}
                variant="outline"
                className="flex-1"
              >
                Watch as Observer
              </Button>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-side-a">Side A</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sideAArgs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No arguments yet
                </p>
              ) : (
                sideAArgs.map((arg) => (
                  <ArgumentBubble key={arg.id} argument={arg} side="side_a" />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-side-b">Side B</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sideBArgs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No arguments yet
                </p>
              ) : (
                sideBArgs.map((arg) => (
                  <ArgumentBubble key={arg.id} argument={arg} side="side_b" />
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {judgment ? (
          <JudgmentDisplay judgment={judgment} />
        ) : (
          <>
            {canSubmit && (
              <Card className="mb-4">
                <CardContent className="pt-6">
                  <Textarea
                    value={newArgument}
                    onChange={(e) => setNewArgument(e.target.value)}
                    placeholder="Enter your argument..."
                    rows={4}
                    className="mb-4"
                  />
                  <Button
                    onClick={handleSubmitArgument}
                    disabled={!newArgument.trim() || submitting}
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {submitting ? "Submitting..." : "Submit Argument"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {debate.status === "active" && sideAArgs.length > 0 && sideBArgs.length > 0 && (
              <Card className="bg-gradient-to-r from-side-a-soft to-side-b-soft">
                <CardContent className="pt-6 text-center">
                  <Trophy className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-bold mb-2">Ready for Judgment?</h3>
                  <p className="text-muted-foreground mb-4">
                    Let the AI judge evaluate both sides
                  </p>
                  <Button
                    onClick={handleRequestJudgment}
                    disabled={requestingJudgment}
                    size="lg"
                  >
                    {requestingJudgment ? "Requesting..." : "Request AI Judgment"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DebateRoom;
